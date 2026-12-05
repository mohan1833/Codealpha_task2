package com.watermanagement.backend.service.impl;

import com.watermanagement.backend.entity.DailyWaterReading;
import com.watermanagement.backend.entity.Role;
import com.watermanagement.backend.entity.User;
import com.watermanagement.backend.repository.DailyWaterReadingRepository;
import com.watermanagement.backend.security.SecurityUtils;
import com.watermanagement.backend.service.DailyWaterReadingService;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.Collections;
import java.util.List;

@Service
public class DailyWaterReadingServiceImpl implements DailyWaterReadingService {

    private final DailyWaterReadingRepository repository;
    private final SecurityUtils securityUtils;

    public DailyWaterReadingServiceImpl(DailyWaterReadingRepository repository, SecurityUtils securityUtils) {
        this.repository = repository;
        this.securityUtils = securityUtils;
    }

    @Override
    public DailyWaterReading createDailyReading(DailyWaterReading reading) {
        if (reading.getReadingDate() == null) {
            throw new RuntimeException("Reading Date is required.");
        }
        if (reading.getWaterSupplied() == null || reading.getWaterSupplied() <= 0) {
            throw new RuntimeException("Water supplied must be greater than zero.");
        }

        User currentUser = securityUtils.getAuthenticatedUser();
        String comm = (currentUser != null && currentUser.getRole() != Role.SUPER_ADMIN && currentUser.getCommunityName() != null)
                ? currentUser.getCommunityName()
                : reading.getCommunityName();

        if (comm == null || comm.trim().isEmpty()) {
            throw new RuntimeException("Community context is required.");
        }

        reading.setCommunityName(comm.trim());
        return repository.save(reading);
    }

    @Override
    public List<DailyWaterReading> getDailyReadings() {
        User currentUser = securityUtils.getAuthenticatedUser();
        if (currentUser != null && currentUser.getRole() != Role.SUPER_ADMIN) {
            String comm = currentUser.getCommunityName();
            if (comm != null && !comm.trim().isEmpty()) {
                return repository.findByCommunityNameOrderByReadingDateDesc(comm.trim());
            }
            return Collections.emptyList();
        }
        return repository.findAll();
    }

    @Override
    public List<DailyWaterReading> getDailyReadingsByPeriod(LocalDate startDate, LocalDate endDate) {
        User currentUser = securityUtils.getAuthenticatedUser();
        String comm = (currentUser != null && currentUser.getRole() != Role.SUPER_ADMIN) ? currentUser.getCommunityName() : null;

        if (comm != null && !comm.trim().isEmpty()) {
            return repository.findByCommunityNameAndReadingDateBetweenOrderByReadingDateAsc(comm.trim(), startDate, endDate);
        }

        return Collections.emptyList();
    }

    @Override
    public DailyWaterReading updateDailyReading(Long id, DailyWaterReading reading) {
        DailyWaterReading existing = repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Daily Water Reading not found with ID: " + id));

        User currentUser = securityUtils.getAuthenticatedUser();
        if (currentUser != null && currentUser.getRole() != Role.SUPER_ADMIN) {
            String comm = currentUser.getCommunityName();
            if (comm != null && existing.getCommunityName() != null && !comm.equalsIgnoreCase(existing.getCommunityName())) {
                throw new RuntimeException("Unauthorized to access this record.");
            }
        }

        if (reading.getReadingDate() != null) {
            existing.setReadingDate(reading.getReadingDate());
        }
        if (reading.getWaterSupplied() != null) {
            if (reading.getWaterSupplied() <= 0) {
                throw new RuntimeException("Water supplied must be greater than zero.");
            }
            existing.setWaterSupplied(reading.getWaterSupplied());
        }

        return repository.save(existing);
    }

    @Override
    public void deleteDailyReading(Long id) {
        DailyWaterReading existing = repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Daily Water Reading not found with ID: " + id));

        User currentUser = securityUtils.getAuthenticatedUser();
        if (currentUser != null && currentUser.getRole() != Role.SUPER_ADMIN) {
            String comm = currentUser.getCommunityName();
            if (comm != null && existing.getCommunityName() != null && !comm.equalsIgnoreCase(existing.getCommunityName())) {
                throw new RuntimeException("Unauthorized to access this record.");
            }
        }

        repository.deleteById(id);
    }
}
