package com.watermanagement.backend.service;

import com.watermanagement.backend.entity.WaterUsageLog;

import java.util.List;

public interface WaterUsageService {

    WaterUsageLog saveReading(WaterUsageLog log);

    List<WaterUsageLog> getAllReadings();

    List<WaterUsageLog> getHouseholdReadings(Long householdId);

    WaterUsageLog getReading(Long id);

    void deleteReading(Long id);
}