package com.watermanagement.backend.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;

public class BulkWaterPurchaseResponse {

    private Long id;
    private Long apartmentId;
    private String communityName;
    private Long billingCycleId;
    private String vendorName;
    private Double quantityLitres;
    private Double totalCost;
    private Double costPerKL;
    private LocalDate purchaseDate;
    private String invoiceNumber;
    private String paymentStatus;
    private String paymentMethod;
    private String remarks;
    private LocalDateTime createdAt;

    public BulkWaterPurchaseResponse() {
    }

    public BulkWaterPurchaseResponse(Long id, Long apartmentId, String communityName, Long billingCycleId, String vendorName,
                                     Double quantityLitres, Double totalCost, Double costPerKL,
                                     LocalDate purchaseDate, String invoiceNumber, String paymentStatus, String paymentMethod,
                                     String remarks, LocalDateTime createdAt) {
        this.id = id;
        this.apartmentId = apartmentId;
        this.communityName = communityName;
        this.billingCycleId = billingCycleId;
        this.vendorName = vendorName;
        this.quantityLitres = quantityLitres;
        this.totalCost = totalCost;
        this.costPerKL = costPerKL;
        this.purchaseDate = purchaseDate;
        this.invoiceNumber = invoiceNumber;
        this.paymentStatus = paymentStatus;
        this.paymentMethod = paymentMethod;
        this.remarks = remarks;
        this.createdAt = createdAt;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getApartmentId() {
        return apartmentId;
    }

    public void setApartmentId(Long apartmentId) {
        this.apartmentId = apartmentId;
    }

    public String getCommunityName() {
        return communityName;
    }

    public void setCommunityName(String communityName) {
        this.communityName = communityName;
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

    public Double getCostPerKL() {
        return costPerKL;
    }

    public void setCostPerKL(Double costPerKL) {
        this.costPerKL = costPerKL;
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

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}
