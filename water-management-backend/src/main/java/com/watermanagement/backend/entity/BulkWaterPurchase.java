package com.watermanagement.backend.entity;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "bulk_water_purchases")
public class BulkWaterPurchase {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long apartmentId;

    private Long billingCycleId;

    @Column(nullable = false)
    private String vendorName;

    @Column(nullable = false)
    private Double quantityLitres;

    @Column(nullable = false)
    private Double totalCost;

    private Double costPerKL;

    @Column(nullable = false)
    private LocalDate purchaseDate;

    private String invoiceNumber;

    private String paymentStatus = "PENDING";

    private String paymentMethod;

    private String remarks;

    private String communityName;

    private Boolean deleted = false;
    private LocalDateTime deletedAt;
    private String deletedBy;

    public Boolean getDeleted() {
        return deleted != null ? deleted : false;
    }

    public void setDeleted(Boolean deleted) {
        this.deleted = deleted;
    }

    public LocalDateTime getDeletedAt() {
        return deletedAt;
    }

    public void setDeletedAt(LocalDateTime deletedAt) {
        this.deletedAt = deletedAt;
    }

    public String getDeletedBy() {
        return deletedBy;
    }

    public void setDeletedBy(String deletedBy) {
        this.deletedBy = deletedBy;
    }

    private LocalDateTime createdAt = LocalDateTime.now();

    public BulkWaterPurchase() {
    }

    public BulkWaterPurchase(Long id, Long apartmentId, Long billingCycleId, String vendorName,
                             Double quantityLitres, Double totalCost, Double costPerKL,
                             LocalDate purchaseDate, String invoiceNumber, String remarks) {
        this.id = id;
        this.apartmentId = apartmentId;
        this.billingCycleId = billingCycleId;
        this.vendorName = vendorName;
        this.quantityLitres = quantityLitres;
        this.totalCost = totalCost;
        this.costPerKL = costPerKL;
        this.purchaseDate = purchaseDate;
        this.invoiceNumber = invoiceNumber;
        this.remarks = remarks;
    }

    @PrePersist
    @PreUpdate
    public void calculateCostPerKL() {
        if (quantityLitres != null && quantityLitres > 0 && totalCost != null) {
            double quantityKL = quantityLitres / 1000.0;
            this.costPerKL = totalCost / quantityKL;
        }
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

    public String getCommunityName() {
        return communityName;
    }

    public void setCommunityName(String communityName) {
        this.communityName = communityName;
    }
}
