package com.watermanagement.backend.repository;

import com.watermanagement.backend.entity.Invoice;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface InvoiceRepository extends JpaRepository<Invoice, Long> {
    List<Invoice> findByBillingCycleId(Long billingCycleId);
    List<Invoice> findByHouseholdId(Long householdId);
    List<Invoice> findByResidentId(Long residentId);
    Optional<Invoice> findByInvoiceNumber(String invoiceNumber);
    Optional<Invoice> findByBillingCycleIdAndHouseholdId(Long billingCycleId, Long householdId);
    List<Invoice> findByStatus(String status);
    List<Invoice> findByCommunityName(String communityName);
    List<Invoice> findByDeletedFalse();
    List<Invoice> findByDeletedTrue();
}
