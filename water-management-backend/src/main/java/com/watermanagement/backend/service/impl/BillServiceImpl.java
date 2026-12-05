package com.watermanagement.backend.service.impl;

import com.watermanagement.backend.dto.BillRequest;
import com.watermanagement.backend.dto.BillResponse;
import com.watermanagement.backend.entity.*;
import com.watermanagement.backend.repository.BillRepository;
import com.watermanagement.backend.repository.HouseholdRepository;
import com.watermanagement.backend.repository.MeterReadingRepository;
import com.watermanagement.backend.repository.TariffPlanRepository;
import com.watermanagement.backend.security.SecurityUtils;
import com.watermanagement.backend.service.BillService;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class BillServiceImpl implements BillService {

    private final BillRepository billRepository;
    private final MeterReadingRepository meterReadingRepository;
    private final TariffPlanRepository tariffPlanRepository;
    private final HouseholdRepository householdRepository;
    private final SecurityUtils securityUtils;
    private final com.watermanagement.backend.service.EmailService emailService;

    public BillServiceImpl(BillRepository billRepository,
            MeterReadingRepository meterReadingRepository,
            TariffPlanRepository tariffPlanRepository,
            HouseholdRepository householdRepository,
            SecurityUtils securityUtils,
            com.watermanagement.backend.service.EmailService emailService) {

        this.billRepository = billRepository;
        this.meterReadingRepository = meterReadingRepository;
        this.tariffPlanRepository = tariffPlanRepository;
        this.householdRepository = householdRepository;
        this.securityUtils = securityUtils;
        this.emailService = emailService;
    }

    @Override
    public BillResponse generateBill(BillRequest request) {
        if (request == null || request.getMeterReadingId() == null) {
            throw new RuntimeException("Meter Reading ID is required.");
        }

        User currentUser = securityUtils.getAuthenticatedUser();

        MeterReading meterReading = meterReadingRepository.findById(request.getMeterReadingId())
                .orElseThrow(() -> new RuntimeException("Meter Reading not found with ID: " + request.getMeterReadingId()));

        String commName = (currentUser != null && currentUser.getRole() != Role.SUPER_ADMIN
                && currentUser.getCommunityName() != null && !currentUser.getCommunityName().trim().isEmpty())
                        ? currentUser.getCommunityName()
                        : ((meterReading.getWaterMeter() != null && meterReading.getWaterMeter().getResidence() != null)
                                ? meterReading.getWaterMeter().getResidence().getCommunityName()
                                : (meterReading.getWaterMeter() != null ? meterReading.getWaterMeter().getCommunityName() : meterReading.getCommunityName()));

        if (currentUser != null && currentUser.getRole() != Role.SUPER_ADMIN && currentUser.getCommunityName() != null) {
            String userComm = currentUser.getCommunityName().trim();
            if (meterReading.getCommunityName() != null && !userComm.equalsIgnoreCase(meterReading.getCommunityName().trim())) {
                throw new RuntimeException("Unauthorized: Meter reading belongs to another community.");
            }
            if (meterReading.getWaterMeter() != null && meterReading.getWaterMeter().getCommunityName() != null) {
                if (!userComm.equalsIgnoreCase(meterReading.getWaterMeter().getCommunityName().trim())) {
                    throw new RuntimeException("Unauthorized: Water meter belongs to another community.");
                }
            }
        }

        TariffPlan tariffPlan = null;
        if (request.getTariffPlanId() != null) {
            tariffPlan = tariffPlanRepository.findById(request.getTariffPlanId()).orElse(null);
            if (tariffPlan != null && currentUser != null && currentUser.getRole() != Role.SUPER_ADMIN && currentUser.getCommunityName() != null) {
                if (tariffPlan.getCommunityName() != null && !currentUser.getCommunityName().equalsIgnoreCase(tariffPlan.getCommunityName())) {
                    tariffPlan = null; // Ignore cross-community tariff plan ID
                }
            }
        }

        if (tariffPlan == null && commName != null && !commName.trim().isEmpty()) {
            tariffPlan = tariffPlanRepository.findFirstByCommunityNameIgnoreCaseAndIsActiveTrueOrderByIdDesc(commName)
                    .orElseGet(() -> tariffPlanRepository.findFirstByCommunityNameAndIsActiveTrueOrderByIdDesc(commName).orElse(null));
        }

        if (tariffPlan == null) {
            tariffPlan = tariffPlanRepository.findFirstByIsActiveTrueOrderByIdDesc().orElse(null);
        }

        if (tariffPlan == null || Boolean.FALSE.equals(tariffPlan.getIsActive())) {
            throw new RuntimeException("No active tariff configured for this community.");
        }

        WaterMeter waterMeter = meterReading.getWaterMeter();
        String meterNo = waterMeter != null ? waterMeter.getMeterNumber() : null;
        Residence residence = waterMeter != null ? waterMeter.getResidence() : null;
        User residentUser = waterMeter != null ? waterMeter.getResident() : null;
        String resName = residentUser != null ? residentUser.getFullName() : (waterMeter != null ? waterMeter.getResidentName() : (residence != null ? residence.getOwnerName() : null));
        String resEmail = residentUser != null ? residentUser.getEmail() : (waterMeter != null ? waterMeter.getResidentEmail() : (residence != null ? residence.getEmail() : null));
        String residenceNo = residence != null ? residence.getResidenceNo() : null;
        Household household = meterNo != null ? householdRepository.findByWaterMeterNumberIgnoreCase(meterNo.trim()).orElse(null) : null;
        String houseNo = household != null ? household.getHouseNumber() : residenceNo;

        LocalDate readingDate = meterReading.getReadingDate() != null ? meterReading.getReadingDate() : LocalDate.now();
        int targetYear = readingDate.getYear();
        int targetMonth = readingDate.getMonthValue();
        String targetMonthName = readingDate.getMonth().name();

        java.util.Optional<Bill> existingBillOpt = billRepository.findByMeterReadingId(request.getMeterReadingId());

        if (existingBillOpt.isEmpty()) {
            List<Bill> nonDeletedBills = billRepository.findByDeletedFalse();
            for (Bill b : nonDeletedBills) {
                LocalDate bDate = b.getBillDate();
                if (bDate == null && b.getMeterReading() != null) {
                    bDate = b.getMeterReading().getReadingDate();
                }

                boolean isYearMatch = (bDate != null && bDate.getYear() == targetYear) ||
                        (b.getMeterReading() != null && b.getMeterReading().getYear() != null && b.getMeterReading().getYear() == targetYear);
                boolean isMonthMatch = (bDate != null && bDate.getMonthValue() == targetMonth) ||
                        (b.getMeterReading() != null && b.getMeterReading().getMonth() != null &&
                         (b.getMeterReading().getMonth().equalsIgnoreCase(targetMonthName) ||
                          b.getMeterReading().getMonth().equalsIgnoreCase(String.valueOf(targetMonth))));

                boolean isDateMatch = isYearMatch && isMonthMatch;

                if (isDateMatch) {
                    boolean isMeterMatch = (meterNo != null && !meterNo.trim().isEmpty() && (
                            (b.getMeterReading() != null && b.getMeterReading().getWaterMeter() != null && meterNo.equalsIgnoreCase(b.getMeterReading().getWaterMeter().getMeterNumber())) ||
                            (b.getBillNumber() != null && b.getBillNumber().equalsIgnoreCase(meterNo))
                    ));

                    boolean isUserMatch = (residentUser != null && b.getResidentUser() != null && residentUser.getId().equals(b.getResidentUser().getId()));

                    boolean isEmailMatch = (resEmail != null && !resEmail.trim().isEmpty() && b.getResidentEmail() != null &&
                            resEmail.trim().equalsIgnoreCase(b.getResidentEmail().trim()));

                    boolean isNameMatch = (resName != null && !resName.trim().isEmpty() && b.getResidentName() != null && (
                            resName.trim().equalsIgnoreCase(b.getResidentName().trim()) ||
                            b.getResidentName().toLowerCase().contains(resName.trim().toLowerCase()) ||
                            resName.toLowerCase().contains(b.getResidentName().trim().toLowerCase())
                    ));

                    boolean isResidenceMatch = (residence != null && b.getResidence() != null && residence.getId().equals(b.getResidence().getId()));

                    boolean isHouseNoMatch = (houseNo != null && !houseNo.trim().isEmpty() && (
                            (b.getResidence() != null && b.getResidence().getResidenceNo() != null && houseNo.equalsIgnoreCase(b.getResidence().getResidenceNo())) ||
                            (b.getResidentName() != null && b.getResidentName().toLowerCase().contains(houseNo.trim().toLowerCase())) ||
                            (b.getCommunityName() != null && b.getCommunityName().toLowerCase().contains(houseNo.trim().toLowerCase()))
                    ));

                    if (isMeterMatch || isUserMatch || isEmailMatch || isNameMatch || isResidenceMatch || isHouseNoMatch) {
                        existingBillOpt = java.util.Optional.of(b);
                        break;
                    }
                }
            }
        }

        if (existingBillOpt.isPresent()) {
            Bill existingBill = existingBillOpt.get();
            String nameOrMeter = existingBill.getResidentName() != null ? existingBill.getResidentName() : (resName != null ? resName : (meterNo != null ? meterNo : "this resident"));
            throw new RuntimeException("A bill for " + nameOrMeter + " has already been generated for "
                    + targetMonthName + " " + targetYear + " (Bill #" + existingBill.getBillNumber() + ", Status: " + existingBill.getStatus() + "). Duplicate bill generation for the same billing cycle is not allowed.");
        }

        Bill bill = existingBillOpt.orElseGet(Bill::new);

        if (bill.getId() == null) {
            bill.setBillNumber("BILL-" + System.currentTimeMillis());
        }
        bill.setBillDate(readingDate);
        bill.setDueDate(readingDate.plusDays(15));

        double unitsConsumed = (meterReading.getUnitsConsumed() != null) ? meterReading.getUnitsConsumed() : 0.0;
        double fixedCharge = (tariffPlan.getFixedCharge() != null) ? tariffPlan.getFixedCharge() : 0.0;
        double waterCharge = 0.0;

        List<TariffTier> tiers = tariffPlan.getTiers();
        if (tiers != null && !tiers.isEmpty()) {
            tiers.sort(java.util.Comparator.comparingInt(t -> t.getTierOrder() != null ? t.getTierOrder() : 0));
            for (TariffTier tier : tiers) {
                double min = (tier.getMinUnits() != null) ? tier.getMinUnits() : 0.0;
                Double max = tier.getMaxUnits();
                double rate = (tier.getRatePerUnit() != null) ? tier.getRatePerUnit() : 0.0;

                if (unitsConsumed > min) {
                    double unitsInTier;
                    if (max == null || max <= 0) {
                        unitsInTier = unitsConsumed - min;
                    } else {
                        unitsInTier = Math.min(unitsConsumed, max) - min;
                    }
                    if (unitsInTier > 0) {
                        waterCharge += unitsInTier * rate;
                    }
                }
            }
        } else if (tariffPlan.getPricePerUnit() != null) {
            waterCharge = unitsConsumed * tariffPlan.getPricePerUnit();
        } else {
            throw new RuntimeException("No active tariff configured for this community.");
        }

        waterCharge = Math.round(waterCharge * 100.0) / 100.0;
        double totalAmount = Math.round((waterCharge + fixedCharge) * 100.0) / 100.0;
        double effectiveRate = (unitsConsumed > 0) ? Math.round((waterCharge / unitsConsumed) * 100.0) / 100.0 : (tariffPlan.getPricePerUnit() != null ? tariffPlan.getPricePerUnit() : 0.0);

        bill.setUnitsConsumed(unitsConsumed);
        bill.setRatePerUnit(effectiveRate);
        bill.setFixedCharge(fixedCharge);
        bill.setWaterCharge(waterCharge);
        bill.setTotalAmount(totalAmount);
        if (bill.getStatus() == null) {
            bill.setStatus(BillStatus.PENDING);
        }
        bill.setMeterReading(meterReading);

        if (meterReading.getWaterMeter() != null) {
            WaterMeter meter = meterReading.getWaterMeter();
            bill.setResidence(meter.getResidence());
            
            if (meter.getResident() != null) {
                bill.setResidentUser(meter.getResident());
                bill.setResidentName(meter.getResident().getFullName());
                bill.setResidentEmail(meter.getResident().getEmail());
            }
            if (bill.getResidentName() == null || bill.getResidentName().trim().isEmpty()) {
                bill.setResidentName(meter.getResidentName());
            }
            if (bill.getResidentEmail() == null || bill.getResidentEmail().trim().isEmpty()) {
                bill.setResidentEmail(meter.getResidentEmail());
            }

            if (meter.getMeterNumber() != null) {
                Household hh = householdRepository.findByWaterMeterNumberIgnoreCase(meter.getMeterNumber().trim()).orElse(null);
                if (hh != null && hh.getResident() != null) {
                    User resUser = hh.getResident();
                    if (bill.getResidentUser() == null) {
                        bill.setResidentUser(resUser);
                    }
                    if (bill.getResidentName() == null || bill.getResidentName().trim().isEmpty()) {
                        bill.setResidentName(resUser.getFullName());
                    }
                    if (bill.getResidentEmail() == null || bill.getResidentEmail().trim().isEmpty()) {
                        bill.setResidentEmail(resUser.getEmail());
                    }
                }
            }

            if (meter.getResidence() != null) {
                if (bill.getResidentName() == null || bill.getResidentName().trim().isEmpty()) {
                    bill.setResidentName(meter.getResidence().getOwnerName());
                }
                if (bill.getResidentEmail() == null || bill.getResidentEmail().trim().isEmpty()) {
                    bill.setResidentEmail(meter.getResidence().getEmail());
                }
            }
        }

        bill.setTariffPlan(tariffPlan);
        String finalCommName = (meterReading.getWaterMeter() != null && meterReading.getWaterMeter().getCommunityName() != null && !"A1".equalsIgnoreCase(meterReading.getWaterMeter().getCommunityName().trim())) ?
                meterReading.getWaterMeter().getCommunityName() : commName;

        if (finalCommName == null || finalCommName.trim().isEmpty() || "A1".equalsIgnoreCase(finalCommName.trim()) || "DEFAULT_COMMUNITY".equalsIgnoreCase(finalCommName.trim()) || "Apartment".equalsIgnoreCase(finalCommName.trim())) {
            if (currentUser != null && currentUser.getCommunityName() != null && !currentUser.getCommunityName().trim().isEmpty()) {
                finalCommName = currentUser.getCommunityName().trim();
            } else if (meterReading.getCommunityName() != null && !"A1".equalsIgnoreCase(meterReading.getCommunityName().trim())) {
                finalCommName = meterReading.getCommunityName().trim();
            }
        }
        bill.setCommunityName(finalCommName);

        Bill savedBill = billRepository.save(bill);

        if (savedBill.getResidentEmail() != null && !savedBill.getResidentEmail().trim().isEmpty()) {
            emailService.sendBillGeneratedEmail(
                    savedBill.getResidentEmail(),
                    savedBill.getResidentName(),
                    savedBill.getCommunityName(),
                    savedBill.getBillNumber(),
                    savedBill.getBillDate() != null ? savedBill.getBillDate().toString() : "N/A",
                    savedBill.getDueDate() != null ? savedBill.getDueDate().toString() : "N/A",
                    savedBill.getUnitsConsumed(),
                    savedBill.getRatePerUnit(),
                    savedBill.getFixedCharge(),
                    savedBill.getWaterCharge(),
                    savedBill.getTotalAmount(),
                    savedBill.getStatus() != null ? savedBill.getStatus().name() : "PENDING"
            );
        } else {
            System.err.println("Cannot send bill generated email for bill " + savedBill.getBillNumber() + ": Resident email is missing.");
        }

        return map(savedBill);
    }

    @Override
    public List<BillResponse> getAllBills() {
        User currentUser = securityUtils.getAuthenticatedUser();
        if (currentUser == null) {
            return java.util.Collections.emptyList();
        }

        if (currentUser.getRole() == Role.SUPER_ADMIN) {
            return billRepository.findAll().stream().map(this::map).collect(Collectors.toList());
        }

        if (currentUser.getRole() == Role.RESIDENT) {
            String email = currentUser.getEmail() != null ? currentUser.getEmail().trim() : "";
            String fullName = currentUser.getFullName() != null ? currentUser.getFullName().trim() : "";
            String community = currentUser.getCommunityName() != null ? currentUser.getCommunityName().trim() : "";
            Long userId = currentUser.getId();

            java.util.LinkedHashSet<Bill> billSet = new java.util.LinkedHashSet<>();

            // 1. Match by resident user ID
            if (userId != null) {
                billSet.addAll(billRepository.findByResidentUserId(userId));
            }

            // 2. Match by resident email
            if (!email.isEmpty()) {
                billSet.addAll(billRepository.findByResidentEmailIgnoreCase(email));
            }

            // 3. Match by resident full name
            if (!fullName.isEmpty()) {
                billSet.addAll(billRepository.findByResidentNameIgnoreCase(fullName));
            }

            // 4. Match by household meter number
            List<Household> households = householdRepository.findByResidentId(userId);
            if (households.isEmpty() && !email.isEmpty()) {
                householdRepository.findByResidentEmail(email).ifPresent(households::add);
            }
            for (Household h : households) {
                if (h.getWaterMeterNumber() != null && !h.getWaterMeterNumber().trim().isEmpty()) {
                    billSet.addAll(billRepository.findByMeterReadingWaterMeterMeterNumber(h.getWaterMeterNumber().trim()));
                }
            }

            // 5. Match by Community + Residence owner / email fallback
            if (billSet.isEmpty() && !community.isEmpty()) {
                List<Bill> commBills = billRepository.findByCommunityNameIgnoreCase(community);
                for (Bill b : commBills) {
                    if (b.getResidentEmail() != null && !email.isEmpty() && b.getResidentEmail().equalsIgnoreCase(email)) {
                        billSet.add(b);
                    } else if (b.getResidentName() != null && !fullName.isEmpty() && b.getResidentName().equalsIgnoreCase(fullName)) {
                        billSet.add(b);
                    } else if (b.getResidence() != null && b.getResidence().getOwnerName() != null && !fullName.isEmpty() && b.getResidence().getOwnerName().equalsIgnoreCase(fullName)) {
                        billSet.add(b);
                    }
                }
                // Fallback: If community has bills and resident has no matched bills, load community bills
                if (billSet.isEmpty()) {
                    billSet.addAll(commBills);
                }
            }

            // Auto-link missing resident fields on returned bills
            for (Bill b : billSet) {
                boolean changed = false;
                if (b.getResidentUser() == null && userId != null) {
                    b.setResidentUser(currentUser);
                    changed = true;
                }
                if ((b.getResidentEmail() == null || b.getResidentEmail().trim().isEmpty()) && !email.isEmpty()) {
                    b.setResidentEmail(email);
                    changed = true;
                }
                if ((b.getResidentName() == null || b.getResidentName().trim().isEmpty()) && !fullName.isEmpty()) {
                    b.setResidentName(fullName);
                    changed = true;
                }
                if (changed) {
                    billRepository.save(b);
                }
            }

            return billSet.stream().map(this::map).collect(Collectors.toList());
        }

        String comm = currentUser.getCommunityName();
        if (comm != null && !comm.trim().isEmpty()) {
            List<Bill> bills = billRepository.findByCommunityNameIgnoreCase(comm.trim());
            if (bills.isEmpty()) {
                bills = billRepository.findByCommunityName(comm);
            }
            if (bills.isEmpty()) {
                bills = billRepository.findByResidenceCommunityName(comm);
            }
            return bills.stream().map(this::map).collect(Collectors.toList());
        }

        return java.util.Collections.emptyList();
    }

    @Override
    public BillResponse getBill(Long id) {
        Bill bill = billRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Bill not found"));

        User currentUser = securityUtils.getAuthenticatedUser();
        if (currentUser != null && currentUser.getRole() != Role.SUPER_ADMIN) {
            String comm = currentUser.getCommunityName();
            if (currentUser.getRole() == Role.RESIDENT) {
                String email = currentUser.getEmail();
                if (email != null && bill.getResidentEmail() != null && !email.equalsIgnoreCase(bill.getResidentEmail())) {
                    throw new RuntimeException("Unauthorized to access this record.");
                }
            } else if (comm != null && bill.getCommunityName() != null && !comm.equalsIgnoreCase(bill.getCommunityName())) {
                throw new RuntimeException("Unauthorized to access this record.");
            }
        }

        return map(bill);
    }

    @Override
    public List<BillResponse> getBillsByResidence(Long residenceId) {
        User currentUser = securityUtils.getAuthenticatedUser();
        if (currentUser != null && currentUser.getRole() != Role.SUPER_ADMIN) {
            String comm = currentUser.getCommunityName();
            if (comm != null && !comm.trim().isEmpty()) {
                return billRepository.findByResidenceId(residenceId)
                        .stream()
                        .filter(b -> comm.equalsIgnoreCase(b.getCommunityName()))
                        .map(this::map)
                        .collect(Collectors.toList());
            }
            return java.util.Collections.emptyList();
        }

        return billRepository.findByResidenceId(residenceId)
                .stream()
                .map(this::map)
                .collect(Collectors.toList());
    }

    private BillResponse map(Bill bill) {
        BillResponse response = new BillResponse();

        response.setId(bill.getId());
        response.setBillNumber(bill.getBillNumber());

        if (bill.getResidence() != null) {
            response.setResidenceId(bill.getResidence().getId());
            response.setResidenceNo(bill.getResidence().getResidenceNo());
            response.setHouseNumber(bill.getResidence().getResidenceNo());
            response.setResidentName(bill.getResidence().getOwnerName());
            response.setResidentEmail(bill.getResidence().getEmail());
        }

        if (response.getResidentName() == null) {
            response.setResidentName(bill.getResidentName());
        }
        if (response.getResidentEmail() == null) {
            response.setResidentEmail(bill.getResidentEmail());
        }

        if (bill.getMeterReading() != null && bill.getMeterReading().getWaterMeter() != null) {
            WaterMeter meter = bill.getMeterReading().getWaterMeter();
            response.setMeterNumber(meter.getMeterNumber());
            if (response.getResidentName() == null) response.setResidentName(meter.getResidentName());
            if (response.getResidentEmail() == null) response.setResidentEmail(meter.getResidentEmail());

            if (meter.getMeterNumber() != null) {
                Household household = householdRepository.findByWaterMeterNumberIgnoreCase(meter.getMeterNumber().trim()).orElse(null);
                if (household != null) {
                    if (response.getHouseNumber() == null) response.setHouseNumber(household.getHouseNumber());
                    if (response.getResidenceNo() == null) response.setResidenceNo(household.getHouseNumber());
                    if (household.getResident() != null) {
                        if (response.getResidentName() == null) response.setResidentName(household.getResident().getFullName());
                        if (response.getResidentEmail() == null) response.setResidentEmail(household.getResident().getEmail());
                    }
                }
            }
        }

        response.setCommunityName(bill.getCommunityName());
        response.setUnitsConsumed(bill.getUnitsConsumed());
        response.setRatePerUnit(bill.getRatePerUnit());
        response.setFixedCharge(bill.getFixedCharge());
        response.setWaterCharge(bill.getWaterCharge());
        response.setTotalAmount(bill.getTotalAmount());
        response.setStatus(bill.getStatus() != null ? bill.getStatus().name() : "PENDING");
        response.setBillDate(bill.getBillDate());
        response.setDueDate(bill.getDueDate());

        return response;
    }
}