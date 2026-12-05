package com.watermanagement.backend.dto;

import jakarta.validation.constraints.NotNull;

public class BillRequest {

    @NotNull
    private Long meterReadingId;

    private Long tariffPlanId;

    public BillRequest() {
    }

    public Long getMeterReadingId() {
        return meterReadingId;
    }

    public void setMeterReadingId(Long meterReadingId) {
        this.meterReadingId = meterReadingId;
    }

    public Long getTariffPlanId() {
        return tariffPlanId;
    }

    public void setTariffPlanId(Long tariffPlanId) {
        this.tariffPlanId = tariffPlanId;
    }
}