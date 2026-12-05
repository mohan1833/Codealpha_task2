package com.watermanagement.backend.service;

import com.watermanagement.backend.dto.PaymentRequest;
import com.watermanagement.backend.dto.PaymentResponse;
import com.watermanagement.backend.dto.PaymentVerifyRequest;
import com.watermanagement.backend.dto.RazorpayOrderResponse;

import java.util.List;

public interface PaymentService {

    RazorpayOrderResponse createOrder(Long billId);

    PaymentResponse verifyPayment(PaymentVerifyRequest request);

    void processWebhook(String payload, String signature);

    PaymentResponse makePayment(PaymentRequest request);

    List<PaymentResponse> getAllPayments();

    List<PaymentResponse> getMyPayments();

    List<PaymentResponse> getPaymentsByBill(Long billId);

    PaymentResponse getPayment(Long id);
}