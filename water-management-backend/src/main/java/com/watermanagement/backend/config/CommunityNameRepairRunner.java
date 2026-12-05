package com.watermanagement.backend.config;

import com.watermanagement.backend.entity.*;
import com.watermanagement.backend.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Component
public class CommunityNameRepairRunner implements CommandLineRunner {

    private final CommunityRepository communityRepository;
    private final UserRepository userRepository;
    private final ResidentRequestRepository residentRequestRepository;
    private final WaterMeterRepository waterMeterRepository;
    private final ResidenceRepository residenceRepository;
    private final HouseholdRepository householdRepository;
    private final BillRepository billRepository;
    private final PaymentRepository paymentRepository;
    private final InvoiceRepository invoiceRepository;
    private final TariffPlanRepository tariffPlanRepository;

    public CommunityNameRepairRunner(
            CommunityRepository communityRepository,
            UserRepository userRepository,
            ResidentRequestRepository residentRequestRepository,
            WaterMeterRepository waterMeterRepository,
            ResidenceRepository residenceRepository,
            HouseholdRepository householdRepository,
            BillRepository billRepository,
            PaymentRepository paymentRepository,
            InvoiceRepository invoiceRepository,
            TariffPlanRepository tariffPlanRepository) {
        this.communityRepository = communityRepository;
        this.userRepository = userRepository;
        this.residentRequestRepository = residentRequestRepository;
        this.waterMeterRepository = waterMeterRepository;
        this.residenceRepository = residenceRepository;
        this.householdRepository = householdRepository;
        this.billRepository = billRepository;
        this.paymentRepository = paymentRepository;
        this.invoiceRepository = invoiceRepository;
        this.tariffPlanRepository = tariffPlanRepository;
    }

    @Override
    @Transactional
    public void run(String... args) throws Exception {
        repairCommunityData();
    }

    public void repairCommunityData() {
        // 1. Identify target community name
        String targetCommunityName = null;

        List<Community> communities = communityRepository.findByDeletedFalse();
        if (!communities.isEmpty()) {
            targetCommunityName = communities.get(0).getCommunityName();
        }

        if (targetCommunityName == null || targetCommunityName.trim().isEmpty()) {
            List<User> admins = userRepository.findByRoleAndStatusAndDeletedFalse(Role.COMMUNITY_ADMIN, UserStatus.APPROVED);
            if (!admins.isEmpty() && admins.get(0).getCommunityName() != null) {
                targetCommunityName = admins.get(0).getCommunityName();
            }
        }

        if (targetCommunityName == null || targetCommunityName.trim().isEmpty()) {
            return; // No community created yet
        }

        final String activeComm = targetCommunityName.trim();

        // Helper function to check if a community string is a dummy/fallback string
        java.util.function.Predicate<String> isDummyComm = (comm) -> 
            comm == null || comm.trim().isEmpty() ||
            "A1".equalsIgnoreCase(comm.trim()) ||
            "DEFAULT_COMMUNITY".equalsIgnoreCase(comm.trim()) ||
            "Apartment".equalsIgnoreCase(comm.trim()) ||
            "Apartment Community".equalsIgnoreCase(comm.trim());

        // 2. Repair Users
        for (User u : userRepository.findAll()) {
            if (isDummyComm.test(u.getCommunityName())) {
                u.setCommunityName(activeComm);
                userRepository.save(u);
            }
        }

        // 3. Repair ResidentRequests
        for (ResidentRequest rr : residentRequestRepository.findAll()) {
            if (isDummyComm.test(rr.getCommunityName())) {
                rr.setCommunityName(activeComm);
                residentRequestRepository.save(rr);
            }
        }

        // 4. Repair WaterMeters
        for (WaterMeter wm : waterMeterRepository.findAll()) {
            if (isDummyComm.test(wm.getCommunityName())) {
                wm.setCommunityName(activeComm);
                waterMeterRepository.save(wm);
            }
        }

        // 5. Repair Residences
        for (Residence res : residenceRepository.findAll()) {
            if (isDummyComm.test(res.getCommunityName())) {
                res.setCommunityName(activeComm);
                residenceRepository.save(res);
            }
        }

        // 6. Repair Households
        for (Household h : householdRepository.findAll()) {
            if (isDummyComm.test(h.getCommunityName())) {
                h.setCommunityName(activeComm);
                householdRepository.save(h);
            }
        }

        // 7. Repair Bills
        for (Bill b : billRepository.findAll()) {
            boolean updated = false;
            if (isDummyComm.test(b.getCommunityName())) {
                b.setCommunityName(activeComm);
                updated = true;
            }
            // Repair resident name if it's numeric (e.g. flat number "1") or missing
            if (b.getResidentEmail() != null && !b.getResidentEmail().trim().isEmpty()) {
                String email = b.getResidentEmail().trim();
                Optional<User> uOpt = userRepository.findByEmailIgnoreCase(email);
                if (uOpt.isPresent()) {
                    User u = uOpt.get();
                    if (b.getResidentUser() == null) {
                        b.setResidentUser(u);
                        updated = true;
                    }
                    if (b.getResidentName() == null || b.getResidentName().trim().isEmpty() || isNumeric(b.getResidentName())) {
                        if (u.getFullName() != null && !u.getFullName().trim().isEmpty()) {
                            b.setResidentName(u.getFullName());
                            updated = true;
                        }
                    }
                }
            }
            if (updated) {
                billRepository.save(b);
            }
        }

        // 7.1 Deduplicate existing bills and payments for same resident / flat / water meter in same month/year
        List<Bill> activeBills = billRepository.findByDeletedFalse();
        java.util.Map<String, List<Bill>> billGroups = new java.util.HashMap<>();
        for (Bill b : activeBills) {
            String comm = (b.getCommunityName() != null && !isDummyComm.test(b.getCommunityName()))
                    ? b.getCommunityName().trim().toLowerCase() : activeComm.toLowerCase();

            String flatNo = null;
            if (b.getResidence() != null && b.getResidence().getResidenceNo() != null) {
                flatNo = b.getResidence().getResidenceNo().trim().toLowerCase();
            }
            if (flatNo == null && b.getResidentName() != null) {
                java.util.regex.Matcher m = java.util.regex.Pattern.compile("(\\d+)").matcher(b.getResidentName());
                if (m.find()) {
                    flatNo = m.group(1);
                }
            }
            if (flatNo == null && b.getResidentEmail() != null && !b.getResidentEmail().trim().isEmpty()) {
                String email = b.getResidentEmail().trim();
                Optional<User> uOpt = userRepository.findByEmailIgnoreCase(email);
                if (uOpt.isPresent()) {
                    List<Residence> resList = residenceRepository.findAll();
                    for (Residence r : resList) {
                        if (r.getEmail() != null && r.getEmail().equalsIgnoreCase(email) && r.getResidenceNo() != null) {
                            flatNo = r.getResidenceNo().trim().toLowerCase();
                            break;
                        }
                    }
                }
            }
            if (flatNo == null) {
                flatNo = (b.getResidentEmail() != null && !b.getResidentEmail().trim().isEmpty())
                        ? b.getResidentEmail().trim().toLowerCase()
                        : (b.getResidentName() != null ? b.getResidentName().trim().toLowerCase() : "bill-" + b.getId());
            }

            java.time.LocalDate bDate = b.getBillDate() != null ? b.getBillDate() :
                    (b.getMeterReading() != null && b.getMeterReading().getReadingDate() != null ? b.getMeterReading().getReadingDate() : java.time.LocalDate.now());
            String groupKey = comm + "-flat-" + flatNo + "-" + bDate.getYear() + "-" + bDate.getMonthValue();
            billGroups.computeIfAbsent(groupKey, k -> new java.util.ArrayList<>()).add(b);
        }

        for (List<Bill> group : billGroups.values()) {
            if (group.size() > 1) {
                // Keep the highest amount PAID bill if available, or the bill with the highest total amount / ID
                Bill keepBill = group.stream()
                        .filter(b -> b.getStatus() == BillStatus.PAID)
                        .max(java.util.Comparator.comparingDouble((Bill b) -> b.getTotalAmount() != null ? b.getTotalAmount() : 0.0)
                                .thenComparingLong(Bill::getId))
                        .orElseGet(() -> group.stream().max(java.util.Comparator.comparingLong(Bill::getId)).get());

                for (Bill b : group) {
                    if (!b.getId().equals(keepBill.getId())) {
                        b.setDeleted(true);
                        b.setDeletedAt(java.time.LocalDateTime.now());
                        b.setDeletedBy("System Deduplication");
                        billRepository.save(b);

                        // Also mark duplicate payments for this deleted bill as deleted
                        List<Payment> payments = paymentRepository.findAll();
                        for (Payment p : payments) {
                            if (p.getBill() != null && p.getBill().getId().equals(b.getId())) {
                                p.setDeleted(true);
                                p.setDeletedAt(java.time.LocalDateTime.now());
                                p.setDeletedBy("System Deduplication");
                                paymentRepository.save(p);
                            }
                        }
                    }
                }
            }
        }

        // 8. Repair Payments
        for (Payment p : paymentRepository.findAll()) {
            boolean updated = false;
            if (isDummyComm.test(p.getCommunityName())) {
                if (p.getBill() != null && !isDummyComm.test(p.getBill().getCommunityName())) {
                    p.setCommunityName(p.getBill().getCommunityName());
                } else {
                    p.setCommunityName(activeComm);
                }
                updated = true;
            }
            // Repair resident name if numeric (e.g. "1") or missing
            String email = (p.getBill() != null) ? p.getBill().getResidentEmail() : null;
            if (email != null && !email.trim().isEmpty()) {
                Optional<User> uOpt = userRepository.findByEmailIgnoreCase(email.trim());
                if (uOpt.isPresent()) {
                    User u = uOpt.get();
                    if (p.getPayerName() == null || p.getPayerName().trim().isEmpty() || isNumeric(p.getPayerName())) {
                        if (u.getFullName() != null && !u.getFullName().trim().isEmpty()) {
                            p.setPayerName(u.getFullName());
                            updated = true;
                        }
                    }
                }
            }
            if (updated) {
                paymentRepository.save(p);
            }
        }

        // 9. Repair Invoices
        for (Invoice inv : invoiceRepository.findAll()) {
            if (isDummyComm.test(inv.getCommunityName())) {
                inv.setCommunityName(activeComm);
                invoiceRepository.save(inv);
            }
        }

        // 10. Repair TariffPlans
        for (TariffPlan tp : tariffPlanRepository.findAll()) {
            if (isDummyComm.test(tp.getCommunityName())) {
                tp.setCommunityName(activeComm);
                tariffPlanRepository.save(tp);
            }
        }
    }

    private boolean isNumeric(String str) {
        if (str == null || str.trim().isEmpty()) return false;
        return str.trim().matches("\\d+");
    }
}
