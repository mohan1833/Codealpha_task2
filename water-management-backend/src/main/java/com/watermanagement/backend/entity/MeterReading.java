package com.watermanagement.backend.entity;

import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
@Table(name = "meter_readings")
public class MeterReading {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Double previousReading;

    private Double currentReading;

    private Double unitsConsumed;

    private String month;

    private Integer year;

    private LocalDate readingDate;

    @ManyToOne
    @JoinColumn(name = "water_meter_id")
    private WaterMeter waterMeter;

    private String communityName;

    private Boolean deleted = false;
    private java.time.LocalDateTime deletedAt;
    private String deletedBy;

    public Boolean getDeleted() {
        return deleted != null ? deleted : false;
    }

    public void setDeleted(Boolean deleted) {
        this.deleted = deleted;
    }

    public java.time.LocalDateTime getDeletedAt() {
        return deletedAt;
    }

    public void setDeletedAt(java.time.LocalDateTime deletedAt) {
        this.deletedAt = deletedAt;
    }

    public String getDeletedBy() {
        return deletedBy;
    }

    public void setDeletedBy(String deletedBy) {
        this.deletedBy = deletedBy;
    }

    public MeterReading() {
    }

    public MeterReading(Long id,
                        Double previousReading,
                        Double currentReading,
                        Double unitsConsumed,
                        String month,
                        Integer year,
                        LocalDate readingDate,
                        WaterMeter waterMeter) {
        this.id = id;
        this.previousReading = previousReading;
        this.currentReading = currentReading;
        this.unitsConsumed = unitsConsumed;
        this.month = month;
        this.year = year;
        this.readingDate = readingDate;
        this.waterMeter = waterMeter;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Double getPreviousReading() {
        return previousReading;
    }

    public void setPreviousReading(Double previousReading) {
        this.previousReading = previousReading;
    }

    public Double getCurrentReading() {
        return currentReading;
    }

    public void setCurrentReading(Double currentReading) {
        this.currentReading = currentReading;
    }

    public Double getUnitsConsumed() {
        return unitsConsumed;
    }

    public void setUnitsConsumed(Double unitsConsumed) {
        this.unitsConsumed = unitsConsumed;
    }

    public String getMonth() {
        return month;
    }

    public void setMonth(String month) {
        this.month = month;
    }

    public Integer getYear() {
        return year;
    }

    public void setYear(Integer year) {
        this.year = year;
    }

    public LocalDate getReadingDate() {
        return readingDate;
    }

    public void setReadingDate(LocalDate readingDate) {
        this.readingDate = readingDate;
    }

    public WaterMeter getWaterMeter() {
        return waterMeter;
    }

    public WaterMeter getHousehold() {
        return waterMeter;
    }

    public void setWaterMeter(WaterMeter waterMeter) {
        this.waterMeter = waterMeter;
    }

    public String getCommunityName() {
        if (communityName != null) return communityName;
        if (waterMeter != null) return waterMeter.getCommunityName();
        return null;
    }

    public void setCommunityName(String communityName) {
        this.communityName = communityName;
    }
}