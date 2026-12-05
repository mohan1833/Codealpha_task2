package com.watermanagement.backend.controller;

import com.watermanagement.backend.entity.*;
import com.watermanagement.backend.repository.*;
import com.watermanagement.backend.service.EmailService;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/recycle-bin")
@CrossOrigin(origins = "http://localhost:5173")
public class RecycleBinController {

    @PersistenceContext
    private EntityManager entityManager;

    private final CommunityRepository communityRepository;
    private final UserRepository userRepository;
    private final ResidenceRepository residenceRepository;
    private final HouseholdRepository householdRepository;
    private final WaterMeterRepository waterMeterRepository;
    private final MeterReadingRepository meterReadingRepository;
    private final BillRepository billRepository;
    private final InvoiceRepository invoiceRepository;
    private final PaymentRepository paymentRepository;
    private final TariffPlanRepository tariffPlanRepository;
    private final BulkWaterPurchaseRepository bulkWaterPurchaseRepository;
    private final DailyWaterReadingRepository dailyWaterReadingRepository;
    private final ResidentRequestRepository residentRequestRepository;
    private final ApartmentRepository apartmentRepository;
    private final EmailService emailService;

    public RecycleBinController(
            CommunityRepository communityRepository,
            UserRepository userRepository,
            ResidenceRepository residenceRepository,
            HouseholdRepository householdRepository,
            WaterMeterRepository waterMeterRepository,
            MeterReadingRepository meterReadingRepository,
            BillRepository billRepository,
            InvoiceRepository invoiceRepository,
            PaymentRepository paymentRepository,
            TariffPlanRepository tariffPlanRepository,
            BulkWaterPurchaseRepository bulkWaterPurchaseRepository,
            DailyWaterReadingRepository dailyWaterReadingRepository,
            ResidentRequestRepository residentRequestRepository,
            ApartmentRepository apartmentRepository,
            EmailService emailService) {
        this.communityRepository = communityRepository;
        this.userRepository = userRepository;
        this.residenceRepository = residenceRepository;
        this.householdRepository = householdRepository;
        this.waterMeterRepository = waterMeterRepository;
        this.meterReadingRepository = meterReadingRepository;
        this.billRepository = billRepository;
        this.invoiceRepository = invoiceRepository;
        this.paymentRepository = paymentRepository;
        this.tariffPlanRepository = tariffPlanRepository;
        this.bulkWaterPurchaseRepository = bulkWaterPurchaseRepository;
        this.dailyWaterReadingRepository = dailyWaterReadingRepository;
        this.residentRequestRepository = residentRequestRepository;
        this.apartmentRepository = apartmentRepository;
        this.emailService = emailService;
    }

    // --- 1. GET ALL RECYCLE BIN DELETED ITEMS ---
    @GetMapping
    public Map<String, Object> getRecycleBinContent() {
        List<Map<String, Object>> deletedCommunities = communityRepository.findByDeletedTrue().stream().map(c -> {
            Map<String, Object> map = new HashMap<>();
            map.put("id", c.getId());
            map.put("type", "COMMUNITY");
            map.put("name", c.getCommunityName());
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

        List<Map<String, Object>> deletedResidents = userRepository.findByRoleAndDeletedTrue(Role.RESIDENT).stream().map(u -> {
            Map<String, Object> map = new HashMap<>();
            map.put("id", u.getId());
            map.put("type", "RESIDENT");
            map.put("name", u.getFullName());
            map.put("fullName", u.getFullName());
            map.put("email", u.getEmail());
            map.put("communityName", u.getCommunityName());
            map.put("deletedAt", u.getDeletedAt());
            map.put("deletedBy", u.getDeletedBy() != null ? u.getDeletedBy() : "Super Admin");
            return map;
        }).collect(Collectors.toList());

        Map<String, Object> result = new HashMap<>();
        result.put("communities", deletedCommunities);
        result.put("residents", deletedResidents);
        result.put("totalCount", deletedCommunities.size() + deletedResidents.size());
        return result;
    }

    // --- 2. RESTORE GENERIC / BY ID & TYPE ---
    @PostMapping("/{id}/restore")
    @Transactional
    public ResponseEntity<String> restoreItem(
            @PathVariable Long id,
            @RequestParam(required = false) String type) {

        if ("RESIDENT".equalsIgnoreCase(type)) {
            return ResponseEntity.ok(restoreResidentInternal(id));
        } else if ("COMMUNITY".equalsIgnoreCase(type)) {
            return ResponseEntity.ok(restoreCommunityInternal(id));
        }

        // Auto-detect type by checking Community DB then User DB
        if (communityRepository.existsById(id)) {
            return ResponseEntity.ok(restoreCommunityInternal(id));
        } else if (userRepository.existsById(id)) {
            return ResponseEntity.ok(restoreResidentInternal(id));
        } else {
            return ResponseEntity.badRequest().body("Record not found in Recycle Bin with ID: " + id);
        }
    }

    @PostMapping("/community/{id}/restore")
    @Transactional
    public ResponseEntity<String> restoreCommunity(@PathVariable Long id) {
        return ResponseEntity.ok(restoreCommunityInternal(id));
    }

    @PostMapping("/resident/{id}/restore")
    @Transactional
    public ResponseEntity<String> restoreResident(@PathVariable Long id) {
        return ResponseEntity.ok(restoreResidentInternal(id));
    }

    // --- 3. PERMANENT DELETE GENERIC / BY ID & TYPE ---
    @DeleteMapping("/{id}/permanent")
    @Transactional
    public ResponseEntity<String> permanentDeleteItem(
            @PathVariable Long id,
            @RequestParam(required = false) String type) {

        if ("RESIDENT".equalsIgnoreCase(type)) {
            return ResponseEntity.ok(permanentDeleteResidentInternal(id));
        } else if ("COMMUNITY".equalsIgnoreCase(type)) {
            return ResponseEntity.ok(permanentDeleteCommunityInternal(id));
        }

        if (communityRepository.existsById(id)) {
            return ResponseEntity.ok(permanentDeleteCommunityInternal(id));
        } else if (userRepository.existsById(id)) {
            return ResponseEntity.ok(permanentDeleteResidentInternal(id));
        } else {
            return ResponseEntity.badRequest().body("Record not found in Recycle Bin with ID: " + id);
        }
    }

    @DeleteMapping("/community/{id}/permanent")
    @Transactional
    public ResponseEntity<String> permanentDeleteCommunity(@PathVariable Long id) {
        return ResponseEntity.ok(permanentDeleteCommunityInternal(id));
    }

    @DeleteMapping("/resident/{id}/permanent")
    @Transactional
    public ResponseEntity<String> permanentDeleteResident(@PathVariable Long id) {
        return ResponseEntity.ok(permanentDeleteResidentInternal(id));
    }

    // --- 4. EMPTY RECYCLE BIN ---
    @DeleteMapping("/empty")
    @Transactional
    public ResponseEntity<String> emptyRecycleBin() {
        List<Community> deletedComm = communityRepository.findByDeletedTrue();
        for (Community c : deletedComm) {
            permanentDeleteCommunityInternal(c.getId());
        }

        List<User> deletedRes = userRepository.findByRoleAndDeletedTrue(Role.RESIDENT);
        for (User u : deletedRes) {
            permanentDeleteResidentInternal(u.getId());
        }

        return ResponseEntity.ok("Recycle Bin emptied successfully. All soft-deleted records permanently removed.");
    }

    // --- INTERNAL HELPERS ---
    private String restoreCommunityInternal(Long id) {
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

    private String restoreResidentInternal(Long id) {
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
            throw new RuntimeException("Resident not found with ID: " + id);
        }

        final String email = targetEmail;
        final String name = targetName;
        final Long uid = targetUid;

        userRepository.findAll().stream()
                .filter(u -> (uid != null && uid.equals(u.getId())) ||
                             (u.getId().equals(id)) ||
                             (email != null && !email.trim().isEmpty() && email.equalsIgnoreCase(u.getEmail())) ||
                             (name != null && !name.trim().isEmpty() && name.equalsIgnoreCase(u.getFullName())))
                .forEach(u -> {
                    u.setDeleted(false);
                    u.setDeletedAt(null);
                    u.setDeletedBy(null);
                    userRepository.save(u);
                });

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

    private String permanentDeleteCommunityInternal(Long id) {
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

    private String permanentDeleteResidentInternal(Long id) {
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
