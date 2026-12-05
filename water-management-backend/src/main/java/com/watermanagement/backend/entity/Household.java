package com.watermanagement.backend.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

@Entity
@Table(name = "households")
public class Household {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "House Number is required")
    @Column(unique = true)
    private String houseNumber;

    @NotNull(message = "Total Members is required")
    @Min(value = 1, message = "Total Members must be greater than 0")
    private Integer totalMembers;

    private String waterMeterNumber;

    private Double areaSqFt = 1000.0; // Fallback area in sq ft for unmetered distribution

    private Double usageThreshold = 50.0; // Usage threshold in units/kL per cycle or daily

    @ManyToOne
    @JoinColumn(name = "apartment_id")
    private Apartment apartment;

    @OneToOne
    @JoinColumn(name = "resident_id")
    private User resident;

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

    public Household() {
    }

    public Household(Long id,
                     String houseNumber,
                     Integer totalMembers,
                     String waterMeterNumber,
                     Double areaSqFt,
                     Double usageThreshold,
                     Apartment apartment,
                     User resident) {
        this.id = id;
        this.houseNumber = houseNumber;
        this.totalMembers = totalMembers;
        this.waterMeterNumber = waterMeterNumber;
        this.areaSqFt = areaSqFt != null ? areaSqFt : 1000.0;
        this.usageThreshold = usageThreshold != null ? usageThreshold : 50.0;
        this.apartment = apartment;
        this.resident = resident;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getHouseNumber() {
        return houseNumber;
    }

    public void setHouseNumber(String houseNumber) {
        this.houseNumber = houseNumber;
    }

    public Integer getTotalMembers() {
        return totalMembers;
    }

    public void setTotalMembers(Integer totalMembers) {
        this.totalMembers = totalMembers;
    }

    public String getWaterMeterNumber() {
        return waterMeterNumber;
    }

    public void setWaterMeterNumber(String waterMeterNumber) {
        this.waterMeterNumber = waterMeterNumber;
    }

    public Double getAreaSqFt() {
        return areaSqFt;
    }

    public void setAreaSqFt(Double areaSqFt) {
        this.areaSqFt = areaSqFt;
    }

    public Double getUsageThreshold() {
        return usageThreshold;
    }

    public void setUsageThreshold(Double usageThreshold) {
        this.usageThreshold = usageThreshold;
    }

    public Apartment getApartment() {
        return apartment;
    }

    public void setApartment(Apartment apartment) {
        this.apartment = apartment;
    }

    public User getResident() {
        return resident;
    }

    public void setResident(User resident) {
        this.resident = resident;
    }

    public String getCommunityName() {
        if (communityName != null) return communityName;
        if (apartment != null) return apartment.getApartmentName();
        return null;
    }

    public void setCommunityName(String communityName) {
        this.communityName = communityName;
    }
}