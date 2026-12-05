package com.watermanagement.backend.repository;

import com.watermanagement.backend.entity.TariffTier;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface TariffTierRepository extends JpaRepository<TariffTier, Long> {
    List<TariffTier> findByTariffPlanIdOrderByTierOrderAsc(Long tariffPlanId);
}
