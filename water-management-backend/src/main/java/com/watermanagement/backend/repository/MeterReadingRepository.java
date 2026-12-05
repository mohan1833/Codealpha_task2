package com.watermanagement.backend.repository;

import com.watermanagement.backend.entity.MeterReading;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface MeterReadingRepository extends JpaRepository<MeterReading, Long> {
    List<MeterReading> findByCommunityName(String communityName);
    List<MeterReading> findByCommunityNameIgnoreCase(String communityName);
    List<MeterReading> findByWaterMeterCommunityNameIgnoreCase(String communityName);
    List<MeterReading> findByWaterMeterResidenceCommunityName(String communityName);
    List<MeterReading> findByWaterMeterResidentEmailIgnoreCase(String residentEmail);
    List<MeterReading> findByWaterMeterResidentNameIgnoreCase(String residentName);
    List<MeterReading> findByWaterMeterMeterNumber(String meterNumber);
    List<MeterReading> findByDeletedFalse();
    List<MeterReading> findByDeletedTrue();
}