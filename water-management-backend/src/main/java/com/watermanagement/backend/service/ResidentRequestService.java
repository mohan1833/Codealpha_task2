package com.watermanagement.backend.service;

import com.watermanagement.backend.entity.Community;
import com.watermanagement.backend.entity.Residence;
import com.watermanagement.backend.entity.ResidentRequest;
import com.watermanagement.backend.entity.Role;
import com.watermanagement.backend.entity.User;
import com.watermanagement.backend.repository.CommunityRepository;
import com.watermanagement.backend.repository.ResidenceRepository;
import com.watermanagement.backend.repository.ResidentRequestRepository;
import com.watermanagement.backend.repository.UserRepository;
import com.watermanagement.backend.security.SecurityUtils;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class ResidentRequestService {

    private final ResidentRequestRepository requestRepository;
    private final UserRepository userRepository;
    private final ResidenceRepository residenceRepository;
    private final CommunityRepository communityRepository;
    private final com.watermanagement.backend.repository.WaterMeterRepository waterMeterRepository;
    private final PasswordEncoder passwordEncoder;
    private final EmailService emailService;
    private final SecurityUtils securityUtils;

    public ResidentRequestService(
            ResidentRequestRepository requestRepository,
            UserRepository userRepository,
            ResidenceRepository residenceRepository,
            CommunityRepository communityRepository,
            com.watermanagement.backend.repository.WaterMeterRepository waterMeterRepository,
            PasswordEncoder passwordEncoder,
            EmailService emailService,
            SecurityUtils securityUtils) {

        this.requestRepository = requestRepository;
        this.userRepository = userRepository;
        this.residenceRepository = residenceRepository;
        this.communityRepository = communityRepository;
        this.waterMeterRepository = waterMeterRepository;
        this.passwordEncoder = passwordEncoder;
        this.emailService = emailService;
        this.securityUtils = securityUtils;
    }

    // Create Resident Request & Send Email
    public ResidentRequest saveRequest(ResidentRequest request) {
        User currentUser = securityUtils.getAuthenticatedUser();

        String communityName = (currentUser != null && (currentUser.getRole() == Role.COMMUNITY_ADMIN || currentUser.getRole() != Role.SUPER_ADMIN) && currentUser.getCommunityName() != null) ?
                currentUser.getCommunityName() : request.getCommunityName();

        if (communityName == null || communityName.trim().isEmpty() || "A1".equalsIgnoreCase(communityName.trim()) || "DEFAULT_COMMUNITY".equalsIgnoreCase(communityName.trim())) {
            List<Community> comms = communityRepository.findByDeletedFalse();
            if (!comms.isEmpty()) {
                communityName = comms.get(0).getCommunityName();
            }
        }

        if (communityName == null || communityName.trim().isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Community Name is required for resident invitation.");
        }
        communityName = communityName.trim();

        String reqEmail = request.getEmail() != null ? request.getEmail().trim().toLowerCase() : "";
        if (reqEmail.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Email address is required.");
        }

        // Business Rule 1: One email address = One user globally
        if (userRepository.existsByEmailIgnoreCase(reqEmail)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "An account already exists for this email address.");
        }

        // Business Rule 5: Check if invitation is already pending for this email in this community
        Optional<ResidentRequest> pendingOpt = requestRepository.findByEmailIgnoreCaseAndCommunityNameIgnoreCaseAndStatusIn(
                reqEmail, communityName, List.of("PENDING", "INVITED")
        );
        if (pendingOpt.isPresent()) {
            ResidentRequest existing = pendingOpt.get();
            if (existing.getDeleted() == null || !existing.getDeleted()) {
                if (existing.getExpiresAt() == null || existing.getExpiresAt().isAfter(LocalDateTime.now())) {
                    throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "An invitation is already pending for this email.");
                } else {
                    existing.setStatus("EXPIRED");
                    requestRepository.save(existing);
                }
            }
        }

        Integer totalFlats = getTotalFlatsForCommunity(communityName);
        if (totalFlats == null && currentUser != null && currentUser.getTotalFlats() != null) {
            totalFlats = currentUser.getTotalFlats();
        }

        long activeCount = getActiveResidentCountForCommunity(communityName);
        if (totalFlats != null && totalFlats > 0 && activeCount >= totalFlats) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Resident invitation limit reached. Community '" + communityName + "' has only " + totalFlats + " flats (already has " + activeCount + " active residents/invitations).");
        }

        String token = UUID.randomUUID().toString();
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime expiresAt = now.plusDays(7);

        ResidentRequest target = new ResidentRequest();
        target.setResidentName(request.getResidentName() != null ? request.getResidentName().trim() : "Resident");
        target.setEmail(reqEmail);
        target.setPhone(request.getPhone() != null ? request.getPhone().trim() : "N/A");
        target.setResidenceNo(request.getResidenceNo() != null ? request.getResidenceNo().trim() : "N/A");
        target.setMeterNumber(request.getMeterNumber() != null ? request.getMeterNumber().trim() : null);
        target.setCommunityName(communityName);
        target.setInvitationToken(token);
        target.setAccessCode(token);
        target.setStatus("PENDING");
        target.setCreatedAt(now);
        target.setExpiresAt(expiresAt);
        target.setDeleted(false);

        ResidentRequest saved = requestRepository.save(target);

        // Send Automated Email Invitation with token URL
        try {
            emailService.sendResidentInvitation(
                    saved.getEmail(),
                    saved.getResidentName(),
                    saved.getResidenceNo(),
                    saved.getInvitationToken(),
                    saved.getMeterNumber()
            );
        } catch (Exception e) {
            System.err.println("Email dispatch notice: " + e.getMessage());
        }

        return saved;
    }

    // Get Pending Invitations Filtered By Community & Expiration
    public List<ResidentRequest> getPendingRequests() {
        User currentUser = securityUtils.getAuthenticatedUser();
        LocalDateTime now = LocalDateTime.now();
        List<ResidentRequest> rawList;

        if (currentUser == null || currentUser.getRole() == Role.SUPER_ADMIN) {
            rawList = requestRepository.findByDeletedFalse().stream()
                    .filter(r -> r.getStatus() != null && List.of("PENDING", "INVITED").contains(r.getStatus().toUpperCase()))
                    .collect(Collectors.toList());
        } else {
            String comm = currentUser.getCommunityName();
            if (comm == null || comm.trim().isEmpty()) {
                return Collections.emptyList();
            }
            rawList = requestRepository.findByCommunityNameIgnoreCaseAndStatusInAndDeletedFalse(
                    comm.trim(), List.of("PENDING", "INVITED")
            );
        }

        List<ResidentRequest> activePendingList = new ArrayList<>();
        for (ResidentRequest req : rawList) {
            if (req.getExpiresAt() != null && req.getExpiresAt().isBefore(now)) {
                req.setStatus("EXPIRED");
                requestRepository.save(req);
            } else {
                activePendingList.add(req);
            }
        }

        return activePendingList;
    }

    // Get All Requests (Community Scoped)
    public List<ResidentRequest> getAllRequests() {
        User currentUser = securityUtils.getAuthenticatedUser();
        List<ResidentRequest> allNonDeleted = requestRepository.findByDeletedFalse();
        if (currentUser != null && currentUser.getRole() != Role.SUPER_ADMIN) {
            String comm = currentUser.getCommunityName();
            if (comm != null && !comm.trim().isEmpty()) {
                String targetComm = comm.trim().toLowerCase();
                List<ResidentRequest> filtered = allNonDeleted.stream()
                        .filter(r -> r.getCommunityName() != null && r.getCommunityName().trim().toLowerCase().equalsIgnoreCase(targetComm))
                        .collect(Collectors.toList());
                if (!filtered.isEmpty()) {
                    return filtered;
                }
            }
        }
        return allNonDeleted;
    }

    // Get Approved Community Residents (Unified Deduplicated Aggregation)
    public List<Map<String, Object>> getCommunityResidents() {
        User currentUser = securityUtils.getAuthenticatedUser();
        String comm = (currentUser != null && currentUser.getRole() != Role.SUPER_ADMIN) ? currentUser.getCommunityName() : null;
        String targetComm = (comm != null && !comm.trim().isEmpty()) ? comm.trim() : null;

        Map<String, Map<String, Object>> map = new LinkedHashMap<>();

        // Helper function to check community match
        java.util.function.BiPredicate<String, String> commMatch = (itemComm, filterComm) -> {
            if (filterComm == null || filterComm.isEmpty()) return true;
            if (itemComm == null || itemComm.trim().isEmpty()) return true;
            return filterComm.equalsIgnoreCase(itemComm.trim());
        };

        // Helper function to normalize keys
        java.util.function.Function<String, String> normKey = (s) -> (s != null && !s.trim().isEmpty() && !s.trim().equalsIgnoreCase("N/A")) ? s.trim().toLowerCase() : null;

        // 1. Retrieve registered User entities with Role.RESIDENT (excluding soft-deleted)
        List<User> residentUsers = userRepository.findByRole(Role.RESIDENT).stream()
                .filter(u -> u.getDeleted() == null || !u.getDeleted())
                .filter(u -> !"MOVED_OUT".equalsIgnoreCase(u.getMembershipStatus()))
                .filter(u -> commMatch.test(u.getCommunityName(), targetComm))
                .collect(Collectors.toList());

        // 2. Fetch meters to include resident meters (excluding soft-deleted)
        List<com.watermanagement.backend.entity.WaterMeter> meters = waterMeterRepository.findAll().stream()
                .filter(wm -> wm.getDeleted() == null || !wm.getDeleted())
                .filter(wm -> !"MOVED_OUT".equalsIgnoreCase(wm.getMembershipStatus()))
                .filter(wm -> commMatch.test(wm.getCommunityName(), targetComm) || (wm.getResidence() != null && commMatch.test(wm.getResidence().getCommunityName(), targetComm)))
                .collect(Collectors.toList());

        // 3. Fetch resident requests / invitations (excluding soft-deleted)
        List<ResidentRequest> requests = requestRepository.findAll().stream()
                .filter(r -> r.getDeleted() == null || !r.getDeleted())
                .filter(r -> !"MOVED_OUT".equalsIgnoreCase(r.getMembershipStatus()))
                .filter(r -> commMatch.test(r.getCommunityName(), targetComm))
                .collect(Collectors.toList());

        // 4. Fetch residences (excluding soft-deleted)
        List<Residence> residences = residenceRepository.findAll().stream()
                .filter(res -> res.getDeleted() == null || !res.getDeleted())
                .filter(res -> commMatch.test(res.getCommunityName(), targetComm))
                .collect(Collectors.toList());

        // Step 1: Add registered User entities (role = RESIDENT)
        for (User u : residentUsers) {
            String emailKey = normKey.apply(u.getEmail());
            String nameKey = normKey.apply(u.getFullName());
            String primaryKey = emailKey != null ? emailKey : (nameKey != null ? nameKey : "user-" + u.getId());

            Map<String, Object> m = new HashMap<>();
            m.put("id", u.getId());
            m.put("fullName", u.getFullName());
            m.put("residentName", u.getFullName());
            m.put("email", u.getEmail() != null ? u.getEmail() : "N/A");
            m.put("phoneNumber", u.getPhoneNumber() != null ? u.getPhoneNumber() : "N/A");
            m.put("phone", u.getPhoneNumber() != null ? u.getPhoneNumber() : "N/A");
            m.put("communityName", u.getCommunityName() != null ? u.getCommunityName() : (targetComm != null ? targetComm : "N/A"));
            m.put("membershipStatus", u.getMembershipStatus() != null ? u.getMembershipStatus() : "ACTIVE");
            m.put("status", u.getStatus() != null ? u.getStatus().name() : "APPROVED");

            map.put(primaryKey, m);
        }

        // Step 2: Incorporate WaterMeter assigned residents
        for (com.watermanagement.backend.entity.WaterMeter wm : meters) {
            String mEmailKey = normKey.apply(wm.getResidentEmail());
            String mNameKey = normKey.apply(wm.getResidentName());
            String targetKey = (mEmailKey != null && map.containsKey(mEmailKey)) ? mEmailKey :
                    ((mNameKey != null && map.containsKey(mNameKey)) ? mNameKey : null);

            if (targetKey != null) {
                // Existing resident user found -> enrich with meter number without duplicating row!
                map.get(targetKey).put("meterNumber", wm.getMeterNumber());
            } else if (wm.getResidentName() != null && !wm.getResidentName().trim().isEmpty()) {
                // Resident created via Water Meter -> add entry
                String newKey = mEmailKey != null ? mEmailKey : mNameKey;
                if (newKey != null && !map.containsKey(newKey)) {
                    Map<String, Object> m = new HashMap<>();
                    m.put("id", wm.getId());
                    m.put("fullName", wm.getResidentName());
                    m.put("residentName", wm.getResidentName());
                    m.put("email", wm.getResidentEmail() != null ? wm.getResidentEmail() : "N/A");
                    m.put("meterNumber", wm.getMeterNumber());
                    m.put("communityName", wm.getCommunityName() != null ? wm.getCommunityName() : (targetComm != null ? targetComm : "N/A"));
                    m.put("membershipStatus", wm.getMembershipStatus() != null ? wm.getMembershipStatus() : "ACTIVE");
                    m.put("status", "APPROVED");
                    map.put(newKey, m);
                }
            }
        }

        // Step 3: Incorporate approved/accepted/registered/pending ResidentRequests
        for (ResidentRequest r : requests) {
            String rEmailKey = normKey.apply(r.getEmail());
            String rNameKey = normKey.apply(r.getResidentName());
            String targetKey = (rEmailKey != null && map.containsKey(rEmailKey)) ? rEmailKey :
                    ((rNameKey != null && map.containsKey(rNameKey)) ? rNameKey : null);

            if (targetKey != null) {
                // Existing resident found -> enrich with residenceNo / meterNumber if missing without duplicating row!
                Map<String, Object> existing = map.get(targetKey);
                if (r.getResidenceNo() != null && !r.getResidenceNo().trim().isEmpty() && !"N/A".equalsIgnoreCase(r.getResidenceNo())) {
                    existing.put("residenceNo", r.getResidenceNo());
                }
                if ((!existing.containsKey("meterNumber") || existing.get("meterNumber") == null || existing.get("meterNumber").toString().isEmpty()) && r.getMeterNumber() != null) {
                    existing.put("meterNumber", r.getMeterNumber());
                }
                if (r.getPhone() != null && (!existing.containsKey("phone") || "N/A".equalsIgnoreCase(String.valueOf(existing.get("phone"))))) {
                    existing.put("phone", r.getPhone());
                    existing.put("phoneNumber", r.getPhone());
                }
            } else if (r.getResidentName() != null && !r.getResidentName().trim().isEmpty() &&
                    r.getStatus() != null &&
                    List.of("APPROVED", "ACCEPTED", "REGISTERED", "INVITED", "PENDING").contains(r.getStatus().toUpperCase())) {
                String newKey = rEmailKey != null ? rEmailKey : rNameKey;
                if (newKey != null && !map.containsKey(newKey)) {
                    Map<String, Object> m = new HashMap<>();
                    m.put("id", r.getId());
                    m.put("fullName", r.getResidentName());
                    m.put("residentName", r.getResidentName());
                    m.put("email", r.getEmail() != null ? r.getEmail() : "N/A");
                    m.put("phoneNumber", r.getPhone());
                    m.put("phone", r.getPhone());
                    m.put("residenceNo", r.getResidenceNo());
                    m.put("meterNumber", r.getMeterNumber());
                    m.put("communityName", r.getCommunityName() != null ? r.getCommunityName() : (targetComm != null ? targetComm : "N/A"));
                    m.put("membershipStatus", r.getMembershipStatus() != null ? r.getMembershipStatus() : "ACTIVE");
                    m.put("status", r.getStatus() != null ? r.getStatus() : "APPROVED");
                    map.put(newKey, m);
                }
            }
        }

        // Step 4: Incorporate Residence records
        for (Residence res : residences) {
            String resEmailKey = normKey.apply(res.getEmail());
            String resNameKey = normKey.apply(res.getOwnerName());
            String targetKey = (resEmailKey != null && map.containsKey(resEmailKey)) ? resEmailKey :
                    ((resNameKey != null && map.containsKey(resNameKey)) ? resNameKey : null);

            if (targetKey != null) {
                Map<String, Object> existing = map.get(targetKey);
                if (res.getResidenceNo() != null && !res.getResidenceNo().trim().isEmpty()) {
                    existing.put("residenceNo", res.getResidenceNo());
                }
            } else if (res.getOwnerName() != null && !res.getOwnerName().trim().isEmpty()) {
                String newKey = resEmailKey != null ? resEmailKey : resNameKey;
                if (newKey != null && !map.containsKey(newKey)) {
                    Map<String, Object> m = new HashMap<>();
                    m.put("id", res.getId());
                    m.put("fullName", res.getOwnerName());
                    m.put("residentName", res.getOwnerName());
                    m.put("email", res.getEmail() != null ? res.getEmail() : "N/A");
                    m.put("phoneNumber", res.getPhone());
                    m.put("phone", res.getPhone());
                    m.put("residenceNo", res.getResidenceNo());
                    m.put("communityName", res.getCommunityName() != null ? res.getCommunityName() : (targetComm != null ? targetComm : "N/A"));
                    m.put("membershipStatus", "ACTIVE");
                    m.put("status", "APPROVED");
                    map.put(newKey, m);
                }
            }
        }

        return new ArrayList<>(map.values());
    }

    public Integer getTotalFlatsForCommunity(String communityName) {
        if (communityName == null || communityName.trim().isEmpty()) return null;
        String comm = communityName.trim();

        Community community = communityRepository.findAll().stream()
                .filter(c -> c.getCommunityName() != null && c.getCommunityName().equalsIgnoreCase(comm))
                .findFirst().orElse(null);
        if (community != null && community.getTotalFlats() != null && community.getTotalFlats() != 0) {
            return Math.abs(community.getTotalFlats());
        }

        User admin = userRepository.findAll().stream()
                .filter(u -> u.getRole() == Role.COMMUNITY_ADMIN && u.getCommunityName() != null && u.getCommunityName().equalsIgnoreCase(comm))
                .findFirst().orElse(null);
        if (admin != null && admin.getTotalFlats() != null && admin.getTotalFlats() != 0) {
            return Math.abs(admin.getTotalFlats());
        }

        return null;
    }

    public long getActiveResidentCountForCommunity(String communityName) {
        if (communityName == null || communityName.trim().isEmpty()) return 0;
        String comm = communityName.trim();

        java.util.Set<String> activeKeys = new java.util.HashSet<>();

        userRepository.findByRole(Role.RESIDENT).stream()
                .filter(u -> comm.equalsIgnoreCase(u.getCommunityName()) && u.getStatus() != com.watermanagement.backend.entity.UserStatus.REJECTED)
                .forEach(u -> {
                    String key = (u.getEmail() != null && !u.getEmail().trim().isEmpty()) ? u.getEmail().trim().toLowerCase() : u.getFullName();
                    if (key != null) activeKeys.add(key);
                });

        waterMeterRepository.findAll().stream()
                .filter(wm -> comm.equalsIgnoreCase(wm.getCommunityName()) || (wm.getResidence() != null && comm.equalsIgnoreCase(wm.getResidence().getCommunityName())))
                .forEach(wm -> {
                    String key = (wm.getResidentEmail() != null && !wm.getResidentEmail().trim().isEmpty()) ? wm.getResidentEmail().trim().toLowerCase() : wm.getResidentName();
                    if (key != null && !key.trim().isEmpty()) activeKeys.add(key.trim().toLowerCase());
                });

        List<String> inactiveStatuses = List.of("REJECTED", "EXPIRED", "CANCELLED");
        requestRepository.findAll().stream()
                .filter(r -> comm.equalsIgnoreCase(r.getCommunityName()) && (r.getStatus() == null || !inactiveStatuses.contains(r.getStatus().toUpperCase())))
                .forEach(r -> {
                    String key = (r.getEmail() != null && !r.getEmail().trim().isEmpty()) ? r.getEmail().trim().toLowerCase() : r.getResidentName();
                    if (key != null && !key.trim().isEmpty()) activeKeys.add(key.trim().toLowerCase());
                });

        return activeKeys.size();
    }

    // Invitation stats helper (Total Flats, Invitations Used, Remaining)
    public Map<String, Object> getInvitationLimitStats() {
        User currentUser = securityUtils.getAuthenticatedUser();
        String communityName = currentUser != null ? currentUser.getCommunityName() : null;

        Integer totalFlats = getTotalFlatsForCommunity(communityName);
        if (totalFlats == null && currentUser != null && currentUser.getTotalFlats() != null) {
            totalFlats = currentUser.getTotalFlats();
        }
        if (totalFlats == null) totalFlats = 0;

        long used = (communityName != null) ? getActiveResidentCountForCommunity(communityName) : 0;
        long remaining = Math.max(0, totalFlats - used);

        Map<String, Object> stats = new HashMap<>();
        stats.put("totalFlats", totalFlats);
        stats.put("invitationsUsed", used);
        stats.put("remaining", remaining);
        stats.put("communityName", communityName);
        return stats;
    }

    // Get Request By Id
    public ResidentRequest getRequestById(Long id) {
        ResidentRequest req = requestRepository.findById(id).orElse(null);
        if (req != null) {
            User currentUser = securityUtils.getAuthenticatedUser();
            if (currentUser != null && currentUser.getRole() != Role.SUPER_ADMIN) {
                String comm = currentUser.getCommunityName();
                if (comm != null && req.getCommunityName() != null && !comm.equalsIgnoreCase(req.getCommunityName())) {
                    throw new RuntimeException("Unauthorized to access this record.");
                }
            }
        }
        return req;
    }

    // Approve Resident Request
    public ResidentRequest approveRequest(Long id) {
        ResidentRequest request = requestRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Request not found"));

        User currentUser = securityUtils.getAuthenticatedUser();
        if (currentUser != null && currentUser.getRole() != Role.SUPER_ADMIN) {
            String comm = currentUser.getCommunityName();
            if (comm != null && request.getCommunityName() != null && !comm.equalsIgnoreCase(request.getCommunityName())) {
                throw new RuntimeException("Unauthorized to access this record.");
            }
        }

        if ("APPROVED".equalsIgnoreCase(request.getStatus())) {
            return request;
        }

        String communityName = request.getCommunityName() != null ? request.getCommunityName() :
                (currentUser != null ? currentUser.getCommunityName() : null);

        if (communityName != null) {
            Integer totalFlats = getTotalFlatsForCommunity(communityName);
            long activeCount = getActiveResidentCountForCommunity(communityName);
            if (totalFlats != null && totalFlats > 0 && activeCount >= totalFlats) {
                throw new RuntimeException("Cannot approve resident request. Community '" + communityName + "' has reached its limit of " + totalFlats + " flats.");
            }
        }

        // Create or Update Resident User
        String email = request.getEmail() != null ? request.getEmail().trim().toLowerCase() : "";
        if (!email.isEmpty()) {
            User resident = userRepository.findByEmailIgnoreCase(email)
                    .orElseGet(() -> userRepository.findByEmail(email).orElse(null));

            if (resident == null) {
                resident = new User();
            }

            resident.setFullName(request.getResidentName());
            resident.setEmail(email);
            resident.setPhoneNumber(request.getPhone());

            if (request.getPassword() != null && !request.getPassword().trim().isEmpty()) {
                String pass = request.getPassword().trim();
                resident.setPassword(pass.startsWith("$2a$") ? pass : passwordEncoder.encode(pass));
            }

            resident.setRole(Role.RESIDENT);
            resident.setStatus(com.watermanagement.backend.entity.UserStatus.APPROVED);
            if (communityName != null) {
                resident.setCommunityName(communityName);
            }

            userRepository.save(resident);
        }

        // Update Residence
        String resNo = request.getResidenceNo() != null ? request.getResidenceNo() : "N/A";
        Residence residence = null;
        if (email != null && !email.trim().isEmpty()) {
            residence = residenceRepository.findAll().stream()
                    .filter(r -> r.getEmail() != null && r.getEmail().equalsIgnoreCase(email))
                    .findFirst().orElse(null);
        }
        if (residence == null) {
            if (!resNo.equalsIgnoreCase("N/A") && !resNo.equalsIgnoreCase("UNASSIGNED")) {
                residence = (communityName != null ?
                        residenceRepository.findByResidenceNoAndCommunityName(resNo, communityName) :
                        residenceRepository.findByResidenceNo(resNo)).orElse(new Residence());
            } else {
                residence = new Residence();
            }
        }

        residence.setResidenceNo(resNo);
        residence.setOwnerName(request.getResidentName());
        residence.setEmail(email);
        residence.setPhone(request.getPhone());
        residence.setStatus(true);
        if (communityName != null) {
            residence.setCommunityName(communityName);
        }

        residenceRepository.save(residence);

        request.setStatus("APPROVED");
        if (communityName != null) {
            request.setCommunityName(communityName);
        }
        return requestRepository.save(request);
    }

    // Reject Resident Request
    public ResidentRequest rejectRequest(Long id) {
        ResidentRequest request = requestRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Request not found"));

        User currentUser = securityUtils.getAuthenticatedUser();
        if (currentUser != null && currentUser.getRole() != Role.SUPER_ADMIN) {
            String comm = currentUser.getCommunityName();
            if (comm != null && request.getCommunityName() != null && !comm.equalsIgnoreCase(request.getCommunityName())) {
                throw new RuntimeException("Unauthorized to access this record.");
            }
        }

        request.setStatus("REJECTED");

        return requestRepository.save(request);
    }

    // Setup / Register Resident from Invitation
    public ResidentRequest setupResident(ResidentRequest setupData) {
        ResidentRequest existing = null;
        String rawPassword = setupData.getPassword();

        // 1. Search by Access Code (trimmed & case-insensitive)
        if (setupData.getAccessCode() != null && !setupData.getAccessCode().trim().isEmpty()) {
            String code = setupData.getAccessCode().trim();
            existing = requestRepository.findByAccessCode(code)
                    .orElseGet(() -> requestRepository.findAll().stream()
                            .filter(r -> r.getAccessCode() != null && r.getAccessCode().equalsIgnoreCase(code))
                            .findFirst().orElse(null));
        }

        // 2. Search by Email if not found by access code
        if (existing == null && setupData.getEmail() != null && !setupData.getEmail().trim().isEmpty()) {
            String email = setupData.getEmail().trim().toLowerCase();
            existing = requestRepository.findByEmail(email)
                    .orElseGet(() -> requestRepository.findAll().stream()
                            .filter(r -> r.getEmail() != null && r.getEmail().equalsIgnoreCase(email))
                            .findFirst().orElse(null));
        }

        if (existing == null) {
            existing = new ResidentRequest();
            existing.setAccessCode(setupData.getAccessCode() != null ? setupData.getAccessCode().trim() : null);
        }

        if (setupData.getResidentName() != null && !setupData.getResidentName().trim().isEmpty()) {
            existing.setResidentName(setupData.getResidentName().trim());
        }
        if (setupData.getEmail() != null && !setupData.getEmail().trim().isEmpty()) {
            existing.setEmail(setupData.getEmail().trim().toLowerCase());
        }
        if (setupData.getPhone() != null && !setupData.getPhone().trim().isEmpty()) {
            existing.setPhone(setupData.getPhone().trim());
        }
        if (setupData.getResidenceNo() != null && !setupData.getResidenceNo().trim().isEmpty()) {
            existing.setResidenceNo(setupData.getResidenceNo().trim());
        }
        if (setupData.getMeterNumber() != null && !setupData.getMeterNumber().trim().isEmpty()) {
            existing.setMeterNumber(setupData.getMeterNumber().trim());
        }

        if (setupData.getCommunityName() != null && !setupData.getCommunityName().trim().isEmpty()) {
            existing.setCommunityName(setupData.getCommunityName().trim());
        }

        if (rawPassword != null && !rawPassword.trim().isEmpty()) {
            existing.setPassword(passwordEncoder.encode(rawPassword.trim()));
        }
        existing.setStatus("ACCEPTED");
        ResidentRequest savedRequest = requestRepository.save(existing);

        String communityName = savedRequest.getCommunityName();
        if (communityName == null || communityName.trim().isEmpty() || "A1".equalsIgnoreCase(communityName.trim()) || "DEFAULT_COMMUNITY".equalsIgnoreCase(communityName.trim())) {
            List<Community> comms = communityRepository.findByDeletedFalse();
            if (!comms.isEmpty()) {
                communityName = comms.get(0).getCommunityName();
                savedRequest.setCommunityName(communityName);
                requestRepository.save(savedRequest);
            }
        }

        String targetEmail = existing.getEmail() != null ? existing.getEmail() :
                (setupData.getEmail() != null ? setupData.getEmail().trim().toLowerCase() : null);

        // 3. Create or Update User Entity in database
        if (targetEmail != null && !targetEmail.isEmpty()) {
            User user = userRepository.findByEmailIgnoreCase(targetEmail)
                    .orElseGet(() -> userRepository.findByEmail(targetEmail).orElse(null));

            if (user == null) {
                user = new User();
            }

            String fullName = existing.getResidentName() != null ? existing.getResidentName() : setupData.getResidentName();
            user.setFullName(fullName);
            user.setEmail(targetEmail);
            if (existing.getPhone() != null) {
                user.setPhoneNumber(existing.getPhone());
            }
            if (rawPassword != null && !rawPassword.trim().isEmpty()) {
                user.setPassword(passwordEncoder.encode(rawPassword.trim()));
            }
            user.setRole(Role.RESIDENT);
            user.setStatus(com.watermanagement.backend.entity.UserStatus.APPROVED);
            if (communityName != null) {
                user.setCommunityName(communityName);
            }
            userRepository.save(user);
        }

        // 4. Create or Update Residence Entity in database
        String resNo = existing.getResidenceNo() != null ? existing.getResidenceNo() :
                (setupData.getResidenceNo() != null ? setupData.getResidenceNo() : "N/A");
        Residence residence = null;
        if (targetEmail != null && !targetEmail.trim().isEmpty()) {
            residence = residenceRepository.findAll().stream()
                    .filter(r -> r.getEmail() != null && r.getEmail().equalsIgnoreCase(targetEmail))
                    .findFirst().orElse(null);
        }
        if (residence == null) {
            if (!resNo.equalsIgnoreCase("N/A") && !resNo.equalsIgnoreCase("UNASSIGNED")) {
                residence = (communityName != null ?
                        residenceRepository.findByResidenceNoAndCommunityName(resNo, communityName) :
                        residenceRepository.findByResidenceNo(resNo)).orElse(new Residence());
            } else {
                residence = new Residence();
            }
        }
        residence.setResidenceNo(resNo);
        residence.setOwnerName(existing.getResidentName() != null ? existing.getResidentName() : setupData.getResidentName());
        residence.setEmail(targetEmail);
        if (existing.getPhone() != null) {
            residence.setPhone(existing.getPhone());
        }
        residence.setStatus(true);
        if (communityName != null) {
            residence.setCommunityName(communityName);
        }
        return savedRequest;
    }

    public void deleteRequest(Long id) {
        requestRepository.deleteById(id);
    }
}