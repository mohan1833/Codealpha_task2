package com.watermanagement.backend.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;

public class BulkWaterPurchaseRequest {

    private Long apartmentId;

    private Long billingCycleId;

    private String communityName;

    @NotBlank(message = "Vendor Name is required")
    private String vendorName;

    @NotNull(message = "Quantity in Litres is required")
    @Min(value = 0, message = "Quantity cannot be negative")
    private Double quantityLitres;

    @NotNull(message = "Total Cost is required")
    @Min(value = 0, message = "Total Cost cannot be negative")
    private Double totalCost;

    @NotNull(message = "Purchase Date is required")
    private LocalDate purchaseDate;

    private String invoiceNumber;

    private String paymentStatus;

    private String paymentMethod;

    private String remarks;

    public BulkWaterPurchaseRequest() {
    }

    public Long getApartmentId() {
        return apartmentId;
    }

    public void setApartmentId(Long apartmentId) {
        this.apartmentId = apartmentId;
    }

    public Long getBillingCycleId() {
        return billingCycleId;
    }

    public void setBillingCycleId(Long billingCycleId) {
        this.billingCycleId = billingCycleId;
    }

    public String getVendorName() {
        return vendorName;
    }

    public void setVendorName(String vendorName) {
        this.vendorName = vendorName;
    }

    public Double getQuantityLitres() {
        return quantityLitres;
    }

    public void setQuantityLitres(Double quantityLitres) {
        this.quantityLitres = quantityLitres;
    }

    public Double getTotalCost() {
        return totalCost;
    }

    public void setTotalCost(Double totalCost) {
        this.totalCost = totalCost;
    }

    public LocalDate getPurchaseDate() {
        return purchaseDate;
    }

    public void setPurchaseDate(LocalDate purchaseDate) {
        this.purchaseDate = purchaseDate;
    }

    public String getInvoiceNumber() {
        return invoiceNumber;
    }

    public void setInvoiceNumber(String invoiceNumber) {
        this.invoiceNumber = invoiceNumber;
    }

    public String getPaymentStatus() {
        return paymentStatus;
    }

    public void setPaymentStatus(String paymentStatus) {
        this.paymentStatus = paymentStatus;
    }

    public String getPaymentMethod() {
        return paymentMethod;
    }

    public void setPaymentMethod(String paymentMethod) {
        this.paymentMethod = paymentMethod;
    }

    public String getRemarks() {
        return remarks;
    }

    public void setRemarks(String remarks) {
        this.remarks = remarks;
    }

    public String getCommunityName() {
        return communityName;
    }

    public void setCommunityName(String communityName) {
        this.communityName = communityName;
    }
}
