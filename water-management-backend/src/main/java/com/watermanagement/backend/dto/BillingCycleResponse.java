package com.watermanagement.backend.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;

public class BillingCycleResponse {

    private Long id;
    private String cycleName;
    private LocalDate startDate;
    private LocalDate endDate;
    private Boolean billGenerated;
    private String status;
    private Double totalProcurementCost;
    private Double totalConsumption;
    private Integer generatedBillsCount;
    private Long apartmentId;
    private String communityName;
    private LocalDateTime createdAt;

    public BillingCycleResponse() {
    }

    public BillingCycleResponse(Long id, String cycleName, LocalDate startDate, LocalDate endDate,
                                Boolean billGenerated, String status, Double totalProcurementCost,
                                Double totalConsumption, Integer generatedBillsCount, Long apartmentId,
                                LocalDateTime createdAt) {
        this(id, cycleName, startDate, endDate, billGenerated, status, totalProcurementCost, totalConsumption, generatedBillsCount, apartmentId, null, createdAt);
    }

    public BillingCycleResponse(Long id, String cycleName, LocalDate startDate, LocalDate endDate,
                                Boolean billGenerated, String status, Double totalProcurementCost,
                                Double totalConsumption, Integer generatedBillsCount, Long apartmentId,
                                String communityName, LocalDateTime createdAt) {
        this.id = id;
        this.cycleName = cycleName;
        this.startDate = startDate;
        this.endDate = endDate;
        this.billGenerated = billGenerated;
        this.status = status;
        this.totalProcurementCost = totalProcurementCost;
        this.totalConsumption = totalConsumption;
        this.generatedBillsCount = generatedBillsCount;
        this.apartmentId = apartmentId;
        this.communityName = communityName;
        this.createdAt = createdAt;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getCycleName() {
        return cycleName;
    }

    public void setCycleName(String cycleName) {
        this.cycleName = cycleName;
    }

    public LocalDate getStartDate() {
        return startDate;
    }

    public void setStartDate(LocalDate startDate) {
        this.startDate = startDate;
    }

    public LocalDate getEndDate() {
        return endDate;
    }

    public void setEndDate(LocalDate endDate) {
        this.endDate = endDate;
    }

    public Boolean getBillGenerated() {
        return billGenerated;
    }

    public void setBillGenerated(Boolean billGenerated) {
        this.billGenerated = billGenerated;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public Double getTotalProcurementCost() {
        return totalProcurementCost;
    }

    public void setTotalProcurementCost(Double totalProcurementCost) {
        this.totalProcurementCost = totalProcurementCost;
    }

    public Double getTotalConsumption() {
        return totalConsumption;
    }

    public void setTotalConsumption(Double totalConsumption) {
        this.totalConsumption = totalConsumption;
    }

    public Integer getGeneratedBillsCount() {
        return generatedBillsCount;
    }

    public void setGeneratedBillsCount(Integer generatedBillsCount) {
        this.generatedBillsCount = generatedBillsCount;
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

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}
