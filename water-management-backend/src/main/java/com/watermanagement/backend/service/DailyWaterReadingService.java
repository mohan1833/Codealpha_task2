package com.watermanagement.backend.service;

import com.watermanagement.backend.entity.DailyWaterReading;

import java.time.LocalDate;
import java.util.List;

public interface DailyWaterReadingService {
    DailyWaterReading createDailyReading(DailyWaterReading reading);
    List<DailyWaterReading> getDailyReadings();
    List<DailyWaterReading> getDailyReadingsByPeriod(LocalDate startDate, LocalDate endDate);
    DailyWaterReading updateDailyReading(Long id, DailyWaterReading reading);
    void deleteDailyReading(Long id);
}
