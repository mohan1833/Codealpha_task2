package com.watermanagement.backend.repository;

import com.watermanagement.backend.entity.Household;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

import java.util.Optional;

public interface HouseholdRepository extends JpaRepository<Household, Long> {
    List<Household> findByCommunityName(String communityName);
    List<Household> findByCommunityNameIgnoreCase(String communityName);
    List<Household> findByApartmentApartmentName(String communityName);
    Optional<Household> findByWaterMeterNumberIgnoreCase(String waterMeterNumber);
    List<Household> findByResidentId(Long residentId);
    Optional<Household> findByResidentEmail(String email);
    List<Household> findByDeletedFalse();
    List<Household> findByDeletedTrue();
}