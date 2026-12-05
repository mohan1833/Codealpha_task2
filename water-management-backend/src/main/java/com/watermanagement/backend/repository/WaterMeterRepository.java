package com.watermanagement.backend.repository;

import com.watermanagement.backend.entity.WaterMeter;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface WaterMeterRepository extends JpaRepository<WaterMeter, Long> {
    Optional<WaterMeter> findByMeterNumberIgnoreCaseAndCommunityNameIgnoreCase(String meterNumber, String communityName);
    boolean existsByMeterNumberIgnoreCaseAndCommunityNameIgnoreCase(String meterNumber, String communityName);
    boolean existsByMeterNumberIgnoreCase(String meterNumber);
    boolean existsByResidenceId(Long residenceId);
    Optional<WaterMeter> findByMeterNumber(String meterNumber);
    List<WaterMeter> findByResidentId(Long residentId);
    List<WaterMeter> findByCommunityName(String communityName);
    List<WaterMeter> findByCommunityNameIgnoreCase(String communityName);
    List<WaterMeter> findByResidenceCommunityName(String communityName);
    List<WaterMeter> findByDeletedFalse();
    List<WaterMeter> findByDeletedTrue();
}