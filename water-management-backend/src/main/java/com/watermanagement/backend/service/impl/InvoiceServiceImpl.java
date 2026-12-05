package com.watermanagement.backend.service.impl;

import com.watermanagement.backend.dto.InvoiceResponse;
import com.watermanagement.backend.entity.*;
import com.watermanagement.backend.repository.*;
import com.watermanagement.backend.security.SecurityUtils;
import com.watermanagement.backend.service.InvoiceService;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class InvoiceServiceImpl implements InvoiceService {

    private final InvoiceRepository invoiceRepository;
    private final BillingCycleRepository billingCycleRepository;
    private final HouseholdRepository householdRepository;
    private final MeterReadingRepository meterReadingRepository;
    private final TariffPlanRepository tariffPlanRepository;
    private final BulkWaterPurchaseRepository bulkWaterPurchaseRepository;
    private final WaterMeterRepository waterMeterRepository;
    private final UserRepository userRepository;
    private final SecurityUtils securityUtils;

    public InvoiceServiceImpl(InvoiceRepository invoiceRepository,
                              BillingCycleRepository billingCycleRepository,
                              HouseholdRepository householdRepository,
                              MeterReadingRepository meterReadingRepository,
                              TariffPlanRepository tariffPlanRepository,
                              BulkWaterPurchaseRepository bulkWaterPurchaseRepository,
                              WaterMeterRepository waterMeterRepository,
                              UserRepository userRepository,
                              SecurityUtils securityUtils) {
        this.invoiceRepository = invoiceRepository;
        this.billingCycleRepository = billingCycleRepository;
        this.householdRepository = householdRepository;
        this.meterReadingRepository = meterReadingRepository;
        this.tariffPlanRepository = tariffPlanRepository;
        this.bulkWaterPurchaseRepository = bulkWaterPurchaseRepository;
        this.waterMeterRepository = waterMeterRepository;
        this.userRepository = userRepository;
        this.securityUtils = securityUtils;
    }

    @Override
    public List<InvoiceResponse> generateInvoicesForBillingCycle(Long billingCycleId) {
        BillingCycle cycle = billingCycleRepository.findById(billingCycleId)
                .orElseThrow(() -> new RuntimeException("Billing Cycle not found with ID: " + billingCycleId));

        User currentUser = securityUtils.getAuthenticatedUser();
        if (currentUser != null && currentUser.getRole() != Role.SUPER_ADMIN) {
            String comm = currentUser.getCommunityName();
            if (comm != null && cycle.getCommunityName() != null && !comm.equalsIgnoreCase(cycle.getCommunityName())) {
                throw new RuntimeException("Unauthorized to generate invoices for another community.");
            }
        }
        String commName = cycle.getCommunityName() != null ? cycle.getCommunityName() :
                (currentUser != null ? currentUser.getCommunityName() : null);

        Long apartmentId = cycle.getApartmentId();

        // Get active tariff plan for community or apartment
        TariffPlan tariffPlan = null;
        if (apartmentId != null) {
            tariffPlan = tariffPlanRepository.findFirstByApartmentIdAndIsActiveTrueOrderByIdDesc(apartmentId).orElse(null);
        }
        if (tariffPlan == null && commName != null && !commName.trim().isEmpty()) {
            tariffPlan = tariffPlanRepository.findFirstByCommunityNameIgnoreCaseAndIsActiveTrueOrderByIdDesc(commName)
                    .orElseGet(() -> tariffPlanRepository.findFirstByCommunityNameAndIsActiveTrueOrderByIdDesc(commName).orElse(null));
        }
        if (tariffPlan == null) {
            tariffPlan = tariffPlanRepository.findFirstByIsActiveTrueOrderByIdDesc().orElse(null);
        }
        if (tariffPlan == null) {
            tariffPlan = tariffPlanRepository.findAll().stream()
                    .filter(t -> Boolean.TRUE.equals(t.getIsActive()))
                    .findFirst().orElse(null);
        }

        if (tariffPlan == null || Boolean.FALSE.equals(tariffPlan.getIsActive())) {
            throw new RuntimeException("No active tariff configured for this community.");
        }

        double pricePerUnitFallback = (tariffPlan.getPricePerUnit() != null) ? tariffPlan.getPricePerUnit() : 0.0;
        double fixedCharge = (tariffPlan.getFixedCharge() != null) ? tariffPlan.getFixedCharge() : 0.0;

        // Get total bulk procurement cost for this cycle/community/apartment
        Double bulkCost = bulkWaterPurchaseRepository.sumTotalCostByBillingCycleId(billingCycleId);
        if ((bulkCost == null || bulkCost == 0.0) && commName != null && !commName.trim().isEmpty()) {
            bulkCost = bulkWaterPurchaseRepository.sumTotalCostByCommunityNameAndPurchaseDateBetween(commName, cycle.getStartDate(), cycle.getEndDate());
        }
        if ((bulkCost == null || bulkCost == 0.0) && apartmentId != null) {
            bulkCost = bulkWaterPurchaseRepository.sumTotalCostByApartmentIdAndBillingCycleId(apartmentId, billingCycleId);
            if (bulkCost == null || bulkCost == 0.0) {
                bulkCost = bulkWaterPurchaseRepository.sumTotalCostByApartmentIdAndPurchaseDateBetween(apartmentId, cycle.getStartDate(), cycle.getEndDate());
            }
        }
        double totalProcurementCost = (bulkCost != null) ? bulkCost : 0.0;

        // Get all households for this community / apartment
        List<Household> households = new ArrayList<>();
        if (commName != null && !commName.trim().isEmpty()) {
            households = householdRepository.findByCommunityName(commName);
        }
        if (households.isEmpty() && apartmentId != null) {
            households = householdRepository.findAll().stream()
                    .filter(h -> h.getApartment() != null && h.getApartment().getId().equals(apartmentId))
                    .collect(Collectors.toList());
        }
        if (households.isEmpty()) {
            households = householdRepository.findAll();
        }

        if (households.isEmpty()) {
            return Collections.emptyList();
        }

        // Categorize metered vs unmetered households
        List<Household> meteredHouseholds = new ArrayList<>();
        List<Household> unmeteredHouseholds = new ArrayList<>();
        Map<Long, Double> householdConsumptionMap = new HashMap<>();
        double totalMeteredConsumption = 0.0;

        for (Household h : households) {
            Double consumption = findHouseholdConsumptionForCycle(h, cycle);
            if (consumption != null && consumption > 0.0) {
                meteredHouseholds.add(h);
                householdConsumptionMap.put(h.getId(), consumption);
                totalMeteredConsumption += consumption;
            } else {
                unmeteredHouseholds.add(h);
                householdConsumptionMap.put(h.getId(), 0.0);
            }
        }

        // Calculate unmetered total floor area for area-based fallback distribution
        double totalUnmeteredArea = unmeteredHouseholds.stream()
                .mapToDouble(h -> h.getAreaSqFt() != null ? h.getAreaSqFt() : 1000.0)
                .sum();

        // 50% of bulk cost distributed by consumption ratio (if metered), remaining 50% (or unmetered share) by area
        double meteredProcurementSharePool = (totalMeteredConsumption > 0) ? (totalProcurementCost * 0.7) : 0.0;
        double unmeteredProcurementSharePool = (totalProcurementCost - meteredProcurementSharePool);

        List<Invoice> generatedInvoices = new ArrayList<>();

        for (Household h : households) {
            // Check existing invoice for cycle and household to avoid duplicate creation
            Optional<Invoice> existing = invoiceRepository.findByBillingCycleIdAndHouseholdId(billingCycleId, h.getId());
            Invoice invoice = existing.orElseGet(Invoice::new);

            if (invoice.getId() == null) {
                invoice.setInvoiceNumber("INV-" + cycle.getId() + "-" + h.getId() + "-" + System.currentTimeMillis() % 10000);
            }
            invoice.setBillingCycleId(billingCycleId);
            invoice.setHouseholdId(h.getId());
            if (h.getResident() != null) {
                invoice.setResidentId(h.getResident().getId());
            }
            if (commName != null) {
                invoice.setCommunityName(commName);
            }
            invoice.setIssueDate(LocalDate.now());
            invoice.setDueDate(LocalDate.now().plusDays(15));
            invoice.setFixedCharge(fixedCharge);

            double meteredUnits = householdConsumptionMap.getOrDefault(h.getId(), 0.0);
            invoice.setMeteredUnits(meteredUnits);

            // 1. Tiered Tariff Charge Calculation
            double tieredCharge = calculateTieredTariffCharge(meteredUnits, tariffPlan, pricePerUnitFallback);
            invoice.setTieredWaterCharge(tieredCharge);

            // 2. Bulk Procurement Cost Share (Consumption-based)
            double procurementShare = 0.0;
            if (totalMeteredConsumption > 0 && meteredUnits > 0) {
                procurementShare = (meteredUnits / totalMeteredConsumption) * meteredProcurementSharePool;
            }
            invoice.setProcurementCostShare(Math.round(procurementShare * 100.0) / 100.0);

            // 3. Area-based Fallback Distribution for Unmetered Households
            double unmeteredAreaCharge = 0.0;
            if (meteredUnits == 0.0) {
                double area = (h.getAreaSqFt() != null) ? h.getAreaSqFt() : 1000.0;
                if (totalUnmeteredArea > 0) {
                    unmeteredAreaCharge = (area / totalUnmeteredArea) * unmeteredProcurementSharePool;
                } else if (!households.isEmpty()) {
                    unmeteredAreaCharge = unmeteredProcurementSharePool / households.size();
                }
            }
            invoice.setUnmeteredAreaCharge(Math.round(unmeteredAreaCharge * 100.0) / 100.0);

            // 4. Statistical Abnormal Usage Detection (Average + 2σ)
            boolean abnormal = isAbnormalUsageDetected(h, meteredUnits);
            invoice.setIsAbnormalUsage(abnormal);

            // Total Amount Calculation
            double subtotal = tieredCharge + invoice.getProcurementCostShare() + invoice.getUnmeteredAreaCharge() + fixedCharge;
            double tax = Math.round(subtotal * 0.05 * 100.0) / 100.0; // 5% tax
            invoice.setTaxAmount(tax);
            invoice.setTotalAmount(Math.round((subtotal + tax) * 100.0) / 100.0);
            if (invoice.getStatus() == null) {
                invoice.setStatus("UNPAID");
            }

            Invoice saved = invoiceRepository.save(invoice);
            generatedInvoices.add(saved);
        }

        // Update Billing Cycle stats
        cycle.setBillGenerated(true);
        cycle.setStatus("FINALISED");
        cycle.setGeneratedBillsCount(generatedInvoices.size());
        cycle.setTotalConsumption(totalMeteredConsumption);
        cycle.setTotalProcurementCost(totalProcurementCost);
        billingCycleRepository.save(cycle);

        return generatedInvoices.stream().map(this::mapToResponse).collect(Collectors.toList());
    }

    private double calculateTieredTariffCharge(double units, TariffPlan plan, double defaultPricePerUnit) {
        if (units <= 0.0) {
            return 0.0;
        }

        if (plan != null && plan.getTiers() != null && !plan.getTiers().isEmpty()) {
            double totalCharge = 0.0;
            List<TariffTier> tiers = plan.getTiers().stream()
                    .sorted(Comparator.comparingInt(TariffTier::getTierOrder))
                    .collect(Collectors.toList());

            for (TariffTier tier : tiers) {
                double min = tier.getMinUnits() != null ? tier.getMinUnits() : 0.0;
                Double max = tier.getMaxUnits();
                double rate = tier.getRatePerUnit() != null ? tier.getRatePerUnit() : defaultPricePerUnit;

                if (units > min) {
                    double upperLimit = (max != null && max > 0) ? Math.min(units, max) : units;
                    double taxableUnitsInTier = upperLimit - min;
                    if (taxableUnitsInTier > 0) {
                        totalCharge += taxableUnitsInTier * rate;
                    }
                }
            }
            return Math.round(totalCharge * 100.0) / 100.0;
        }

        // Fallback flat rate
        return Math.round(units * defaultPricePerUnit * 100.0) / 100.0;
    }

    private Double findHouseholdConsumptionForCycle(Household household, BillingCycle cycle) {
        if (household.getWaterMeterNumber() != null && !household.getWaterMeterNumber().isEmpty()) {
            Optional<WaterMeter> meterOpt = waterMeterRepository.findAll().stream()
                    .filter(wm -> household.getWaterMeterNumber().equalsIgnoreCase(wm.getMeterNumber()))
                    .findFirst();
            if (meterOpt.isPresent()) {
                WaterMeter wm = meterOpt.get();
                List<MeterReading> readings = meterReadingRepository.findAll().stream()
                        .filter(r -> r.getWaterMeter() != null && r.getWaterMeter().getId().equals(wm.getId()))
                        .filter(r -> r.getReadingDate() != null &&
                                !r.getReadingDate().isBefore(cycle.getStartDate()) &&
                                !r.getReadingDate().isAfter(cycle.getEndDate()))
                        .collect(Collectors.toList());
                if (!readings.isEmpty()) {
                    return readings.stream().mapToDouble(r -> r.getUnitsConsumed() != null ? r.getUnitsConsumed() : 0.0).sum();
                }
                if (wm.getConsumption() != null && wm.getConsumption() > 0) {
                    return wm.getConsumption();
                }
            }
        }
        return null;
    }

    private boolean isAbnormalUsageDetected(Household household, double currentUnits) {
        if (currentUnits <= 10.0) {
            return false;
        }

        // Get historical meter readings for statistical analysis (Average + 2σ)
        List<Double> historicalConsumptions = new ArrayList<>();
        if (household.getWaterMeterNumber() != null) {
            Optional<WaterMeter> meterOpt = waterMeterRepository.findAll().stream()
                    .filter(wm -> household.getWaterMeterNumber().equalsIgnoreCase(wm.getMeterNumber()))
                    .findFirst();
            if (meterOpt.isPresent()) {
                meterReadingRepository.findAll().stream()
                        .filter(r -> r.getWaterMeter() != null && r.getWaterMeter().getId().equals(meterOpt.get().getId()))
                        .map(MeterReading::getUnitsConsumed)
                        .filter(Objects::nonNull)
                        .forEach(historicalConsumptions::add);
            }
        }

        if (historicalConsumptions.size() < 2) {
            // Threshold fallback comparison
            double threshold = (household.getUsageThreshold() != null) ? household.getUsageThreshold() : 50.0;
            return currentUnits > threshold * 1.5;
        }

        double mean = historicalConsumptions.stream().mapToDouble(Double::doubleValue).average().orElse(0.0);
        double variance = historicalConsumptions.stream()
                .mapToDouble(v -> Math.pow(v - mean, 2))
                .average().orElse(0.0);
        double stdDev = Math.sqrt(variance);

        double abnormalLimit = mean + (2.0 * stdDev);
        return currentUnits > abnormalLimit && currentUnits > (mean * 1.3);
    }

    @Override
    public List<InvoiceResponse> getInvoicesByBillingCycle(Long billingCycleId) {
        return invoiceRepository.findByBillingCycleId(billingCycleId).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    public List<InvoiceResponse> getInvoicesByHousehold(Long householdId) {
        return invoiceRepository.findByHouseholdId(householdId).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    public List<InvoiceResponse> getInvoicesByResident(Long residentId) {
        return invoiceRepository.findByResidentId(residentId).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    public List<InvoiceResponse> getAllInvoices() {
        User currentUser = securityUtils.getAuthenticatedUser();
        if (currentUser != null && currentUser.getRole() != Role.SUPER_ADMIN) {
            String comm = currentUser.getCommunityName();
            if (comm != null && !comm.trim().isEmpty()) {
                return invoiceRepository.findByCommunityName(comm)
                        .stream()
                        .map(this::mapToResponse)
                        .collect(Collectors.toList());
            }
            return java.util.Collections.emptyList();
        }

        return invoiceRepository.findAll().stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    public InvoiceResponse getInvoiceById(Long id) {
        Invoice invoice = invoiceRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Invoice not found with ID: " + id));
        return mapToResponse(invoice);
    }

    @Override
    public InvoiceResponse markAsPaid(Long id) {
        Invoice invoice = invoiceRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Invoice not found with ID: " + id));
        invoice.setStatus("PAID");
        invoice = invoiceRepository.save(invoice);
        return mapToResponse(invoice);
    }

    private InvoiceResponse mapToResponse(Invoice invoice) {
        InvoiceResponse dto = new InvoiceResponse();
        dto.setId(invoice.getId());
        dto.setInvoiceNumber(invoice.getInvoiceNumber());
        dto.setBillingCycleId(invoice.getBillingCycleId());

        if (invoice.getBillingCycleId() != null) {
            billingCycleRepository.findById(invoice.getBillingCycleId())
                    .ifPresent(bc -> dto.setCycleName(bc.getCycleName()));
        }

        dto.setHouseholdId(invoice.getHouseholdId());
        if (invoice.getHouseholdId() != null) {
            householdRepository.findById(invoice.getHouseholdId())
                    .ifPresent(h -> dto.setHouseNumber(h.getHouseNumber()));
        }

        dto.setResidentId(invoice.getResidentId());
        if (invoice.getResidentId() != null) {
            userRepository.findById(invoice.getResidentId())
                    .ifPresent(u -> dto.setResidentName(u.getFirstName() + " " + u.getLastName()));
        }

        dto.setIssueDate(invoice.getIssueDate());
        dto.setDueDate(invoice.getDueDate());
        dto.setMeteredUnits(invoice.getMeteredUnits());
        dto.setTieredWaterCharge(invoice.getTieredWaterCharge());
        dto.setProcurementCostShare(invoice.getProcurementCostShare());
        dto.setUnmeteredAreaCharge(invoice.getUnmeteredAreaCharge());
        dto.setFixedCharge(invoice.getFixedCharge());
        dto.setTaxAmount(invoice.getTaxAmount());
        dto.setTotalAmount(invoice.getTotalAmount());
        dto.setStatus(invoice.getStatus());
        dto.setIsAbnormalUsage(invoice.getIsAbnormalUsage());
        dto.setCreatedAt(invoice.getCreatedAt());

        return dto;
    }
}
