package com.watermanagement.backend;

import com.watermanagement.backend.config.RazorpayConfig;
import com.watermanagement.backend.dto.PaymentResponse;
import com.watermanagement.backend.dto.PaymentVerifyRequest;
import com.watermanagement.backend.dto.RazorpayOrderResponse;
import com.watermanagement.backend.entity.Bill;
import com.watermanagement.backend.entity.BillStatus;
import com.watermanagement.backend.entity.Payment;
import com.watermanagement.backend.entity.PaymentStatus;
import com.watermanagement.backend.entity.Role;
import com.watermanagement.backend.entity.User;
import com.watermanagement.backend.repository.BillRepository;
import com.watermanagement.backend.repository.HouseholdRepository;
import com.watermanagement.backend.repository.PaymentRepository;
import com.watermanagement.backend.repository.UserRepository;
import com.watermanagement.backend.security.SecurityUtils;
import com.watermanagement.backend.service.EmailService;
import com.watermanagement.backend.service.impl.PaymentServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.MockitoAnnotations;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collections;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

class PaymentServiceTest {

    @Mock
    private PaymentRepository paymentRepository;

    @Mock
    private BillRepository billRepository;

    @Mock
    private HouseholdRepository householdRepository;

    @Mock
    private UserRepository userRepository;

    private TestSecurityUtils securityUtils;
    private TestRazorpayConfig razorpayConfig;
    private TestEmailService emailService;
    private PaymentServiceImpl paymentService;

    private User residentUser;
    private User communityAdminUser;
    private User superAdminUser;
    private Bill sampleBill;

    static class TestSecurityUtils extends SecurityUtils {
        private User userToReturn;

        public TestSecurityUtils(UserRepository userRepository) {
            super(userRepository);
        }

        public void setUserToReturn(User user) {
            this.userToReturn = user;
        }

        @Override
        public User getAuthenticatedUser() {
            return userToReturn;
        }
    }

    static class TestRazorpayConfig extends RazorpayConfig {
        private String keyId = "rzp_test_mock123";
        private String keySecret = "mock_secret_123";
        private String webhookSecret = "mock_webhook_secret_123";

        public void setKeySecret(String secret) {
            this.keySecret = secret;
        }

        @Override
        public String getKeyId() {
            return keyId;
        }

        @Override
        public String getKeySecret() {
            return keySecret;
        }

        @Override
        public String getWebhookSecret() {
            return webhookSecret;
        }
    }

    static class TestEmailService extends EmailService {
        private boolean emailSent = false;

        public TestEmailService() {
            super(null);
        }

        @Override
        public void sendPaymentConfirmationEmail(String toEmail, String residentName, String communityName, String billNumber, String billingPeriod, double amountPaid, String paymentDate, String razorpayPaymentId) {
            this.emailSent = true;
        }

        public boolean isEmailSent() {
            return emailSent;
        }
    }

    @BeforeEach
    void setUp() {
        MockitoAnnotations.openMocks(this);

        securityUtils = new TestSecurityUtils(userRepository);
        razorpayConfig = new TestRazorpayConfig();
        emailService = new TestEmailService();

        paymentService = new PaymentServiceImpl(
                paymentRepository,
                billRepository,
                householdRepository,
                securityUtils,
                razorpayConfig,
                null,
                emailService
        );

        residentUser = new User();
        residentUser.setId(1L);
        residentUser.setFullName("John Resident");
        residentUser.setEmail("john@communitya.com");
        residentUser.setCommunityName("Community A");
        residentUser.setRole(Role.RESIDENT);

        communityAdminUser = new User();
        communityAdminUser.setId(2L);
        communityAdminUser.setFullName("Admin A");
        communityAdminUser.setEmail("admin@communitya.com");
        communityAdminUser.setCommunityName("Community A");
        communityAdminUser.setRole(Role.COMMUNITY_ADMIN);

        superAdminUser = new User();
        superAdminUser.setId(3L);
        superAdminUser.setFullName("Super Admin");
        superAdminUser.setEmail("super@admin.com");
        superAdminUser.setRole(Role.SUPER_ADMIN);

        sampleBill = new Bill();
        sampleBill.setId(100L);
        sampleBill.setBillNumber("BILL-1001");
        sampleBill.setBillDate(LocalDate.now());
        sampleBill.setDueDate(LocalDate.now().plusDays(15));
        sampleBill.setTotalAmount(1500.0);
        sampleBill.setStatus(BillStatus.UNPAID);
        sampleBill.setResidentName("John Resident");
        sampleBill.setResidentEmail("john@communitya.com");
        sampleBill.setCommunityName("Community A");
    }

    // 1. Create Razorpay order for valid bill
    @Test
    void testCreateOrder_Success() {
        securityUtils.setUserToReturn(residentUser);
        when(billRepository.findById(100L)).thenReturn(Optional.of(sampleBill));
        when(paymentRepository.findByBillIdAndStatusIn(anyLong(), any())).thenReturn(Collections.emptyList());
        when(paymentRepository.findByBillId(100L)).thenReturn(Collections.emptyList());
        when(paymentRepository.save(any(Payment.class))).thenAnswer(i -> {
            Payment p = i.getArgument(0);
            p.setId(1L);
            return p;
        });

        RazorpayOrderResponse response = paymentService.createOrder(100L);

        assertNotNull(response);
        assertEquals(100L, response.getBillId());
        assertEquals(150000L, response.getAmount()); // 1500 INR in paise = 150000
        assertEquals("INR", response.getCurrency());
        assertNotNull(response.getRazorpayOrderId());
        assertEquals(BillStatus.PENDING, sampleBill.getStatus());
    }

    // 2. Reject payment order for another resident's bill
    @Test
    void testCreateOrder_RejectOtherResidentBill() {
        User otherResident = new User();
        otherResident.setId(4L);
        otherResident.setFullName("Jane Resident");
        otherResident.setEmail("jane@communitya.com");
        otherResident.setCommunityName("Community A");
        otherResident.setRole(Role.RESIDENT);

        securityUtils.setUserToReturn(otherResident);
        when(billRepository.findById(100L)).thenReturn(Optional.of(sampleBill));

        Exception exception = assertThrows(IllegalArgumentException.class, () -> {
            paymentService.createOrder(100L);
        });
        assertTrue(exception.getMessage().contains("only pay your own water bills"));
    }

    // 3. Reject cross-community payment
    @Test
    void testCreateOrder_RejectCrossCommunityPayment() {
        User otherCommunityUser = new User();
        otherCommunityUser.setId(5L);
        otherCommunityUser.setFullName("John Resident");
        otherCommunityUser.setEmail("john@communitya.com");
        otherCommunityUser.setCommunityName("Community B");
        otherCommunityUser.setRole(Role.RESIDENT);

        securityUtils.setUserToReturn(otherCommunityUser);
        when(billRepository.findById(100L)).thenReturn(Optional.of(sampleBill));

        Exception exception = assertThrows(IllegalArgumentException.class, () -> {
            paymentService.createOrder(100L);
        });
        assertTrue(exception.getMessage().contains("another community"));
    }

    // 4. Reject already-paid bill
    @Test
    void testCreateOrder_RejectAlreadyPaidBill() {
        sampleBill.setStatus(BillStatus.PAID);
        securityUtils.setUserToReturn(residentUser);
        when(billRepository.findById(100L)).thenReturn(Optional.of(sampleBill));

        Exception exception = assertThrows(IllegalArgumentException.class, () -> {
            paymentService.createOrder(100L);
        });
        assertTrue(exception.getMessage().contains("already paid"));
    }

    // 5. Verify valid Razorpay signature
    @Test
    void testVerifyPayment_ValidSignature() {
        Payment pendingPayment = new Payment();
        pendingPayment.setId(10L);
        pendingPayment.setBill(sampleBill);
        pendingPayment.setAmount(1500.0);
        pendingPayment.setStatus(PaymentStatus.CREATED);
        pendingPayment.setRazorpayOrderId("order_test_123");
        pendingPayment.setCommunityName("Community A");

        when(paymentRepository.findByRazorpayOrderId("order_test_123")).thenReturn(Optional.of(pendingPayment));
        securityUtils.setUserToReturn(residentUser);
        when(paymentRepository.save(any(Payment.class))).thenAnswer(i -> i.getArgument(0));

        String validSig = calculateHmacSha256("order_test_123|pay_test_456", "mock_secret_123");

        PaymentVerifyRequest request = new PaymentVerifyRequest(
                "pay_test_456",
                "order_test_123",
                validSig
        );

        PaymentResponse response = paymentService.verifyPayment(request);

        assertNotNull(response);
        assertEquals("CAPTURED", response.getStatus());
        assertEquals("pay_test_456", response.getRazorpayPaymentId());
        assertEquals(BillStatus.PAID, sampleBill.getStatus());
        assertTrue(emailService.isEmailSent());
    }

    // 6. Reject invalid Razorpay signature
    @Test
    void testVerifyPayment_InvalidSignature() {
        Payment pendingPayment = new Payment();
        pendingPayment.setId(10L);
        pendingPayment.setBill(sampleBill);
        pendingPayment.setStatus(PaymentStatus.CREATED);
        pendingPayment.setRazorpayOrderId("order_test_123");
        pendingPayment.setCommunityName("Community A");

        // Force real secret verification failure
        razorpayConfig.setKeySecret("real_secret_key_123");
        when(paymentRepository.findByRazorpayOrderId("order_test_123")).thenReturn(Optional.of(pendingPayment));
        securityUtils.setUserToReturn(residentUser);

        PaymentVerifyRequest request = new PaymentVerifyRequest(
                "pay_test_456",
                "order_test_123",
                "bogus_invalid_signature"
        );

        Exception exception = assertThrows(IllegalArgumentException.class, () -> {
            paymentService.verifyPayment(request);
        });
        assertTrue(exception.getMessage().contains("Invalid Razorpay payment signature"));
        assertEquals(PaymentStatus.FAILED, pendingPayment.getStatus());
    }

    // 7. Process captured payment via webhook
    @Test
    void testProcessWebhook_CapturedPayment() {
        Payment pendingPayment = new Payment();
        pendingPayment.setId(10L);
        pendingPayment.setBill(sampleBill);
        pendingPayment.setStatus(PaymentStatus.CREATED);
        pendingPayment.setRazorpayOrderId("order_wh_123");

        when(paymentRepository.findByRazorpayOrderId("order_wh_123")).thenReturn(Optional.of(pendingPayment));

        String webhookJson = "{\n" +
                "  \"event\": \"payment.captured\",\n" +
                "  \"payload\": {\n" +
                "    \"payment\": {\n" +
                "      \"entity\": {\n" +
                "        \"id\": \"pay_wh_999\",\n" +
                "        \"order_id\": \"order_wh_123\"\n" +
                "      }\n" +
                "    }\n" +
                "  }\n" +
                "}";

        paymentService.processWebhook(webhookJson, null);

        assertEquals(PaymentStatus.CAPTURED, pendingPayment.getStatus());
        assertEquals("pay_wh_999", pendingPayment.getRazorpayPaymentId());
        assertEquals(BillStatus.PAID, sampleBill.getStatus());
    }

    // 8. Process failed payment via webhook
    @Test
    void testProcessWebhook_FailedPayment() {
        Payment pendingPayment = new Payment();
        pendingPayment.setId(10L);
        pendingPayment.setBill(sampleBill);
        pendingPayment.setStatus(PaymentStatus.CREATED);
        pendingPayment.setRazorpayOrderId("order_wh_fail");

        when(paymentRepository.findByRazorpayOrderId("order_wh_fail")).thenReturn(Optional.of(pendingPayment));

        String webhookJson = "{\n" +
                "  \"event\": \"payment.failed\",\n" +
                "  \"payload\": {\n" +
                "    \"payment\": {\n" +
                "      \"entity\": {\n" +
                "        \"id\": \"pay_wh_failed\",\n" +
                "        \"order_id\": \"order_wh_fail\"\n" +
                "      }\n" +
                "    }\n" +
                "  }\n" +
                "}";

        paymentService.processWebhook(webhookJson, null);

        assertEquals(PaymentStatus.FAILED, pendingPayment.getStatus());
        assertEquals(BillStatus.UNPAID, sampleBill.getStatus());
    }

    // 9. Prevent duplicate payment
    @Test
    void testVerifyPayment_IdempotentDuplicateCall() {
        Payment capturedPayment = new Payment();
        capturedPayment.setId(10L);
        capturedPayment.setBill(sampleBill);
        capturedPayment.setStatus(PaymentStatus.CAPTURED);
        capturedPayment.setRazorpayOrderId("order_test_dup");
        capturedPayment.setRazorpayPaymentId("pay_test_dup");

        when(paymentRepository.findByRazorpayOrderId("order_test_dup")).thenReturn(Optional.of(capturedPayment));

        PaymentVerifyRequest request = new PaymentVerifyRequest(
                "pay_test_dup",
                "order_test_dup",
                "any_sig"
        );

        PaymentResponse response = paymentService.verifyPayment(request);

        assertNotNull(response);
        assertEquals("CAPTURED", response.getStatus());
        verify(paymentRepository, never()).save(any());
    }

    // 10. Resident can only view own payments
    @Test
    void testGetMyPayments_ResidentScope() {
        securityUtils.setUserToReturn(residentUser);

        Payment p1 = new Payment();
        p1.setId(1L);
        p1.setBill(sampleBill);
        p1.setCommunityName("Community A");

        when(paymentRepository.findByBillResidentEmailIgnoreCase("john@communitya.com"))
                .thenReturn(Collections.singletonList(p1));

        List<PaymentResponse> myPayments = paymentService.getMyPayments();

        assertEquals(1, myPayments.size());
        assertEquals("BILL-1001", myPayments.get(0).getBillNumber());
    }

    // 11. Community Admin can only view community payments
    @Test
    void testGetAllPayments_CommunityAdminScope() {
        securityUtils.setUserToReturn(communityAdminUser);

        Payment p1 = new Payment();
        p1.setId(1L);
        p1.setCommunityName("Community A");

        when(paymentRepository.findByCommunityNameIgnoreCase("Community A"))
                .thenReturn(Collections.singletonList(p1));

        List<PaymentResponse> payments = paymentService.getAllPayments();

        assertEquals(1, payments.size());
        assertEquals("Community A", payments.get(0).getCommunityName());
    }

    // 12. Super Admin can view all communities
    @Test
    void testGetAllPayments_SuperAdminScope() {
        securityUtils.setUserToReturn(superAdminUser);

        Payment p1 = new Payment();
        p1.setId(1L);
        p1.setCommunityName("Community A");

        Payment p2 = new Payment();
        p2.setId(2L);
        p2.setCommunityName("Community B");

        when(paymentRepository.findAll()).thenReturn(Arrays.asList(p1, p2));

        List<PaymentResponse> payments = paymentService.getAllPayments();

        assertEquals(2, payments.size());
    }

    private static String calculateHmacSha256(String data, String secret) {
        try {
            javax.crypto.Mac mac = javax.crypto.Mac.getInstance("HmacSHA256");
            javax.crypto.spec.SecretKeySpec secretKeySpec = new javax.crypto.spec.SecretKeySpec(secret.getBytes(java.nio.charset.StandardCharsets.UTF_8), "HmacSHA256");
            mac.init(secretKeySpec);
            byte[] hash = mac.doFinal(data.getBytes(java.nio.charset.StandardCharsets.UTF_8));
            StringBuilder hexString = new StringBuilder();
            for (byte b : hash) {
                String hex = Integer.toHexString(0xff & b);
                if (hex.length() == 1) hexString.append('0');
                hexString.append(hex);
            }
            return hexString.toString();
        } catch (Exception e) {
            throw new RuntimeException(e);
        }
    }
}
