package com.watermanagement.backend.repository;

import com.watermanagement.backend.entity.Payment;
import com.watermanagement.backend.entity.PaymentStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface PaymentRepository extends JpaRepository<Payment, Long> {
    List<Payment> findByCommunityName(String communityName);
    List<Payment> findByCommunityNameIgnoreCase(String communityName);
    List<Payment> findByBillResidenceCommunityName(String communityName);
    List<Payment> findByBillResidentEmailIgnoreCase(String residentEmail);
    List<Payment> findByBillResidentNameIgnoreCase(String residentName);
    List<Payment> findByPayerNameIgnoreCase(String payerName);
    
    Optional<Payment> findByRazorpayOrderId(String razorpayOrderId);
    Optional<Payment> findByRazorpayPaymentId(String razorpayPaymentId);
    List<Payment> findByBillId(Long billId);
    List<Payment> findByBillIdAndStatusIn(Long billId, Collection<PaymentStatus> statuses);
    List<Payment> findByDeletedFalse();
    List<Payment> findByDeletedTrue();
}