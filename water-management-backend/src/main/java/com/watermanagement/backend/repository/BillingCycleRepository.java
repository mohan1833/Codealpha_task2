package com.watermanagement.backend.repository;

import com.watermanagement.backend.entity.BillingCycle;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface BillingCycleRepository extends JpaRepository<BillingCycle, Long> {
    List<BillingCycle> findByStatus(String status);
    Optional<BillingCycle> findFirstByStatusOrderByIdDesc(String status);
    Optional<BillingCycle> findFirstByApartmentIdAndStatusOrderByIdDesc(Long apartmentId, String status);
    List<BillingCycle> findByApartmentIdOrderByIdDesc(Long apartmentId);
    List<BillingCycle> findByCommunityNameOrderByIdDesc(String communityName);
}