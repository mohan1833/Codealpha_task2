package com.watermanagement.backend.service;

import com.watermanagement.backend.entity.WaterMeter;
import java.util.List;

public interface WaterMeterService {
    WaterMeter saveMeter(WaterMeter waterMeter);
    List<WaterMeter> getAllMeters();
    WaterMeter getMeterById(Long id);
    WaterMeter updateMeter(Long id, WaterMeter waterMeter);
    void deleteMeter(Long id);
}
