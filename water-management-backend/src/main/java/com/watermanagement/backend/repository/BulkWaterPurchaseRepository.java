package com.watermanagement.backend.repository;

import com.watermanagement.backend.entity.BulkWaterPurchase;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface BulkWaterPurchaseRepository extends JpaRepository<BulkWaterPurchase, Long> {
    List<BulkWaterPurchase> findByApartmentId(Long apartmentId);
    List<BulkWaterPurchase> findByCommunityName(String communityName);
    List<BulkWaterPurchase> findByCommunityNameIgnoreCase(String communityName);
    List<BulkWaterPurchase> findByBillingCycleId(Long billingCycleId);
    List<BulkWaterPurchase> findByApartmentIdAndPurchaseDateBetween(Long apartmentId, LocalDate startDate, LocalDate endDate);

    @Query("SELECT COALESCE(SUM(b.totalCost), 0.0) FROM BulkWaterPurchase b WHERE b.billingCycleId = :billingCycleId")
    Double sumTotalCostByBillingCycleId(@Param("billingCycleId") Long billingCycleId);

    @Query("SELECT COALESCE(SUM(b.totalCost), 0.0) FROM BulkWaterPurchase b WHERE b.apartmentId = :apartmentId AND b.billingCycleId = :billingCycleId")
    Double sumTotalCostByApartmentIdAndBillingCycleId(@Param("apartmentId") Long apartmentId, @Param("billingCycleId") Long billingCycleId);

    @Query("SELECT COALESCE(SUM(b.totalCost), 0.0) FROM BulkWaterPurchase b WHERE b.apartmentId = :apartmentId AND b.purchaseDate BETWEEN :startDate AND :endDate")
    Double sumTotalCostByApartmentIdAndPurchaseDateBetween(@Param("apartmentId") Long apartmentId, @Param("startDate") LocalDate startDate, @Param("endDate") LocalDate endDate);

    @Query("SELECT COALESCE(SUM(b.totalCost), 0.0) FROM BulkWaterPurchase b WHERE UPPER(b.communityName) = UPPER(:communityName) AND b.purchaseDate BETWEEN :startDate AND :endDate AND b.deleted = false")
    Double sumTotalCostByCommunityNameAndPurchaseDateBetween(@Param("communityName") String communityName, @Param("startDate") LocalDate startDate, @Param("endDate") LocalDate endDate);

    List<BulkWaterPurchase> findByDeletedFalse();
    List<BulkWaterPurchase> findByDeletedTrue();
}
