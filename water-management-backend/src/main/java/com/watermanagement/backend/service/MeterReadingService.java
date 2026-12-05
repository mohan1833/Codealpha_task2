package com.watermanagement.backend.service;

import com.watermanagement.backend.entity.MeterReading;
import com.watermanagement.backend.entity.Role;
import com.watermanagement.backend.entity.User;
import com.watermanagement.backend.entity.WaterMeter;
import com.watermanagement.backend.repository.MeterReadingRepository;
import com.watermanagement.backend.repository.WaterMeterRepository;
import com.watermanagement.backend.security.SecurityUtils;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class MeterReadingService {

    private final MeterReadingRepository repository;
    private final WaterMeterRepository waterMeterRepository;
    private final SecurityUtils securityUtils;

    public MeterReadingService(MeterReadingRepository repository, WaterMeterRepository waterMeterRepository, SecurityUtils securityUtils) {
        this.repository = repository;
        this.waterMeterRepository = waterMeterRepository;
        this.securityUtils = securityUtils;
    }

    // Save Meter Reading
    public MeterReading saveReading(MeterReading reading) {
        User currentUser = securityUtils.getAuthenticatedUser();

        WaterMeter meter = null;
        if (reading.getWaterMeter() != null && reading.getWaterMeter().getId() != null) {
            meter = waterMeterRepository.findById(reading.getWaterMeter().getId()).orElse(null);
        }
        if (meter == null && reading.getWaterMeter() != null && reading.getWaterMeter().getMeterNumber() != null) {
            String mNo = reading.getWaterMeter().getMeterNumber().trim();
            meter = waterMeterRepository.findByMeterNumber(mNo)
                    .orElseGet(() -> waterMeterRepository.findAll().stream()
                            .filter(m -> m.getMeterNumber() != null && m.getMeterNumber().equalsIgnoreCase(mNo))
                            .findFirst().orElse(null));
        }

        if (meter == null) {
            throw new RuntimeException("A valid registered Water Meter is required.");
        }

        if (reading.getCurrentReading() == null || reading.getPreviousReading() == null) {
            throw new RuntimeException("Meter reading values are required.");
        }

        if (reading.getCurrentReading() < 0 || reading.getPreviousReading() < 0) {
            throw new RuntimeException("Reading values cannot be negative.");
        }

        if (reading.getCurrentReading() < reading.getPreviousReading()) {
            throw new RuntimeException("Current reading cannot be less than previous reading.");
        }

        reading.setUnitsConsumed(
                reading.getCurrentReading() - reading.getPreviousReading()
        );

        if (currentUser != null && currentUser.getRole() != Role.SUPER_ADMIN) {
            String comm = currentUser.getCommunityName();
            if (comm != null && meter.getCommunityName() != null && !comm.equalsIgnoreCase(meter.getCommunityName())) {
                throw new RuntimeException("Unauthorized to add reading for another community's meter.");
            }
        }

        meter.setPreviousReading(reading.getPreviousReading());
        meter.setCurrentReading(reading.getCurrentReading());
        meter.setConsumption(reading.getUnitsConsumed());
        waterMeterRepository.save(meter);

        reading.setWaterMeter(meter);
        String commName = meter.getCommunityName() != null ? meter.getCommunityName() :
                (currentUser != null ? currentUser.getCommunityName() : null);
        reading.setCommunityName(commName);

        return repository.save(reading);
    }

    // Get All Meter Readings
    public List<MeterReading> getAllReadings() {
        User currentUser = securityUtils.getAuthenticatedUser();
        if (currentUser != null && currentUser.getRole() == Role.RESIDENT) {
            String email = currentUser.getEmail();
            String fullName = currentUser.getFullName();
            List<MeterReading> readings = java.util.Collections.emptyList();
            if (email != null && !email.trim().isEmpty()) {
                readings = repository.findByWaterMeterResidentEmailIgnoreCase(email.trim());
            }
            if (readings.isEmpty() && fullName != null && !fullName.trim().isEmpty()) {
                readings = repository.findByWaterMeterResidentNameIgnoreCase(fullName.trim());
            }
            if (readings.isEmpty()) {
                String comm = currentUser.getCommunityName();
                if (comm != null && !comm.trim().isEmpty()) {
                    readings = repository.findByCommunityNameIgnoreCase(comm.trim());
                }
            }
            return readings;
        }

        if (currentUser != null && currentUser.getRole() != Role.SUPER_ADMIN) {
            String comm = currentUser.getCommunityName();
            if (comm != null && !comm.trim().isEmpty()) {
                String trimmedComm = comm.trim();
                List<MeterReading> readings = repository.findByCommunityNameIgnoreCase(trimmedComm);
                if (readings.isEmpty()) {
                    readings = repository.findByCommunityName(trimmedComm);
                }
                if (readings.isEmpty()) {
                    readings = repository.findByWaterMeterCommunityNameIgnoreCase(trimmedComm);
                }
                if (readings.isEmpty()) {
                    readings = repository.findByWaterMeterResidenceCommunityName(trimmedComm);
                }
                return readings;
            }
            return java.util.Collections.emptyList();
        }
        return repository.findAll();
    }

    // Get Reading By ID
    public MeterReading getReadingById(Long id) {
        MeterReading reading = repository.findById(id).orElse(null);
        if (reading != null) {
            User currentUser = securityUtils.getAuthenticatedUser();
            if (currentUser != null && currentUser.getRole() != Role.SUPER_ADMIN) {
                String comm = currentUser.getCommunityName();
                if (comm != null && reading.getCommunityName() != null && !comm.equalsIgnoreCase(reading.getCommunityName())) {
                    throw new RuntimeException("Unauthorized to access this record.");
                }
            }
        }
        return reading;
    }

    // Update Reading
    public MeterReading updateReading(Long id, MeterReading updatedReading) {
        MeterReading reading = getReadingById(id);

        if (reading == null) {
            return null;
        }

        reading.setPreviousReading(updatedReading.getPreviousReading());
        reading.setCurrentReading(updatedReading.getCurrentReading());

        reading.setUnitsConsumed(
                updatedReading.getCurrentReading()
                        - updatedReading.getPreviousReading()
        );

        reading.setMonth(updatedReading.getMonth());
        reading.setYear(updatedReading.getYear());
        reading.setReadingDate(updatedReading.getReadingDate());
        if (updatedReading.getWaterMeter() != null) {
            reading.setWaterMeter(updatedReading.getWaterMeter());
        }

        return repository.save(reading);
    }

    // Delete Reading
    public void deleteReading(Long id) {
        getReadingById(id); // check ownership
        repository.deleteById(id);
    }
}