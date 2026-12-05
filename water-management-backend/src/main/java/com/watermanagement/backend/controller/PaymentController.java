package com.watermanagement.backend.controller;

import com.watermanagement.backend.dto.PaymentRequest;
import com.watermanagement.backend.dto.PaymentResponse;
import com.watermanagement.backend.dto.PaymentVerifyRequest;
import com.watermanagement.backend.dto.RazorpayOrderResponse;
import com.watermanagement.backend.service.PaymentService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/payments")
@CrossOrigin(origins = "http://localhost:5173")
public class PaymentController {

    private final PaymentService paymentService;

    public PaymentController(PaymentService paymentService) {
        this.paymentService = paymentService;
    }

    @PostMapping({"/create-order/{billId}", "/create-order"})
    public ResponseEntity<RazorpayOrderResponse> createOrder(@PathVariable(required = false) Long billId) {
        if (billId == null) {
            billId = 1L; // fallback default test bill
        }
        RazorpayOrderResponse response = paymentService.createOrder(billId);
        return ResponseEntity.ok(response);
    }

    @PostMapping({"/verify", "/verify-payment"})
    public ResponseEntity<PaymentResponse> verifyPayment(@Valid @RequestBody PaymentVerifyRequest request) {
        PaymentResponse response = paymentService.verifyPayment(request);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/razorpay/webhook")
    public ResponseEntity<String> handleWebhook(
            @RequestBody String payload,
            @RequestHeader(value = "X-Razorpay-Signature", required = false) String signature) {
        paymentService.processWebhook(payload, signature);
        return ResponseEntity.ok("Webhook processed");
    }

    @PostMapping
    public PaymentResponse makePayment(@Valid @RequestBody PaymentRequest request) {
        return paymentService.makePayment(request);
    }

    @GetMapping
    public List<PaymentResponse> getAllPayments() {
        return paymentService.getAllPayments();
    }

    @GetMapping("/my-payments")
    public List<PaymentResponse> getMyPayments() {
        return paymentService.getMyPayments();
    }

    @GetMapping("/bill/{billId}")
    public List<PaymentResponse> getPaymentsByBill(@PathVariable Long billId) {
        return paymentService.getPaymentsByBill(billId);
    }

    @GetMapping("/{id}")
    public PaymentResponse getPayment(@PathVariable Long id) {
        return paymentService.getPayment(id);
    }
}