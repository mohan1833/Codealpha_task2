package com.watermanagement.backend.scheduler;

import com.watermanagement.backend.entity.Household;
import com.watermanagement.backend.entity.MeterReading;
import com.watermanagement.backend.entity.WaterMeter;
import com.watermanagement.backend.repository.HouseholdRepository;
import com.watermanagement.backend.repository.MeterReadingRepository;
import com.watermanagement.backend.repository.WaterMeterRepository;
import com.watermanagement.backend.service.EmailService;
import com.watermanagement.backend.service.NotificationService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;
import java.util.Optional;

@Component
public class BillingScheduler {

    private static final Logger log = LoggerFactory.getLogger(BillingScheduler.class);

    private final HouseholdRepository householdRepository;
    private final WaterMeterRepository waterMeterRepository;
    private final MeterReadingRepository meterReadingRepository;
    private final com.watermanagement.backend.repository.BillRepository billRepository;
    private final NotificationService notificationService;
    private final EmailService emailService;

    public BillingScheduler(HouseholdRepository householdRepository,
                            WaterMeterRepository waterMeterRepository,
                            MeterReadingRepository meterReadingRepository,
                            com.watermanagement.backend.repository.BillRepository billRepository,
                            NotificationService notificationService,
                            EmailService emailService) {
        this.householdRepository = householdRepository;
        this.waterMeterRepository = waterMeterRepository;
        this.meterReadingRepository = meterReadingRepository;
        this.billRepository = billRepository;
        this.notificationService = notificationService;
        this.emailService = emailService;
    }

    /**
     * Periodic scheduled job running every hour (or fixed rate of 3600000ms) to check for:
     * 1. Household Usage Threshold breaches.
     * 2. Statistical Abnormal Usage Detection (Average + 2σ).
     * 3. Due Date Email Reminders for Unpaid/Pending Bills.
     */
    @Scheduled(fixedRate = 3600000)
    public void monitorUsageThresholdsAndAnomalies() {
        log.info("Starting scheduled water usage threshold and statistical anomaly audit...");

        List<Household> households = householdRepository.findAll();
        for (Household h : households) {
            if (h.getWaterMeterNumber() == null || h.getWaterMeterNumber().isEmpty()) {
                continue;
            }

            Optional<WaterMeter> meterOpt = waterMeterRepository.findAll().stream()
                    .filter(wm -> h.getWaterMeterNumber().equalsIgnoreCase(wm.getMeterNumber()))
                    .findFirst();

            if (meterOpt.isEmpty()) {
                continue;
            }

            WaterMeter meter = meterOpt.get();
            Double currentConsumption = meter.getConsumption();
            if (currentConsumption == null || currentConsumption <= 0) {
                continue;
            }

            // 1. Check Usage Threshold Management
            double threshold = (h.getUsageThreshold() != null) ? h.getUsageThreshold() : 50.0;
            if (currentConsumption > threshold) {
                String title = "Usage Threshold Exceeded";
                String msg = "Your recorded water consumption (" + currentConsumption + " kL) exceeded your configured threshold of " + threshold + " kL.";

                if (h.getResident() != null) {
                    notificationService.createNotification(h.getResident().getId(), h.getId(), title, msg, "USAGE_ALERT");
                    if (h.getResident().getEmail() != null) {
                        emailService.sendUsageAlert(h.getResident().getEmail(), h.getResident().getFirstName(), h.getHouseNumber(), currentConsumption, threshold, "Threshold Exceeded");
                    }
                }
            }

            // 2. Statistical Analysis Abnormal Usage Detection (Average + 2σ)
            List<Double> historical = new ArrayList<>();
            meterReadingRepository.findAll().stream()
                    .filter(r -> r.getWaterMeter() != null && r.getWaterMeter().getId().equals(meter.getId()))
                    .map(MeterReading::getUnitsConsumed)
                    .filter(Objects::nonNull)
                    .forEach(historical::add);

            if (historical.size() >= 2) {
                double mean = historical.stream().mapToDouble(Double::doubleValue).average().orElse(0.0);
                double variance = historical.stream().mapToDouble(v -> Math.pow(v - mean, 2)).average().orElse(0.0);
                double stdDev = Math.sqrt(variance);
                double abnormalLimit = mean + (2.0 * stdDev);

                if (currentConsumption > abnormalLimit && currentConsumption > (mean * 1.3)) {
                    String title = "Abnormal Usage Detected (Avg + 2σ)";
                    String msg = "Statistical analysis flagged unusual consumption of " + currentConsumption + " kL (Historical Mean: " + Math.round(mean * 10.0) / 10.0 + " kL, +2σ limit: " + Math.round(abnormalLimit * 10.0) / 10.0 + " kL).";

                    if (h.getResident() != null) {
                        notificationService.createNotification(h.getResident().getId(), h.getId(), title, msg, "USAGE_ALERT");
                        if (h.getResident().getEmail() != null) {
                            emailService.sendUsageAlert(h.getResident().getEmail(), h.getResident().getFirstName(), h.getHouseNumber(), currentConsumption, abnormalLimit, "Abnormal Usage (Avg + 2σ)");
                        }
                    }
                }
            }
        }

        // 3. Due Date Reminders for Pending Water Bills
        try {
            List<com.watermanagement.backend.entity.Bill> pendingBills = billRepository.findByStatusIn(
                    java.util.Arrays.asList(
                            com.watermanagement.backend.entity.BillStatus.PENDING,
                            com.watermanagement.backend.entity.BillStatus.UNPAID
                    )
            );
            for (com.watermanagement.backend.entity.Bill bill : pendingBills) {
                if (bill.getResidentEmail() != null && !bill.getResidentEmail().trim().isEmpty()) {
                    String dueDateStr = bill.getDueDate() != null ? bill.getDueDate().toString() : "N/A";
                    emailService.sendDueDateReminderNotification(
                            bill.getResidentEmail(),
                            bill.getResidentName(),
                            bill.getBillNumber(),
                            bill.getTotalAmount() != null ? bill.getTotalAmount() : 0.0,
                            dueDateStr
                    );
                }
            }
        } catch (Exception e) {
            log.error("Notice during due date reminder audit: {}", e.getMessage());
        }

        log.info("Scheduled water usage audit completed.");
    }
}
