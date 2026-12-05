package com.watermanagement.backend.dto;

public class RazorpayOrderResponse {
    private Long paymentId;
    private String razorpayOrderId;
    private String razorpayKeyId;
    private Long amount; // in paise
    private String currency;
    private Long billId;
    private String billNumber;
    private String communityName;
    private String residentName;
    private String residentEmail;

    public RazorpayOrderResponse() {
    }

    public RazorpayOrderResponse(Long paymentId, String razorpayOrderId, String razorpayKeyId,
                                 Long amount, String currency, Long billId, String billNumber,
                                 String communityName, String residentName, String residentEmail) {
        this.paymentId = paymentId;
        this.razorpayOrderId = razorpayOrderId;
        this.razorpayKeyId = razorpayKeyId;
        this.amount = amount;
        this.currency = currency;
        this.billId = billId;
        this.billNumber = billNumber;
        this.communityName = communityName;
        this.residentName = residentName;
        this.residentEmail = residentEmail;
    }

    public Long getPaymentId() {
        return paymentId;
    }

    public void setPaymentId(Long paymentId) {
        this.paymentId = paymentId;
    }

    public String getRazorpayOrderId() {
        return razorpayOrderId;
    }

    public void setRazorpayOrderId(String razorpayOrderId) {
        this.razorpayOrderId = razorpayOrderId;
    }

    public String getRazorpayKeyId() {
        return razorpayKeyId;
    }

    public void setRazorpayKeyId(String razorpayKeyId) {
        this.razorpayKeyId = razorpayKeyId;
    }

    public Long getAmount() {
        return amount;
    }

    public void setAmount(Long amount) {
        this.amount = amount;
    }

    public String getCurrency() {
        return currency;
    }

    public void setCurrency(String currency) {
        this.currency = currency;
    }

    public Long getBillId() {
        return billId;
    }

    public void setBillId(Long billId) {
        this.billId = billId;
    }

    public String getBillNumber() {
        return billNumber;
    }

    public void setBillNumber(String billNumber) {
        this.billNumber = billNumber;
    }

    public String getCommunityName() {
        return communityName;
    }

    public void setCommunityName(String communityName) {
        this.communityName = communityName;
    }

    public String getResidentName() {
        return residentName;
    }

    public void setResidentName(String residentName) {
        this.residentName = residentName;
    }

    public String getResidentEmail() {
        return residentEmail;
    }

    public void setResidentEmail(String residentEmail) {
        this.residentEmail = residentEmail;
    }
}
