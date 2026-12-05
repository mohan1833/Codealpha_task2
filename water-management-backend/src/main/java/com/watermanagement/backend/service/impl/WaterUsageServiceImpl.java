package com.watermanagement.backend.service.impl;

import com.watermanagement.backend.entity.Role;
import com.watermanagement.backend.entity.User;
import com.watermanagement.backend.entity.WaterUsageLog;
import com.watermanagement.backend.repository.WaterUsageLogRepository;
import com.watermanagement.backend.security.SecurityUtils;
import com.watermanagement.backend.service.WaterUsageService;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class WaterUsageServiceImpl implements WaterUsageService {

    private final WaterUsageLogRepository repository;
    private final SecurityUtils securityUtils;

    public WaterUsageServiceImpl(WaterUsageLogRepository repository, SecurityUtils securityUtils) {
        this.repository = repository;
        this.securityUtils = securityUtils;
    }

    @Override
    public WaterUsageLog saveReading(WaterUsageLog log) {

        double units = log.getCurrentReading() - log.getPreviousReading();

        log.setUnitsConsumed(units);

        return repository.save(log);
    }

    @Override
    public List<WaterUsageLog> getAllReadings() {
        User currentUser = securityUtils.getAuthenticatedUser();
        if (currentUser != null && currentUser.getRole() != Role.SUPER_ADMIN) {
            String comm = currentUser.getCommunityName();
            if (comm != null && !comm.trim().isEmpty()) {
                return repository.findAll().stream()
                        .filter(log -> log.getHousehold() != null &&
                                comm.equalsIgnoreCase(log.getHousehold().getCommunityName()))
                        .collect(Collectors.toList());
            }
            return java.util.Collections.emptyList();
        }
        return repository.findAll();
    }

    @Override
    public List<WaterUsageLog> getHouseholdReadings(Long householdId) {
        return repository.findByHouseholdId(householdId);
    }

    @Override
    public WaterUsageLog getReading(Long id) {

        return repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Reading not found"));
    }

    @Override
    public void deleteReading(Long id) {
        repository.deleteById(id);
    }
}