package com.watermanagement.backend.dto;

public class TariffTierDto {

    private Long id;
    private Double minUnits;
    private Double maxUnits;
    private Double ratePerUnit;
    private Integer tierOrder;

    public TariffTierDto() {
    }

    public TariffTierDto(Long id, Double minUnits, Double maxUnits, Double ratePerUnit, Integer tierOrder) {
        this.id = id;
        this.minUnits = minUnits;
        this.maxUnits = maxUnits;
        this.ratePerUnit = ratePerUnit;
        this.tierOrder = tierOrder;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Double getMinUnits() {
        return minUnits;
    }

    public void setMinUnits(Double minUnits) {
        this.minUnits = minUnits;
    }

    public Double getMaxUnits() {
        return maxUnits;
    }

    public void setMaxUnits(Double maxUnits) {
        this.maxUnits = maxUnits;
    }

    public Double getRatePerUnit() {
        return ratePerUnit;
    }

    public void setRatePerUnit(Double ratePerUnit) {
        this.ratePerUnit = ratePerUnit;
    }

    public Integer getTierOrder() {
        return tierOrder;
    }

    public void setTierOrder(Integer tierOrder) {
        this.tierOrder = tierOrder;
    }
}
