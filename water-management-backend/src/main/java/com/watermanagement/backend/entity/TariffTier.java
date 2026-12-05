package com.watermanagement.backend.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;

@Entity
@Table(name = "tariff_tiers")
public class TariffTier {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "tariff_plan_id")
    @JsonIgnore
    private TariffPlan tariffPlan;

    @Column(nullable = false)
    private Double minUnits;

    private Double maxUnits; // null means unbounded (above minUnits)

    @Column(nullable = false)
    private Double ratePerUnit;

    @Column(nullable = false)
    private Integer tierOrder;

    public TariffTier() {
    }

    public TariffTier(Long id, TariffPlan tariffPlan, Double minUnits, Double maxUnits, Double ratePerUnit, Integer tierOrder) {
        this.id = id;
        this.tariffPlan = tariffPlan;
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

    public TariffPlan getTariffPlan() {
        return tariffPlan;
    }

    public void setTariffPlan(TariffPlan tariffPlan) {
        this.tariffPlan = tariffPlan;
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
