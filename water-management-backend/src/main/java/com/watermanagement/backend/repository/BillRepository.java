package com.watermanagement.backend.repository;

import com.watermanagement.backend.entity.Bill;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface BillRepository extends JpaRepository<Bill, Long> {

    List<Bill> findByResidenceId(Long residenceId);
    List<Bill> findByCommunityName(String communityName);
    List<Bill> findByCommunityNameIgnoreCase(String communityName);
    List<Bill> findByResidenceCommunityName(String communityName);
    List<Bill> findByMeterReadingWaterMeterMeterNumber(String meterNumber);
    List<Bill> findByResidentEmailIgnoreCase(String residentEmail);
    List<Bill> findByResidentNameIgnoreCase(String residentName);
    List<Bill> findByResidentUserId(Long residentUserId);
    List<Bill> findByStatus(com.watermanagement.backend.entity.BillStatus status);
    List<Bill> findByStatusIn(List<com.watermanagement.backend.entity.BillStatus> statuses);
    Optional<Bill> findByMeterReadingId(Long meterReadingId);
    List<Bill> findByDeletedFalse();
    List<Bill> findByDeletedTrue();
}