package com.watermanagement.backend;

import com.watermanagement.backend.dto.*;
import com.watermanagement.backend.entity.*;
import com.watermanagement.backend.repository.*;
import com.watermanagement.backend.service.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@Transactional
public class BillingEngineTest {

    @Autowired
    private TariffPlanService tariffPlanService;

    @Autowired
    private BulkWaterPurchaseService bulkWaterPurchaseService;

    @Autowired
    private BillingCycleService billingCycleService;

    @Autowired
    private InvoiceService invoiceService;

    @Autowired
    private BillService billService;

    @Autowired
    private HouseholdRepository householdRepository;

    @Autowired
    private ApartmentRepository apartmentRepository;

    @Autowired
    private WaterMeterRepository waterMeterRepository;

    @Autowired
    private MeterReadingRepository meterReadingRepository;

    @Autowired
    private TariffPlanRepository tariffPlanRepository;

    private Apartment testApartment;

    @BeforeEach
    public void setup() {
        testApartment = new Apartment();
        testApartment.setApartmentName("Grand Heights Apartments");
        testApartment.setAddress("123 Tech Park Road");
        testApartment.setCity("Metropolis");
        testApartment.setPincode("560001");
        testApartment = apartmentRepository.save(testApartment);
    }

    @Test
    @DisplayName("Test Tiered Tariff Billing Calculation Math")
    public void testTieredTariffCalculation() {
        TariffPlanRequest request = new TariffPlanRequest();
        request.setName("Tiered Plan 2026");
        request.setPricePerUnit(5.0);
        request.setFixedCharge(50.0);
        request.setSeason("SUMMER");
        request.setEffectiveFrom(LocalDate.now().minusDays(10));
        request.setEffectiveTo(LocalDate.now().plusMonths(6));
        request.setIsActive(true);
        request.setApartmentId(testApartment.getId());

        List<TariffTierDto> tiers = new ArrayList<>();
        tiers.add(new TariffTierDto(null, 0.0, 10.0, 5.0, 1));  // Tier 1: 0-10 @ $5 -> $50
        tiers.add(new TariffTierDto(null, 10.0, 20.0, 8.0, 2)); // Tier 2: 10-20 @ $8 -> $80
        tiers.add(new TariffTierDto(null, 20.0, null, 12.0, 3)); // Tier 3: >20 @ $12 -> 5*12 = $60
        request.setTiers(tiers);

        TariffPlanResponse createdTariff = tariffPlanService.createTariff(request);
        assertNotNull(createdTariff.getId());
        assertEquals(3, createdTariff.getTiers().size());

        // Create household & meter reading with 25 units
        Household h1 = new Household();
        h1.setHouseNumber("A-101");
        h1.setTotalMembers(4);
        h1.setWaterMeterNumber("WM-A101");
        h1.setAreaSqFt(1200.0);
        h1.setApartment(testApartment);
        h1 = householdRepository.save(h1);

        WaterMeter wm = new WaterMeter();
        wm.setMeterNumber("WM-A101");
        wm.setConsumption(25.0);
        wm.setReadingDate(LocalDate.now());
        wm = waterMeterRepository.save(wm);

        MeterReading mr = new MeterReading();
        mr.setWaterMeter(wm);
        mr.setPreviousReading(100.0);
        mr.setCurrentReading(125.0);
        mr.setUnitsConsumed(25.0);
        mr.setReadingDate(LocalDate.now());
        meterReadingRepository.save(mr);

        // Open and Finalize Billing Cycle
        BillingCycleRequest cycleReq = new BillingCycleRequest();
        cycleReq.setCycleName("August 2026 Cycle");
        cycleReq.setStartDate(LocalDate.now().minusDays(5));
        cycleReq.setEndDate(LocalDate.now().plusDays(5));
        cycleReq.setApartmentId(testApartment.getId());

        BillingCycleResponse cycle = billingCycleService.openBillingCycle(cycleReq);
        assertEquals("OPEN", cycle.getStatus());

        List<InvoiceResponse> invoices = billingCycleService.finalizeBillingCycle(cycle.getId());
        assertFalse(invoices.isEmpty());

        InvoiceResponse inv = invoices.get(0);
        assertEquals(25.0, inv.getMeteredUnits());
        assertEquals(190.0, inv.getTieredWaterCharge()); // (10*5) + (10*8) + (5*12) = 50 + 80 + 60 = 190.0
        assertEquals(50.0, inv.getFixedCharge());
    }

    @Test
    @DisplayName("Test Bulk Procurement Cost & Area-Based Fallback Distribution")
    public void testProcurementAndUnmeteredFallback() {
        TariffPlan tariff = new TariffPlan();
        tariff.setName("Fallback Test Tariff");
        tariff.setIsActive(true);
        tariff.setPricePerUnit(10.0);
        tariff.setFixedCharge(50.0);
        tariff.setApartmentId(testApartment.getId());
        tariffPlanRepository.save(tariff);

        // Flat A (Metered)
        Household meteredH = new Household();
        meteredH.setHouseNumber("B-201");
        meteredH.setTotalMembers(3);
        meteredH.setWaterMeterNumber("WM-B201");
        meteredH.setAreaSqFt(1000.0);
        meteredH.setApartment(testApartment);
        meteredH = householdRepository.save(meteredH);

        WaterMeter wm = new WaterMeter();
        wm.setMeterNumber("WM-B201");
        wm.setConsumption(40.0);
        wm.setReadingDate(LocalDate.now());
        waterMeterRepository.save(wm);

        MeterReading mr = new MeterReading();
        mr.setWaterMeter(wm);
        mr.setPreviousReading(0.0);
        mr.setCurrentReading(40.0);
        mr.setUnitsConsumed(40.0);
        mr.setReadingDate(LocalDate.now());
        meterReadingRepository.save(mr);

        // Flat B (Unmetered household - Area 1500 sq ft)
        Household unmeteredH = new Household();
        unmeteredH.setHouseNumber("B-202");
        unmeteredH.setTotalMembers(5);
        unmeteredH.setWaterMeterNumber(null);
        unmeteredH.setAreaSqFt(1500.0);
        unmeteredH.setApartment(testApartment);
        unmeteredH = householdRepository.save(unmeteredH);

        // Create Billing Cycle & Bulk Water Purchase of $1000
        BillingCycleRequest cycleReq = new BillingCycleRequest();
        cycleReq.setCycleName("Bulk Test Cycle");
        cycleReq.setStartDate(LocalDate.now().minusDays(2));
        cycleReq.setEndDate(LocalDate.now().plusDays(2));
        cycleReq.setApartmentId(testApartment.getId());

        BillingCycleResponse cycle = billingCycleService.openBillingCycle(cycleReq);

        BulkWaterPurchaseRequest bulkReq = new BulkWaterPurchaseRequest();
        bulkReq.setApartmentId(testApartment.getId());
        bulkReq.setBillingCycleId(cycle.getId());
        bulkReq.setVendorName("Bisleri Tankers");
        bulkReq.setQuantityLitres(50000.0);
        bulkReq.setTotalCost(1000.0);
        bulkReq.setPurchaseDate(LocalDate.now());
        bulkWaterPurchaseService.createPurchase(bulkReq);

        // Finalize billing cycle
        List<InvoiceResponse> invoices = billingCycleService.finalizeBillingCycle(cycle.getId());
        assertEquals(2, invoices.size());

        final Long meteredId = meteredH.getId();
        final Long unmeteredId = unmeteredH.getId();
        InvoiceResponse meteredInv = invoices.stream().filter(i -> i.getHouseholdId().equals(meteredId)).findFirst().orElseThrow();
        InvoiceResponse unmeteredInv = invoices.stream().filter(i -> i.getHouseholdId().equals(unmeteredId)).findFirst().orElseThrow();

        assertTrue(meteredInv.getProcurementCostShare() > 0.0);
        assertEquals(0.0, meteredInv.getUnmeteredAreaCharge());

        assertEquals(0.0, unmeteredInv.getMeteredUnits());
        assertTrue(unmeteredInv.getUnmeteredAreaCharge() > 0.0);
    }

    @Test
    @DisplayName("Test Example Admin Configured Slab Calculation (0-10 @ $2, 10-15 @ $3.50, >15 @ $5, Fixed $150)")
    public void testExampleSlabCalculation() {
        TariffPlanRequest request = new TariffPlanRequest();
        request.setName("Community Slabs Tariff");
        request.setFixedCharge(150.0);
        request.setPricePerUnit(2.0);
        request.setSeason("SUMMER");
        request.setIsActive(true);
        request.setCommunityName("Green Valley Community");

        List<TariffTierDto> tiers = new ArrayList<>();
        tiers.add(new TariffTierDto(null, 0.0, 10.0, 2.0, 1));    // 0-10 @ $2
        tiers.add(new TariffTierDto(null, 10.0, 15.0, 3.50, 2));  // 10-15 @ $3.50
        tiers.add(new TariffTierDto(null, 15.0, null, 5.0, 3));   // >15 @ $5
        request.setTiers(tiers);

        TariffPlanResponse tariff = tariffPlanService.createTariff(request);
        assertNotNull(tariff.getId());
        assertTrue(tariff.getIsActive());

        WaterMeter wm = new WaterMeter();
        wm.setMeterNumber("WM-SLAB-18");
        wm.setCommunityName("Green Valley Community");
        wm.setConsumption(18.0);
        wm = waterMeterRepository.save(wm);

        MeterReading mr = new MeterReading();
        mr.setWaterMeter(wm);
        mr.setPreviousReading(0.0);
        mr.setCurrentReading(18.0);
        mr.setUnitsConsumed(18.0);
        mr.setCommunityName("Green Valley Community");
        mr = meterReadingRepository.save(mr);

        BillRequest billReq = new BillRequest();
        billReq.setMeterReadingId(mr.getId());

        BillResponse bill = billService.generateBill(billReq);
        assertNotNull(bill.getId());
        assertEquals(18.0, bill.getUnitsConsumed());
        assertEquals(150.0, bill.getFixedCharge());
        assertEquals(52.50, bill.getWaterCharge()); // 10*2 + 5*3.50 + 3*5 = 20 + 17.50 + 15 = 52.50
        assertEquals(202.50, bill.getTotalAmount()); // 52.50 + 150 = 202.50
    }

    @Test
    @DisplayName("Test Bill Generation Fails When No Active Tariff Exists For Community")
    public void testMissingActiveTariffThrowsException() {
        WaterMeter wm = new WaterMeter();
        wm.setMeterNumber("WM-NO-TARIFF");
        wm.setCommunityName("Unknown Community No Tariff");
        wm = waterMeterRepository.save(wm);

        MeterReading mr = new MeterReading();
        mr.setWaterMeter(wm);
        mr.setPreviousReading(0.0);
        mr.setCurrentReading(10.0);
        mr.setUnitsConsumed(10.0);
        mr.setCommunityName("Unknown Community No Tariff");
        mr = meterReadingRepository.save(mr);

        // Deactivate any active tariffs to ensure none exist for this community
        List<TariffPlan> activeTariffs = tariffPlanRepository.findByIsActiveTrue();
        for (TariffPlan tp : activeTariffs) {
            tp.setIsActive(false);
            tariffPlanRepository.save(tp);
        }

        BillRequest billReq = new BillRequest();
        billReq.setMeterReadingId(mr.getId());

        Exception exception = assertThrows(RuntimeException.class, () -> {
            billService.generateBill(billReq);
        });

        assertEquals("No active tariff configured for this community.", exception.getMessage());
    }
}
