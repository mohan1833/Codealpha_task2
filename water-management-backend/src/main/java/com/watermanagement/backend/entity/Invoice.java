package com.watermanagement.backend.entity;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "invoices")
public class Invoice {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false)
    private String invoiceNumber;

    @Column(nullable = false)
    private Long billingCycleId;

    @Column(nullable = false)
    private Long householdId;

    private Long residentId;

    @Column(nullable = false)
    private LocalDate issueDate;

    @Column(nullable = false)
    private LocalDate dueDate;

    private Double meteredUnits = 0.0;

    private Double tieredWaterCharge = 0.0;

    private Double procurementCostShare = 0.0;

    private Double unmeteredAreaCharge = 0.0;

    private Double fixedCharge = 0.0;

    private Double taxAmount = 0.0;

    @Column(nullable = false)
    private Double totalAmount;

    private String status = "UNPAID"; // UNPAID, PAID, OVERDUE

    private Boolean isAbnormalUsage = false;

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

    public Invoice() {
    }

    public Invoice(Long id, String invoiceNumber, Long billingCycleId, Long householdId, Long residentId,
                   LocalDate issueDate, LocalDate dueDate, Double meteredUnits, Double tieredWaterCharge,
                   Double procurementCostShare, Double unmeteredAreaCharge, Double fixedCharge, Double taxAmount,
                   Double totalAmount, String status, Boolean isAbnormalUsage) {
        this.id = id;
        this.invoiceNumber = invoiceNumber;
        this.billingCycleId = billingCycleId;
        this.householdId = householdId;
        this.residentId = residentId;
        this.issueDate = issueDate;
        this.dueDate = dueDate;
        this.meteredUnits = meteredUnits;
        this.tieredWaterCharge = tieredWaterCharge;
        this.procurementCostShare = procurementCostShare;
        this.unmeteredAreaCharge = unmeteredAreaCharge;
        this.fixedCharge = fixedCharge;
        this.taxAmount = taxAmount;
        this.totalAmount = totalAmount;
        this.status = status != null ? status : "UNPAID";
        this.isAbnormalUsage = isAbnormalUsage != null ? isAbnormalUsage : false;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getInvoiceNumber() {
        return invoiceNumber;
    }

    public void setInvoiceNumber(String invoiceNumber) {
        this.invoiceNumber = invoiceNumber;
    }

    public Long getBillingCycleId() {
        return billingCycleId;
    }

    public void setBillingCycleId(Long billingCycleId) {
        this.billingCycleId = billingCycleId;
    }

    public Long getHouseholdId() {
        return householdId;
    }

    public void setHouseholdId(Long householdId) {
        this.householdId = householdId;
    }

    public Long getResidentId() {
        return residentId;
    }

    public void setResidentId(Long residentId) {
        this.residentId = residentId;
    }

    public LocalDate getIssueDate() {
        return issueDate;
    }

    public void setIssueDate(LocalDate issueDate) {
        this.issueDate = issueDate;
    }

    public LocalDate getDueDate() {
        return dueDate;
    }

    public void setDueDate(LocalDate dueDate) {
        this.dueDate = dueDate;
    }

    public Double getMeteredUnits() {
        return meteredUnits;
    }

    public void setMeteredUnits(Double meteredUnits) {
        this.meteredUnits = meteredUnits;
    }

    public Double getTieredWaterCharge() {
        return tieredWaterCharge;
    }

    public void setTieredWaterCharge(Double tieredWaterCharge) {
        this.tieredWaterCharge = tieredWaterCharge;
    }

    public Double getProcurementCostShare() {
        return procurementCostShare;
    }

    public void setProcurementCostShare(Double procurementCostShare) {
        this.procurementCostShare = procurementCostShare;
    }

    public Double getUnmeteredAreaCharge() {
        return unmeteredAreaCharge;
    }

    public void setUnmeteredAreaCharge(Double unmeteredAreaCharge) {
        this.unmeteredAreaCharge = unmeteredAreaCharge;
    }

    public Double getFixedCharge() {
        return fixedCharge;
    }

    public void setFixedCharge(Double fixedCharge) {
        this.fixedCharge = fixedCharge;
    }

    public Double getTaxAmount() {
        return taxAmount;
    }

    public void setTaxAmount(Double taxAmount) {
        this.taxAmount = taxAmount;
    }

    public Double getTotalAmount() {
        return totalAmount;
    }

    public void setTotalAmount(Double totalAmount) {
        this.totalAmount = totalAmount;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public Boolean getIsAbnormalUsage() {
        return isAbnormalUsage;
    }

    public void setIsAbnormalUsage(Boolean isAbnormalUsage) {
        this.isAbnormalUsage = isAbnormalUsage;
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
