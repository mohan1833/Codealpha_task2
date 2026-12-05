package com.watermanagement.backend.controller;

import com.watermanagement.backend.entity.*;
import com.watermanagement.backend.repository.*;
import com.watermanagement.backend.service.CommunityRequestService;
import org.springframework.web.bind.annotation.*;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/superadmin")
@CrossOrigin(origins = "http://localhost:5173")
public class SuperAdminController {

    @jakarta.persistence.PersistenceContext
    private jakarta.persistence.EntityManager entityManager;

    private final UserRepository userRepository;
    private final ApartmentRepository apartmentRepository;
    private final CommunityRepository communityRepository;
    private final CommunityRequestService communityRequestService;
    private final ResidentRequestRepository residentRequestRepository;
    private final HouseholdRepository householdRepository;
    private final ResidenceRepository residenceRepository;
    private final WaterMeterRepository waterMeterRepository;
    private final BillRepository billRepository;
    private final InvoiceRepository invoiceRepository;
    private final PaymentRepository paymentRepository;
    private final MeterReadingRepository meterReadingRepository;
    private final TariffPlanRepository tariffPlanRepository;
    private final BulkWaterPurchaseRepository bulkWaterPurchaseRepository;
    private final DailyWaterReadingRepository dailyWaterReadingRepository;
    private final NotificationRepository notificationRepository;

    public SuperAdminController(
            UserRepository userRepository,
            ApartmentRepository apartmentRepository,
            CommunityRepository communityRepository,
            CommunityRequestService communityRequestService,
            ResidentRequestRepository residentRequestRepository,
            HouseholdRepository householdRepository,
            ResidenceRepository residenceRepository,
            WaterMeterRepository waterMeterRepository,
            BillRepository billRepository,
            InvoiceRepository invoiceRepository,
            PaymentRepository paymentRepository,
            MeterReadingRepository meterReadingRepository,
            TariffPlanRepository tariffPlanRepository,
            BulkWaterPurchaseRepository bulkWaterPurchaseRepository,
            DailyWaterReadingRepository dailyWaterReadingRepository,
            NotificationRepository notificationRepository) {
        this.userRepository = userRepository;
        this.apartmentRepository = apartmentRepository;
        this.communityRepository = communityRepository;
        this.communityRequestService = communityRequestService;
        this.residentRequestRepository = residentRequestRepository;
        this.householdRepository = householdRepository;
        this.residenceRepository = residenceRepository;
        this.waterMeterRepository = waterMeterRepository;
        this.billRepository = billRepository;
        this.invoiceRepository = invoiceRepository;
        this.paymentRepository = paymentRepository;
        this.meterReadingRepository = meterReadingRepository;
        this.tariffPlanRepository = tariffPlanRepository;
        this.bulkWaterPurchaseRepository = bulkWaterPurchaseRepository;
        this.dailyWaterReadingRepository = dailyWaterReadingRepository;
        this.notificationRepository = notificationRepository;
    }

    @GetMapping("/pending-community-admins")
    public List<User> getPendingCommunityAdmins() {
        return userRepository.findByRoleAndStatusAndDeletedFalse(
                Role.COMMUNITY_ADMIN,
                UserStatus.PENDING
        );
    }

    @GetMapping("/approved-community-admins")
    public List<User> getApprovedCommunityAdmins() {
        return userRepository.findByRoleAndStatusAndDeletedFalse(
                Role.COMMUNITY_ADMIN,
                UserStatus.APPROVED
        );
    }

    @PutMapping("/approve/{id}")
    @Transactional
    public String approveCommunityAdmin(@PathVariable Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User Not Found with ID: " + id));

        user.setStatus(UserStatus.APPROVED);
        user.setDeleted(false);
        userRepository.save(user);

        String commName = user.getCommunityName();

        // Create or update Community
        Community community = new Community();
        community.setCommunityName(commName);
        community.setAddress(user.getAddress());
        community.setCity(user.getCity());
        community.setState(user.getState());
        community.setPincode(user.getPincode());
        community.setTotalFlats(user.getTotalFlats());
        community.setCommunityAdmin(user);
        community.setDeleted(false);
        communityRepository.save(community);

        // Create Apartment
        try {
            Apartment apartment = new Apartment();
            apartment.setApartmentName(commName);
            apartment.setAddress(user.getAddress());
            apartment.setCity(user.getCity());
            apartment.setState(user.getState());
            apartment.setPincode(user.getPincode());
            apartment.setDeleted(false);
            apartmentRepository.save(apartment);
        } catch (Exception ignored) {
        }

        return "Community Admin Approved Successfully";
    }

    @PutMapping("/reject/{id}")
    @Transactional
    public String rejectCommunityAdmin(@PathVariable Long id) {
        Optional<User> userOpt = userRepository.findById(id);

        if (userOpt.isPresent()) {
            User user = userOpt.get();
            user.setStatus(UserStatus.REJECTED);
            userRepository.save(user);
            return "Community Admin Request Rejected Successfully";
        }

        try {
            communityRequestService.rejectRequest(id);
            return "Community Request Rejected Successfully";
        } catch (Exception e) {
            throw new RuntimeException("User or Request Not Found with ID: " + id);
        }
    }

    // --- 1. SOFT DELETE COMMUNITY ---
    @DeleteMapping("/community/{id}")
    @Transactional
    public String softDeleteCommunity(@PathVariable Long id) {
        String commName = null;
        LocalDateTime now = LocalDateTime.now();
        String deletedBy = "Super Admin";

        Optional<Community> commOpt = communityRepository.findById(id);
        if (commOpt.isPresent()) {
            Community comm = commOpt.get();
            commName = comm.getCommunityName();
            comm.setDeleted(true);
            comm.setDeletedAt(now);
            comm.setDeletedBy(deletedBy);
            communityRepository.save(comm);
        }

        Optional<User> userOpt = userRepository.findById(id);
        if (userOpt.isPresent()) {
            User u = userOpt.get();
            if (commName == null) commName = u.getCommunityName();
            u.setDeleted(true);
            u.setDeletedAt(now);
            u.setDeletedBy(deletedBy);
            userRepository.save(u);
        }

        if (commName != null && !commName.trim().isEmpty()) {
            final String target = commName.trim();

            communityRepository.findAll().stream()
                    .filter(c -> c.getCommunityName() != null && c.getCommunityName().equalsIgnoreCase(target))
                    .forEach(c -> { c.setDeleted(true); c.setDeletedAt(now); c.setDeletedBy(deletedBy); communityRepository.save(c); });

            userRepository.findAll().stream()
                    .filter(u -> u.getCommunityName() != null && u.getCommunityName().equalsIgnoreCase(target))
                    .forEach(u -> { u.setDeleted(true); u.setDeletedAt(now); u.setDeletedBy(deletedBy); userRepository.save(u); });

            residenceRepository.findAll().stream()
                    .filter(r -> r.getCommunityName() != null && r.getCommunityName().equalsIgnoreCase(target))
                    .forEach(r -> { r.setDeleted(true); r.setDeletedAt(now); r.setDeletedBy(deletedBy); residenceRepository.save(r); });

            householdRepository.findAll().stream()
                    .filter(h -> h.getCommunityName() != null && h.getCommunityName().equalsIgnoreCase(target))
                    .forEach(h -> { h.setDeleted(true); h.setDeletedAt(now); h.setDeletedBy(deletedBy); householdRepository.save(h); });

            waterMeterRepository.findAll().stream()
                    .filter(wm -> wm.getCommunityName() != null && wm.getCommunityName().equalsIgnoreCase(target))
                    .forEach(wm -> { wm.setDeleted(true); wm.setDeletedAt(now); wm.setDeletedBy(deletedBy); waterMeterRepository.save(wm); });

            meterReadingRepository.findAll().stream()
                    .filter(mr -> mr.getCommunityName() != null && mr.getCommunityName().equalsIgnoreCase(target))
                    .forEach(mr -> { mr.setDeleted(true); mr.setDeletedAt(now); mr.setDeletedBy(deletedBy); meterReadingRepository.save(mr); });

            billRepository.findAll().stream()
                    .filter(b -> b.getCommunityName() != null && b.getCommunityName().equalsIgnoreCase(target))
                    .forEach(b -> { b.setDeleted(true); b.setDeletedAt(now); b.setDeletedBy(deletedBy); billRepository.save(b); });

            invoiceRepository.findAll().stream()
                    .filter(inv -> inv.getCommunityName() != null && inv.getCommunityName().equalsIgnoreCase(target))
                    .forEach(inv -> { inv.setDeleted(true); inv.setDeletedAt(now); inv.setDeletedBy(deletedBy); invoiceRepository.save(inv); });

            paymentRepository.findAll().stream()
                    .filter(p -> p.getCommunityName() != null && p.getCommunityName().equalsIgnoreCase(target))
                    .forEach(p -> { p.setDeleted(true); p.setDeletedAt(now); p.setDeletedBy(deletedBy); paymentRepository.save(p); });

            tariffPlanRepository.findAll().stream()
                    .filter(tp -> tp.getCommunityName() != null && tp.getCommunityName().equalsIgnoreCase(target))
                    .forEach(tp -> { tp.setDeleted(true); tp.setDeletedAt(now); tp.setDeletedBy(deletedBy); tariffPlanRepository.save(tp); });

            bulkWaterPurchaseRepository.findAll().stream()
                    .filter(bwp -> bwp.getCommunityName() != null && bwp.getCommunityName().equalsIgnoreCase(target))
                    .forEach(bwp -> { bwp.setDeleted(true); bwp.setDeletedAt(now); bwp.setDeletedBy(deletedBy); bulkWaterPurchaseRepository.save(bwp); });

            dailyWaterReadingRepository.findAll().stream()
                    .filter(dwr -> dwr.getCommunityName() != null && dwr.getCommunityName().equalsIgnoreCase(target))
                    .forEach(dwr -> { dwr.setDeleted(true); dwr.setDeletedAt(now); dwr.setDeletedBy(deletedBy); dailyWaterReadingRepository.save(dwr); });

            residentRequestRepository.findAll().stream()
                    .filter(rr -> rr.getCommunityName() != null && rr.getCommunityName().equalsIgnoreCase(target))
                    .forEach(rr -> { rr.setDeleted(true); rr.setDeletedAt(now); rr.setDeletedBy(deletedBy); residentRequestRepository.save(rr); });

            apartmentRepository.findAll().stream()
                    .filter(apt -> apt.getApartmentName() != null && apt.getApartmentName().equalsIgnoreCase(target))
                    .forEach(apt -> { apt.setDeleted(true); apt.setDeletedAt(now); apt.setDeletedBy(deletedBy); apartmentRepository.save(apt); });
        }

        return "Community moved to Recycle Bin successfully.";
    }

    // --- 2. SOFT DELETE RESIDENT ---
    @DeleteMapping("/resident/{id}")
    @Transactional
    public String softDeleteResident(@PathVariable Long id) {
        LocalDateTime now = LocalDateTime.now();
        String deletedBy = "Super Admin";
        boolean found = false;

        String targetEmail = null;
        String targetName = null;

        Optional<User> userOpt = userRepository.findById(id);
        if (userOpt.isPresent()) {
            User u = userOpt.get();
            u.setDeleted(true);
            u.setDeletedAt(now);
            u.setDeletedBy(deletedBy);
            userRepository.save(u);
            found = true;
            targetEmail = u.getEmail();
            targetName = u.getFullName();
        }

        Optional<ResidentRequest> requestOpt = residentRequestRepository.findById(id);
        if (requestOpt.isPresent()) {
            ResidentRequest rr = requestOpt.get();
            rr.setDeleted(true);
            rr.setDeletedAt(now);
            rr.setDeletedBy(deletedBy);
            residentRequestRepository.save(rr);
            found = true;
            if (targetEmail == null) targetEmail = rr.getEmail();
            if (targetName == null) targetName = rr.getResidentName();
        }

        Optional<WaterMeter> meterOpt = waterMeterRepository.findById(id);
        if (meterOpt.isPresent()) {
            WaterMeter wm = meterOpt.get();
            if (wm.getResidentName() != null || wm.getResidentEmail() != null) {
                wm.setDeleted(true);
                wm.setDeletedAt(now);
                wm.setDeletedBy(deletedBy);
                waterMeterRepository.save(wm);
                found = true;
                if (targetEmail == null) targetEmail = wm.getResidentEmail();
                if (targetName == null) targetName = wm.getResidentName();
            }
        }

        Optional<Residence> residenceOpt = residenceRepository.findById(id);
        if (residenceOpt.isPresent()) {
            Residence res = residenceOpt.get();
            res.setDeleted(true);
            res.setDeletedAt(now);
            res.setDeletedBy(deletedBy);
            residenceRepository.save(res);
            found = true;
            if (targetEmail == null) targetEmail = res.getEmail();
            if (targetName == null) targetName = res.getOwnerName();
        }

        final String finalEmail = targetEmail;
        final String finalName = targetName;
        final Long uid = id;

        waterMeterRepository.findAll().stream()
                .filter(wm -> (wm.getResident() != null && wm.getResident().getId().equals(uid)) ||
                              (finalEmail != null && !finalEmail.trim().isEmpty() && finalEmail.equalsIgnoreCase(wm.getResidentEmail())) ||
                              (finalName != null && !finalName.trim().isEmpty() && finalName.equalsIgnoreCase(wm.getResidentName())))
                .forEach(wm -> { wm.setDeleted(true); wm.setDeletedAt(now); wm.setDeletedBy(deletedBy); waterMeterRepository.save(wm); });

        billRepository.findAll().stream()
                .filter(b -> (b.getResidentUser() != null && b.getResidentUser().getId().equals(uid)) ||
                             (finalEmail != null && !finalEmail.trim().isEmpty() && finalEmail.equalsIgnoreCase(b.getResidentEmail())) ||
                             (finalName != null && !finalName.trim().isEmpty() && finalName.equalsIgnoreCase(b.getResidentName())))
                .forEach(b -> { b.setDeleted(true); b.setDeletedAt(now); b.setDeletedBy(deletedBy); billRepository.save(b); });

        invoiceRepository.findAll().stream()
                .filter(inv -> (inv.getResidentId() != null && inv.getResidentId().equals(uid)))
                .forEach(inv -> { inv.setDeleted(true); inv.setDeletedAt(now); inv.setDeletedBy(deletedBy); invoiceRepository.save(inv); });

        paymentRepository.findAll().stream()
                .filter(p -> (p.getBill() != null && p.getBill().getResidentUser() != null && p.getBill().getResidentUser().getId().equals(uid))
                        || (finalEmail != null && p.getBill() != null && finalEmail.equalsIgnoreCase(p.getBill().getResidentEmail())))
                .forEach(p -> { p.setDeleted(true); p.setDeletedAt(now); p.setDeletedBy(deletedBy); paymentRepository.save(p); });

        residenceRepository.findAll().stream()
                .filter(r -> (finalEmail != null && !finalEmail.trim().isEmpty() && finalEmail.equalsIgnoreCase(r.getEmail())) ||
                             (finalName != null && !finalName.trim().isEmpty() && finalName.equalsIgnoreCase(r.getOwnerName())))
                .forEach(r -> { r.setDeleted(true); r.setDeletedAt(now); r.setDeletedBy(deletedBy); residenceRepository.save(r); });

        householdRepository.findAll().stream()
                .filter(h -> (h.getResident() != null && h.getResident().getId().equals(uid)) ||
                             (finalEmail != null && !finalEmail.trim().isEmpty() && h.getResident() != null && finalEmail.equalsIgnoreCase(h.getResident().getEmail())))
                .forEach(h -> { h.setDeleted(true); h.setDeletedAt(now); h.setDeletedBy(deletedBy); householdRepository.save(h); });

        residentRequestRepository.findAll().stream()
                .filter(rr -> finalEmail != null && !finalEmail.trim().isEmpty() && finalEmail.equalsIgnoreCase(rr.getEmail()))
                .forEach(rr -> { rr.setDeleted(true); rr.setDeletedAt(now); rr.setDeletedBy(deletedBy); residentRequestRepository.save(rr); });

        if (found) {
            return "Resident moved to Recycle Bin successfully.";
        } else {
            throw new RuntimeException("Resident record not found with ID: " + id);
        }
    }

    // --- 3. GET RECYCLE BIN DELETED COMMUNITIES ---
    @GetMapping("/bin/communities")
    public List<Map<String, Object>> getDeletedCommunities() {
        return communityRepository.findByDeletedTrue().stream().map(c -> {
            Map<String, Object> map = new HashMap<>();
            map.put("id", c.getId());
            map.put("communityName", c.getCommunityName());
            map.put("deletedAt", c.getDeletedAt());
            map.put("deletedBy", c.getDeletedBy() != null ? c.getDeletedBy() : "Super Admin");
            map.put("totalFlats", c.getTotalFlats() != null ? c.getTotalFlats() : 0);
            if (c.getCommunityAdmin() != null) {
                map.put("adminName", c.getCommunityAdmin().getFullName());
                map.put("adminEmail", c.getCommunityAdmin().getEmail());
            } else {
                map.put("adminName", "N/A");
                map.put("adminEmail", "N/A");
            }
            return map;
        }).collect(Collectors.toList());
    }

    // --- 4. GET RECYCLE BIN DELETED RESIDENTS ---
    @GetMapping("/bin/residents")
    public List<Map<String, Object>> getDeletedResidents() {
        Map<String, Map<String, Object>> map = new LinkedHashMap<>();

        // 1. Users deleted
        userRepository.findByRoleAndDeletedTrue(Role.RESIDENT).forEach(u -> {
            String key = (u.getEmail() != null && !u.getEmail().trim().isEmpty()) ? u.getEmail().trim().toLowerCase() : "user-" + u.getId();
            Map<String, Object> m = new HashMap<>();
            m.put("id", u.getId());
            m.put("fullName", u.getFullName() != null ? u.getFullName() : "Resident");
            m.put("email", u.getEmail() != null ? u.getEmail() : "N/A");
            m.put("communityName", u.getCommunityName() != null ? u.getCommunityName() : "N/A");
            m.put("deletedAt", u.getDeletedAt() != null ? u.getDeletedAt().toString() : LocalDateTime.now().toString());
            m.put("deletedBy", u.getDeletedBy() != null ? u.getDeletedBy() : "Super Admin");
            map.put(key, m);
        });

        // 2. Resident Requests deleted
        residentRequestRepository.findAll().stream()
                .filter(rr -> rr.getDeleted() != null && rr.getDeleted())
                .forEach(rr -> {
                    String key = (rr.getEmail() != null && !rr.getEmail().trim().isEmpty()) ? rr.getEmail().trim().toLowerCase() : "req-" + rr.getId();
                    if (!map.containsKey(key)) {
                        Map<String, Object> m = new HashMap<>();
                        m.put("id", rr.getId());
                        m.put("fullName", rr.getResidentName() != null ? rr.getResidentName() : "Resident");
                        m.put("email", rr.getEmail() != null ? rr.getEmail() : "N/A");
                        m.put("communityName", rr.getCommunityName() != null ? rr.getCommunityName() : "N/A");
                        m.put("deletedAt", rr.getDeletedAt() != null ? rr.getDeletedAt().toString() : LocalDateTime.now().toString());
                        m.put("deletedBy", rr.getDeletedBy() != null ? rr.getDeletedBy() : "Super Admin");
                        map.put(key, m);
                    }
                });

        // 3. Water Meters deleted with resident info
        waterMeterRepository.findAll().stream()
                .filter(wm -> wm.getDeleted() != null && wm.getDeleted() && (wm.getResidentName() != null || wm.getResidentEmail() != null))
                .forEach(wm -> {
                    String key = (wm.getResidentEmail() != null && !wm.getResidentEmail().trim().isEmpty()) ? wm.getResidentEmail().trim().toLowerCase() : "wm-" + wm.getId();
                    if (!map.containsKey(key)) {
                        Map<String, Object> m = new HashMap<>();
                        m.put("id", wm.getId());
                        m.put("fullName", wm.getResidentName() != null ? wm.getResidentName() : "Resident");
                        m.put("email", wm.getResidentEmail() != null ? wm.getResidentEmail() : "N/A");
                        m.put("communityName", wm.getCommunityName() != null ? wm.getCommunityName() : "N/A");
                        m.put("deletedAt", wm.getDeletedAt() != null ? wm.getDeletedAt().toString() : LocalDateTime.now().toString());
                        m.put("deletedBy", wm.getDeletedBy() != null ? wm.getDeletedBy() : "Super Admin");
                        map.put(key, m);
                    }
                });

        // 4. Residences deleted
        residenceRepository.findAll().stream()
                .filter(res -> res.getDeleted() != null && res.getDeleted() && (res.getOwnerName() != null || res.getEmail() != null))
                .forEach(res -> {
                    String key = (res.getEmail() != null && !res.getEmail().trim().isEmpty()) ? res.getEmail().trim().toLowerCase() : "res-" + res.getId();
                    if (!map.containsKey(key)) {
                        Map<String, Object> m = new HashMap<>();
                        m.put("id", res.getId());
                        m.put("fullName", res.getOwnerName() != null ? res.getOwnerName() : "Resident");
                        m.put("email", res.getEmail() != null ? res.getEmail() : "N/A");
                        m.put("communityName", res.getCommunityName() != null ? res.getCommunityName() : "N/A");
                        m.put("deletedAt", res.getDeletedAt() != null ? res.getDeletedAt().toString() : LocalDateTime.now().toString());
                        m.put("deletedBy", res.getDeletedBy() != null ? res.getDeletedBy() : "Super Admin");
                        map.put(key, m);
                    }
                });

        return new ArrayList<>(map.values());
    }

    // --- 5. RESTORE COMMUNITY ---
    @PostMapping("/bin/community/{id}/restore")
    @Transactional
    public String restoreCommunity(@PathVariable Long id) {
        String commName = null;

        Optional<Community> commOpt = communityRepository.findById(id);
        if (commOpt.isPresent()) {
            Community comm = commOpt.get();
            commName = comm.getCommunityName();
            comm.setDeleted(false);
            comm.setDeletedAt(null);
            comm.setDeletedBy(null);
            communityRepository.save(comm);
        }

        Optional<User> userOpt = userRepository.findById(id);
        if (userOpt.isPresent()) {
            User u = userOpt.get();
            if (commName == null) commName = u.getCommunityName();
            u.setDeleted(false);
            u.setDeletedAt(null);
            u.setDeletedBy(null);
            userRepository.save(u);
        }

        if (commName != null && !commName.trim().isEmpty()) {
            final String target = commName.trim();

            communityRepository.findAll().stream()
                    .filter(c -> c.getCommunityName() != null && c.getCommunityName().equalsIgnoreCase(target))
                    .forEach(c -> { c.setDeleted(false); c.setDeletedAt(null); c.setDeletedBy(null); communityRepository.save(c); });

            userRepository.findAll().stream()
                    .filter(u -> u.getCommunityName() != null && u.getCommunityName().equalsIgnoreCase(target))
                    .forEach(u -> { u.setDeleted(false); u.setDeletedAt(null); u.setDeletedBy(null); userRepository.save(u); });

            residenceRepository.findAll().stream()
                    .filter(r -> r.getCommunityName() != null && r.getCommunityName().equalsIgnoreCase(target))
                    .forEach(r -> { r.setDeleted(false); r.setDeletedAt(null); r.setDeletedBy(null); residenceRepository.save(r); });

            householdRepository.findAll().stream()
                    .filter(h -> h.getCommunityName() != null && h.getCommunityName().equalsIgnoreCase(target))
                    .forEach(h -> { h.setDeleted(false); h.setDeletedAt(null); h.setDeletedBy(null); householdRepository.save(h); });

            waterMeterRepository.findAll().stream()
                    .filter(wm -> wm.getCommunityName() != null && wm.getCommunityName().equalsIgnoreCase(target))
                    .forEach(wm -> { wm.setDeleted(false); wm.setDeletedAt(null); wm.setDeletedBy(null); waterMeterRepository.save(wm); });

            meterReadingRepository.findAll().stream()
                    .filter(mr -> mr.getCommunityName() != null && mr.getCommunityName().equalsIgnoreCase(target))
                    .forEach(mr -> { mr.setDeleted(false); mr.setDeletedAt(null); mr.setDeletedBy(null); meterReadingRepository.save(mr); });

            billRepository.findAll().stream()
                    .filter(b -> b.getCommunityName() != null && b.getCommunityName().equalsIgnoreCase(target))
                    .forEach(b -> { b.setDeleted(false); b.setDeletedAt(null); b.setDeletedBy(null); billRepository.save(b); });

            invoiceRepository.findAll().stream()
                    .filter(inv -> inv.getCommunityName() != null && inv.getCommunityName().equalsIgnoreCase(target))
                    .forEach(inv -> { inv.setDeleted(false); inv.setDeletedAt(null); inv.setDeletedBy(null); invoiceRepository.save(inv); });

            paymentRepository.findAll().stream()
                    .filter(p -> p.getCommunityName() != null && p.getCommunityName().equalsIgnoreCase(target))
                    .forEach(p -> { p.setDeleted(false); p.setDeletedAt(null); p.setDeletedBy(null); paymentRepository.save(p); });

            tariffPlanRepository.findAll().stream()
                    .filter(tp -> tp.getCommunityName() != null && tp.getCommunityName().equalsIgnoreCase(target))
                    .forEach(tp -> { tp.setDeleted(false); tp.setDeletedAt(null); tp.setDeletedBy(null); tariffPlanRepository.save(tp); });

            bulkWaterPurchaseRepository.findAll().stream()
                    .filter(bwp -> bwp.getCommunityName() != null && bwp.getCommunityName().equalsIgnoreCase(target))
                    .forEach(bwp -> { bwp.setDeleted(false); bwp.setDeletedAt(null); bwp.setDeletedBy(null); bulkWaterPurchaseRepository.save(bwp); });

            dailyWaterReadingRepository.findAll().stream()
                    .filter(dwr -> dwr.getCommunityName() != null && dwr.getCommunityName().equalsIgnoreCase(target))
                    .forEach(dwr -> { dwr.setDeleted(false); dwr.setDeletedAt(null); dwr.setDeletedBy(null); dailyWaterReadingRepository.save(dwr); });

            residentRequestRepository.findAll().stream()
                    .filter(rr -> rr.getCommunityName() != null && rr.getCommunityName().equalsIgnoreCase(target))
                    .forEach(rr -> { rr.setDeleted(false); rr.setDeletedAt(null); rr.setDeletedBy(null); residentRequestRepository.save(rr); });

            apartmentRepository.findAll().stream()
                    .filter(apt -> apt.getApartmentName() != null && apt.getApartmentName().equalsIgnoreCase(target))
                    .forEach(apt -> { apt.setDeleted(false); apt.setDeletedAt(null); apt.setDeletedBy(null); apartmentRepository.save(apt); });
        }

        return "Community and all associated records restored successfully.";
    }

    // --- 6. RESTORE RESIDENT ---
    @PostMapping("/bin/resident/{id}/restore")
    @Transactional
    public String restoreResident(@PathVariable Long id) {
        boolean found = false;
        String targetEmail = null;
        String targetName = null;
        Long targetUid = null;

        Optional<User> userOpt = userRepository.findById(id);
        if (userOpt.isPresent()) {
            User u = userOpt.get();
            u.setDeleted(false);
            u.setDeletedAt(null);
            u.setDeletedBy(null);
            userRepository.save(u);
            found = true;
            targetEmail = u.getEmail();
            targetName = u.getFullName();
            targetUid = u.getId();
        }

        Optional<ResidentRequest> requestOpt = residentRequestRepository.findById(id);
        if (requestOpt.isPresent()) {
            ResidentRequest rr = requestOpt.get();
            rr.setDeleted(false);
            rr.setDeletedAt(null);
            rr.setDeletedBy(null);
            residentRequestRepository.save(rr);
            found = true;
            if (targetEmail == null) targetEmail = rr.getEmail();
            if (targetName == null) targetName = rr.getResidentName();
        }

        Optional<WaterMeter> meterOpt = waterMeterRepository.findById(id);
        if (meterOpt.isPresent()) {
            WaterMeter wm = meterOpt.get();
            wm.setDeleted(false);
            wm.setDeletedAt(null);
            wm.setDeletedBy(null);
            waterMeterRepository.save(wm);
            found = true;
            if (targetEmail == null) targetEmail = wm.getResidentEmail();
            if (targetName == null) targetName = wm.getResidentName();
        }

        Optional<Residence> residenceOpt = residenceRepository.findById(id);
        if (residenceOpt.isPresent()) {
            Residence res = residenceOpt.get();
            res.setDeleted(false);
            res.setDeletedAt(null);
            res.setDeletedBy(null);
            residenceRepository.save(res);
            found = true;
            if (targetEmail == null) targetEmail = res.getEmail();
            if (targetName == null) targetName = res.getOwnerName();
        }

        Optional<Household> householdOpt = householdRepository.findById(id);
        if (householdOpt.isPresent()) {
            Household h = householdOpt.get();
            h.setDeleted(false);
            h.setDeletedAt(null);
            h.setDeletedBy(null);
            householdRepository.save(h);
            found = true;
            if (targetEmail == null && h.getResident() != null) targetEmail = h.getResident().getEmail();
        }

        if (!found) {
            throw new RuntimeException("Resident not found with ID: " + id);
        }

        final String email = targetEmail;
        final String name = targetName;
        final Long uid = targetUid;

        waterMeterRepository.findAll().stream()
                .filter(wm -> (uid != null && wm.getResident() != null && uid.equals(wm.getResident().getId())) ||
                              (email != null && !email.trim().isEmpty() && email.equalsIgnoreCase(wm.getResidentEmail())) ||
                              (name != null && !name.trim().isEmpty() && name.equalsIgnoreCase(wm.getResidentName())))
                .forEach(wm -> { wm.setDeleted(false); wm.setDeletedAt(null); wm.setDeletedBy(null); waterMeterRepository.save(wm); });

        billRepository.findAll().stream()
                .filter(b -> (uid != null && b.getResidentUser() != null && uid.equals(b.getResidentUser().getId())) ||
                             (email != null && !email.trim().isEmpty() && email.equalsIgnoreCase(b.getResidentEmail())) ||
                             (name != null && !name.trim().isEmpty() && name.equalsIgnoreCase(b.getResidentName())))
                .forEach(b -> { b.setDeleted(false); b.setDeletedAt(null); b.setDeletedBy(null); billRepository.save(b); });

        invoiceRepository.findAll().stream()
                .filter(inv -> (uid != null && inv.getResidentId() != null && uid.equals(inv.getResidentId())))
                .forEach(inv -> { inv.setDeleted(false); inv.setDeletedAt(null); inv.setDeletedBy(null); invoiceRepository.save(inv); });

        paymentRepository.findAll().stream()
                .filter(p -> (uid != null && p.getBill() != null && p.getBill().getResidentUser() != null && uid.equals(p.getBill().getResidentUser().getId()))
                        || (email != null && !email.trim().isEmpty() && p.getBill() != null && email.equalsIgnoreCase(p.getBill().getResidentEmail())))
                .forEach(p -> { p.setDeleted(false); p.setDeletedAt(null); p.setDeletedBy(null); paymentRepository.save(p); });

        residenceRepository.findAll().stream()
                .filter(r -> (email != null && !email.trim().isEmpty() && email.equalsIgnoreCase(r.getEmail())) ||
                             (name != null && !name.trim().isEmpty() && name.equalsIgnoreCase(r.getOwnerName())))
                .forEach(r -> { r.setDeleted(false); r.setDeletedAt(null); r.setDeletedBy(null); residenceRepository.save(r); });

        householdRepository.findAll().stream()
                .filter(h -> (uid != null && h.getResident() != null && uid.equals(h.getResident().getId())) ||
                             (email != null && !email.trim().isEmpty() && h.getResident() != null && email.equalsIgnoreCase(h.getResident().getEmail())))
                .forEach(h -> { h.setDeleted(false); h.setDeletedAt(null); h.setDeletedBy(null); householdRepository.save(h); });

        residentRequestRepository.findAll().stream()
                .filter(rr -> email != null && !email.trim().isEmpty() && email.equalsIgnoreCase(rr.getEmail()))
                .forEach(rr -> { rr.setDeleted(false); rr.setDeletedAt(null); rr.setDeletedBy(null); residentRequestRepository.save(rr); });

        return "Resident restored successfully.";
    }

    // --- 7. PERMANENT DELETE COMMUNITY ---
    @DeleteMapping("/bin/community/{id}/permanent")
    @Transactional
    public String permanentDeleteCommunity(@PathVariable Long id) {
        String commName = null;

        Optional<Community> commOpt = communityRepository.findById(id);
        if (commOpt.isPresent()) {
            commName = commOpt.get().getCommunityName();
        }

        if (commName == null) {
            Optional<User> userOpt = userRepository.findById(id);
            if (userOpt.isPresent()) commName = userOpt.get().getCommunityName();
        }

        if (commName != null && !commName.trim().isEmpty()) {
            final String target = commName.trim();

            // Dependency-order permanent hard deletion
            paymentRepository.findAll().stream()
                    .filter(p -> p.getCommunityName() != null && p.getCommunityName().equalsIgnoreCase(target))
                    .forEach(paymentRepository::delete);

            billRepository.findAll().stream()
                    .filter(b -> b.getCommunityName() != null && b.getCommunityName().equalsIgnoreCase(target))
                    .forEach(billRepository::delete);

            invoiceRepository.findAll().stream()
                    .filter(inv -> inv.getCommunityName() != null && inv.getCommunityName().equalsIgnoreCase(target))
                    .forEach(invoiceRepository::delete);

            meterReadingRepository.findAll().stream()
                    .filter(mr -> mr.getCommunityName() != null && mr.getCommunityName().equalsIgnoreCase(target))
                    .forEach(meterReadingRepository::delete);

            dailyWaterReadingRepository.findAll().stream()
                    .filter(dwr -> dwr.getCommunityName() != null && dwr.getCommunityName().equalsIgnoreCase(target))
                    .forEach(dailyWaterReadingRepository::delete);

            waterMeterRepository.findAll().stream()
                    .filter(wm -> wm.getCommunityName() != null && wm.getCommunityName().equalsIgnoreCase(target))
                    .forEach(waterMeterRepository::delete);

            householdRepository.findAll().stream()
                    .filter(h -> h.getCommunityName() != null && h.getCommunityName().equalsIgnoreCase(target))
                    .forEach(householdRepository::delete);

            residenceRepository.findAll().stream()
                    .filter(r -> r.getCommunityName() != null && r.getCommunityName().equalsIgnoreCase(target))
                    .forEach(residenceRepository::delete);

            tariffPlanRepository.findAll().stream()
                    .filter(tp -> tp.getCommunityName() != null && tp.getCommunityName().equalsIgnoreCase(target))
                    .forEach(tariffPlanRepository::delete);

            bulkWaterPurchaseRepository.findAll().stream()
                    .filter(bwp -> bwp.getCommunityName() != null && bwp.getCommunityName().equalsIgnoreCase(target))
                    .forEach(bulkWaterPurchaseRepository::delete);

            residentRequestRepository.findAll().stream()
                    .filter(rr -> rr.getCommunityName() != null && rr.getCommunityName().equalsIgnoreCase(target))
                    .forEach(residentRequestRepository::delete);

            userRepository.findAll().stream()
                    .filter(u -> u.getCommunityName() != null && u.getCommunityName().equalsIgnoreCase(target))
                    .forEach(userRepository::delete);

            communityRepository.findAll().stream()
                    .filter(c -> c.getCommunityName() != null && c.getCommunityName().equalsIgnoreCase(target))
                    .forEach(communityRepository::delete);

            apartmentRepository.findAll().stream()
                    .filter(apt -> apt.getApartmentName() != null && apt.getApartmentName().equalsIgnoreCase(target))
                    .forEach(apartmentRepository::delete);
        }

        if (commOpt.isPresent()) {
            communityRepository.delete(commOpt.get());
        }

        return "Community permanently deleted from database.";
    }

    // --- 8. PERMANENT DELETE RESIDENT ---
    @DeleteMapping("/bin/resident/{id}/permanent")
    @Transactional
    public String permanentDeleteResident(@PathVariable Long id) {
        boolean found = false;
        String targetEmail = null;
        String targetName = null;
        Long targetUid = null;

        Optional<User> userOpt = userRepository.findById(id);
        if (userOpt.isPresent()) {
            User u = userOpt.get();
            found = true;
            targetEmail = u.getEmail();
            targetName = u.getFullName();
            targetUid = u.getId();
        }

        Optional<ResidentRequest> requestOpt = residentRequestRepository.findById(id);
        if (requestOpt.isPresent()) {
            ResidentRequest rr = requestOpt.get();
            found = true;
            if (targetEmail == null) targetEmail = rr.getEmail();
            if (targetName == null) targetName = rr.getResidentName();
        }

        Optional<WaterMeter> meterOpt = waterMeterRepository.findById(id);
        if (meterOpt.isPresent()) {
            WaterMeter wm = meterOpt.get();
            found = true;
            if (targetEmail == null) targetEmail = wm.getResidentEmail();
            if (targetName == null) targetName = wm.getResidentName();
        }

        Optional<Residence> residenceOpt = residenceRepository.findById(id);
        if (residenceOpt.isPresent()) {
            Residence res = residenceOpt.get();
            found = true;
            if (targetEmail == null) targetEmail = res.getEmail();
            if (targetName == null) targetName = res.getOwnerName();
        }

        Optional<Household> householdOpt = householdRepository.findById(id);
        if (householdOpt.isPresent()) {
            Household h = householdOpt.get();
            found = true;
            if (targetEmail == null && h.getResident() != null) targetEmail = h.getResident().getEmail();
        }

        if (!found) {
            Optional<User> fallbackUserOpt = userRepository.findById(id);
            if (fallbackUserOpt.isPresent()) {
                User u = fallbackUserOpt.get();
                if (targetEmail == null) targetEmail = u.getEmail();
                if (targetName == null) targetName = u.getFullName();
                if (targetUid == null) targetUid = u.getId();
            }
        }

        final String emailVal = targetEmail != null ? targetEmail.trim() : "";
        final Long uidVal = targetUid != null ? targetUid : -1L;

        // Execute native SQL updates and deletes to bypass JPA transient object validation completely
        entityManager.createNativeQuery("UPDATE bills SET meter_reading_id = NULL WHERE id = :id OR (resident_user_id = :uid AND :uid <> -1) OR (resident_email IS NOT NULL AND lower(resident_email) = lower(:email))")
                .setParameter("id", id)
                .setParameter("uid", uidVal)
                .setParameter("email", emailVal)
                .executeUpdate();

        entityManager.createNativeQuery("UPDATE payments SET bill_id = NULL, invoice_id = NULL WHERE id = :id OR bill_id IN (SELECT id FROM bills WHERE (resident_user_id = :uid AND :uid <> -1) OR (resident_email IS NOT NULL AND lower(resident_email) = lower(:email)))")
                .setParameter("id", id)
                .setParameter("uid", uidVal)
                .setParameter("email", emailVal)
                .executeUpdate();

        entityManager.createNativeQuery("DELETE FROM meter_readings WHERE id = :id OR water_meter_id IN (SELECT id FROM water_meters WHERE (resident_user_id = :uid AND :uid <> -1) OR (resident_email IS NOT NULL AND lower(resident_email) = lower(:email)))")
                .setParameter("id", id)
                .setParameter("uid", uidVal)
                .setParameter("email", emailVal)
                .executeUpdate();

        entityManager.createNativeQuery("DELETE FROM payments WHERE id = :id OR (payer_name IS NOT NULL AND lower(payer_name) = lower(:email))")
                .setParameter("id", id)
                .setParameter("email", emailVal)
                .executeUpdate();

        entityManager.createNativeQuery("DELETE FROM bills WHERE id = :id OR (resident_user_id = :uid AND :uid <> -1) OR (resident_email IS NOT NULL AND lower(resident_email) = lower(:email))")
                .setParameter("id", id)
                .setParameter("uid", uidVal)
                .setParameter("email", emailVal)
                .executeUpdate();

        entityManager.createNativeQuery("DELETE FROM invoices WHERE id = :id OR (resident_id = :uid AND :uid <> -1)")
                .setParameter("id", id)
                .setParameter("uid", uidVal)
                .executeUpdate();

        entityManager.createNativeQuery("DELETE FROM water_meters WHERE id = :id OR (resident_user_id = :uid AND :uid <> -1) OR (resident_email IS NOT NULL AND lower(resident_email) = lower(:email))")
                .setParameter("id", id)
                .setParameter("uid", uidVal)
                .setParameter("email", emailVal)
                .executeUpdate();

        entityManager.createNativeQuery("DELETE FROM residences WHERE id = :id OR (email IS NOT NULL AND lower(email) = lower(:email))")
                .setParameter("id", id)
                .setParameter("email", emailVal)
                .executeUpdate();

        entityManager.createNativeQuery("DELETE FROM households WHERE id = :id OR (resident_id = :uid AND :uid <> -1)")
                .setParameter("id", id)
                .setParameter("uid", uidVal)
                .executeUpdate();

        entityManager.createNativeQuery("DELETE FROM resident_requests WHERE id = :id OR (email IS NOT NULL AND lower(email) = lower(:email))")
                .setParameter("id", id)
                .setParameter("email", emailVal)
                .executeUpdate();

        entityManager.createNativeQuery("DELETE FROM notifications WHERE user_id = :id OR (user_id = :uid AND :uid <> -1)")
                .setParameter("id", id)
                .setParameter("uid", uidVal)
                .executeUpdate();

        entityManager.createNativeQuery("UPDATE communities SET admin_id = NULL WHERE admin_id = :id OR (admin_id = :uid AND :uid <> -1)")
                .setParameter("id", id)
                .setParameter("uid", uidVal)
                .executeUpdate();

        entityManager.createNativeQuery("DELETE FROM users WHERE id = :id OR (id = :uid AND :uid <> -1) OR (email IS NOT NULL AND lower(email) = lower(:email))")
                .setParameter("id", id)
                .setParameter("uid", uidVal)
                .setParameter("email", emailVal)
                .executeUpdate();

        return "Resident permanently deleted from database.";
    }
}