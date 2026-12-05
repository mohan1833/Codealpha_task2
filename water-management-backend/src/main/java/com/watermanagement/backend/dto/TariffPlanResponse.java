package com.watermanagement.backend.dto;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

public class TariffPlanResponse {

    private Long id;
    private String name;
    private Double pricePerUnit;
    private Double fixedCharge;
    private String season;
    private LocalDate effectiveFrom;
    private LocalDate effectiveTo;
    private Boolean isActive;
    private Long apartmentId;
    private String communityName;
    private List<TariffTierDto> tiers = new ArrayList<>();

    public TariffPlanResponse() {
    }

    public TariffPlanResponse(Long id,
                               String name,
                               Double pricePerUnit,
                               Double fixedCharge,
                               String season,
                               LocalDate effectiveFrom,
                               LocalDate effectiveTo,
                               Boolean isActive,
                               Long apartmentId,
                               List<TariffTierDto> tiers) {
        this(id, name, pricePerUnit, fixedCharge, season, effectiveFrom, effectiveTo, isActive, apartmentId, null, tiers);
    }

    public TariffPlanResponse(Long id,
                               String name,
                               Double pricePerUnit,
                               Double fixedCharge,
                               String season,
                               LocalDate effectiveFrom,
                               LocalDate effectiveTo,
                               Boolean isActive,
                               Long apartmentId,
                               String communityName,
                               List<TariffTierDto> tiers) {
        this.id = id;
        this.name = name;
        this.pricePerUnit = pricePerUnit;
        this.fixedCharge = fixedCharge;
        this.season = season;
        this.effectiveFrom = effectiveFrom;
        this.effectiveTo = effectiveTo;
        this.isActive = isActive;
        this.apartmentId = apartmentId;
        this.communityName = communityName;
        this.tiers = tiers != null ? tiers : new ArrayList<>();
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public Double getPricePerUnit() {
        return pricePerUnit;
    }

    public void setPricePerUnit(Double pricePerUnit) {
        this.pricePerUnit = pricePerUnit;
    }

    public Double getFixedCharge() {
        return fixedCharge;
    }

    public void setFixedCharge(Double fixedCharge) {
        this.fixedCharge = fixedCharge;
    }

    public String getSeason() {
        return season;
    }

    public void setSeason(String season) {
        this.season = season;
    }

    public LocalDate getEffectiveFrom() {
        return effectiveFrom;
    }

    public void setEffectiveFrom(LocalDate effectiveFrom) {
        this.effectiveFrom = effectiveFrom;
    }

    public LocalDate getEffectiveTo() {
        return effectiveTo;
    }

    public void setEffectiveTo(LocalDate effectiveTo) {
        this.effectiveTo = effectiveTo;
    }

    public Boolean getIsActive() {
        return isActive;
    }

    public void setIsActive(Boolean isActive) {
        this.isActive = isActive;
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

    public List<TariffTierDto> getTiers() {
        return tiers;
    }

    public void setTiers(List<TariffTierDto> tiers) {
        this.tiers = tiers;
    }
}