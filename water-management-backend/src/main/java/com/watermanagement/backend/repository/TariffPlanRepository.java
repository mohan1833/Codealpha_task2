package com.watermanagement.backend.repository;

import com.watermanagement.backend.entity.TariffPlan;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface TariffPlanRepository extends JpaRepository<TariffPlan, Long> {
    List<TariffPlan> findByApartmentId(Long apartmentId);
    List<TariffPlan> findByCommunityName(String communityName);
    List<TariffPlan> findByCommunityNameIgnoreCaseAndIsActiveTrue(String communityName);
    List<TariffPlan> findByIsActiveTrue();
    Optional<TariffPlan> findFirstByIsActiveTrueOrderByIdDesc();
    Optional<TariffPlan> findFirstByApartmentIdAndIsActiveTrueOrderByIdDesc(Long apartmentId);
    Optional<TariffPlan> findFirstByCommunityNameAndIsActiveTrueOrderByIdDesc(String communityName);
    Optional<TariffPlan> findFirstByCommunityNameIgnoreCaseAndIsActiveTrueOrderByIdDesc(String communityName);
    List<TariffPlan> findByDeletedFalse();
    List<TariffPlan> findByDeletedTrue();
}