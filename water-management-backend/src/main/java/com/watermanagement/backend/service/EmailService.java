package com.watermanagement.backend.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.mail.MailException;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;
import jakarta.mail.internet.MimeMessage;

@Service
public class EmailService {

    private static final Logger log = LoggerFactory.getLogger(EmailService.class);

    private final JavaMailSender mailSender;

    public EmailService(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    /**
     * Sends password reset email.
     * Throws MailException if delivery fails so caller can return an error response.
     */
    public void sendPasswordResetEmail(String toEmail, String residentName, String resetLink) throws MailException {
        if (toEmail == null || toEmail.trim().isEmpty()) {
            throw new IllegalArgumentException("Recipient email address is missing.");
        }

        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setTo(toEmail);
            helper.setSubject("Water Management System - Password Reset");

            String userName = (residentName != null && !residentName.trim().isEmpty()) ? residentName : "User";

            String htmlBody = "<h3>Hello " + userName + ",</h3>" +
                    "<p>We received a request to reset your Water Management System password.</p>" +
                    "<p>Click the button below to reset your password:</p>" +
                    "<p><a href='" + resetLink + "' style='padding:12px 24px; background:#06b6d4; color:#ffffff; text-decoration:none; border-radius:6px; font-weight:bold; display:inline-block; margin:12px 0;'>Reset Password</a></p>" +
                    "<p>If the button above does not work, copy and paste this URL into your browser:</p>" +
                    "<p><code style='background:#f3f4f6; padding:4px 8px; border-radius:4px;'>" + resetLink + "</code></p>" +
                    "<p>This link will expire in 30 minutes.</p>" +
                    "<p>If you did not request this password reset, you can safely ignore this email.</p>" +
                    "<br><p>Regards,<br><strong>Water Management System</strong></p>";

            helper.setText(htmlBody, true);
            mailSender.send(message);
            log.info("Password reset email successfully delivered via SMTP to: {}", toEmail);
        } catch (MailException me) {
            log.error("Failed to send password reset email to recipient: {}", toEmail, me);
            throw me;
        } catch (Exception e) {
            log.error("Unexpected error constructing password reset email to: {}", toEmail, e);
            throw new RuntimeException("Failed to send password reset email: " + e.getMessage(), e);
        }
    }

    /**
     * Sends bill generated email with full itemized details.
     */
    public void sendBillGeneratedEmail(
            String toEmail,
            String residentName,
            String communityName,
            String billNumber,
            String billDate,
            String dueDate,
            Double unitsConsumed,
            Double ratePerUnit,
            Double fixedCharge,
            Double waterCharge,
            Double totalAmount,
            String status) {

        if (toEmail == null || toEmail.trim().isEmpty()) {
            log.warn("Cannot send bill email for bill {}: Resident email is missing", billNumber);
            return;
        }

        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setTo(toEmail);
            helper.setSubject("Water Bill Generated - " + (billNumber != null ? billNumber : ""));

            String userName = (residentName != null && !residentName.trim().isEmpty()) ? residentName : "Resident";

            String htmlBody = "<h3>Hello " + userName + ",</h3>" +
                    "<p>Your monthly water bill <strong>" + billNumber + "</strong> has been generated for <strong>" + (communityName != null ? communityName : "Community") + "</strong>.</p>" +
                    "<div style='border:1px solid #e5e7eb; border-radius:8px; padding:16px; margin:16px 0; background:#f9fafb;'>" +
                    "<table style='width:100%; border-collapse:collapse;'>" +
                    "<tr><td style='padding:6px; color:#4b5563;'>Community:</td><td style='padding:6px; font-weight:bold;'>" + (communityName != null ? communityName : "N/A") + "</td></tr>" +
                    "<tr><td style='padding:6px; color:#4b5563;'>Bill Number:</td><td style='padding:6px; font-weight:bold;'>" + (billNumber != null ? billNumber : "N/A") + "</td></tr>" +
                    "<tr><td style='padding:6px; color:#4b5563;'>Bill Date:</td><td style='padding:6px; font-weight:bold;'>" + (billDate != null ? billDate : "N/A") + "</td></tr>" +
                    "<tr><td style='padding:6px; color:#4b5563;'>Due Date:</td><td style='padding:6px; font-weight:bold; color:#dc2626;'>" + (dueDate != null ? dueDate : "N/A") + "</td></tr>" +
                    "<tr><td style='padding:6px; color:#4b5563;'>Units Consumed:</td><td style='padding:6px; font-weight:bold;'>" + (unitsConsumed != null ? String.format("%.2f kL", unitsConsumed) : "0 kL") + "</td></tr>" +
                    "<tr><td style='padding:6px; color:#4b5563;'>Rate per Unit:</td><td style='padding:6px; font-weight:bold;'>₹" + (ratePerUnit != null ? String.format("%.2f", ratePerUnit) : "0.00") + "</td></tr>" +
                    "<tr><td style='padding:6px; color:#4b5563;'>Fixed Charge:</td><td style='padding:6px; font-weight:bold;'>₹" + (fixedCharge != null ? String.format("%.2f", fixedCharge) : "0.00") + "</td></tr>" +
                    "<tr><td style='padding:6px; color:#4b5563;'>Water Charge:</td><td style='padding:6px; font-weight:bold;'>₹" + (waterCharge != null ? String.format("%.2f", waterCharge) : "0.00") + "</td></tr>" +
                    "<tr style='border-top:2px solid #06b6d4;'><td style='padding:8px 6px; font-size:1.1em; font-weight:bold;'>Total Amount:</td><td style='padding:8px 6px; font-size:1.1em; font-weight:bold; color:#06b6d4;'>₹" + (totalAmount != null ? String.format("%.2f", totalAmount) : "0.00") + "</td></tr>" +
                    "<tr><td style='padding:6px; color:#4b5563;'>Status:</td><td style='padding:6px; font-weight:bold; color:#f59e0b;'>" + (status != null ? status : "PENDING") + "</td></tr>" +
                    "</table>" +
                    "</div>" +
                    "<p>Please log in to your Resident Dashboard to complete your payment safely via Razorpay.</p>" +
                    "<br><p>Regards,<br><strong>Water Management System</strong></p>";

            helper.setText(htmlBody, true);
            mailSender.send(message);
            log.info("Bill generated email successfully sent to: {}", toEmail);
        } catch (Exception e) {
            log.error("Failed to send bill generated email to {}: {}", toEmail, e.getMessage());
        }
    }

    public void sendInvoiceNotification(String toEmail, String residentName, String invoiceNo, double totalAmount, String dueDate) {
        sendBillGeneratedEmail(toEmail, residentName, null, invoiceNo, null, dueDate, null, null, null, null, totalAmount, "PENDING");
    }

    /**
     * Sends payment confirmation email after successful Razorpay payment verification.
     */
    public void sendPaymentConfirmationEmail(
            String toEmail,
            String residentName,
            String communityName,
            String billNumber,
            String billingPeriod,
            double amountPaid,
            String paymentDate,
            String razorpayPaymentId,
            String razorpayOrderId) {

        if (toEmail == null || toEmail.trim().isEmpty()) {
            log.warn("Cannot send payment confirmation email for bill {}: Resident email missing", billNumber);
            return;
        }

        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setTo(toEmail);
            helper.setSubject("Payment Successful - " + (billNumber != null ? billNumber : ""));

            String userName = (residentName != null && !residentName.trim().isEmpty()) ? residentName : "Resident";

            String htmlBody = "<h3>Dear " + userName + ",</h3>" +
                    "<p>Thank you! Your water bill payment has been successfully processed via Razorpay.</p>" +
                    "<div style='border:1px solid #10b981; border-radius:8px; padding:16px; margin:16px 0; background:#ecfdf5;'>" +
                    "<table style='width:100%; border-collapse:collapse;'>" +
                    "<tr><td style='padding:6px; color:#374151;'>Community:</td><td style='padding:6px; font-weight:bold;'>" + (communityName != null ? communityName : "N/A") + "</td></tr>" +
                    "<tr><td style='padding:6px; color:#374151;'>Bill Number:</td><td style='padding:6px; font-weight:bold;'>" + (billNumber != null ? billNumber : "N/A") + "</td></tr>" +
                    "<tr><td style='padding:6px; color:#374151;'>Billing Period:</td><td style='padding:6px; font-weight:bold;'>" + (billingPeriod != null ? billingPeriod : "N/A") + "</td></tr>" +
                    "<tr><td style='padding:6px; color:#374151;'>Amount Paid:</td><td style='padding:6px; font-weight:bold; color:#059669;'>₹" + String.format("%.2f", amountPaid) + "</td></tr>" +
                    "<tr><td style='padding:6px; color:#374151;'>Payment Date:</td><td style='padding:6px; font-weight:bold;'>" + (paymentDate != null ? paymentDate : "N/A") + "</td></tr>" +
                    "<tr><td style='padding:6px; color:#374151;'>Razorpay Payment ID:</td><td style='padding:6px; font-weight:bold;'>" + (razorpayPaymentId != null ? razorpayPaymentId : "N/A") + "</td></tr>" +
                    "<tr><td style='padding:6px; color:#374151;'>Razorpay Order ID:</td><td style='padding:6px; font-weight:bold;'>" + (razorpayOrderId != null ? razorpayOrderId : "N/A") + "</td></tr>" +
                    "<tr><td style='padding:6px; color:#374151;'>Status:</td><td style='padding:6px; font-weight:bold; color:#059669;'>PAID / CAPTURED</td></tr>" +
                    "</table>" +
                    "</div>" +
                    "<p>You can view and download your payment receipt directly from your Resident Dashboard.</p>" +
                    "<br><p>Regards,<br><strong>Water Management System</strong></p>";

            helper.setText(htmlBody, true);
            mailSender.send(message);
            log.info("Payment confirmation email successfully sent to: {}", toEmail);
        } catch (Exception e) {
            log.error("Failed to send payment confirmation email to {}: {}", toEmail, e.getMessage());
        }
    }

    public void sendPaymentConfirmationEmail(
            String toEmail,
            String residentName,
            String communityName,
            String billNumber,
            String billingPeriod,
            double amountPaid,
            String paymentDate,
            String razorpayPaymentId) {
        sendPaymentConfirmationEmail(toEmail, residentName, communityName, billNumber, billingPeriod, amountPaid, paymentDate, razorpayPaymentId, "N/A");
    }

    /**
     * Sends payment failure email notification.
     */
    public void sendPaymentFailureEmail(
            String toEmail,
            String residentName,
            String billNumber,
            Double amount,
            String dateTimeStr,
            String failureReason) {

        if (toEmail == null || toEmail.trim().isEmpty()) {
            log.warn("Cannot send payment failure email for bill {}: Resident email missing", billNumber);
            return;
        }

        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setTo(toEmail);
            helper.setSubject("Payment Failed - " + (billNumber != null ? billNumber : ""));

            String userName = (residentName != null && !residentName.trim().isEmpty()) ? residentName : "Resident";

            String htmlBody = "<h3>Dear " + userName + ",</h3>" +
                    "<p>Your payment transaction for water bill <strong>" + billNumber + "</strong> could not be processed.</p>" +
                    "<div style='border:1px solid #f87171; border-radius:8px; padding:16px; margin:16px 0; background:#fef2f2;'>" +
                    "<table style='width:100%; border-collapse:collapse;'>" +
                    "<tr><td style='padding:6px; color:#374151;'>Bill Number:</td><td style='padding:6px; font-weight:bold;'>" + (billNumber != null ? billNumber : "N/A") + "</td></tr>" +
                    "<tr><td style='padding:6px; color:#374151;'>Amount:</td><td style='padding:6px; font-weight:bold; color:#dc2626;'>₹" + (amount != null ? String.format("%.2f", amount) : "0.00") + "</td></tr>" +
                    "<tr><td style='padding:6px; color:#374151;'>Date/Time:</td><td style='padding:6px; font-weight:bold;'>" + (dateTimeStr != null ? dateTimeStr : "N/A") + "</td></tr>" +
                    "<tr><td style='padding:6px; color:#374151;'>Status:</td><td style='padding:6px; font-weight:bold; color:#dc2626;'>FAILED</td></tr>" +
                    "<tr><td style='padding:6px; color:#374151;'>Reason:</td><td style='padding:6px; color:#dc2626;'>" + (failureReason != null ? failureReason : "Signature verification failed or cancelled") + "</td></tr>" +
                    "</table>" +
                    "</div>" +
                    "<p>Please log in to your Resident Dashboard and try paying again.</p>" +
                    "<br><p>Regards,<br><strong>Water Management System</strong></p>";

            helper.setText(htmlBody, true);
            mailSender.send(message);
            log.info("Payment failure email sent to: {}", toEmail);
        } catch (Exception e) {
            log.error("Failed to send payment failure email to {}: {}", toEmail, e.getMessage());
        }
    }

    /**
     * Development Test Email.
     */
    public void sendTestEmail(String toEmail) throws MailException {
        if (toEmail == null || toEmail.trim().isEmpty()) {
            throw new IllegalArgumentException("Target email address is required.");
        }

        MimeMessage message = mailSender.createMimeMessage();
        try {
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setTo(toEmail);
            helper.setSubject("Water Management System - Test Email");

            String htmlBody = "<h3>Water Management System - Test Email</h3>" +
                    "<p>This is a real test email dispatched from your Water Management System backend via Gmail SMTP.</p>" +
                    "<p>If you are reading this in your inbox, your SMTP server configuration is working perfectly!</p>" +
                    "<br><p>Regards,<br><strong>Water Management System</strong></p>";

            helper.setText(htmlBody, true);
            mailSender.send(message);
            log.info("Test email successfully sent to: {}", toEmail);
        } catch (MailException me) {
            log.error("Failed to send test email to {}: {}", toEmail, me.getMessage());
            throw me;
        } catch (Exception e) {
            log.error("Unexpected error sending test email: {}", e.getMessage());
            throw new RuntimeException("Failed to send test email: " + e.getMessage(), e);
        }
    }

    public void sendDueDateReminderNotification(String toEmail, String residentName, String billNumber, double totalAmount, String dueDate) {
        if (toEmail == null || toEmail.trim().isEmpty()) return;
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setTo(toEmail);
            helper.setSubject("Reminder: Water Bill #" + billNumber + " Due Date Approaching (" + dueDate + ")");

            String htmlBody = "<h3>Dear " + (residentName != null ? residentName : "Resident") + ",</h3>" +
                    "<p>This is a friendly reminder that your water bill <strong>#" + billNumber + "</strong> is due on <strong>" + dueDate + "</strong>.</p>" +
                    "<p>Pending Amount: <strong>₹" + String.format("%.2f", totalAmount) + "</strong></p>" +
                    "<p>Please log in to your Resident Dashboard to pay your bill before the due date to avoid late charges.</p>" +
                    "<br><p>Regards,<br><strong>Water Management System</strong></p>";

            helper.setText(htmlBody, true);
            mailSender.send(message);
            log.info("Due date reminder email sent to: {}", toEmail);
        } catch (Exception e) {
            log.error("Due date reminder email error: {}", e.getMessage());
        }
    }

    public void sendUsageAlert(String toEmail, String residentName, String houseNo, double currentUsage, double limit, String alertType) {
        if (toEmail == null || toEmail.trim().isEmpty()) return;
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setTo(toEmail);
            helper.setSubject("Water Usage Alert (" + alertType + ") - House " + houseNo);

            String htmlBody = "<h3>Water Usage Alert</h3>" +
                    "<p>Dear " + (residentName != null ? residentName : "Resident") + ",</p>" +
                    "<p>We detected unusual water consumption for House <strong>" + houseNo + "</strong>.</p>" +
                    "<p>Current Recorded Usage: <strong>" + currentUsage + " kL</strong></p>" +
                    "<p>Configured Limit / Normal Baseline: <strong>" + limit + " kL</strong></p>" +
                    "<p>Please check for potential plumbing leaks or unaccounted water flow.</p>" +
                    "<br><p>Regards,<br><strong>Water Management System</strong></p>";

            helper.setText(htmlBody, true);
            mailSender.send(message);
            log.info("Usage alert email sent to: {}", toEmail);
        } catch (Exception e) {
            log.error("Usage alert email error: {}", e.getMessage());
        }
    }

    public void sendResidentInvitation(String toEmail, String residentName, String flatNo, String accessCode, String meterNumber) {
        if (toEmail == null || toEmail.trim().isEmpty()) return;
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setTo(toEmail);
            helper.setSubject("Invitation to Join WaterFlow - Flat " + (flatNo != null ? flatNo : ""));

            String setupLink = "http://localhost:5173/accept-invitation?code=" + accessCode;

            String meterInfo = (meterNumber != null && !meterNumber.isEmpty())
                    ? "<p>Assigned Water Meter Number: <strong>" + meterNumber + "</strong></p>"
                    : "";

            String htmlBody = "<h3>Welcome to WaterFlow, " + (residentName != null ? residentName : "Resident") + "!</h3>" +
                    "<p>Your Community Admin has invited you to set up your apartment water monitoring portal for Flat <strong>" + (flatNo != null ? flatNo : "") + "</strong>.</p>" +
                    meterInfo +
                    "<p>Your Access Key is: <code>" + accessCode + "</code></p>" +
                    "<p><a href='" + setupLink + "' style='padding:10px 20px; background:#06b6d4; color:#fff; text-decoration:none; border-radius:5px;'>Click Here to Set Your Password & Login</a></p>" +
                    "<br><p>Regards,<br><strong>Water Management System</strong></p>";

            helper.setText(htmlBody, true);
            mailSender.send(message);
            log.info("Invitation email successfully sent to: {}", toEmail);
        } catch (Exception e) {
            log.error("Invitation email error: {}", e.getMessage());
        }
    }
}
