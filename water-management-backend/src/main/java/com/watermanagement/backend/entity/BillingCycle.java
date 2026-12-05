package com.watermanagement.backend.entity;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "billing_cycles")
public class BillingCycle {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String cycleName; // e.g. "August 2026"

    private LocalDate startDate;

    private LocalDate endDate;

    private Boolean billGenerated = false;

    private String status = "OPEN"; // OPEN, FINALISED, ARCHIVED

    private Double totalProcurementCost = 0.0;

    private Double totalConsumption = 0.0;

    private Integer generatedBillsCount = 0;

    private Long apartmentId;

    private String communityName;

    private LocalDateTime createdAt = LocalDateTime.now();

    public BillingCycle() {
    }

    public BillingCycle(Long id, String cycleName, LocalDate startDate, LocalDate endDate, Boolean billGenerated,
                        String status, Double totalProcurementCost, Double totalConsumption,
                        Integer generatedBillsCount, Long apartmentId) {
        this.id = id;
        this.cycleName = cycleName;
        this.startDate = startDate;
        this.endDate = endDate;
        this.billGenerated = billGenerated;
        this.status = status != null ? status : "OPEN";
        this.totalProcurementCost = totalProcurementCost != null ? totalProcurementCost : 0.0;
        this.totalConsumption = totalConsumption != null ? totalConsumption : 0.0;
        this.generatedBillsCount = generatedBillsCount != null ? generatedBillsCount : 0;
        this.apartmentId = apartmentId;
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