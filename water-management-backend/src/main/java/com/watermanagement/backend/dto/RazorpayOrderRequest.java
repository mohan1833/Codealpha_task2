package com.watermanagement.backend.dto;

public class RazorpayOrderRequest {
    private Long billId;

    public RazorpayOrderRequest() {
    }

    public RazorpayOrderRequest(Long billId) {
        this.billId = billId;
    }

    public Long getBillId() {
        return billId;
    }

    public void setBillId(Long billId) {
        this.billId = billId;
    }
}
