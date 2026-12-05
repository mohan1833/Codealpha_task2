package com.watermanagement.backend.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;

public class InvoiceResponse {

    private Long id;
    private String invoiceNumber;
    private Long billingCycleId;
    private String cycleName;
    private Long householdId;
    private String houseNumber;
    private Long residentId;
    private String residentName;
    private LocalDate issueDate;
    private LocalDate dueDate;
    private Double meteredUnits;
    private Double tieredWaterCharge;
    private Double procurementCostShare;
    private Double unmeteredAreaCharge;
    private Double fixedCharge;
    private Double taxAmount;
    private Double totalAmount;
    private String status;
    private Boolean isAbnormalUsage;
    private LocalDateTime createdAt;

    public InvoiceResponse() {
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

    public String getCycleName() {
        return cycleName;
    }

    public void setCycleName(String cycleName) {
        this.cycleName = cycleName;
    }

    public Long getHouseholdId() {
        return householdId;
    }

    public void setHouseholdId(Long householdId) {
        this.householdId = householdId;
    }

    public String getHouseNumber() {
        return houseNumber;
    }

    public void setHouseNumber(String houseNumber) {
        this.houseNumber = houseNumber;
    }

    public Long getResidentId() {
        return residentId;
    }

    public void setResidentId(Long residentId) {
        this.residentId = residentId;
    }

    public String getResidentName() {
        return residentName;
    }

    public void setResidentName(String residentName) {
        this.residentName = residentName;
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
}
