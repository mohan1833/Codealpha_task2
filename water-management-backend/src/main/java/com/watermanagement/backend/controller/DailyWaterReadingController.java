package com.watermanagement.backend.controller;

import com.watermanagement.backend.entity.DailyWaterReading;
import com.watermanagement.backend.service.DailyWaterReadingService;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.YearMonth;
import java.util.List;

@RestController
@RequestMapping("/api/daily-water-readings")
@CrossOrigin(origins = "http://localhost:5173")
public class DailyWaterReadingController {

    private final DailyWaterReadingService service;

    public DailyWaterReadingController(DailyWaterReadingService service) {
        this.service = service;
    }

    @GetMapping
    public List<DailyWaterReading> getAllReadings() {
        return service.getDailyReadings();
    }

    @PostMapping
    public DailyWaterReading createReading(@RequestBody DailyWaterReading reading) {
        return service.createDailyReading(reading);
    }

    @PutMapping("/{id}")
    public DailyWaterReading updateReading(@PathVariable Long id, @RequestBody DailyWaterReading reading) {
        return service.updateDailyReading(id, reading);
    }

    @DeleteMapping("/{id}")
    public String deleteReading(@PathVariable Long id) {
        service.deleteDailyReading(id);
        return "Daily Water Reading deleted successfully";
    }

    @GetMapping("/export")
    public ResponseEntity<String> exportCsv(
            @RequestParam(required = false) Integer year,
            @RequestParam(required = false) Integer month) {

        LocalDate startDate;
        LocalDate endDate;

        if (year != null && month != null) {
            YearMonth ym = YearMonth.of(year, month);
            startDate = ym.atDay(1);
            endDate = ym.atEndOfMonth();
        } else if (year != null) {
            startDate = LocalDate.of(year, 1, 1);
            endDate = LocalDate.of(year, 12, 31);
        } else {
            YearMonth ym = YearMonth.now();
            startDate = ym.atDay(1);
            endDate = ym.atEndOfMonth();
        }

        List<DailyWaterReading> readings = service.getDailyReadingsByPeriod(startDate, endDate);

        StringBuilder csv = new StringBuilder("Date,Water Supplied\n");
        for (DailyWaterReading r : readings) {
            csv.append(r.getReadingDate()).append(",").append(r.getWaterSupplied()).append("\n");
        }

        String filename = "Bulk_Water_Readings_" + (year != null ? year : "period") + (month != null ? "_" + month : "") + ".csv";

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + filename + "\"")
                .contentType(MediaType.parseMediaType("text/csv"))
                .body(csv.toString());
    }
}
