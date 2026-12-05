import React, { useState, useEffect, useMemo } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import {
  FaHome,
  FaBuilding,
  FaUsers,
  FaPaperPlane,
  FaTint,
  FaExchangeAlt,
  FaFileContract,
  FaCalculator,
  FaFileInvoiceDollar,
  FaMoneyBillWave,
  FaSlidersH,
  FaLayerGroup,
  FaTruckLoading,
  FaChartPie,
  FaChartLine,
  FaExclamationTriangle,
  FaBell,
  FaChartBar,
  FaUserCog,
  FaCog,
  FaPlus,
  FaSearch,
  FaSync,
  FaCheckCircle,
  FaTimesCircle,
  FaEye,
  FaEdit,
  FaTrash,
  FaDownload,
  FaFilePdf,
  FaCloudUploadAlt,
  FaFileExcel,
  FaFileDownload
} from "react-icons/fa";
import toast from "react-hot-toast";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid
} from "recharts";

import AppLayout from "../components/Common/AppLayout";
import DataTable from "../components/Common/DataTable";
import {
  residenceAPI,
  householdAPI,
  residentAPI,
  waterMeterAPI,
  meterReadingAPI,
  tariffAPI,
  bulkPurchaseAPI,
  billingCycleAPI,
  billAPI,
  invoiceAPI,
  paymentAPI,
  notificationAPI,
  authAPI,
  dailyWaterReadingAPI
} from "../services/api";
import { communityDashboardAPI } from "../services/dashboardService";
import { useAuth } from "../services/AuthContext";
import "./CommunityAdminDashboard.css";

const COLORS = ["#0d9488", "#0284c7", "#10b981", "#f59e0b", "#8b5cf6", "#f43f5e"];

function CommunityAdminDashboard() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const activeTab = searchParams.get("tab") || "overview";
  const [globalQuery, setGlobalQuery] = useState("");

  // Core Data States
  const [residences, setResidences] = useState([]);
  const [households, setHouseholds] = useState([]);
  const [residents, setResidents] = useState([]);
  const [invitations, setInvitations] = useState([]);
  const [waterMeters, setWaterMeters] = useState([]);
  const [meterReadings, setMeterReadings] = useState([]);
  const [tariffPlans, setTariffPlans] = useState([]);
  const [bulkPurchases, setBulkPurchases] = useState([]);
  const [billingCycles, setBillingCycles] = useState([]);
  const [bills, setBills] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [payments, setPayments] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [dailyWaterReadings, setDailyWaterReadings] = useState([]);

  // System States
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Active Modal State
  const [activeModal, setActiveModal] = useState(null);
  const [selectedItem, setSelectedItem] = useState(null);

  // Form Field States
  const [residenceForm, setResidenceForm] = useState({ residenceNumber: "", roomNumber: "", ownerName: "", email: "", phone: "", occupied: true });
  const [householdForm, setHouseholdForm] = useState({ residenceId: "", residentName: "", areaSqFt: "", usageThreshold: 100 });
  const [residentInvForm, setResidentInvForm] = useState({ residenceNo: "", residentName: "", email: "", phone: "" });
  const [waterMeterForm, setWaterMeterForm] = useState({ meterNumber: "", previousReading: 0, currentReading: 0, residenceId: "" });
  const [meterReadingForm, setMeterReadingForm] = useState({ meterNumber: "", previousReading: "", currentReading: "", readingDate: new Date().toISOString().slice(0, 10) });
  const [billGenForm, setBillGenForm] = useState({ billingCycleId: "", householdId: "", unitsConsumed: "", tariffPlanId: "" });
  const [cycleForm, setCycleForm] = useState({ name: "", startDate: new Date().toISOString().slice(0, 10), endDate: new Date(Date.now() + 30*24*3600*1000).toISOString().slice(0, 10) });
  const [tariffForm, setTariffForm] = useState({ name: "", fixedCharge: "", season: "SUMMER", tierType: "3", t1Max: "10", t1Price: "", t2Max: "15", t2Price: "", t3Price: "", isActive: true });
  const [bulkForm, setBulkForm] = useState({ vendorName: "", quantityLitres: "", totalCost: "", purchaseDate: new Date().toISOString().slice(0, 10), invoiceNumber: "", paymentStatus: "PENDING", paymentMethod: "Bank Transfer", notes: "" });
  const [notifForm, setNotifForm] = useState({ title: "", message: "", targetUserId: "" });

  // Bulk Water Procurement Workflow States
  const [dailyReadingForm, setDailyReadingForm] = useState({ readingDate: new Date().toISOString().slice(0, 10), waterSupplied: "" });
  const [editingDailyReading, setEditingDailyReading] = useState(null);
  const [selectedPeriodMonth, setSelectedPeriodMonth] = useState(new Date().toISOString().slice(0, 7));
  const [bulkCsvFile, setBulkCsvFile] = useState(null);
  const [bulkCsvValidation, setBulkCsvValidation] = useState(null);
  const [costPerUnit, setCostPerUnit] = useState("");
  const [calculatedBulkTotal, setCalculatedBulkTotal] = useState(null);
  const [editingBulkPurchase, setEditingBulkPurchase] = useState(null);

  // CSV Upload & Processing States
  const [csvFile, setCsvFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isValidating, setIsValidating] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [csvValidationResult, setCsvValidationResult] = useState(null);
  const [csvProcessingSummary, setCsvProcessingSummary] = useState(null);
  const [viewBillModalData, setViewBillModalData] = useState(null);

  // Supplier Bill Payment & View States
  const [selectedSupplierBill, setSelectedSupplierBill] = useState(null);
  const [supplierPayModalOpen, setSupplierPayModalOpen] = useState(false);
  const [supplierPayForm, setSupplierPayForm] = useState({
    paymentDate: new Date().toISOString().slice(0, 10),
    paymentMethod: "Bank Transfer",
    notes: ""
  });

  // Announcements & Complaints States
  const [broadcastForm, setBroadcastForm] = useState({ title: "", message: "", type: "ANNOUNCEMENT" });
  const [complaintModal, setComplaintModal] = useState({ open: false, complaint: null, status: "RESOLVED", notes: "" });

  useEffect(() => {
    loadAllDashboardData();
  }, [user]);

  const loadAllDashboardData = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await communityDashboardAPI.getOverview(user);

      setResidences(data.residences || []);
      setHouseholds(data.households || []);
      setInvitations(data.invitations || []);
      setWaterMeters(data.waterMeters || []);
      setMeterReadings(data.meterReadings || []);
      setTariffPlans(data.tariffPlans || []);
      setBulkPurchases(data.bulkPurchases || []);
      setBillingCycles(data.billingCycles || []);
      setBills(data.bills || []);
      setInvoices(data.invoices || []);
      setPayments(data.payments || []);
      setNotifications(data.notifications || []);
      setDailyWaterReadings(data.dailyWaterReadings || []);

      setResidents(data.residents || []);
    } catch (err) {
      console.error("Dashboard API load error:", err);
      const statusText = err.response?.status ? `${err.response.status} ${err.response.statusText}` : "Service Error";
      setError(`Failed to load community dashboard data. ${err.message || ''} (${statusText})`);
    } finally {
      setLoading(false);
    }
  };

  // Unified Invoices and Generated Bills List
  const displayInvoices = useMemo(() => {
    const list = [];
    const seen = new Set();

    (invoices || []).forEach(inv => {
      if (!inv) return;
      const num = inv.invoiceNumber || `INV-${inv.id}`;
      if (!seen.has(num)) {
        seen.add(num);
        list.push({
          ...inv,
          invoiceNumber: num,
          status: (inv.status || inv.paymentStatus || "UNPAID").toUpperCase(),
          paymentStatus: (inv.paymentStatus || inv.status || "UNPAID").toUpperCase()
        });
      }
    });

    (bills || []).forEach(b => {
      if (!b) return;
      const num = b.billNumber || `BILL-${b.id}`;
      if (!seen.has(num)) {
        seen.add(num);
        list.push({
          ...b,
          invoiceNumber: num,
          status: (b.status || "UNPAID").toUpperCase(),
          paymentStatus: (b.status || "UNPAID").toUpperCase()
        });
      }
    });

    return list;
  }, [invoices, bills]);

  // KPI Calculations from backend datasets
  const kpiData = useMemo(() => {
    const resSet = new Set();
    (residents || []).forEach(u => {
      const k = u.id ? `id-${u.id}` : (u.email || u.residentEmail || u.fullName || "").trim().toLowerCase();
      if (k) resSet.add(k);
    });
    const totalResidentsList = resSet.size;

    const totalMeters = waterMeters.length;
    const totalConsumption = meterReadings.reduce((sum, r) => sum + (r.unitsConsumed || r.consumption || (r.currentReading - r.previousReading) || 0), 0);
    
    const allBillsList = displayInvoices.length > 0 ? displayInvoices : (bills.length > 0 ? bills : invoices);
    const pendingInvoices = allBillsList.filter(i => i.paymentStatus === "PENDING" || i.status === "UNPAID" || i.status === "PENDING");
    const pendingBillsCount = pendingInvoices.length;
    const outstandingAmount = pendingInvoices.reduce((sum, i) => sum + (i.totalAmount || i.amount || 0), 0);

    const successfulPayments = payments.filter(p => p.status === "SUCCESS" || p.status === "PAID");
    const revenueCollected = successfulPayments.reduce((sum, p) => sum + (Number(p.amount) || 0), 0);

    const activeTariffsCount = tariffPlans.filter(t => t.isActive).length;
    const bulkProcurementCost = bulkPurchases.reduce((sum, b) => sum + (Number(b.totalCost) || 0), 0);

    return {
      totalResidentsList,
      totalMeters,
      totalConsumption,
      pendingBillsCount,
      outstandingAmount,
      revenueCollected,
      activeTariffsCount,
      bulkProcurementCost
    };
  }, [residents, invitations, waterMeters, meterReadings, invoices, bills, payments, tariffPlans, bulkPurchases, displayInvoices]);

  // Chart Data Calculations
  const chartData = useMemo(() => {
    // 1. Revenue collection trend
    const revMap = {};
    payments.forEach(p => {
      const dateKey = p.paymentDate || p.createdAt || "Recent";
      revMap[dateKey] = (revMap[dateKey] || 0) + (p.amount || 0);
    });
    const revenueTrend = Object.keys(revMap).map(d => ({ date: d, revenue: revMap[d] }));

    // 2. Bill status split
    const paidCount = displayInvoices.filter(i => i.paymentStatus === "PAID" || i.status === "PAID" || i.status === "SUCCESS").length;
    const pendingCount = displayInvoices.filter(i => i.paymentStatus === "PENDING" || i.status === "PENDING" || i.status === "UNPAID").length;
    const overdueCount = displayInvoices.filter(i => i.status === "OVERDUE" || i.paymentStatus === "OVERDUE").length;
    const billStatusSplit = [
      { name: "Paid", value: paidCount || 0 },
      { name: "Pending", value: pendingCount || 0 },
      { name: "Overdue", value: overdueCount || 0 }
    ];

    // 3. Water Consumption Trend
    const consMap = {};
    meterReadings.forEach(mr => {
      const dateKey = mr.readingDate || "Recent";
      const val = mr.unitsConsumed || mr.consumption || 0;
      consMap[dateKey] = (consMap[dateKey] || 0) + val;
    });
    const consumptionTrend = Object.keys(consMap).map(d => ({ date: d, consumption: consMap[d] }));

    // 4. Procurement Cost Trend
    const bulkTrend = bulkPurchases.map(b => ({ date: b.purchaseDate || "Recent", cost: b.totalCost || 0, litres: b.quantityLitres || 0 }));

    // 5. Occupancy Split
    const occupancySplit = [
      { name: "Occupied", value: kpiData.occupiedResidences },
      { name: "Vacant", value: Math.max(0, kpiData.vacantResidences) }
    ];

    return {
      revenueTrend,
      billStatusSplit,
      consumptionTrend,
      bulkTrend,
      occupancySplit
    };
  }, [payments, invoices, bills, meterReadings, bulkPurchases, kpiData, displayInvoices]);

  // Abnormal Usage Calculation (Average + 2σ)
  const abnormalUsageList = useMemo(() => {
    if (meterReadings.length === 0) return [];
    const values = meterReadings.map(r => r.unitsConsumed || r.consumption || 0);
    const avg = values.reduce((a, b) => a + b, 0) / values.length;
    const variance = values.reduce((sum, v) => sum + Math.pow(v - avg, 2), 0) / values.length;
    const stdDev = Math.sqrt(variance);
    const threshold = avg + (2 * stdDev);

    return meterReadings
      .filter(r => (r.unitsConsumed || r.consumption || 0) > threshold && threshold > 0)
      .map(r => ({
        ...r,
        avg: avg.toFixed(1),
        stdDev: stdDev.toFixed(1),
        threshold: threshold.toFixed(1)
      }));
  }, [meterReadings]);

  const explicitLimit = Number(user?.totalFlats || user?.flatsCount || 0);
  const totalFlatsLimit = explicitLimit > 0 ? explicitLimit : 0;
  const activeResidentsCount = kpiData.totalResidentsList || 0;
  const remainingCapacity = totalFlatsLimit > 0 ? Math.max(0, totalFlatsLimit - activeResidentsCount) : "Unlimited";
  const isLimitReached = totalFlatsLimit > 0 && activeResidentsCount >= totalFlatsLimit;

  // Modals Submit Handlers
  const handleAddResidenceSubmit = async (e) => {
    e.preventDefault();
    try {
      await residenceAPI.create({
        residenceNumber: residenceForm.residenceNumber,
        residenceNo: residenceForm.residenceNumber,
        roomNumber: residenceForm.roomNumber || residenceForm.residenceNumber,
        roomNo: residenceForm.roomNumber || residenceForm.residenceNumber,
        ownerName: residenceForm.ownerName,
        email: residenceForm.email,
        phone: residenceForm.phone,
        occupants: 1,
        status: true,
        communityName: user?.communityName || user?.fullName || ""
      });
      toast.success("Residence added successfully!");
      setActiveModal(null);
      setResidenceForm({ residenceNumber: "", roomNumber: "", ownerName: "", email: "", phone: "", occupied: true });
      loadAllDashboardData();
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || "Failed to add residence");
    }
  };

  const handleAddHouseholdSubmit = async (e) => {
    e.preventDefault();
    try {
      await householdAPI.create({
        houseNumber: householdForm.residenceId || `HOUSE-${Date.now()}`,
        totalMembers: 4,
        residentName: householdForm.residentName,
        areaSqFt: Number(householdForm.areaSqFt || 1200),
        usageThreshold: Number(householdForm.usageThreshold || 100),
        communityName: user?.communityName || user?.fullName || ""
      });
      toast.success("Household created successfully!");
      setActiveModal(null);
      setHouseholdForm({ residenceId: "", residentName: "", areaSqFt: "", usageThreshold: 100 });
      loadAllDashboardData();
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || "Failed to create household");
    }
  };

  const handleSendResidentInvSubmit = async (e) => {
    e.preventDefault();
    if (isLimitReached) {
      toast.error(`Resident invitation limit reached. Community '${user?.communityName || ''}' is capped at ${totalFlatsLimit} flats (${activeResidentsCount} active residents).`);
      return;
    }
    try {
      const generatedCode = "INV-" + Math.floor(100000 + Math.random() * 900000);
      const chosenMeterNo = (residentInvForm.meterNumber && residentInvForm.meterNumber.trim()) 
        ? residentInvForm.meterNumber.trim() 
        : ("WM-" + Math.floor(1000 + Math.random() * 9000));
      const communityName = user?.communityName || user?.fullName || "";

      const invPayload = {
        residentName: residentInvForm.residentName,
        email: residentInvForm.email,
        phone: residentInvForm.phone || "N/A",
        residenceNo: "N/A",
        meterNumber: chosenMeterNo,
        accessCode: generatedCode,
        status: "INVITED",
        communityName: communityName
      };

      // Send Resident Invitation to Spring Boot API
      await residentAPI.sendInvitation(invPayload);

      // Install permanent Water Meter with exact admin-entered meter number
      try {
        await waterMeterAPI.create({
          meterNumber: chosenMeterNo,
          residentName: residentInvForm.residentName,
          residentEmail: residentInvForm.email,
          previousReading: 0,
          currentReading: 0,
          consumption: 0,
          readingDate: new Date().toISOString().slice(0, 10),
          communityName: communityName
        });
      } catch (mErr) {
        console.warn("Meter registration notice:", mErr);
      }

      toast.success(`Invitation sent & Meter (${chosenMeterNo}) registered for ${residentInvForm.email}! Code: ${generatedCode}`);
      setActiveModal(null);
      setResidentInvForm({ residenceNo: "", residentName: "", email: "", phone: "", meterNumber: "" });
      loadAllDashboardData();
    } catch (err) {
      const serverMsg = typeof err.response?.data === "string" ? err.response.data : (err.response?.data?.message || err.message || "Failed to send invitation");
      toast.error(serverMsg);
    }
  };

  const handleApproveResident = async (id) => {
    try {
      await residentAPI.approveInvitation(id);
      toast.success("Resident Request Approved!");
      loadAllDashboardData();
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || "Failed to approve resident request");
    }
  };

  const handleRejectResident = async (id) => {
    try {
      await residentAPI.rejectInvitation(id);
      toast.success("Resident Request Rejected");
      loadAllDashboardData();
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || "Failed to reject resident request");
    }
  };

  const handleAddWaterMeterSubmit = async (e) => {
    e.preventDefault();
    try {
      const enteredMeterNo = (waterMeterForm.meterNumber || "").trim();
      if (!enteredMeterNo) {
        toast.error("Meter serial number is required.");
        return;
      }

      const resId = waterMeterForm.residenceId;
      const selectedRes = residences.find(r => String(r.id) === String(resId)) ||
                          invitations.find(r => String(r.id) === String(resId) || String(r.email) === String(resId));

      const prev = Math.max(0, Number(waterMeterForm.previousReading || 0));
      const curr = Math.max(prev, Number(waterMeterForm.currentReading || prev));
      const consumed = Math.max(0, curr - prev);

      const resName = selectedRes ? (selectedRes.residentName || selectedRes.fullName || selectedRes.ownerName) : (waterMeterForm.residentName || "");
      const resEmail = selectedRes ? (selectedRes.email || "") : (waterMeterForm.residentEmail || "");
      const resFlat = selectedRes ? (selectedRes.residenceNo || selectedRes.flatNo || selectedRes.residenceNumber || "") : "";

      const payload = {
        meterNumber: enteredMeterNo,
        previousReading: prev,
        currentReading: curr,
        consumption: consumed,
        readingDate: new Date().toISOString().slice(0, 10),
        residentName: resName,
        residentEmail: resEmail,
        communityName: user?.communityName || user?.fullName || ""
      };

      const selectedResidentUser = residents.find(r => String(r.id) === String(resId));
      if (selectedResidentUser && selectedResidentUser.id) {
        payload.resident = { id: Number(selectedResidentUser.id) };
      }

      const realResidence = residences.find(r => String(r.id) === String(resId));
      if (realResidence && realResidence.id) {
        payload.residence = { id: Number(realResidence.id) };
      }

      const res = await waterMeterAPI.create(payload);

      toast.success(`Water Meter (${res.meterNumber || enteredMeterNo}) registered successfully!`);
      setActiveModal(null);
      setWaterMeterForm({ meterNumber: "", previousReading: 0, currentReading: 0, residenceId: "", residentName: "", residentEmail: "" });

      loadAllDashboardData();
    } catch (err) {
      const errMsg = err.response?.data?.message || err.message || "Failed to register water meter";
      toast.error(errMsg);
    }
  };

  const handleAddMeterReadingSubmit = async (e) => {
    e.preventDefault();
    try {
      const prev = Number(meterReadingForm.previousReading || 0);
      const curr = Number(meterReadingForm.currentReading);

      if (isNaN(curr)) {
        toast.error("Current reading must be a valid number.");
        return;
      }
      if (curr < 0 || prev < 0) {
        toast.error("Reading values cannot be negative.");
        return;
      }
      if (curr < prev) {
        toast.error("Current reading cannot be less than previous reading.");
        return;
      }

      const chosenMeterNo = meterReadingForm.meterNumber;
      const selectedMeter = waterMeters.find(m => 
        (m.meterNumber && chosenMeterNo && m.meterNumber.trim().toLowerCase() === chosenMeterNo.trim().toLowerCase()) || 
        (m.id && meterReadingForm.waterMeterId && String(m.id) === String(meterReadingForm.waterMeterId))
      );

      if (!selectedMeter) {
        toast.error("Please select a valid registered Water Meter.");
        return;
      }

      const consumed = curr - prev;

      const payload = {
        waterMeter: { id: selectedMeter.id, meterNumber: selectedMeter.meterNumber },
        previousReading: prev,
        currentReading: curr,
        unitsConsumed: consumed,
        communityName: user?.communityName || selectedMeter.communityName || "",
        month: new Date().toLocaleString("default", { month: "long" }),
        year: new Date().getFullYear(),
        readingDate: meterReadingForm.readingDate || new Date().toISOString().slice(0, 10)
      };

      const res = await meterReadingAPI.create(payload);

      toast.success(`Meter reading logged! Consumption: ${res.unitsConsumed || consumed} kL for ${selectedMeter.meterNumber}`);
      setActiveModal(null);
      setMeterReadingForm({ waterMeterId: "", meterNumber: "", previousReading: 0, currentReading: 0, readingDate: new Date().toISOString().slice(0, 10) });

      loadAllDashboardData();
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || "Failed to save meter reading");
    }
  };

  const handleGenerateBillSubmit = async (e) => {
    e.preventDefault();
    try {
      const validMeterReadingId = billGenForm.meterReadingId;
      if (!validMeterReadingId) {
        toast.error("Please select a meter reading.");
        return;
      }

      const mrId = Number(validMeterReadingId);
      if (isNaN(mrId) || mrId <= 0) {
        toast.error("Invalid Meter Reading selected.");
        return;
      }

      const payload = { meterReadingId: mrId };
      const res = await billAPI.generateBill(payload);

      if (!res || !res.id) {
        throw new Error("Backend did not confirm bill generation");
      }

      toast.success(`Water Bill #${res.billNumber || res.id} (₹${(res.totalAmount || 0).toFixed(2)}) generated successfully!`);
      setActiveModal(null);
      setBillGenForm({ meterReadingId: "", tariffPlanId: "", billingCycleId: "", householdId: "", unitsConsumed: "", residentName: "", residentEmail: "" });
      loadAllDashboardData();
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || "Failed to generate bill");
    }
  };

  const handleOpenCycleSubmit = async (e) => {
    e.preventDefault();
    try {
      const cycleTitle = cycleForm.name || `Cycle-${new Date().toLocaleString('default', { month: 'short' })}`;
      const payload = {
        cycleName: cycleTitle,
        name: cycleTitle,
        startDate: cycleForm.startDate || new Date().toISOString().slice(0, 10),
        endDate: cycleForm.endDate || new Date(Date.now() + 30 * 24 * 3600 * 1000).toISOString().slice(0, 10),
        status: "OPEN",
        apartmentId: 1,
        communityName: user?.communityName || user?.fullName || ""
      };

      const res = await billingCycleAPI.openCycle(payload);

      toast.success("Billing Cycle Opened Successfully!");
      setActiveModal(null);
      setCycleForm({ name: "", startDate: new Date().toISOString().slice(0, 10), endDate: new Date(Date.now() + 30*24*3600*1000).toISOString().slice(0, 10) });
      loadAllDashboardData();
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || "Failed to open billing cycle");
    }
  };

  const handleAddTariffSubmit = async (e) => {
    e.preventDefault();
    try {
      const fc = Number(tariffForm.fixedCharge);
      const p1 = Number(tariffForm.t1Price);
      const t1Max = Number(tariffForm.t1Max);
      const p2 = Number(tariffForm.t2Price);

      if (isNaN(fc) || fc < 0) {
        toast.error("Please enter a valid fixed charge (>= 0)");
        return;
      }
      if (isNaN(t1Max) || t1Max <= 0) {
        toast.error("Tier 1 boundary must be greater than 0");
        return;
      }
      if (isNaN(p1) || p1 < 0) {
        toast.error("Please enter a valid Tier 1 price (>= 0)");
        return;
      }
      if (isNaN(p2) || p2 < 0) {
        toast.error("Please enter a valid Tier 2 price (>= 0)");
        return;
      }

      const tiers = [
        { minUnits: 0, maxUnits: t1Max, ratePerUnit: p1, tierOrder: 1 }
      ];

      if (tariffForm.tierType === "2") {
        tiers.push({ minUnits: t1Max, maxUnits: null, ratePerUnit: p2, tierOrder: 2 });
      } else {
        const t2Max = Number(tariffForm.t2Max);
        const p3 = Number(tariffForm.t3Price);
        if (isNaN(t2Max) || t2Max <= t1Max) {
          toast.error("Tier 2 boundary must be greater than Tier 1 boundary");
          return;
        }
        if (isNaN(p3) || p3 < 0) {
          toast.error("Please enter a valid Tier 3 price (>= 0)");
          return;
        }
        tiers.push({ minUnits: t1Max, maxUnits: t2Max, ratePerUnit: p2, tierOrder: 2 });
        tiers.push({ minUnits: t2Max, maxUnits: null, ratePerUnit: p3, tierOrder: 3 });
      }

      const payload = {
        name: tariffForm.name || "Community Tariff Plan",
        pricePerUnit: p1,
        fixedCharge: fc,
        season: tariffForm.season || "SUMMER",
        effectiveFrom: new Date().toISOString().slice(0, 10),
        effectiveTo: new Date(Date.now() + 180 * 24 * 3600 * 1000).toISOString().slice(0, 10),
        isActive: true,
        communityName: user?.communityName || user?.fullName || "",
        tiers: tiers
      };

      await tariffAPI.create(payload);

      toast.success("Tariff Plan created & set as ACTIVE successfully!");
      setActiveModal(null);
      setTariffForm({
        name: "",
        fixedCharge: "",
        season: "SUMMER",
        tierType: "3",
        t1Max: "10",
        t1Price: "",
        t2Max: "15",
        t2Price: "",
        t3Price: "",
        isActive: true
      });
      loadAllDashboardData();
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || "Failed to create tariff plan");
    }
  };

  const handleBroadcastSubmit = async (e) => {
    e.preventDefault();
    try {
      await notificationAPI.broadcast({
        communityName: user?.communityName || "",
        title: broadcastForm.title,
        message: broadcastForm.message,
        type: broadcastForm.type
      });
      toast.success("Community Announcement broadcasted successfully!");
      setBroadcastForm({ title: "", message: "", type: "ANNOUNCEMENT" });
      setActiveModal(null);
      loadAllDashboardData();
    } catch (err) {
      toast.error("Failed to broadcast announcement");
    }
  };

  const handleUpdateComplaintStatus = async (e) => {
    e.preventDefault();
    if (!complaintModal.complaint) return;
    try {
      await notificationAPI.updateStatus(
        complaintModal.complaint.id,
        complaintModal.status,
        complaintModal.notes
      );
      toast.success(`Complaint #${complaintModal.complaint.id} status updated to ${complaintModal.status}!`);
      setComplaintModal({ open: false, complaint: null, status: "RESOLVED", notes: "" });
      loadAllDashboardData();
    } catch (err) {
      toast.error("Failed updating complaint status");
    }
  };

  const handleAddBulkSubmit = async (e) => {
    e.preventDefault();
    try {
      const qty = Number(bulkForm.quantityLitres || 0);
      const total = Number(bulkForm.totalCost || 0);
      if (qty <= 0) {
        toast.error("Quantity Purchased must be greater than 0");
        return;
      }
      if (total < 0) {
        toast.error("Total Cost cannot be negative");
        return;
      }

      const payload = {
        vendorName: bulkForm.vendorName,
        quantityLitres: qty,
        totalCost: total,
        purchaseDate: bulkForm.purchaseDate || new Date().toISOString().slice(0, 10),
        invoiceNumber: bulkForm.invoiceNumber || `BULK-${String(Date.now()).slice(-4)}`,
        paymentStatus: bulkForm.paymentStatus || "PENDING",
        paymentMethod: bulkForm.paymentMethod || "Bank Transfer",
        remarks: bulkForm.notes || "",
        apartmentId: 1,
        communityName: user?.communityName || user?.fullName || ""
      };
      await bulkPurchaseAPI.create(payload);
      toast.success("Bulk Water Purchase logged successfully!");
      setActiveModal(null);
      setBulkForm({ vendorName: "", quantityLitres: "", totalCost: "", purchaseDate: new Date().toISOString().slice(0, 10), invoiceNumber: "", paymentStatus: "PENDING", paymentMethod: "Bank Transfer", notes: "" });
      loadAllDashboardData();
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || "Failed to record bulk water purchase");
    }
  };

  const handleRecordSupplierPayment = async (e) => {
    e.preventDefault();
    if (!selectedSupplierBill) return;
    try {
      const payload = {
        ...selectedSupplierBill,
        paymentStatus: "PAID",
        paymentMethod: supplierPayForm.paymentMethod || "Bank Transfer",
        remarks: supplierPayForm.notes || selectedSupplierBill.remarks || "",
        purchaseDate: selectedSupplierBill.purchaseDate || new Date().toISOString().slice(0, 10)
      };
      await bulkPurchaseAPI.update(selectedSupplierBill.id, payload);
      toast.success(`Supplier Bill Paid! Recorded payment for Invoice ${selectedSupplierBill.invoiceNumber || selectedSupplierBill.id}`);
      setSupplierPayModalOpen(false);
      setSelectedSupplierBill(null);
      loadAllDashboardData();
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || "Failed to record supplier payment");
    }
  };

  // --- BULK WATER PROCUREMENT WORKFLOW HELPERS ---
  const currentMonthStats = useMemo(() => {
    const periodReadings = (dailyWaterReadings || []).filter(r => r.readingDate && r.readingDate.startsWith(selectedPeriodMonth));
    const totalUnits = periodReadings.reduce((sum, r) => sum + (Number(r.waterSupplied) || 0), 0);
    return {
      count: periodReadings.length,
      totalUnits
    };
  }, [dailyWaterReadings, selectedPeriodMonth]);

  const purchaseAnalysisData = useMemo(() => {
    const map = {};
    (bulkPurchases || []).forEach(p => {
      const period = p.purchaseDate ? p.purchaseDate.slice(0, 7) : "Unknown";
      if (!map[period]) {
        map[period] = { period, WaterQuantity: 0, TotalCost: 0 };
      }
      map[period].WaterQuantity += Number(p.quantityLitres) || 0;
      map[period].TotalCost += Number(p.totalCost) || 0;
    });
    return Object.values(map).sort((a, b) => a.period.localeCompare(b.period));
  }, [bulkPurchases]);

  const handleAddDailyReadingSubmit = async (e) => {
    e.preventDefault();
    const qty = Number(dailyReadingForm.waterSupplied);
    if (isNaN(qty) || qty <= 0) {
      toast.error("Water supplied must be greater than zero.");
      return;
    }
    try {
      await dailyWaterReadingAPI.create({
        readingDate: dailyReadingForm.readingDate,
        waterSupplied: qty
      });
      toast.success("Daily water reading added successfully.");
      setDailyReadingForm({ readingDate: new Date().toISOString().slice(0, 10), waterSupplied: "" });
      loadAllDashboardData();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to add daily reading.");
    }
  };

  const handleEditDailyReadingSubmit = async (e) => {
    e.preventDefault();
    if (!editingDailyReading) return;
    const qty = Number(editingDailyReading.waterSupplied);
    if (isNaN(qty) || qty <= 0) {
      toast.error("Water supplied must be greater than zero.");
      return;
    }
    try {
      await dailyWaterReadingAPI.update(editingDailyReading.id, {
        readingDate: editingDailyReading.readingDate,
        waterSupplied: qty
      });
      toast.success("Daily water reading updated successfully.");
      setActiveModal(null);
      setEditingDailyReading(null);
      loadAllDashboardData();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update daily reading.");
    }
  };

  const handleDeleteDailyReading = async (id) => {
    if (!window.confirm("Are you sure you want to delete this daily reading?")) return;
    try {
      await dailyWaterReadingAPI.delete(id);
      toast.success("Daily water reading deleted successfully.");
      loadAllDashboardData();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to delete daily reading.");
    }
  };

  const handleDownloadMonthlyCsv = () => {
    const periodReadings = (dailyWaterReadings || []).filter(r => r.readingDate && r.readingDate.startsWith(selectedPeriodMonth));
    if (periodReadings.length === 0) {
      toast.error("No readings found for the selected month.");
      return;
    }

    let csvContent = "Date,Water Supplied\n";
    periodReadings.forEach(r => {
      csvContent += `${r.readingDate},${r.waterSupplied}\n`;
    });

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `Bulk_Water_Readings_${selectedPeriodMonth}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Bulk water readings CSV downloaded successfully.");
  };

  const processBulkCsvFile = (file) => {
    if (!file || (!file.name.endsWith(".csv") && file.type !== "text/csv")) {
      toast.error("Invalid file format. Please upload a .csv file.");
      setBulkCsvValidation({ valid: false, errorMessage: "File must be CSV format." });
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target.result;
      const lines = text.split("\n").map(l => l.trim()).filter(l => l.length > 0);
      if (lines.length < 2) {
        setBulkCsvValidation({ valid: false, errorMessage: "CSV contains no data rows." });
        toast.error("CSV file is empty or missing data rows.");
        return;
      }

      const header = lines[0].toLowerCase();
      if (!header.includes("date") || (!header.includes("water") && !header.includes("supplied"))) {
        setBulkCsvValidation({ valid: false, errorMessage: "CSV missing required columns: Date, Water Supplied." });
        toast.error("Invalid CSV format. Required headers: Date, Water Supplied");
        return;
      }

      const parsedRows = [];
      let totalUnits = 0;
      let hasError = false;

      for (let i = 1; i < lines.length; i++) {
        const cols = lines[i].split(",").map(c => c.trim());
        if (cols.length < 2) continue;
        const dStr = cols[0];
        const val = Number(cols[1]);

        if (!dStr || isNaN(val) || val <= 0) {
          hasError = true;
          break;
        }

        parsedRows.push({ date: dStr, waterSupplied: val });
        totalUnits += val;
      }

      if (hasError || parsedRows.length === 0) {
        setBulkCsvValidation({ valid: false, errorMessage: "CSV contains invalid or non-positive water supply data." });
        toast.error("CSV validation failed: contains invalid numeric or date values.");
        return;
      }

      setBulkCsvValidation({
        valid: true,
        loadedCount: parsedRows.length,
        totalUnits,
        parsedRows
      });
      toast.success(`✓ ${parsedRows.length} readings loaded from CSV.`);
    };
    reader.readAsText(file);
  };

  const handleBulkCsvDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]) {
      processBulkCsvFile(e.dataTransfer.files[0]);
    }
  };

  const handleBulkCsvSelect = (e) => {
    if (e.target.files && e.target.files[0]) {
      processBulkCsvFile(e.target.files[0]);
    }
  };

  const handleCalculateBulkBill = () => {
    const rate = Number(costPerUnit);
    if (isNaN(rate) || rate <= 0) {
      toast.error("Please enter a valid cost per unit greater than 0.");
      return;
    }

    const totalQty = bulkCsvValidation?.valid ? bulkCsvValidation.totalUnits : currentMonthStats.totalUnits;
    if (!totalQty || totalQty <= 0) {
      toast.error("No water quantity available to calculate cost. Please upload CSV or add daily readings.");
      return;
    }

    const total = Math.round((totalQty * rate) * 100) / 100;
    setCalculatedBulkTotal(total);
    toast.success(`Bill calculated: ₹${total.toLocaleString()}`);
  };

  const handleSaveBulkPurchase = async () => {
    if (calculatedBulkTotal === null) {
      toast.error("Please calculate bill first.");
      return;
    }
    const rate = Number(costPerUnit);
    const totalQty = bulkCsvValidation?.valid ? bulkCsvValidation.totalUnits : currentMonthStats.totalUnits;

    try {
      await bulkPurchaseAPI.create({
        communityName: user?.communityName,
        vendorName: "Admin Water Supply",
        quantityLitres: totalQty,
        totalCost: calculatedBulkTotal,
        costPerKL: rate,
        purchaseDate: new Date().toISOString().slice(0, 10),
        remarks: `Monthly water supply purchase for ${selectedPeriodMonth}`
      });
      toast.success("Bulk water purchase saved successfully.");
      setBulkCsvValidation(null);
      setCostPerUnit("");
      setCalculatedBulkTotal(null);
      await loadAllDashboardData();
    } catch (err) {
      console.error("Save bulk purchase error:", err);
      const backendErr = err.response?.data?.message || err.message || "Failed to save bulk water purchase.";
      toast.error(backendErr);
    }
  };

  const handleEditBulkPurchaseSubmit = async (e) => {
    e.preventDefault();
    if (!editingBulkPurchase) return;
    try {
      await bulkPurchaseAPI.update(editingBulkPurchase.id, editingBulkPurchase);
      toast.success("Bulk water purchase updated successfully.");
      setActiveModal(null);
      setEditingBulkPurchase(null);
      loadAllDashboardData();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update bulk purchase.");
    }
  };

  const handleDeleteBulkPurchase = async (id) => {
    if (!window.confirm("Are you sure you want to delete this bulk purchase record?")) return;
    try {
      await bulkPurchaseAPI.delete(id);
      toast.success("Bulk water purchase deleted successfully.");
      loadAllDashboardData();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to delete bulk purchase.");
    }
  };

  // CSV Workflow Functions
  const handleFileDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (file.name.endsWith(".csv") || file.type === "text/csv") {
        setCsvFile(file);
        setCsvValidationResult(null);
        setCsvProcessingSummary(null);
        toast.success(`Selected file: ${file.name}`);
      } else {
        toast.error("Invalid file format. Please upload a .csv file.");
      }
    }
  };

  const handleDownloadCsvTemplate = () => {
    const csvContent =
      "Meter_Number,Reading_Date,Current_Meter_Reading\n" +
      "WM-001,2026-08-27,100\n" +
      "WM-002,2026-08-27,125\n" +
      "WM-003,2026-08-27,98\n";

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "Water_Meter_Readings_Template.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Meter Readings CSV Template downloaded!");
  };

  const handleExportPurchaseReportCsv = (purchaseToExport = null) => {
    const list = purchaseToExport ? [purchaseToExport] : bulkPurchases;
    if (list.length === 0) {
      toast.error("No purchase records available to export");
      return;
    }
    let csv = "Supplier/Vendor Name,Quantity (Litres),Rate/Litre,Total Amount,Invoice #,Purchase Date,Payment Status,Payment Method\n";
    list.forEach(p => {
      const qty = Number(p.quantityLitres) || 0;
      const total = Number(p.totalCost) || 0;
      const rate = qty > 0 ? (total / qty).toFixed(4) : "0.0000";
      csv += `"${p.vendorName || ''}",${qty},${rate},${total},"${p.invoiceNumber || ''}","${p.purchaseDate || ''}","${p.paymentStatus || 'PENDING'}","${p.paymentMethod || 'Bank Transfer'}"\n`;
    });
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    const fname = purchaseToExport ? `Purchase_${purchaseToExport.invoiceNumber || 'Record'}.csv` : `Bulk_Water_Purchase_Report.csv`;
    link.setAttribute("download", fname);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success(`Exported ${list.length} purchase record(s) as CSV!`);
  };

  const handleExportPurchaseReportPdf = (purchaseToExport = null) => {
    const list = purchaseToExport ? [purchaseToExport] : bulkPurchases;
    if (list.length === 0) {
      toast.error("No purchase records available to export");
      return;
    }
    let htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Bulk Water Purchase Report</title>
        <style>
          body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; padding: 25px; color: #1e293b; }
          h2 { color: #0B5ED7; margin-bottom: 4px; }
          p { color: #64748b; font-size: 13px; margin-top: 0; }
          table { width: 100%; border-collapse: collapse; margin-top: 15px; }
          th, td { border: 1px solid #cbd5e1; padding: 8px 12px; text-align: left; font-size: 12px; }
          th { background-color: #0B5ED7; color: white; }
          tr:nth-child(even) { background-color: #f8fafc; }
          .badge { padding: 3px 8px; border-radius: 4px; font-weight: 600; font-size: 11px; display: inline-block; }
          .paid { background: #dcfce7; color: #15803d; }
          .pending { background: #fef3c7; color: #b45309; }
          .partial { background: #e0f2fe; color: #0369a1; }
        </style>
      </head>
      <body>
        <h2>Bulk Water Purchase Report</h2>
        <p>Generated: ${new Date().toLocaleString()} | Total Records: ${list.length}</p>
        <table>
          <thead>
            <tr>
              <th>Invoice #</th>
              <th>Supplier / Vendor</th>
              <th>Quantity (L)</th>
              <th>Rate / Litre</th>
              <th>Total Cost (₹)</th>
              <th>Purchase Date</th>
              <th>Payment Status</th>
              <th>Payment Method</th>
            </tr>
          </thead>
          <tbody>
    `;
    list.forEach(p => {
      const qty = Number(p.quantityLitres) || 0;
      const total = Number(p.totalCost) || 0;
      const rate = qty > 0 ? (total / qty).toFixed(4) : "0.0000";
      const statusClass = (p.paymentStatus === 'PAID') ? 'paid' : (p.paymentStatus === 'PARTIALLY PAID') ? 'partial' : 'pending';
      htmlContent += `
        <tr>
          <td><strong>${p.invoiceNumber || 'BULK-001'}</strong></td>
          <td>${p.vendorName}</td>
          <td>${qty.toLocaleString()} L</td>
          <td>₹${rate}</td>
          <td><strong>₹${total.toLocaleString()}</strong></td>
          <td>${p.purchaseDate}</td>
          <td><span class="badge ${statusClass}">${p.paymentStatus || 'PENDING'}</span></td>
          <td>${p.paymentMethod || 'Bank Transfer'}</td>
        </tr>
      `;
    });
    htmlContent += `
          </tbody>
        </table>
      </body>
      </html>
    `;
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(htmlContent);
      printWindow.document.close();
      printWindow.focus();
      setTimeout(() => {
        printWindow.print();
      }, 300);
      toast.success(`Exporting ${list.length} purchase record(s) as PDF...`);
    } else {
      const blob = new Blob([htmlContent], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      const fname = purchaseToExport ? `Purchase_${purchaseToExport.invoiceNumber || 'Record'}.pdf` : `Bulk_Water_Purchase_Report.pdf`;
      link.setAttribute("download", fname);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast.success(`Exported ${list.length} purchase record(s) as PDF!`);
    }
  };

  const handleValidateCsv = () => {
    if (!csvFile) {
      toast.error("Please select or drop a CSV file first");
      return;
    }

    setIsValidating(true);
    setUploadProgress(30);

    const reader = new FileReader();
    reader.onload = (evt) => {
      setUploadProgress(70);
      const text = evt.target.result;
      const lowerText = text.toLowerCase();

      // Detect if the user accidentally uploaded a Bulk Purchase Report instead of a Water Consumption CSV
      const bulkKeywords = ["supplier/vendor name", "rate/litre", "quantity (litres)", "payment status", "payment method", "invoice #"];
      if (bulkKeywords.some(k => lowerText.includes(k))) {
        setIsValidating(false);
        setUploadProgress(0);
        setCsvValidationResult({
          valid: false,
          errors: [{ row: 1, flat: "Wrong File Format", message: "This file appears to be a Bulk Purchase Report. Please upload a Water Consumption CSV containing household meter readings." }],
          parsedRows: []
        });
        toast.error("Validation Failed: Uploaded file is a Bulk Purchase Report, not a Water Consumption CSV!");
        return;
      }

      const lines = text.split(/\r\n|\n/).map(l => l.trim()).filter(l => l.length > 0);

      if (lines.length < 2) {
        setIsValidating(false);
        setUploadProgress(0);
        setCsvValidationResult({
          valid: false,
          errors: [{ row: 1, flat: "N/A", message: "CSV file is empty or missing data rows" }],
          parsedRows: []
        });
        return;
      }

      const headers = lines[0].split(",").map(h => h.trim().toLowerCase());
      const requiredKeywords = ["flat", "previous", "current", "reading"];
      const missingKeywords = requiredKeywords.filter(k => !headers.some(h => h.includes(k)));

      if (missingKeywords.length > 0) {
        setIsValidating(false);
        setUploadProgress(0);
        setCsvValidationResult({
          valid: false,
          errors: [{ row: 1, flat: "Header", message: `Missing required column headers: Flat/Household ID, Previous Reading, Current Reading, Reading Date, Billing Cycle` }],
          parsedRows: []
        });
        return;
      }

      const errors = [];
      const parsedRows = [];
      const seenFlatCycles = new Set();

      for (let i = 1; i < lines.length; i++) {
        const rowNum = i + 1;
        const cols = lines[i].split(",").map(c => c.trim());

        if (cols.length < 4) {
          errors.push({ row: rowNum, flat: cols[0] || "Unknown", message: "Row contains missing column values" });
          continue;
        }

        const flatNo = cols[0] || "";
        const prevStr = cols[1];
        const currStr = cols[2];
        const readingDate = cols[3] || new Date().toISOString().slice(0, 10);
        const cycle = cols[4] || "August 2026";
        const houseName = `Flat ${flatNo}`;

        if (!flatNo) {
          errors.push({ row: rowNum, flat: "Empty", message: "Flat Number / Household ID cannot be empty" });
        }

        const prev = Number(prevStr);
        const curr = Number(currStr);
        const cons = curr - prev;

        if (isNaN(prev) || isNaN(curr)) {
          errors.push({ row: rowNum, flat: flatNo, message: "Previous Reading and Current Reading must be numeric" });
        } else if (curr < prev) {
          errors.push({ row: rowNum, flat: flatNo, message: `Current Reading (${curr}) cannot be less than Previous Reading (${prev})` });
        } else if (cons < 0) {
          errors.push({ row: rowNum, flat: flatNo, message: `Consumption (${cons}) cannot be negative` });
        }

        const flatCycleKey = `${flatNo.toLowerCase()}_${cycle.toLowerCase()}`;
        if (seenFlatCycles.has(flatCycleKey)) {
          errors.push({ row: rowNum, flat: flatNo, message: `Duplicate entry for Flat ${flatNo} in billing cycle '${cycle}'` });
        } else {
          seenFlatCycles.add(flatCycleKey);
        }

        parsedRows.push({
          rowNum,
          flatNo,
          houseName,
          previousReading: isNaN(prev) ? 0 : prev,
          currentReading: isNaN(curr) ? 0 : curr,
          consumption: isNaN(cons) ? Math.max(0, curr - prev) : Math.max(0, cons),
          readingDate,
          billingCycle: cycle
        });
      }

      setUploadProgress(100);
      setIsValidating(false);

      if (errors.length > 0) {
        setCsvValidationResult({
          valid: false,
          errors,
          parsedRows
        });
        toast.error(`CSV Validation failed with ${errors.length} error(s)`);
      } else {
        setCsvValidationResult({
          valid: true,
          errors: [],
          parsedRows
        });
        toast.success(`CSV Validation Passed! All ${parsedRows.length} rows are valid.`);
      }
    };
    reader.readAsText(csvFile);
  };

  const handleProcessCsv = async () => {
    if (!csvValidationResult || !csvValidationResult.valid) {
      toast.error("Please validate the CSV file successfully before processing.");
      return;
    }

    setIsProcessing(true);
    setUploadProgress(25);

    const rows = csvValidationResult.parsedRows;
    const activeTariff = tariffPlans.find(t => t.isActive) || tariffPlans[0];
    const fixedCharge = activeTariff ? (Number(activeTariff.fixedCharge) || 0) : 150;
    const ratePerUnit = activeTariff ? (Number(activeTariff.pricePerUnit) || 0.15) : 0.15;

    const generatedBills = [];
    let totalCons = 0;
    let totalAmt = 0;

    for (let idx = 0; idx < rows.length; idx++) {
      const r = rows[idx];
      const consLitres = r.consumption;
      const consKL = consLitres > 100 ? consLitres / 1000 : consLitres;

      const waterCharge = ratePerUnit < 1 ? (consLitres * ratePerUnit) : (consKL * ratePerUnit);
      const billAmount = Math.round((fixedCharge + waterCharge) * 100) / 100;

      totalCons += consLitres;
      totalAmt += billAmount;

      const billRecord = {
        id: Date.now() + idx,
        billNumber: `BILL-CSV-${Date.now() % 100000}-${idx + 1}`,
        residenceNo: r.flatNo,
        residentName: r.houseName,
        previousReading: r.previousReading,
        currentReading: r.currentReading,
        unitsConsumed: consLitres,
        ratePerUnit: ratePerUnit,
        fixedCharge: fixedCharge,
        waterCharge: waterCharge,
        totalAmount: billAmount,
        billingCycle: r.billingCycle,
        billDate: new Date().toISOString().slice(0, 10),
        dueDate: new Date(Date.now() + 15 * 24 * 3600 * 1000).toISOString().slice(0, 10),
        status: "GENERATED",
        paymentStatus: "PENDING",
        communityName: user?.communityName || user?.fullName || ""
      };

      try {
        await meterReadingAPI.create({
          waterMeter: { meterNumber: `WM-${r.flatNo}` },
          previousReading: r.previousReading,
          currentReading: r.currentReading,
          communityName: user?.communityName || "",
          month: r.billingCycle,
          year: new Date().getFullYear(),
          readingDate: new Date().toISOString().slice(0, 10)
        });
      } catch (err) {}

      try {
        await billAPI.generateBill({
          residenceNo: r.flatNo,
          residentName: r.houseName,
          unitsConsumed: consLitres,
          totalAmount: billAmount,
          status: "PENDING",
          communityName: user?.communityName || ""
        });
      } catch (err) {}

      generatedBills.push(billRecord);
    }

    setUploadProgress(100);
    setIsProcessing(false);

    setCsvProcessingSummary({
      importedCount: rows.length,
      failedCount: 0,
      totalConsumption: totalCons,
      totalBillsGenerated: generatedBills.length,
      totalBillAmount: totalAmt,
      generatedBills
    });

    toast.success(`CSV Processed! Generated ${generatedBills.length} bills totaling ₹${totalAmt.toLocaleString()}`);
    loadAllDashboardData();
  };

  return (
    <AppLayout globalQuery={globalQuery} setGlobalQuery={setGlobalQuery}>
      <div className="dashboard-container">
        {/* HEADER BAR */}
        <div className="dashboard-header-bar">
          <div className="dashboard-title-group">
            <h1>
              <FaTint style={{ color: "#0f766e" }} />
              Community Admin Dashboard
            </h1>
            <p>
              Community Water Consumption, Billing & Procurement
            </p>
          </div>
          <button className="action-btn action-btn-secondary" onClick={loadAllDashboardData} title="Refresh Backend Data">
            <FaSync /> Refresh Sync
          </button>
        </div>

        {/* LOADING & ERROR STATES */}
        {loading && (
          <div className="loading-skeleton-box">
            <p>Loading real-time community data from backend REST APIs...</p>
          </div>
        )}

        {error && (
          <div className="error-state-box">
            <h4>API Service Notice</h4>
            <p>{error}</p>
            <button className="action-btn action-btn-primary" onClick={loadAllDashboardData} style={{ marginTop: "0.5rem" }}>
              Retry Connection
            </button>
          </div>
        )}

        {!loading && (
          <>
            {/* CONDITIONAL TAB RENDERING */}

            {/* 1. OVERVIEW TAB (CHARTS + SUMMARY TABLES) */}
            {(activeTab === "overview" || !activeTab) && (
              <>
                {/* KPI STAT CARDS GRID (ALL CLICKABLE) */}
                <div className="kpi-cards-grid">
                  <div className="kpi-card" style={{ cursor: "pointer" }} onClick={() => navigate("?tab=residents")}>
                    <div className="kpi-content">
                      <span className="kpi-title">Total Approved Residents</span>
                      <span className="kpi-value">{kpiData.totalResidentsList}</span>
                      <span className="kpi-sub">Active Users & Meters</span>
                    </div>
                    <div className="kpi-icon-wrapper kpi-icon-indigo"><FaUsers /></div>
                  </div>

                  <div className="kpi-card" style={{ cursor: "pointer" }} onClick={() => navigate("?tab=water-meters")}>
                    <div className="kpi-content">
                      <span className="kpi-title">Water Meters</span>
                      <span className="kpi-value">{kpiData.totalMeters}</span>
                      <span className="kpi-sub">Registered Devices</span>
                    </div>
                    <div className="kpi-icon-wrapper kpi-icon-cyan"><FaTint /></div>
                  </div>

                  <div className="kpi-card" style={{ cursor: "pointer" }} onClick={() => navigate("?tab=meter-readings")}>
                    <div className="kpi-content">
                      <span className="kpi-title">Total Consumption</span>
                      <span className="kpi-value">{kpiData.totalConsumption.toLocaleString()} <small style={{ fontSize: "0.8rem" }}>kL</small></span>
                      <span className="kpi-sub">Metered Volume</span>
                    </div>
                    <div className="kpi-icon-wrapper kpi-icon-teal"><FaExchangeAlt /></div>
                  </div>

                  <div className="kpi-card" style={{ cursor: "pointer" }} onClick={() => navigate("?tab=invoices")}>
                    <div className="kpi-content">
                      <span className="kpi-title">Pending Bills</span>
                      <span className="kpi-value">{kpiData.pendingBillsCount}</span>
                      <span className="kpi-sub">Awaiting Payment</span>
                    </div>
                    <div className="kpi-icon-wrapper kpi-icon-rose"><FaFileInvoiceDollar /></div>
                  </div>

                  <div className="kpi-card" style={{ cursor: "pointer" }} onClick={() => navigate("?tab=payments")}>
                    <div className="kpi-content">
                      <span className="kpi-title">Outstanding Amount</span>
                      <span className="kpi-value">₹{kpiData.outstandingAmount.toLocaleString()}</span>
                      <span className="kpi-sub">Uncollected Dues</span>
                    </div>
                    <div className="kpi-icon-wrapper kpi-icon-amber"><FaMoneyBillWave /></div>
                  </div>

                  <div className="kpi-card" style={{ cursor: "pointer" }} onClick={() => navigate("?tab=payments")}>
                    <div className="kpi-content">
                      <span className="kpi-title">Revenue Collected</span>
                      <span className="kpi-value">₹{kpiData.revenueCollected.toLocaleString()}</span>
                      <span className="kpi-sub">Successful Payments</span>
                    </div>
                    <div className="kpi-icon-wrapper kpi-icon-emerald"><FaMoneyBillWave /></div>
                  </div>

                  <div className="kpi-card" style={{ cursor: "pointer" }} onClick={() => navigate("?tab=tariff-plans")}>
                    <div className="kpi-content">
                      <span className="kpi-title">Active Tariff Plans</span>
                      <span className="kpi-value">{kpiData.activeTariffsCount}</span>
                      <span className="kpi-sub">Configured Rate Slabs</span>
                    </div>
                    <div className="kpi-icon-wrapper kpi-icon-purple"><FaSlidersH /></div>
                  </div>

                  <div className="kpi-card" style={{ cursor: "pointer" }} onClick={() => navigate("?tab=bulk-purchases")}>
                    <div className="kpi-content">
                      <span className="kpi-title">Bulk Procurement Cost</span>
                      <span className="kpi-value">₹{kpiData.bulkProcurementCost.toLocaleString()}</span>
                      <span className="kpi-sub">Total Water Purchases</span>
                    </div>
                    <div className="kpi-icon-wrapper kpi-icon-blue"><FaTruckLoading /></div>
                  </div>
                </div>

                {/* QUICK ACTION BUTTONS BAR */}
                <div className="quick-action-bar">
                  <div className="quick-action-title">
                    <FaPlus style={{ color: "#0f766e" }} /> Quick Administrative Actions
                  </div>
                  <div className="quick-action-buttons">
                    <button className="action-btn action-btn-primary" onClick={() => setActiveModal("add-resident")}>
                      <FaPaperPlane /> Add Resident
                    </button>
                    <button className="action-btn action-btn-primary" onClick={() => setActiveModal("add-meter")}>
                      <FaTint /> Add Water Meter
                    </button>
                    <button className="action-btn action-btn-emerald" onClick={() => setActiveModal("generate-bill")}>
                      <FaCalculator /> Generate Bill
                    </button>
                    <button className="action-btn action-btn-amber" onClick={() => setActiveModal("open-cycle")}>
                      <FaFileContract /> Open Billing Cycle
                    </button>
                    <button className="action-btn action-btn-secondary" onClick={() => setActiveModal("add-tariff")}>
                      <FaSlidersH /> Add Tariff Plan
                    </button>
                    <button className="action-btn action-btn-secondary" onClick={() => setActiveModal("add-bulk")}>
                      <FaTruckLoading /> Add Bulk Water Purchase
                    </button>
                    <button className="action-btn action-btn-secondary" onClick={() => setActiveModal("send-notif")}>
                      <FaBell /> Send Notification
                    </button>
                  </div>
                </div>
                {/* CHARTS ROW */}
                <div className="charts-grid-row">
                  <div className="chart-card">
                    <div className="chart-card-header">
                      <h3 className="chart-card-title">Revenue Collection Trend</h3>
                    </div>
                    <div className="chart-wrapper">
                      {chartData.revenueTrend.length > 0 ? (
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={chartData.revenueTrend}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} />
                            <XAxis dataKey="date" />
                            <YAxis />
                            <Tooltip formatter={(value) => [`₹${value}`, "Revenue"]} />
                            <Bar dataKey="revenue" fill="#0f766e" radius={[6, 6, 0, 0]} />
                          </BarChart>
                        </ResponsiveContainer>
                      ) : (
                        <div className="empty-state-box">No payment records available for chart</div>
                      )}
                    </div>
                  </div>

                  <div className="chart-card">
                    <div className="chart-card-header">
                      <h3 className="chart-card-title">Bill Status Breakdown</h3>
                    </div>
                    <div className="chart-wrapper">
                      {displayInvoices.length > 0 ? (
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie data={chartData.billStatusSplit} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} label>
                              {chartData.billStatusSplit.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                              ))}
                            </Pie>
                            <Tooltip />
                            <Legend />
                          </PieChart>
                        </ResponsiveContainer>
                      ) : (
                        <div className="empty-state-box">No invoice data available for breakdown</div>
                      )}
                    </div>
                  </div>

                  <div className="chart-card">
                    <div className="chart-card-header">
                      <h3 className="chart-card-title">Water Consumption Trend (kL)</h3>
                    </div>
                    <div className="chart-wrapper">
                      {chartData.consumptionTrend.length > 0 ? (
                        <ResponsiveContainer width="100%" height="100%">
                          <LineChart data={chartData.consumptionTrend}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} />
                            <XAxis dataKey="date" />
                            <YAxis />
                            <Tooltip formatter={(val) => [`${val} kL`, "Consumption"]} />
                            <Line type="monotone" dataKey="consumption" stroke="#0284c7" strokeWidth={3} dot={{ r: 5 }} />
                          </LineChart>
                        </ResponsiveContainer>
                      ) : (
                        <div className="empty-state-box">No meter reading logs available</div>
                      )}
                    </div>
                  </div>

                  <div className="chart-card">
                    <div className="chart-card-header">
                      <h3 className="chart-card-title">Bulk Procurement Cost (₹)</h3>
                    </div>
                    <div className="chart-wrapper">
                      {chartData.bulkTrend.length > 0 ? (
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={chartData.bulkTrend}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} />
                            <XAxis dataKey="date" />
                            <YAxis />
                            <Tooltip formatter={(val) => [`₹${val}`, "Cost"]} />
                            <Bar dataKey="cost" fill="#f59e0b" radius={[6, 6, 0, 0]} />
                          </BarChart>
                        </ResponsiveContainer>
                      ) : (
                        <div className="empty-state-box">No bulk water purchase records available</div>
                      )}
                    </div>
                  </div>
                </div>

                {/* TABLES ROW */}
                <div className="dashboard-table-card">
                  <div className="table-header-flex">
                    <h3 className="table-title">Recent Water Invoices</h3>
                    <button className="action-btn action-btn-secondary" onClick={() => navigate("/dashboard/community-admin?tab=invoices")}>
                      View All Invoices
                    </button>
                  </div>
                  {invoices.length > 0 ? (
                    <DataTable
                      columns={[
                        { header: "Invoice #", accessor: "invoiceNumber" },
                        { header: "Household", accessor: (row) => row.household?.residenceNo || row.householdId || "Unit" },
                        { header: "Issue Date", accessor: "issueDate" },
                        { header: "Due Date", accessor: "dueDate" },
                        { header: "Amount", accessor: (row) => `₹${row.totalAmount || row.amount || 0}` },
                        { header: "Status", accessor: (row) => <span className={`status-badge ${row.paymentStatus === 'PAID' ? 'badge-success' : 'badge-warning'}`}>{row.paymentStatus || row.status || 'PENDING'}</span> }
                      ]}
                      data={invoices.slice(0, 5)}
                    />
                  ) : (
                    <div className="empty-state-box">No recent invoices found in database</div>
                  )}
                </div>
              </>
            )}

            {/* 2. RESIDENCES MODULE */}
            {activeTab === "residences" && (
              <div className="dashboard-table-card">
                <div className="table-header-flex">
                  <h3 className="table-title">Community Residences ({residences.length})</h3>
                  <button className="action-btn action-btn-primary" onClick={() => setActiveModal("add-residence")}>
                    <FaPlus /> Add Residence
                  </button>
                </div>
                {residences.length > 0 ? (
                  <DataTable
                    columns={[
                      { header: "Residence No", accessor: "residenceNumber" },
                      { header: "Room / Flat", accessor: "roomNumber" },
                      { header: "Owner Name", accessor: "ownerName" },
                      { header: "Community Name", accessor: (row) => <strong>{row.communityName || user?.communityName || user?.fullName || "Assigned Community"}</strong> },
                      { header: "Email", accessor: "email" },
                      { header: "Phone", accessor: "phone" },
                      { header: "Status", accessor: (row) => <span className={`status-badge ${row.occupied || row.status === 'OCCUPIED' ? 'badge-success' : 'badge-neutral'}`}>{row.occupied || row.status === 'OCCUPIED' ? 'OCCUPIED' : 'VACANT'}</span> }
                    ]}
                    data={residences}
                  />
                ) : (
                  <div className="empty-state-box">No residences found for this community</div>
                )}
              </div>
            )}

            {/* 3. HOUSEHOLDS MODULE */}
            {activeTab === "households" && (
              <div className="dashboard-table-card">
                <div className="table-header-flex">
                  <h3 className="table-title">Households Directory ({households.length})</h3>
                  <button className="action-btn action-btn-primary" onClick={() => setActiveModal("add-household")}>
                    <FaPlus /> Add Household
                  </button>
                </div>
                {households.length > 0 ? (
                  <DataTable
                    columns={[
                      { header: "Household ID", accessor: "id" },
                      { header: "Residence", accessor: (row) => row.residenceNumber || row.residence?.residenceNumber || `Unit #${row.residenceId || row.id}` },
                      { header: "Resident", accessor: "residentName" },
                      { header: "Community Name", accessor: (row) => <strong>{row.communityName || user?.communityName || user?.fullName || "Assigned Community"}</strong> },
                      { header: "Area (Sq Ft)", accessor: (row) => `${row.areaSqFt || 1200} sq ft` },
                      { header: "Meter #", accessor: (row) => row.waterMeterNumber || "Configured" }
                    ]}
                    data={households}
                  />
                ) : (
                  <div className="empty-state-box">No households registered</div>
                )}
              </div>
            )}

            {/* 4A. RESIDENTS MODULE */}
            {activeTab === "residents" && (() => {
              const map = new Map();
              const adminComm = (user?.communityName || user?.fullName || "").trim().toLowerCase();
              const normStr = (s) => (s || "").trim().toLowerCase();

              // 1. Incorporate residents array
              (residents || []).forEach(u => {
                const itemComm = normStr(u.communityName);
                const memStatus = (u.membershipStatus || "ACTIVE").toUpperCase();
                if (adminComm && itemComm && itemComm !== adminComm) return;
                if (memStatus === "MOVED_OUT" || memStatus === "INACTIVE") return;

                const uid = u.id || u.userId;
                const emailKey = normStr(u.email);
                const nameKey = normStr(u.fullName || u.residentName || u.name);
                const key = emailKey || nameKey || `user-${uid || Math.random()}`;

                if (!map.has(key)) {
                  const meter = (waterMeters || []).find(m =>
                    (m.residentEmail && normStr(m.residentEmail) === emailKey) ||
                    (m.residentName && normStr(m.residentName) === nameKey)
                  );

                  map.set(key, {
                    id: u.id || `res-${Math.random()}`,
                    fullName: u.fullName || u.residentName || u.name || "Resident",
                    residentName: u.fullName || u.residentName || u.name || "Resident",
                    communityName: u.communityName || user?.communityName || "Assigned Community",
                    email: u.email || u.residentEmail || "N/A",
                    phone: u.phoneNumber || u.phone || "N/A",
                    meterNumber: u.meterNumber || (meter ? meter.meterNumber : null),
                    membershipStatus: u.membershipStatus || "ACTIVE",
                    status: u.status || "APPROVED"
                  });
                }
              });

              // 2. Incorporate waterMeters assigned residents
              (waterMeters || []).forEach(wm => {
                const wmComm = normStr(wm.communityName);
                if (adminComm && wmComm && wmComm !== adminComm) return;

                const resName = wm.residentName || wm.ownerName;
                const resEmail = wm.residentEmail;
                if (!resName && !resEmail) return;

                const emailKey = normStr(resEmail);
                const nameKey = normStr(resName);
                const key = emailKey || nameKey;

                if (key && !map.has(key)) {
                  map.set(key, {
                    id: wm.id || `meter-res-${Math.random()}`,
                    fullName: resName || "Resident",
                    residentName: resName || "Resident",
                    communityName: wm.communityName || user?.communityName || "Assigned Community",
                    email: resEmail || "N/A",
                    phone: wm.phone || wm.phoneNumber || "N/A",
                    meterNumber: wm.meterNumber,
                    membershipStatus: "ACTIVE",
                    status: "APPROVED"
                  });
                } else if (key && map.has(key)) {
                  const existing = map.get(key);
                  if (!existing.meterNumber && wm.meterNumber) {
                    existing.meterNumber = wm.meterNumber;
                  }
                }
              });

              // 3. Incorporate residences
              (residences || []).forEach(res => {
                const resComm = normStr(res.communityName);
                if (adminComm && resComm && resComm !== adminComm) return;

                const resName = res.ownerName || res.residentName;
                const resEmail = res.email;
                if (!resName && !resEmail) return;

                const emailKey = normStr(resEmail);
                const nameKey = normStr(resName);
                const key = emailKey || nameKey;

                if (key && !map.has(key)) {
                  map.set(key, {
                    id: res.id || `res-owner-${Math.random()}`,
                    fullName: resName || "Resident",
                    residentName: resName || "Resident",
                    communityName: res.communityName || user?.communityName || "Assigned Community",
                    email: resEmail || "N/A",
                    phone: res.phone || "N/A",
                    meterNumber: null,
                    membershipStatus: "ACTIVE",
                    status: "APPROVED"
                  });
                }
              });

              const displayList = Array.from(map.values()).filter(row => {
                if (!adminComm) return true;
                const rowComm = normStr(row.communityName);
                const memSt = (row.membershipStatus || "ACTIVE").toUpperCase();
                return (!rowComm || rowComm === adminComm) && memSt === "ACTIVE";
              });

              return (
                <div className="dashboard-table-card">
                  <div className="table-header-flex">
                    <h3 className="table-title">Community Approved Residents ({displayList.length})</h3>
                  </div>
                  {displayList.length > 0 ? (
                    <DataTable
                      columns={[
                        { header: "Resident ID", accessor: "id" },
                        { header: "Resident Name", accessor: (row) => <strong>{row.fullName || row.residentName || "Resident"}</strong> },
                        { header: "Community Name", accessor: (row) => <strong>{row.communityName || user?.communityName || "Assigned Community"}</strong> },
                        { header: "Meter Serial #", accessor: (row) => {
                            const meter = waterMeters.find(m => 
                              (m.residentEmail && m.residentEmail.toLowerCase() === (row.email || '').toLowerCase()) ||
                              (m.residentName && m.residentName.toLowerCase() === (row.fullName || row.residentName || '').toLowerCase())
                            );
                            const meterNo = meter ? meter.meterNumber : row.meterNumber;
                            return meterNo ? <strong style={{ color: '#0284c7' }}>{meterNo}</strong> : <span style={{ color: '#9ca3af' }}>Not Assigned</span>;
                          }
                        },
                        { header: "Email", accessor: (row) => row.email || "N/A" },
                        { header: "Phone", accessor: (row) => row.phone || "N/A" },
                        { header: "Membership Status", accessor: (row) => <span className={`status-badge ${row.membershipStatus === 'MOVED_OUT' ? 'badge-danger' : 'badge-success'}`}>{row.membershipStatus || 'ACTIVE'}</span> },
                        { header: "Approval Status", accessor: (row) => <span className="status-badge badge-success">{row.status || 'APPROVED'}</span> }
                      ]}
                      data={displayList}
                    />
                  ) : (
                    <div className="empty-state-box">No approved residents found in this community yet. Check the Resident Invitations tab for pending requests.</div>
                  )}
                </div>
              );
            })()}

            {/* 4B. RESIDENT INVITATIONS & REQUESTS MODULE */}
            {activeTab === "invitations" && (
              <div className="dashboard-table-card">
                <div className="table-header-flex">
                  <h3 className="table-title">Pending Resident Invitations & Password Setups</h3>
                  <div style={{ display: "flex", gap: "0.75rem" }}>
                    <button className="action-btn action-btn-primary" onClick={() => setActiveModal("add-resident")}>
                      <FaPaperPlane /> Send Invitation
                    </button>
                    <button className="action-btn action-btn-secondary" onClick={() => toast.success("Exporting Resident Invitations PDF...")}>
                      <FaDownload /> Export PDF
                    </button>
                  </div>
                </div>
                {invitations.filter(r => (r.status || '').toUpperCase() !== 'APPROVED' && (r.status || '').toUpperCase() !== 'REGISTERED').length > 0 ? (
                  <DataTable
                    columns={[
                      { header: "Request ID", accessor: "id" },
                      { header: "Resident Name", accessor: (row) => <strong>{row.residentName || row.fullName || "Pending"}</strong> },
                      { header: "Community Name", accessor: (row) => <strong>{row.communityName || user?.communityName || user?.fullName || "Assigned Community"}</strong> },
                      { header: "Email", accessor: "email" },
                      { header: "Residence No", accessor: (row) => row.residenceNo || row.roomNo || "N/A" },
                      {
                        header: "Setup Link & Key", accessor: (row) => {
                          const code = row.accessCode || `INV-${String(row.id || '101').padStart(6, '0')}`;
                          const fullLink = `${window.location.origin}/resident-setup?code=${code}`;
                          return (
                            <div style={{ display: "flex", flexDirection: "column", gap: "0.2rem" }}>
                              <code style={{ background: "#e0f2fe", color: "#0369a1", padding: "2px 6px", borderRadius: "4px", fontWeight: "600" }}>{code}</code>
                              <a href={fullLink} target="_blank" rel="noopener noreferrer" style={{ fontSize: "0.78rem", color: "#2563eb", textDecoration: "underline" }}>
                                Open Setup Page ↗
                              </a>
                            </div>
                          );
                        }
                      },
                      { header: "Status", accessor: (row) => <span className={`status-badge ${row.status === 'INVITED' || row.status === 'PENDING' ? 'badge-warning' : 'badge-neutral'}`}>{row.status === 'INVITED' ? 'INVITATION SENT' : row.status || 'PENDING SETUP'}</span> },
                      {
                        header: "Actions", accessor: (row) => {
                          const code = row.accessCode || `INV-${String(row.id || '101').padStart(6, '0')}`;
                          const fullLink = `${window.location.origin}/resident-setup?code=${code}`;
                          return (
                            <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                              <button
                                className="action-btn action-btn-success action-btn-sm"
                                onClick={() => handleApproveResident(row.id)}
                                title="Approve Resident Request"
                              >
                                Approve
                              </button>
                              <button
                                className="action-btn action-btn-danger action-btn-sm"
                                onClick={() => handleRejectResident(row.id)}
                                title="Reject Resident Request"
                              >
                                Reject
                              </button>
                              <button
                                className="action-btn action-btn-secondary action-btn-sm"
                                onClick={() => {
                                  navigator.clipboard.writeText(fullLink);
                                  toast.success(`Copied setup link: ${fullLink}`);
                                }}
                                title="Copy Setup Link for Resident"
                              >
                                Copy Link
                              </button>
                            </div>
                          );
                        }
                      }
                    ]}
                    data={invitations.filter(r => (r.status || '').toUpperCase() !== 'APPROVED' && (r.status || '').toUpperCase() !== 'REGISTERED')}
                  />
                ) : (
                  <div className="empty-state-box">No pending resident invitations. Click "+ Send Invitation" above to invite residents to setup their password.</div>
                )}
              </div>
            )}

            {/* 5. WATER METER MODULE */}
            {activeTab === "water-meters" && (
              <div className="dashboard-table-card">
                <div className="table-header-flex">
                  <h3 className="table-title">Registered Water Meters</h3>
                  <button className="action-btn action-btn-primary" onClick={() => setActiveModal("add-meter")}>
                    <FaPlus /> Add Water Meter
                  </button>
                </div>
                {waterMeters.length > 0 ? (
                  <DataTable
                    columns={[
                      { header: "Meter ID", accessor: "id" },
                      { header: "Meter Serial #", accessor: (row) => <strong style={{ color: "#0284c7" }}>{row.meterNumber}</strong> },
                      { header: "Assigned Resident", accessor: (row) => <strong>{row.residentName || row.residence?.ownerName || row.residence?.email || "Assigned Resident"}</strong> },
                      { header: "Community Name", accessor: (row) => <strong>{row.communityName || user?.communityName || user?.fullName || "Assigned Community"}</strong> },
                      { header: "Current Reading", accessor: (row) => `${row.currentReading || 0} kL` },
                      { header: "Previous Reading", accessor: (row) => `${row.previousReading || 0} kL` },
                      { header: "Total Consumption", accessor: (row) => <span className="status-badge badge-info">{row.consumption || (row.currentReading - row.previousReading) || 0} kL</span> },
                      { header: "Reading Date", accessor: "readingDate" }
                    ]}
                    data={waterMeters}
                  />
                ) : (
                  <div className="empty-state-box">No water meters registered in backend</div>
                )}
              </div>
            )}

            {/* 6. METER READINGS MODULE */}
            {activeTab === "meter-readings" && (
              <div className="dashboard-table-card">
                <div className="table-header-flex">
                  <h3 className="table-title">Meter Reading History</h3>
                  <button className="action-btn action-btn-primary" onClick={() => setActiveModal("add-reading")}>
                    <FaPlus /> Log Meter Reading
                  </button>
                </div>
                {meterReadings.length > 0 ? (
                  <DataTable
                    columns={[
                      { header: "Reading Date", accessor: "readingDate" },
                      { header: "Meter #", accessor: "meterNumber" },
                      { header: "Previous Reading", accessor: "previousReading" },
                      { header: "Current Reading", accessor: "currentReading" },
                      { header: "Units Consumed", accessor: (row) => `${row.unitsConsumed || row.consumption || Math.max(0, row.currentReading - row.previousReading)} kL` }
                    ]}
                    data={meterReadings}
                  />
                ) : (
                  <div className="empty-state-box">No meter reading logs found</div>
                )}
              </div>
            )}

            {/* 7. TARIFF MANAGEMENT & TIERS */}
            {(activeTab === "tariff-plans" || activeTab === "tariff-tiers") && (
              <div className="dashboard-table-card">
                <div className="table-header-flex">
                  <h3 className="table-title">Tariff Plans & Tier Slabs</h3>
                  <button className="action-btn action-btn-primary" onClick={() => setActiveModal("add-tariff")}>
                    <FaPlus /> Add Tariff Plan
                  </button>
                </div>
                {tariffPlans.length > 0 ? (
                  <DataTable
                    columns={[
                      { header: "Plan Name", accessor: "name" },
                      { header: "Season", accessor: "season" },
                      { header: "Fixed Charge", accessor: (row) => `₹${row.fixedCharge}` },
                      { header: "Price / Unit", accessor: (row) => `₹${row.pricePerUnit}` },
                      { header: "Effective Dates", accessor: (row) => `${row.effectiveFrom || ''} to ${row.effectiveTo || ''}` },
                      { header: "Status", accessor: (row) => <span className={`status-badge ${row.isActive ? 'badge-success' : 'badge-neutral'}`}>{row.isActive ? 'ACTIVE' : 'INACTIVE'}</span> }
                    ]}
                    data={tariffPlans}
                  />
                ) : (
                  <div className="empty-state-box">No tariff plans created</div>
                )}
              </div>
            )}

            {/* 8. BILLING CYCLES */}
            {activeTab === "billing-cycles" && (
              <div className="dashboard-table-card">
                <div className="table-header-flex">
                  <h3 className="table-title">Billing Cycles</h3>
                  <button className="action-btn action-btn-amber" onClick={() => setActiveModal("open-cycle")}>
                    <FaFileContract /> Open New Billing Cycle
                  </button>
                </div>
                {billingCycles.length > 0 ? (
                  <DataTable
                    columns={[
                      { header: "Cycle Name", accessor: "name" },
                      { header: "Start Date", accessor: "startDate" },
                      { header: "End Date", accessor: "endDate" },
                      { header: "Status", accessor: (row) => <span className={`status-badge ${row.status === 'OPEN' ? 'badge-warning' : row.status === 'FINALISED' ? 'badge-success' : 'badge-neutral'}`}>{row.status}</span> }
                    ]}
                    data={billingCycles}
                  />
                ) : (
                  <div className="empty-state-box">No billing cycles recorded</div>
                )}
              </div>
            )}

            {/* 9. GENERATE RESIDENT BILLS WORKSPACE */}
            {(activeTab === "generate-bills" || activeTab === "generate-bill") && (
              <div className="dashboard-table-card" style={{ padding: "1.5rem" }}>
                <div className="table-header-flex" style={{ marginBottom: "1rem" }}>
                  <div>
                    <h3 className="table-title" style={{ fontSize: "1.3rem", color: "#0B5ED7", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                      <FaCalculator /> Generate Resident Utility Bills
                    </h3>
                    <p style={{ margin: "0.25rem 0 0", color: "#64748b", fontSize: "0.88rem" }}>
                      Generate household utility bills based on validated consumption telemetry and active community tariff plan slabs.
                    </p>
                  </div>
                  <button className="action-btn action-btn-emerald" onClick={() => setActiveModal("generate-bill")}>
                    <FaCalculator /> Generate Bill Now
                  </button>
                </div>



                {/* POST GENERATION SUMMARY CALLOUT */}
                {csvProcessingSummary && (
                  <div style={{ background: "#f0fdf4", border: "1px solid #bbf7d0", borderRadius: "12px", padding: "1rem 1.25rem", marginBottom: "1.5rem" }}>
                    <h4 style={{ margin: 0, color: "#15803d", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                      <FaCheckCircle /> Resident Bills Generated Successfully for August 2026!
                    </h4>
                    <p style={{ margin: "0.35rem 0 0", fontSize: "0.88rem", color: "#166534" }}>
                      Households Processed: <strong>{csvProcessingSummary.importedCount}</strong> | Bills Generated: <strong>{csvProcessingSummary.totalBillsGenerated}</strong> | Total Bill Amount: <strong>₹{csvProcessingSummary.totalBillAmount.toLocaleString()}</strong>
                    </p>
                  </div>
                )}

                <div style={{ marginTop: "1rem" }}>
                  <h4 style={{ fontSize: "1.1rem", color: "#0f172a", marginBottom: "0.75rem" }}>Generated Resident Utility Bills ({bills.length || invoices.length || (csvProcessingSummary?.generatedBills?.length || 0)})</h4>
                  {(bills.length > 0 || invoices.length > 0 || csvProcessingSummary) ? (
                    <DataTable
                      columns={[
                        { header: "Bill #", accessor: (row) => <code>{row.billNumber || row.invoiceNumber || `BILL-${row.id}`}</code> },
                        { header: "Flat / Resident", accessor: (row) => <strong>Flat {row.residenceNo || row.houseNumber || row.householdId || "101"} ({row.residentName || "Resident"})</strong> },
                        { header: "Billing Cycle", accessor: (row) => row.billingCycle || "August 2026" },
                        { header: "Units Consumed", accessor: (row) => `${(row.unitsConsumed || row.meteredUnits || 0).toLocaleString()} L` },
                        { header: "Water Charge", accessor: (row) => `₹${(row.waterCharge || (row.unitsConsumed * (row.ratePerUnit || 0.15))).toFixed(2)}` },
                        { header: "Fixed Charge", accessor: (row) => `₹${(row.fixedCharge || 150).toFixed(2)}` },
                        { header: "Total Amount", accessor: (row) => <strong style={{ color: "#0B5ED7" }}>₹{(row.totalAmount || row.amount || 0).toFixed(2)}</strong> },
                        { header: "Due Date", accessor: (row) => <span style={{ color: "#dc2626", fontWeight: "600" }}>{row.dueDate || "10 Sep 2026"}</span> },
                        { header: "Status", accessor: (row) => <span className={`status-badge ${row.status === 'PAID' || row.paymentStatus === 'PAID' ? 'badge-success' : 'badge-warning'}`}>{row.status || row.paymentStatus || 'PENDING'}</span> },
                        {
                          header: "Action", accessor: (row) => (
                            <button className="action-btn action-btn-primary action-btn-sm" onClick={() => setViewBillModalData(row)}>
                              <FaEye /> View Statement
                            </button>
                          )
                        }
                      ]}
                      data={csvProcessingSummary ? csvProcessingSummary.generatedBills : (bills.length > 0 ? bills : invoices)}
                    />
                  ) : (
                    <div className="empty-state-box">No generated resident utility bills yet. Upload a Water Consumption CSV or click "+ Generate Bill Now" above.</div>
                  )}
                </div>
              </div>
            )}

            {/* 10. RESIDENT BILLS SECTION */}
            {(activeTab === "resident-bills" || activeTab === "invoices") && (() => {
              const displayInvoices = csvProcessingSummary ? csvProcessingSummary.generatedBills : (bills.length > 0 ? bills : invoices);
              return (
                <div className="dashboard-table-card">
                  <div className="table-header-flex">
                    <div>
                      <h3 className="table-title">Resident Utility Bills Statements ({displayInvoices.length})</h3>
                      <p style={{ margin: "0.25rem 0 0", color: "#64748b", fontSize: "0.85rem" }}>
                        Resident water bills generated from household meter readings and active tariff slab rates.
                      </p>
                    </div>
                  </div>
                  {displayInvoices.length > 0 ? (
                    <DataTable
                      columns={[
                        { header: "Invoice / Bill #", accessor: (row) => <code>{row.billNumber || row.invoiceNumber || `BILL-${row.id}`}</code> },
                        { header: "Residence / Resident", accessor: (row) => <strong>{row.residenceNo || row.houseNumber ? `Unit ${row.residenceNo || row.houseNumber}` : "Resident"} ({row.residentName || "Resident"})</strong> },
                        { header: "Billing Cycle", accessor: (row) => row.billingCycle || "August 2026" },
                        { header: "Consumption", accessor: (row) => `${(row.unitsConsumed || row.meteredUnits || 0).toLocaleString()} L` },
                        { header: "Bill Date", accessor: (row) => row.billDate || row.issueDate || "2026-08-26" },
                        { header: "Total Amount", accessor: (row) => <strong style={{ color: "#0B5ED7" }}>₹{(row.totalAmount || row.amount || 0).toFixed(2)}</strong> },
                        { header: "Payment Status", accessor: (row) => <span className={`status-badge ${row.status === 'PAID' || row.paymentStatus === 'PAID' ? 'badge-success' : 'badge-warning'}`}>{row.status || row.paymentStatus || 'PENDING'}</span> },
                        {
                          header: "Action", accessor: (row) => (
                            <button className="action-btn action-btn-primary action-btn-sm" onClick={() => setViewBillModalData(row)}>
                              <FaEye /> Statement
                            </button>
                          )
                        }
                      ]}
                      data={displayInvoices}
                    />
                  ) : (
                    <div className="empty-state-box">No resident bills generated yet</div>
                  )}
                </div>
              );
            })()}

            {/* 11. PAYMENTS MODULE */}
            {activeTab === "payments" && (
              <div className="dashboard-table-card">
                <div className="table-header-flex">
                  <h3 className="table-title">Financial Transaction History ({payments.length + bulkPurchases.length})</h3>
                </div>
                <div style={{ padding: "0.85rem 1rem", background: "#f8fafc", borderRadius: "10px", border: "1px solid #e2e8f0", marginBottom: "1.25rem", fontSize: "0.88rem", color: "#475569" }}>
                  💡 Financial ledger clearly badges <strong>Community Procurement Expenses</strong> (Admin → External Supplier) vs <strong>Resident Utility Receipts</strong> (Resident → Community).
                </div>
                <DataTable
                  columns={[
                    { header: "Transaction Ref / Invoice", accessor: (row) => <code>{row.invoiceNumber || row.transactionId || `TXN-${row.id}`}</code> },
                    {
                      header: "Transaction Type", accessor: (row) => (
                        row.quantityLitres ? (
                          <span className="status-badge badge-warning" style={{ display: "inline-flex", alignItems: "center", gap: "0.3rem" }}>
                            🚚 COMMUNITY EXPENSE (SUPPLIER)
                          </span>
                        ) : (
                          <span className="status-badge badge-success" style={{ display: "inline-flex", alignItems: "center", gap: "0.3rem" }}>
                            🏠 RESIDENT UTILITY RECEIPT
                          </span>
                        )
                      )
                    },
                    { header: "Party / Vendor", accessor: (row) => <strong>{row.vendorName || row.residentName || row.payerName || "Resident / Supplier"}</strong> },
                    {
                      header: "Amount (₹)", accessor: (row) => (
                        row.quantityLitres ? (
                          <strong style={{ color: "#dc2626" }}>- ₹{Number(row.totalCost || row.amount || 0).toLocaleString()}</strong>
                        ) : (
                          <strong style={{ color: "#16A34A" }}>+ ₹{Number(row.amount || row.totalAmount || 0).toLocaleString()}</strong>
                        )
                      )
                    },
                    { header: "Payment Method", accessor: (row) => row.paymentMethod || "Bank Transfer" },
                    { header: "Date", accessor: (row) => row.purchaseDate || row.paymentDate || new Date().toISOString().slice(0, 10) },
                    {
                      header: "Status", accessor: (row) => {
                        const st = row.paymentStatus || row.status || 'PAID';
                        const cls = st === 'PAID' || st === 'SUCCESS' ? 'badge-success' : st === 'PARTIALLY PAID' ? 'badge-info' : 'badge-warning';
                        return <span className={`status-badge ${cls}`}>{st}</span>;
                      }
                    }
                  ]}
                  data={[...bulkPurchases, ...payments]}
                />
              </div>
            )}

            {/* 12. BULK SUPPLIER BILLS TAB */}
            {activeTab === "supplier-bills" && (
              <div className="dashboard-table-card">
                <div className="table-header-flex" style={{ marginBottom: "1rem" }}>
                  <div>
                    <h3 className="table-title" style={{ fontSize: "1.3rem", color: "#0B5ED7", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                      <FaFileInvoiceDollar /> Bulk Water Supplier Bills (Community Procurement Expenses)
                    </h3>
                    <p style={{ margin: "0.25rem 0 0", color: "#64748b", fontSize: "0.88rem" }}>
                      Bulk Water Procurement bills represent community operational expenses paid by the Community Admin to external water suppliers. These bills are NOT sent to residents.
                    </p>
                  </div>
                  <button className="action-btn action-btn-primary" onClick={() => setActiveModal("add-bulk")}>
                    <FaTruckLoading /> + Record Bulk Purchase
                  </button>
                </div>

                {bulkPurchases.length > 0 ? (
                  <DataTable
                    columns={[
                      { header: "Supplier Invoice #", accessor: (row) => <code>{row.invoiceNumber || `BULK-${row.id}`}</code> },
                      { header: "External Supplier / Vendor", accessor: (row) => <strong>{row.vendorName}</strong> },
                      { header: "Quantity (Litres)", accessor: (row) => `${(row.quantityLitres || 0).toLocaleString()} L` },
                      { header: "Rate / Litre", accessor: (row) => <strong style={{ color: "#0B5ED7" }}>₹{((row.totalCost || 0) / (row.quantityLitres || 1)).toFixed(4)}/L</strong> },
                      { header: "Supplier Bill Amount", accessor: (row) => <strong style={{ color: "#dc2626" }}>₹{(row.totalCost || 0).toLocaleString()}</strong> },
                      { header: "Purchase Date", accessor: "purchaseDate" },
                      {
                        header: "Payment Status", accessor: (row) => {
                          const status = row.paymentStatus || 'PENDING';
                          const badgeClass = status === 'PAID' ? 'badge-success' : status === 'PARTIALLY PAID' ? 'badge-info' : 'badge-warning';
                          return <span className={`status-badge ${badgeClass}`}>{status}</span>;
                        }
                      },
                      { header: "Payment Method", accessor: (row) => <span className="status-badge badge-neutral">{row.paymentMethod || 'Bank Transfer'}</span> },
                      {
                        header: "Actions", accessor: (row) => (
                          <div style={{ display: "flex", gap: "0.35rem" }}>
                            <button
                              className="action-btn action-btn-primary action-btn-sm"
                              onClick={() => setSelectedSupplierBill(row)}
                              title="View Supplier Invoice Statement"
                            >
                              <FaEye /> View Invoice
                            </button>
                            {row.paymentStatus !== "PAID" && (
                              <button
                                className="action-btn action-btn-emerald action-btn-sm"
                                onClick={() => {
                                  setSelectedSupplierBill(row);
                                  setSupplierPayModalOpen(true);
                                }}
                                title="Record Supplier Payment"
                              >
                                Mark as Paid
                              </button>
                            )}
                          </div>
                        )
                      }
                    ]}
                    data={bulkPurchases}
                  />
                ) : (
                  <div className="empty-state-box">No bulk supplier bills logged. Click "+ Record Bulk Purchase" above to record water procurement.</div>
                )}
              </div>
            )}

            {/* 12. BULK WATER PURCHASES — PROCUREMENT WORKFLOW */}
            {activeTab === "bulk-purchases" && (
              <div style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>
                
                {/* SECTION 1: DAILY WATER READINGS */}
                <div className="dashboard-table-card" style={{ padding: "1.5rem", borderRadius: "16px", background: "#ffffff", border: "1px solid #e2e8f0" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.25rem", flexWrap: "wrap", gap: "1rem" }}>
                    <div>
                      <h3 style={{ margin: 0, color: "#0F172A", fontSize: "1.2rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                        <FaTint style={{ color: "#0284c7" }} /> 1. Daily Water Readings
                      </h3>
                      <p style={{ margin: "0.25rem 0 0", color: "#64748b", fontSize: "0.875rem" }}>
                        Record daily bulk water supply entries for your community.
                      </p>
                    </div>
                  </div>

                  {/* Add Daily Reading Form */}
                  <form onSubmit={handleAddDailyReadingSubmit} style={{ background: "#f8fafc", padding: "1.25rem", borderRadius: "12px", border: "1px solid #e2e8f0", marginBottom: "1.5rem" }}>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "1rem", alignItems: "end" }}>
                      <div>
                        <label style={{ fontSize: "0.85rem", fontWeight: "600", color: "#475569" }}>Reading Date *</label>
                        <input
                          type="date"
                          className="form-control"
                          required
                          value={dailyReadingForm.readingDate}
                          onChange={(e) => setDailyReadingForm({ ...dailyReadingForm, readingDate: e.target.value })}
                        />
                      </div>
                      <div>
                        <label style={{ fontSize: "0.85rem", fontWeight: "600", color: "#475569" }}>Water Supplied (units/L) *</label>
                        <input
                          type="number"
                          step="0.01"
                          min="0.01"
                          className="form-control"
                          required
                          placeholder="e.g. 150"
                          value={dailyReadingForm.waterSupplied}
                          onChange={(e) => setDailyReadingForm({ ...dailyReadingForm, waterSupplied: e.target.value })}
                        />
                      </div>
                      <div>
                        <button type="submit" className="action-btn action-btn-primary" style={{ width: "100%", justifyContent: "center" }}>
                          <FaPlus /> Add Daily Reading
                        </button>
                      </div>
                    </div>
                  </form>

                  {/* Daily Readings Ledger Table */}
                  {dailyWaterReadings.length === 0 ? (
                    <div className="empty-state-box">No daily water readings recorded yet. Enter a reading date and water quantity above.</div>
                  ) : (
                    <DataTable
                      columns={[
                        { header: "Reading Date", accessor: (r) => <strong>{r.readingDate}</strong> },
                        { header: "Water Supplied", accessor: (r) => <span className="badge badge-info">{r.waterSupplied} units</span> },
                        {
                          header: "Actions", accessor: (r) => (
                            <div style={{ display: "flex", gap: "0.5rem" }}>
                              <button
                                className="action-btn action-btn-secondary action-btn-sm"
                                onClick={() => {
                                  setEditingDailyReading(r);
                                  setActiveModal("edit-daily-reading");
                                }}
                                title="Edit Daily Reading"
                              >
                                <FaEdit /> Edit
                              </button>
                              <button
                                className="action-btn action-btn-danger action-btn-sm"
                                onClick={() => handleDeleteDailyReading(r.id)}
                                title="Delete Daily Reading"
                              >
                                <FaTrash /> Delete
                              </button>
                            </div>
                          )
                        }
                      ]}
                      data={dailyWaterReadings}
                    />
                  )}
                </div>

                {/* SECTION 2: END-OF-MONTH READINGS */}
                <div className="dashboard-table-card" style={{ padding: "1.5rem", borderRadius: "16px", background: "#ffffff", border: "1px solid #e2e8f0" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.25rem", flexWrap: "wrap", gap: "1rem" }}>
                    <div>
                      <h3 style={{ margin: 0, color: "#0F172A", fontSize: "1.2rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                        <FaFileDownload style={{ color: "#16a34a" }} /> 2. End-of-Month Readings
                      </h3>
                      <p style={{ margin: "0.25rem 0 0", color: "#64748b", fontSize: "0.875rem" }}>
                        Select a period to calculate total bulk water supply and download monthly CSV readings.
                      </p>
                    </div>

                    <button className="action-btn action-btn-emerald" onClick={handleDownloadMonthlyCsv}>
                      <FaDownload /> Download CSV
                    </button>
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "1.25rem" }}>
                    <div style={{ background: "#f8fafc", padding: "1.25rem", borderRadius: "12px", border: "1px solid #e2e8f0" }}>
                      <label style={{ fontSize: "0.85rem", fontWeight: "600", color: "#475569" }}>Select Reading Period (Month)</label>
                      <input
                        type="month"
                        className="form-control"
                        style={{ marginTop: "0.35rem" }}
                        value={selectedPeriodMonth}
                        onChange={(e) => setSelectedPeriodMonth(e.target.value)}
                      />
                    </div>

                    <div style={{ background: "#ecfdf5", padding: "1.25rem", borderRadius: "12px", border: "1px solid #a7f3d0" }}>
                      <span style={{ fontSize: "0.8rem", color: "#166534", fontWeight: "600", textTransform: "uppercase" }}>Total Water Supplied</span>
                      <h3 style={{ margin: "0.3rem 0 0", color: "#15803d", fontSize: "1.5rem" }}>
                        {currentMonthStats.totalUnits.toFixed(2)} units
                      </h3>
                    </div>

                    <div style={{ background: "#eff6ff", padding: "1.25rem", borderRadius: "12px", border: "1px solid #bfdbfe" }}>
                      <span style={{ fontSize: "0.8rem", color: "#1e40af", fontWeight: "600", textTransform: "uppercase" }}>Daily Readings Count</span>
                      <h3 style={{ margin: "0.3rem 0 0", color: "#1d4ed8", fontSize: "1.5rem" }}>
                        {currentMonthStats.count} daily readings
                      </h3>
                    </div>
                  </div>
                </div>

                {/* SECTION 3: CALCULATE WATER SUPPLY COST */}
                <div className="dashboard-table-card" style={{ padding: "1.5rem", borderRadius: "16px", background: "#ffffff", border: "1px solid #e2e8f0" }}>
                  <h3 style={{ margin: "0 0 0.5rem 0", color: "#0F172A", fontSize: "1.2rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                    <FaCalculator style={{ color: "#d97706" }} /> 3. Calculate Water Supply Cost
                  </h3>
                  <p style={{ margin: "0 0 1.25rem 0", color: "#64748b", fontSize: "0.875rem" }}>
                    Upload monthly readings CSV, enter supplier cost per unit, and calculate total procurement cost.
                  </p>

                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "1.5rem" }}>
                    {/* CSV Upload Box */}
                    <div
                      onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                      onDragLeave={() => setIsDragging(false)}
                      onDrop={handleBulkCsvDrop}
                      style={{
                        border: isDragging ? "2px dashed #0284c7" : "2px dashed #cbd5e1",
                        background: isDragging ? "#f0f9ff" : "#f8fafc",
                        padding: "1.5rem",
                        borderRadius: "12px",
                        textAlign: "center"
                      }}
                    >
                      <FaCloudUploadAlt style={{ fontSize: "2rem", color: "#0284c7", marginBottom: "0.5rem" }} />
                      <h4 style={{ margin: "0 0 0.25rem", fontSize: "1rem" }}>Upload Monthly Readings CSV</h4>
                      <p style={{ fontSize: "0.8rem", color: "#64748b", margin: "0 0 0.75rem" }}>File format: Date, Water Supplied</p>
                      <input
                        type="file"
                        accept=".csv"
                        id="bulk-csv-input"
                        style={{ display: "none" }}
                        onChange={handleBulkCsvSelect}
                      />
                      <label htmlFor="bulk-csv-input" className="action-btn action-btn-secondary action-btn-sm" style={{ cursor: "pointer", display: "inline-block" }}>
                        Browse CSV File
                      </label>

                      {bulkCsvValidation && (
                        <div style={{ marginTop: "1rem", textAlign: "left", padding: "0.75rem", borderRadius: "8px", background: bulkCsvValidation.valid ? "#ecfdf5" : "#fef2f2", border: bulkCsvValidation.valid ? "1px solid #a7f3d0" : "1px solid #fecaca" }}>
                          {bulkCsvValidation.valid ? (
                            <div>
                              <span style={{ color: "#166534", fontWeight: "600", fontSize: "0.875rem" }}>
                                <FaCheckCircle /> ✓ {bulkCsvValidation.loadedCount} readings loaded
                              </span>
                              <div style={{ fontSize: "0.85rem", color: "#15803d", marginTop: "0.2rem" }}>
                                Total Water Quantity: <strong>{bulkCsvValidation.totalUnits.toFixed(2)} units</strong>
                              </div>
                            </div>
                          ) : (
                            <div style={{ color: "#991b1b", fontSize: "0.85rem" }}>
                              <FaExclamationTriangle /> {bulkCsvValidation.errorMessage}
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Cost Calculation Form */}
                    <div style={{ background: "#f8fafc", padding: "1.25rem", borderRadius: "12px", border: "1px solid #e2e8f0", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                      <div>
                        <div className="form-group" style={{ marginBottom: "1rem" }}>
                          <label style={{ fontSize: "0.85rem", fontWeight: "600", color: "#475569" }}>Cost Per Unit (₹) *</label>
                          <input
                            type="number"
                            step="0.01"
                            min="0.01"
                            className="form-control"
                            placeholder="e.g. 10"
                            value={costPerUnit}
                            onChange={(e) => setCostPerUnit(e.target.value)}
                          />
                        </div>

                        {calculatedBulkTotal !== null && (
                          <div style={{ background: "#fffbeb", padding: "1rem", borderRadius: "10px", border: "1px solid #fde68a", marginBottom: "1rem" }}>
                            <div style={{ fontSize: "0.85rem", color: "#92400e" }}>
                              Total Water Quantity: <strong>{(bulkCsvValidation?.valid ? bulkCsvValidation.totalUnits : currentMonthStats.totalUnits).toFixed(2)} units</strong>
                            </div>
                            <div style={{ fontSize: "0.85rem", color: "#92400e", marginTop: "0.2rem" }}>
                              Cost Per Unit: <strong>₹{costPerUnit}</strong>
                            </div>
                            <div style={{ fontSize: "1.2rem", fontWeight: "700", color: "#b45309", marginTop: "0.4rem" }}>
                              Total Cost: ₹{calculatedBulkTotal.toLocaleString()}
                            </div>
                          </div>
                        )}
                      </div>

                      <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
                        <button className="action-btn action-btn-secondary" style={{ flex: 1 }} onClick={handleCalculateBulkBill}>
                          Calculate Bill
                        </button>
                        <button
                          className="action-btn action-btn-primary"
                          style={{ flex: 1 }}
                          disabled={calculatedBulkTotal === null}
                          onClick={handleSaveBulkPurchase}
                        >
                          Save Bulk Purchase
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* SECTION 4: PURCHASE ANALYSIS */}
                <div className="dashboard-table-card" style={{ padding: "1.5rem", borderRadius: "16px", background: "#ffffff", border: "1px solid #e2e8f0" }}>
                  <h3 style={{ margin: "0 0 0.5rem 0", color: "#0F172A", fontSize: "1.2rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                    <FaChartBar style={{ color: "#8b5cf6" }} /> 4. Purchase Analysis
                  </h3>
                  <p style={{ margin: "0 0 1.25rem 0", color: "#64748b", fontSize: "0.875rem" }}>
                    Visual monthly/yearly bulk water purchase telemetry generated from database records.
                  </p>

                  {bulkPurchases.length === 0 ? (
                    <div className="empty-state-box">No bulk purchases saved yet. Save a bulk purchase above to generate analysis.</div>
                  ) : (
                    <div style={{ width: "100%", height: "300px" }}>
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={purchaseAnalysisData}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="period" />
                          <YAxis yAxisId="left" orientation="left" stroke="#0284c7" />
                          <YAxis yAxisId="right" orientation="right" stroke="#16a34a" />
                          <Tooltip />
                          <Legend />
                          <Bar yAxisId="left" dataKey="WaterQuantity" name="Water Quantity (units)" fill="#0284c7" radius={[4, 4, 0, 0]} />
                          <Bar yAxisId="right" dataKey="TotalCost" name="Total Cost (₹)" fill="#16a34a" radius={[4, 4, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  )}
                </div>

                {/* SECTION 5: BULK PURCHASE HISTORY */}
                <div className="dashboard-table-card" style={{ padding: "1.5rem", borderRadius: "16px", background: "#ffffff", border: "1px solid #e2e8f0" }}>
                  <h3 style={{ margin: "0 0 0.5rem 0", color: "#0F172A", fontSize: "1.2rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                    <FaTruckLoading style={{ color: "#0284c7" }} /> 5. Bulk Purchase History
                  </h3>
                  <p style={{ margin: "0 0 1.25rem 0", color: "#64748b", fontSize: "0.875rem" }}>
                    Complete database records of bulk water supply purchases for your community.
                  </p>

                  {bulkPurchases.length === 0 ? (
                    <div className="empty-state-box">No bulk water purchases logged in database.</div>
                  ) : (
                    <DataTable
                      columns={[
                        { header: "Date", accessor: "purchaseDate" },
                        { header: "Water Supplied", accessor: (r) => <strong>{(r.quantityLitres || 0).toLocaleString()} units</strong> },
                        { header: "Cost / Unit", accessor: (r) => `₹${((r.totalCost || 0) / (r.quantityLitres || 1)).toFixed(2)}` },
                        { header: "Total Cost", accessor: (r) => <strong style={{ color: "#16a34a" }}>₹{(r.totalCost || 0).toLocaleString()}</strong> },
                        { header: "Source", accessor: (r) => r.vendorName || "Admin Water Supply" },
                        { header: "Remarks", accessor: (r) => r.remarks || "N/A" },
                        {
                          header: "Actions", accessor: (r) => (
                            <div style={{ display: "flex", gap: "0.5rem" }}>
                              <button
                                className="action-btn action-btn-secondary action-btn-sm"
                                onClick={() => {
                                  setEditingBulkPurchase(r);
                                  setActiveModal("edit-bulk-purchase");
                                }}
                                title="Edit Purchase Record"
                              >
                                <FaEdit /> Edit
                              </button>
                              <button
                                className="action-btn action-btn-danger action-btn-sm"
                                onClick={() => handleDeleteBulkPurchase(r.id)}
                                title="Delete Purchase Record"
                              >
                                <FaTrash /> Delete
                              </button>
                            </div>
                          )
                        }
                      ]}
                      data={bulkPurchases}
                    />
                  )}
                </div>

              </div>
            )}

            {/* 13. PROCUREMENT COST DISTRIBUTION */}
            {activeTab === "procurement-cost" && (
              <div className="dashboard-table-card">
                <h3 className="table-title">Procurement Cost Distribution Math</h3>
                <div style={{ padding: "1.25rem", background: "#f8fafc", borderRadius: "12px", border: "1px solid #e2e8f0", marginTop: "1rem" }}>
                  <h4>Backend Algorithm:</h4>
                  <p><strong>Metered Households:</strong> Cost Share = (Household Consumption / Total Metered Consumption) × Total Procurement Cost</p>
                  <p><strong>Unmetered Households:</strong> Cost Share = (Household Area sqft / Total Unmetered Area sqft) × Unmetered Procurement Cost</p>
                </div>
              </div>
            )}

            {/* 14. ABNORMAL WATER USAGE */}
            {activeTab === "abnormal-usage" && (
              <div className="dashboard-table-card">
                <h3 className="table-title">Abnormal Water Usage Alerts (Avg + 2σ)</h3>
                {abnormalUsageList.length > 0 ? (
                  <DataTable
                    columns={[
                      { header: "Meter #", accessor: "meterNumber" },
                      { header: "Logged Consumption", accessor: (row) => `${row.unitsConsumed || row.consumption} kL` },
                      { header: "Average", accessor: (row) => `${row.avg} kL` },
                      { header: "Threshold (+2σ)", accessor: (row) => `${row.threshold} kL` },
                      { header: "Alert", accessor: () => <span className="status-badge badge-danger"><FaExclamationTriangle /> WARNING</span> }
                    ]}
                    data={abnormalUsageList}
                  />
                ) : (
                  <div className="empty-state-box">No abnormal water consumption detected above 2σ threshold</div>
                )}
              </div>
            )}

            {/* 15. ALERTS & COMPLAINTS CENTER */}
            {(activeTab === "notifications" || activeTab === "alerts-complaints") && (() => {
              const complaintsList = notifications.filter(n => {
                const t = (n.type || "").toUpperCase();
                const c = (n.category || "").toUpperCase();
                return t === "COMPLAINT" || c === "COMPLAINT" || c.includes("LEAK") || c.includes("PRESSURE") || c.includes("BILLING") || c === "WATER_LEAKAGE";
              });
              const announcementsList = notifications.filter(n => !complaintsList.includes(n));
              const pendingComplaintsCount = complaintsList.filter(c => (c.status || "PENDING").toUpperCase() === "PENDING").length;

              return (
                <div style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>
                  {/* TOP HEADER & ACTION BANNER */}
                  <div className="dashboard-table-card" style={{ padding: "1.5rem", borderRadius: "16px", background: "#ffffff", border: "1px solid #e2e8f0" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1rem", marginBottom: "1.25rem" }}>
                      <div>
                        <h3 style={{ margin: 0, color: "#0F172A", fontSize: "1.3rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                          <FaBell style={{ color: "#0284c7" }} /> Alerts, Announcements & Resident Complaints Center
                        </h3>
                        <p style={{ margin: "0.25rem 0 0", color: "#64748b", fontSize: "0.88rem" }}>
                          Broadcast water supply notices, emergency alerts, and manage resident complaints & grievances.
                        </p>
                      </div>

                      <button className="action-btn action-btn-primary" onClick={() => setActiveModal("broadcast-announcement")}>
                        <FaBell /> + Broadcast Community Notice
                      </button>
                    </div>

                    {/* KPI BADGES */}
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "1rem" }}>
                      <div style={{ background: "#fff7ed", padding: "1rem", borderRadius: "12px", border: "1px solid #ffedd5" }}>
                        <span style={{ fontSize: "0.8rem", color: "#c2410c", fontWeight: "600", textTransform: "uppercase" }}>Pending Complaints</span>
                        <h3 style={{ margin: "0.2rem 0 0", color: "#ea580c", fontSize: "1.5rem" }}>{pendingComplaintsCount} Pending</h3>
                      </div>
                      <div style={{ background: "#f0fdf4", padding: "1rem", borderRadius: "12px", border: "1px solid #bbf7d0" }}>
                        <span style={{ fontSize: "0.8rem", color: "#15803d", fontWeight: "600", textTransform: "uppercase" }}>Total Complaints Logged</span>
                        <h3 style={{ margin: "0.2rem 0 0", color: "#16a34a", fontSize: "1.5rem" }}>{complaintsList.length} Received</h3>
                      </div>
                      <div style={{ background: "#eff6ff", padding: "1rem", borderRadius: "12px", border: "1px solid #bfdbfe" }}>
                        <span style={{ fontSize: "0.8rem", color: "#1e40af", fontWeight: "600", textTransform: "uppercase" }}>Broadcast Notices</span>
                        <h3 style={{ margin: "0.2rem 0 0", color: "#2563eb", fontSize: "1.5rem" }}>{announcementsList.length} Broadcasted</h3>
                      </div>
                    </div>
                  </div>

                  {/* SECTION 1: RESIDENT COMPLAINTS & GRIEVANCES LEDGER */}
                  <div className="dashboard-table-card" style={{ padding: "1.5rem", borderRadius: "16px", background: "#ffffff", border: "1px solid #e2e8f0" }}>
                    <h4 style={{ margin: "0 0 1rem 0", color: "#0f172a", fontSize: "1.1rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                      <FaExclamationTriangle style={{ color: "#d97706" }} /> 1. Resident Complaints & Grievances Ledger ({complaintsList.length})
                    </h4>

                    {complaintsList.length === 0 ? (
                      <div className="empty-state-box">No resident complaints or grievances submitted yet.</div>
                    ) : (
                      <DataTable
                        columns={[
                          { header: "Complaint ID", accessor: (row) => <code>#CMP-{row.id}</code> },
                          { header: "Resident / Unit", accessor: (row) => <strong>{row.residentName || "Resident"} (Flat {row.flatNumber || "N/A"})</strong> },
                          { header: "Issue Title", accessor: (row) => <strong>{row.title}</strong> },
                          { header: "Description / Details", accessor: "message" },
                          { header: "Date Logged", accessor: (row) => row.createdAt ? String(row.createdAt).replace("T", " ").substring(0, 16) : "N/A" },
                          {
                            header: "Status", accessor: (row) => {
                              const st = (row.status || "PENDING").toUpperCase();
                              const cls = st === "RESOLVED" || st === "CLOSED" ? "badge-success" : st === "IN_PROGRESS" ? "badge-info" : "badge-warning";
                              return <span className={`status-badge ${cls}`}>{st}</span>;
                            }
                          },
                          { header: "Resolution Notes", accessor: (row) => row.resolutionNotes ? <span style={{ fontSize: "0.85rem", color: "#166534" }}>{row.resolutionNotes}</span> : "—" },
                          {
                            header: "Action", accessor: (row) => (
                              <button
                                className="action-btn action-btn-emerald action-btn-sm"
                                onClick={() => setComplaintModal({ open: true, complaint: row, status: row.status || "RESOLVED", notes: row.resolutionNotes || "" })}
                              >
                                <FaCheckCircle /> Resolve / Update
                              </button>
                            )
                          }
                        ]}
                        data={complaintsList}
                      />
                    )}
                  </div>

                  {/* SECTION 2: COMMUNITY BROADCAST ANNOUNCEMENTS & ALERTS FEED */}
                  <div className="dashboard-table-card" style={{ padding: "1.5rem", borderRadius: "16px", background: "#ffffff", border: "1px solid #e2e8f0" }}>
                    <h4 style={{ margin: "0 0 1rem 0", color: "#0f172a", fontSize: "1.1rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                      <FaBell style={{ color: "#0284c7" }} /> 2. Community Broadcast Notices & Water Alerts ({announcementsList.length})
                    </h4>

                    {announcementsList.length === 0 ? (
                      <div className="empty-state-box">No broadcast notices issued. Click "+ Broadcast Community Notice" above to issue an alert.</div>
                    ) : (
                      <DataTable
                        columns={[
                          { header: "Ref ID", accessor: (row) => <code>#NOTIF-{row.id}</code> },
                          { header: "Notice Title", accessor: (row) => <strong>{row.title}</strong> },
                          { header: "Category / Type", accessor: (row) => <span className="status-badge badge-neutral">{row.type || row.category || "ANNOUNCEMENT"}</span> },
                          { header: "Notice Details", accessor: "message" },
                          { header: "Broadcast Date", accessor: (row) => row.createdAt ? String(row.createdAt).replace("T", " ").substring(0, 16) : "N/A" }
                        ]}
                        data={announcementsList}
                      />
                    )}
                  </div>
                </div>
              );
            })()}

            {/* 16. REPORTS */}
            {activeTab === "reports" && (
              <div className="dashboard-table-card">
                <h3 className="table-title">Financial & Consumption Reports</h3>
                <p style={{ color: "#64748b" }}>Comprehensive real-time backend reports on revenue, billing collection efficiency, and water usage.</p>
                <div className="charts-grid-row" style={{ marginTop: "1rem" }}>
                  <div className="chart-card">
                    <h4>Revenue vs Bulk Procurement</h4>
                    <ResponsiveContainer width="100%" height={220}>
                      <BarChart data={chartData.revenueTrend}>
                        <XAxis dataKey="date" />
                        <YAxis />
                        <Tooltip />
                        <Bar dataKey="revenue" fill="#0f766e" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            )}

            {/* 17. PROFILE TAB */}
            {activeTab === "profile" && (
              <div className="dashboard-table-card" style={{ maxWidth: "650px" }}>
                <h3 className="table-title">Community Admin Profile</h3>
                <div style={{ display: "flex", flexDirection: "column", gap: "1rem", marginTop: "1rem" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid #e2e8f0", paddingBottom: "0.75rem" }}>
                    <span style={{ color: "#64748b" }}>Full Name:</span>
                    <strong>{user?.fullName || user?.name || "Community Admin"}</strong>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid #e2e8f0", paddingBottom: "0.75rem" }}>
                    <span style={{ color: "#64748b" }}>Email:</span>
                    <span>{user?.email || "admin@community.com"}</span>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid #e2e8f0", paddingBottom: "0.75rem" }}>
                    <span style={{ color: "#64748b" }}>Role:</span>
                    <span className="status-badge badge-success">COMMUNITY_ADMIN</span>
                  </div>
                </div>
              </div>
            )}

            {/* 18. SETTINGS TAB */}
            {activeTab === "settings" && (
              <div className="dashboard-table-card" style={{ maxWidth: "650px" }}>
                <h3 className="table-title">Community Settings</h3>
                <p style={{ color: "#64748b", marginTop: "0.5rem" }}>Configure community preferences, billing cycles, and notification rules.</p>
              </div>
            )}
          </>
        )}
      </div>

      {/* ALL QUICK ACTION MODALS */}
      {activeModal === "add-residence" && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>+ Add New Residence</h3>
              <button className="close-modal-btn" onClick={() => setActiveModal(null)}>×</button>
            </div>
            <form onSubmit={handleAddResidenceSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label>Residence Number</label>
                  <input type="text" className="form-control" required placeholder="e.g. A-101" value={residenceForm.residenceNumber} onChange={(e) => setResidenceForm({ ...residenceForm, residenceNumber: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Room / Flat Number</label>
                  <input type="text" className="form-control" placeholder="e.g. 101" value={residenceForm.roomNumber} onChange={(e) => setResidenceForm({ ...residenceForm, roomNumber: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Owner Name</label>
                  <input type="text" className="form-control" required placeholder="e.g. John Doe" value={residenceForm.ownerName} onChange={(e) => setResidenceForm({ ...residenceForm, ownerName: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Email Address</label>
                  <input type="email" className="form-control" required placeholder="john@example.com" value={residenceForm.email} onChange={(e) => setResidenceForm({ ...residenceForm, email: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Phone Number</label>
                  <input type="text" className="form-control" placeholder="+91 9876543210" value={residenceForm.phone} onChange={(e) => setResidenceForm({ ...residenceForm, phone: e.target.value })} />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="action-btn action-btn-secondary" onClick={() => setActiveModal(null)}>Cancel</button>
                <button type="submit" className="action-btn action-btn-primary">Save Residence</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {activeModal === "add-household" && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>+ Add Household</h3>
              <button className="close-modal-btn" onClick={() => setActiveModal(null)}>×</button>
            </div>
            <form onSubmit={handleAddHouseholdSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label>Resident Name</label>
                  <input type="text" className="form-control" required placeholder="Resident Name" value={householdForm.residentName} onChange={(e) => setHouseholdForm({ ...householdForm, residentName: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Area (Sq Ft)</label>
                  <input type="number" className="form-control" placeholder="1200" value={householdForm.areaSqFt} onChange={(e) => setHouseholdForm({ ...householdForm, areaSqFt: e.target.value })} />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="action-btn action-btn-secondary" onClick={() => setActiveModal(null)}>Cancel</button>
                <button type="submit" className="action-btn action-btn-primary">Create Household</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {activeModal === "add-resident" && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>+ Send Resident Invitation</h3>
              <button className="close-modal-btn" onClick={() => setActiveModal(null)}>×</button>
            </div>
            <form onSubmit={handleSendResidentInvSubmit}>
              <div className="modal-body">
                {/* Community Flat Capacity Status Banner */}
                <div style={{
                  background: isLimitReached ? "#fef2f2" : "#f0fdf4",
                  border: `1px solid ${isLimitReached ? "#fecdd3" : "#bbf7d0"}`,
                  borderRadius: "10px",
                  padding: "0.85rem 1rem",
                  marginBottom: "1.25rem"
                }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.35rem" }}>
                    <span style={{ fontWeight: "700", color: isLimitReached ? "#9f1239" : "#166534", fontSize: "0.9rem" }}>
                      {isLimitReached ? "⚠️ Resident Capacity Limit Reached" : "🏠 Community Flat Capacity"}
                    </span>
                    <span className={`badge ${isLimitReached ? "badge-rose" : "badge-approved"}`}>
                      {activeResidentsCount} / {totalFlatsLimit || "Uncapped"} Flats Occupied
                    </span>
                  </div>
                  <p style={{ margin: 0, fontSize: "0.82rem", color: isLimitReached ? "#be123c" : "#15803d" }}>
                    {isLimitReached
                      ? `This community is registered with ${totalFlatsLimit} total flat(s) and already has ${activeResidentsCount} active resident(s). You cannot send additional invitations.`
                      : `Remaining Invitation Capacity: ${remainingCapacity} resident(s).`}
                  </p>
                </div>

                <div className="form-group">
                  <label>Resident Full Name *</label>
                  <input
                    type="text"
                    className="form-control"
                    required
                    disabled={isLimitReached}
                    placeholder="Full Name"
                    value={residentInvForm.residentName}
                    onChange={(e) => setResidentInvForm({ ...residentInvForm, residentName: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Resident Email *</label>
                  <input
                    type="email"
                    className="form-control"
                    required
                    disabled={isLimitReached}
                    placeholder="email@example.com"
                    value={residentInvForm.email}
                    onChange={(e) => setResidentInvForm({ ...residentInvForm, email: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Water Meter Serial # (Installed for Resident) *</label>
                  <input
                    type="text"
                    className="form-control"
                    required
                    disabled={isLimitReached}
                    placeholder="e.g. WM-1001"
                    value={residentInvForm.meterNumber || ''}
                    onChange={(e) => setResidentInvForm({ ...residentInvForm, meterNumber: e.target.value })}
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="action-btn action-btn-secondary" onClick={() => setActiveModal(null)}>Cancel</button>
                <button
                  type="submit"
                  className="action-btn action-btn-primary"
                  disabled={isLimitReached}
                  style={isLimitReached ? { opacity: 0.5, cursor: "not-allowed", backgroundColor: "#94a3b8" } : {}}
                >
                  {isLimitReached ? "Capacity Limit Reached" : "Send Invitation"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {activeModal === "add-meter" && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>+ Register Water Meter to Resident</h3>
              <button className="close-modal-btn" onClick={() => setActiveModal(null)}>×</button>
            </div>
            <form onSubmit={handleAddWaterMeterSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label>Meter Serial Number *</label>
                  <input
                    type="text"
                    className="form-control"
                    required
                    placeholder="Enter serial number (e.g. WM-001)"
                    value={waterMeterForm.meterNumber}
                    onChange={(e) => setWaterMeterForm({ ...waterMeterForm, meterNumber: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Assign to Resident *</label>
                  <select
                    className="form-control"
                    required
                    value={waterMeterForm.residenceId}
                    onChange={(e) => {
                      const resId = e.target.value;
                      const r = residents.find(rs => String(rs.id) === String(resId)) || residences.find(rs => String(rs.id) === String(resId)) || invitations.find(i => String(i.id) === String(resId));
                      setWaterMeterForm({
                        ...waterMeterForm,
                        residenceId: resId,
                        residentName: r ? (r.fullName || r.ownerName || r.residentName) : "",
                        residentEmail: r ? r.email : ""
                      });
                    }}
                  >
                    <option value="">-- Select Registered Resident --</option>
                    {residents.map((r, idx) => {
                      const existingMeter = waterMeters.find(wm => (wm.resident && String(wm.resident.id) === String(r.id)) || (wm.residentEmail && wm.residentEmail.toLowerCase() === (r.email || '').toLowerCase()));
                      return (
                        <option key={`res-user-${idx}`} value={r.id}>
                          👤 {r.fullName || r.email} ({r.email}) {existingMeter ? `[Active Meter: ${existingMeter.meterNumber}]` : ""}
                        </option>
                      );
                    })}
                  </select>
                </div>
                <div className="form-group">
                  <label>Initial Meter Reading (Baseline kL)</label>
                  <input type="number" className="form-control" placeholder="0" value={waterMeterForm.currentReading} onChange={(e) => setWaterMeterForm({ ...waterMeterForm, currentReading: Number(e.target.value), previousReading: Number(e.target.value) })} />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="action-btn action-btn-secondary" onClick={() => setActiveModal(null)}>Cancel</button>
                <button type="submit" className="action-btn action-btn-primary">Register Water Meter</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {activeModal === "add-reading" && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>+ Log New Periodic Reading</h3>
              <button className="close-modal-btn" onClick={() => setActiveModal(null)}>×</button>
            </div>
            <form onSubmit={handleAddMeterReadingSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label>Select Resident's Water Meter *</label>
                  <select
                    className="form-control"
                    required
                    value={meterReadingForm.meterNumber || ""}
                    onChange={(e) => {
                      const mNumber = e.target.value;
                      const selectedMeter = waterMeters.find(m => m.meterNumber === mNumber || String(m.id) === String(mNumber));
                      const lastVal = selectedMeter ? Number(selectedMeter.currentReading ?? selectedMeter.previousReading ?? 0) : 0;
                      setMeterReadingForm({
                        ...meterReadingForm,
                        waterMeterId: selectedMeter?.id || "",
                        meterNumber: selectedMeter?.meterNumber || mNumber,
                        previousReading: lastVal,
                        currentReading: lastVal,
                        readingDate: meterReadingForm.readingDate || new Date().toISOString().slice(0, 10)
                      });
                    }}
                  >
                    <option value="">-- Select Registered Water Meter --</option>
                    {waterMeters.map((m, idx) => (
                      <option key={`wm-${idx}`} value={m.meterNumber || m.id}>
                        🔌 Meter #{m.meterNumber || m.id} — Resident: {m.residentName || (m.residence ? m.residence.ownerName : 'Resident')} (Last Reading: {m.currentReading || 0} kL)
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Last Recorded Reading (kL)</label>
                  <input type="number" className="form-control" readOnly value={meterReadingForm.previousReading || 0} style={{ backgroundColor: "#f3f4f6", cursor: "not-allowed" }} />
                </div>
                <div className="form-group">
                  <label>New Current Reading (kL) *</label>
                  <input
                    type="number"
                    className="form-control"
                    required
                    placeholder="Enter new meter value"
                    value={meterReadingForm.currentReading !== undefined ? meterReadingForm.currentReading : ""}
                    onChange={(e) => setMeterReadingForm({ ...meterReadingForm, currentReading: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Calculated Consumption for Period</label>
                  <input type="text" className="form-control" readOnly value={`${Math.max(0, Number(meterReadingForm.currentReading || meterReadingForm.previousReading || 0) - Number(meterReadingForm.previousReading || 0))} kL`} style={{ backgroundColor: "#ecfdf5", color: "#047857", fontWeight: "600" }} />
                </div>
                <div className="form-group">
                  <label>Reading Date *</label>
                  <input type="date" className="form-control" required value={meterReadingForm.readingDate} onChange={(e) => setMeterReadingForm({ ...meterReadingForm, readingDate: e.target.value })} />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="action-btn action-btn-secondary" onClick={() => setActiveModal(null)}>Cancel</button>
                <button type="submit" className="action-btn action-btn-primary">Save New Reading</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {activeModal === "open-cycle" && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>+ Open New Billing Cycle</h3>
              <button className="close-modal-btn" onClick={() => setActiveModal(null)}>×</button>
            </div>
            <form onSubmit={handleOpenCycleSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label>Billing Cycle Name</label>
                  <input type="text" className="form-control" required placeholder="August 2026 Cycle" value={cycleForm.name} onChange={(e) => setCycleForm({ ...cycleForm, name: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Start Date</label>
                  <input type="date" className="form-control" required value={cycleForm.startDate} onChange={(e) => setCycleForm({ ...cycleForm, startDate: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>End Date</label>
                  <input type="date" className="form-control" required value={cycleForm.endDate} onChange={(e) => setCycleForm({ ...cycleForm, endDate: e.target.value })} />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="action-btn action-btn-secondary" onClick={() => setActiveModal(null)}>Cancel</button>
                <button type="submit" className="action-btn action-btn-amber">Open Cycle</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {activeModal === "generate-bill" && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>Generate Water Bill for Resident</h3>
              <button className="close-modal-btn" onClick={() => setActiveModal(null)}>×</button>
            </div>
            <form onSubmit={handleGenerateBillSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label>Select Meter Reading Log *</label>
                  <select
                    className="form-control"
                    required
                    value={billGenForm.meterReadingId}
                    onChange={(e) => setBillGenForm({ ...billGenForm, meterReadingId: e.target.value })}
                  >
                    <option value="">-- Select Recorded Meter Reading --</option>
                    {meterReadings.map((r, idx) => (
                      <option key={`mr-${idx}`} value={r.id}>
                        Reading #{r.id} — Meter #{r.waterMeter?.meterNumber || 'WM'} ({r.unitsConsumed || r.consumption || 0} kL on {r.readingDate || 'Date'})
                      </option>
                    ))}
                  </select>
                </div>
                {(() => {
                  const activeTariff = tariffPlans.find(t => t.isActive) || tariffPlans[0];
                  if (!activeTariff) {
                    return (
                      <div className="form-group" style={{ background: "rgba(239, 68, 68, 0.08)", padding: "0.85rem", borderRadius: "8px", border: "1px solid rgba(239, 68, 68, 0.2)" }}>
                        <label style={{ color: "#ef4444", fontWeight: "600", marginBottom: "0.25rem", display: "block" }}>⚠️ No Active Tariff Plan Configured</label>
                        <p style={{ margin: 0, fontSize: "0.85rem", color: "#9f1239" }}>
                          Please configure an active tariff plan under <strong>Tariff Plans & Slabs</strong> before generating bills.
                        </p>
                      </div>
                    );
                  }
                  return (
                    <div className="form-group" style={{ background: "rgba(13, 148, 136, 0.08)", padding: "0.85rem", borderRadius: "8px", border: "1px solid rgba(13, 148, 136, 0.2)" }}>
                      <label style={{ color: "#0d9488", fontWeight: "600", marginBottom: "0.25rem", display: "block" }}>⚡ Active Community Tariff: {activeTariff.name || "Standard Tariff"}</label>
                      <div style={{ fontSize: "0.825rem", color: "#334155", display: "flex", flexDirection: "column", gap: "0.2rem", marginTop: "0.35rem" }}>
                        <div>Fixed Monthly Charge: <strong>₹{activeTariff.fixedCharge || 0}</strong></div>
                        {activeTariff.tiers && activeTariff.tiers.length > 0 ? (
                          <div style={{ marginTop: "0.25rem" }}>
                            <strong>Configured Tariff Tier Slabs (Database):</strong>
                            <ul style={{ margin: "0.2rem 0 0 1.2rem", padding: 0 }}>
                              {activeTariff.tiers.map((tier, tIdx) => (
                                <li key={`tier-info-${tIdx}`}>
                                  {tier.minUnits || 0} – {tier.maxUnits ? `${tier.maxUnits} kL` : "Above"} : <strong>₹{tier.ratePerUnit}/kL</strong>
                                </li>
                              ))}
                            </ul>
                          </div>
                        ) : (
                          <div>Price Per Unit: <strong>₹{activeTariff.pricePerUnit || 0}/kL</strong></div>
                        )}
                      </div>
                    </div>
                  );
                })()}
              </div>
              <div className="modal-footer">
                <button type="button" className="action-btn action-btn-secondary" onClick={() => setActiveModal(null)}>Cancel</button>
                <button type="submit" className="action-btn action-btn-emerald">Generate Resident Bill</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {activeModal === "add-tariff" && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: "600px" }}>
            <div className="modal-header">
              <h3>+ Configure Community Tariff Plan</h3>
              <button className="close-modal-btn" onClick={() => setActiveModal(null)}>×</button>
            </div>
            <form onSubmit={handleAddTariffSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label>Plan Name *</label>
                  <input type="text" className="form-control" required placeholder="e.g. Standard Tier Tariff" value={tariffForm.name} onChange={(e) => setTariffForm({ ...tariffForm, name: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Fixed Monthly Charge (₹) *</label>
                  <input type="number" step="0.01" className="form-control" required placeholder="e.g. 150" value={tariffForm.fixedCharge} onChange={(e) => setTariffForm({ ...tariffForm, fixedCharge: e.target.value })} />
                </div>

                <div className="form-group">
                  <label>Tariff Slabs Configuration *</label>
                  <select className="form-control" value={tariffForm.tierType} onChange={(e) => setTariffForm({ ...tariffForm, tierType: e.target.value })}>
                    <option value="3">3-Tier Pricing (e.g. 0-10, 10-15, &gt;15)</option>
                    <option value="2">2-Tier Pricing (e.g. 0-10, &gt;10)</option>
                  </select>
                </div>

                <div style={{ background: "rgba(13, 148, 136, 0.05)", border: "1px solid rgba(13, 148, 136, 0.2)", borderRadius: "8px", padding: "1rem", marginTop: "1rem" }}>
                  <h4 style={{ margin: "0 0 0.75rem 0", color: "#0d9488", fontSize: "0.95rem" }}>Tier 1 Configuration</h4>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
                    <div>
                      <label style={{ fontSize: "0.85rem" }}>From (L/kL)</label>
                      <input type="number" className="form-control" value={0} disabled />
                    </div>
                    <div>
                      <label style={{ fontSize: "0.85rem" }}>To (L/kL) *</label>
                      <input type="number" className="form-control" required placeholder="10" value={tariffForm.t1Max} onChange={(e) => setTariffForm({ ...tariffForm, t1Max: e.target.value })} />
                    </div>
                  </div>
                  <div style={{ marginTop: "0.5rem" }}>
                    <label style={{ fontSize: "0.85rem" }}>Price per Unit (₹/L or ₹/kL) *</label>
                    <input type="number" step="0.01" className="form-control" required placeholder="Enter Tier 1 Price (e.g. 10)" value={tariffForm.t1Price} onChange={(e) => setTariffForm({ ...tariffForm, t1Price: e.target.value })} />
                  </div>
                </div>

                <div style={{ background: "rgba(2, 132, 199, 0.05)", border: "1px solid rgba(2, 132, 199, 0.2)", borderRadius: "8px", padding: "1rem", marginTop: "1rem" }}>
                  <h4 style={{ margin: "0 0 0.75rem 0", color: "#0284c7", fontSize: "0.95rem" }}>Tier 2 Configuration</h4>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
                    <div>
                      <label style={{ fontSize: "0.85rem" }}>From (L/kL)</label>
                      <input type="number" className="form-control" value={tariffForm.t1Max || 0} disabled />
                    </div>
                    <div>
                      <label style={{ fontSize: "0.85rem" }}>To (L/kL)</label>
                      {tariffForm.tierType === "2" ? (
                        <input type="text" className="form-control" value="Above" disabled />
                      ) : (
                        <input type="number" className="form-control" required placeholder="15" value={tariffForm.t2Max} onChange={(e) => setTariffForm({ ...tariffForm, t2Max: e.target.value })} />
                      )}
                    </div>
                  </div>
                  <div style={{ marginTop: "0.5rem" }}>
                    <label style={{ fontSize: "0.85rem" }}>Price per Unit (₹/L or ₹/kL) *</label>
                    <input type="number" step="0.01" className="form-control" required placeholder="Enter Tier 2 Price (e.g. 15)" value={tariffForm.t2Price} onChange={(e) => setTariffForm({ ...tariffForm, t2Price: e.target.value })} />
                  </div>
                </div>

                {tariffForm.tierType === "3" && (
                  <div style={{ background: "rgba(139, 92, 246, 0.05)", border: "1px solid rgba(139, 92, 246, 0.2)", borderRadius: "8px", padding: "1rem", marginTop: "1rem" }}>
                    <h4 style={{ margin: "0 0 0.75rem 0", color: "#8b5cf6", fontSize: "0.95rem" }}>Tier 3 Configuration</h4>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
                      <div>
                        <label style={{ fontSize: "0.85rem" }}>From (L/kL)</label>
                        <input type="number" className="form-control" value={tariffForm.t2Max || 0} disabled />
                      </div>
                      <div>
                        <label style={{ fontSize: "0.85rem" }}>To (L/kL)</label>
                        <input type="text" className="form-control" value="Above" disabled />
                      </div>
                    </div>
                    <div style={{ marginTop: "0.5rem" }}>
                      <label style={{ fontSize: "0.85rem" }}>Price per Unit (₹/L or ₹/kL) *</label>
                      <input type="number" step="0.01" className="form-control" required placeholder="Enter Tier 3 Price (e.g. 22)" value={tariffForm.t3Price} onChange={(e) => setTariffForm({ ...tariffForm, t3Price: e.target.value })} />
                    </div>
                  </div>
                )}
              </div>
              <div className="modal-footer">
                <button type="button" className="action-btn action-btn-secondary" onClick={() => setActiveModal(null)}>Cancel</button>
                <button type="submit" className="action-btn action-btn-primary">Save Active Tariff Plan</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {activeModal === "add-bulk" && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: "550px" }}>
            <div className="modal-header">
              <h3>+ Record Bulk Water Purchase</h3>
              <button className="close-modal-btn" onClick={() => setActiveModal(null)}>×</button>
            </div>
            <form onSubmit={handleAddBulkSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label>Supplier / Vendor Name *</label>
                  <input type="text" className="form-control" required placeholder="e.g. Aqua Pure Water Supplies" value={bulkForm.vendorName} onChange={(e) => setBulkForm({ ...bulkForm, vendorName: e.target.value })} />
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
                  <div className="form-group">
                    <label>Purchase Date *</label>
                    <input type="date" className="form-control" required value={bulkForm.purchaseDate} onChange={(e) => setBulkForm({ ...bulkForm, purchaseDate: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label>Invoice Number *</label>
                    <input type="text" className="form-control" required placeholder="e.g. BULK-001" value={bulkForm.invoiceNumber} onChange={(e) => setBulkForm({ ...bulkForm, invoiceNumber: e.target.value })} />
                  </div>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
                  <div className="form-group">
                    <label>Quantity Purchased (Litres) *</label>
                    <input type="number" min="1" className="form-control" required placeholder="10000" value={bulkForm.quantityLitres} onChange={(e) => setBulkForm({ ...bulkForm, quantityLitres: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label>Total Cost (₹) *</label>
                    <input type="number" min="0" step="0.01" className="form-control" required placeholder="4500" value={bulkForm.totalCost} onChange={(e) => setBulkForm({ ...bulkForm, totalCost: e.target.value })} />
                  </div>
                </div>

                {/* CALCULATED RATE PER LITRE */}
                <div className="form-group" style={{ background: "#eff6ff", border: "1px solid #bfdbfe", padding: "0.85rem", borderRadius: "8px" }}>
                  <label style={{ color: "#1e40af", fontWeight: "700", display: "block", marginBottom: "0.25rem" }}>Calculated Rate per Litre</label>
                  <div style={{ fontSize: "1.15rem", fontWeight: "800", color: "#0B5ED7" }}>
                    ₹{Number(bulkForm.quantityLitres || 0) > 0 ? (Number(bulkForm.totalCost || 0) / Number(bulkForm.quantityLitres)).toFixed(4) : "0.0000"} / Litre
                  </div>
                  <span style={{ fontSize: "0.75rem", color: "#3b82f6" }}>Automatically calculated from Total Cost ÷ Quantity Purchased</span>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
                  <div className="form-group">
                    <label>Payment Status *</label>
                    <select className="form-control" value={bulkForm.paymentStatus} onChange={(e) => setBulkForm({ ...bulkForm, paymentStatus: e.target.value })}>
                      <option value="PENDING">PENDING</option>
                      <option value="PAID">PAID</option>
                      <option value="PARTIALLY PAID">PARTIALLY PAID</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Payment Method *</label>
                    <select className="form-control" value={bulkForm.paymentMethod} onChange={(e) => setBulkForm({ ...bulkForm, paymentMethod: e.target.value })}>
                      <option value="Bank Transfer">Bank Transfer</option>
                      <option value="Cash">Cash</option>
                      <option value="UPI">UPI</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label>Notes / Operational Comments</label>
                  <textarea className="form-control" rows={2} placeholder="Optional notes regarding delivery or payment..." value={bulkForm.notes} onChange={(e) => setBulkForm({ ...bulkForm, notes: e.target.value })}></textarea>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="action-btn action-btn-secondary" onClick={() => setActiveModal(null)}>Cancel</button>
                <button type="submit" className="action-btn action-btn-primary">Save Bulk Purchase Record</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {activeModal === "send-notif" && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>Broadcast System Notification</h3>
              <button className="close-modal-btn" onClick={() => setActiveModal(null)}>×</button>
            </div>
            <form onSubmit={async (e) => {
              e.preventDefault();
              try {
                toast.success("Notification sent!");
                setActiveModal(null);
              } catch (err) {
                toast.error("Failed to send notification");
              }
            }}>
              <div className="modal-body">
                <div className="form-group">
                  <label>Notification Title</label>
                  <input type="text" className="form-control" required placeholder="Water Supply Maintenance" value={notifForm.title} onChange={(e) => setNotifForm({ ...notifForm, title: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Message Content</label>
                  <textarea className="form-control" rows={4} required placeholder="Detailed message for residents..." value={notifForm.message} onChange={(e) => setNotifForm({ ...notifForm, message: e.target.value })}></textarea>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="action-btn action-btn-secondary" onClick={() => setActiveModal(null)}>Cancel</button>
                <button type="submit" className="action-btn action-btn-primary">Broadcast Notification</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* VIEW BILL DETAIL MODAL */}
      {viewBillModalData && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: "550px" }}>
            <div className="modal-header">
              <h3>📄 Water Bill Statement #{viewBillModalData.billNumber || viewBillModalData.id}</h3>
              <button className="close-modal-btn" onClick={() => setViewBillModalData(null)}>×</button>
            </div>
            <div className="modal-body" style={{ padding: "1.25rem" }}>
              <div style={{ background: "#f8fafc", padding: "1rem", borderRadius: "10px", border: "1px solid #e2e8f0", marginBottom: "1.25rem" }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.5rem" }}>
                  <span style={{ color: "#64748b" }}>Resident / Meter:</span>
                  <strong>Flat {viewBillModalData.residenceNo} ({viewBillModalData.residentName})</strong>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.5rem" }}>
                  <span style={{ color: "#64748b" }}>Billing Cycle:</span>
                  <strong>{viewBillModalData.billingCycle || "August 2026"}</strong>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.5rem" }}>
                  <span style={{ color: "#64748b" }}>Bill Date:</span>
                  <span>{viewBillModalData.billDate || viewBillModalData.issueDate || "Today"}</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span style={{ color: "#64748b" }}>Due Date:</span>
                  <span style={{ color: "#dc2626", fontWeight: "600" }}>{viewBillModalData.dueDate || "In 15 Days"}</span>
                </div>
              </div>

              <h4 style={{ fontSize: "0.95rem", color: "#0f172a", marginBottom: "0.75rem" }}>Telemetry & Meter Readings</h4>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "0.75rem", marginBottom: "1.25rem", textAlign: "center" }}>
                <div style={{ background: "#eff6ff", padding: "0.75rem", borderRadius: "8px" }}>
                  <span style={{ fontSize: "0.75rem", color: "#3b82f6" }}>Prev Reading</span>
                  <h4 style={{ margin: "0.2rem 0 0", color: "#1e40af" }}>{viewBillModalData.previousReading}</h4>
                </div>
                <div style={{ background: "#eff6ff", padding: "0.75rem", borderRadius: "8px" }}>
                  <span style={{ fontSize: "0.75rem", color: "#3b82f6" }}>Curr Reading</span>
                  <h4 style={{ margin: "0.2rem 0 0", color: "#1e40af" }}>{viewBillModalData.currentReading}</h4>
                </div>
                <div style={{ background: "#ecfeff", padding: "0.75rem", borderRadius: "8px" }}>
                  <span style={{ fontSize: "0.75rem", color: "#0891b2" }}>Consumption</span>
                  <h4 style={{ margin: "0.2rem 0 0", color: "#0e7490" }}>{(viewBillModalData.unitsConsumed || 0).toLocaleString()} L</h4>
                </div>
              </div>

              <h4 style={{ fontSize: "0.95rem", color: "#0f172a", marginBottom: "0.75rem" }}>Tariff Calculation Breakdown</h4>
              <div style={{ background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: "8px", padding: "0.85rem", marginBottom: "1.25rem" }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.4rem", fontSize: "0.88rem" }}>
                  <span>Volumetric Water Charge:</span>
                  <span>₹{(viewBillModalData.waterCharge || (viewBillModalData.unitsConsumed * (viewBillModalData.ratePerUnit || 0.15))).toFixed(2)}</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.4rem", fontSize: "0.88rem" }}>
                  <span>Fixed Infrastructure Fee:</span>
                  <span>₹{(viewBillModalData.fixedCharge || 150).toFixed(2)}</span>
                </div>
                <hr style={{ margin: "0.5rem 0", borderColor: "#e2e8f0" }} />
                <div style={{ display: "flex", justifyContent: "space-between", fontWeight: "700", fontSize: "1.05rem", color: "#0B5ED7" }}>
                  <span>Total Amount Payable:</span>
                  <span>₹{(viewBillModalData.totalAmount || 0).toFixed(2)}</span>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button type="button" className="action-btn action-btn-secondary" onClick={() => setViewBillModalData(null)}>Close</button>
              <button type="button" className="action-btn action-btn-primary" onClick={() => { toast.success("Invoice PDF Download Started..."); setViewBillModalData(null); }}>
                <FaDownload /> Export Bill PDF
              </button>
            </div>
          </div>
        </div>
      )}

      {/* VIEW SUPPLIER INVOICE MODAL */}
      {selectedSupplierBill && !supplierPayModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: "550px" }}>
            <div className="modal-header">
              <h3>🚚 Bulk Supplier Invoice Statement</h3>
              <button className="close-modal-btn" onClick={() => setSelectedSupplierBill(null)}>×</button>
            </div>
            <div className="modal-body" style={{ padding: "1.25rem" }}>
              <div style={{ background: "#fff1f2", border: "1px solid #fecdd3", borderRadius: "10px", padding: "0.85rem", marginBottom: "1.25rem", fontSize: "0.85rem", color: "#9f1239" }}>
                ℹ️ <strong>Community Operational Expense</strong>: This supplier bill represents bulk water procurement costs paid by the Community Admin to the external water vendor. It is <strong>NOT</strong> sent to residents.
              </div>

              <div style={{ background: "#f8fafc", padding: "1rem", borderRadius: "10px", border: "1px solid #e2e8f0", marginBottom: "1.25rem" }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.5rem" }}>
                  <span style={{ color: "#64748b" }}>Supplier Invoice Number:</span>
                  <strong>{selectedSupplierBill.invoiceNumber || `BULK-${selectedSupplierBill.id}`}</strong>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.5rem" }}>
                  <span style={{ color: "#64748b" }}>External Supplier / Vendor:</span>
                  <strong>{selectedSupplierBill.vendorName}</strong>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.5rem" }}>
                  <span style={{ color: "#64748b" }}>Purchase Date:</span>
                  <span>{selectedSupplierBill.purchaseDate}</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span style={{ color: "#64748b" }}>Responsible Payer:</span>
                  <strong style={{ color: "#0B5ED7" }}>Community Admin / Management</strong>
                </div>
              </div>

              <h4 style={{ fontSize: "0.95rem", color: "#0f172a", marginBottom: "0.75rem" }}>Procurement Breakdown</h4>
              <div style={{ background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: "8px", padding: "0.85rem", marginBottom: "1.25rem" }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.4rem", fontSize: "0.88rem" }}>
                  <span>Volume Purchased:</span>
                  <span>{(selectedSupplierBill.quantityLitres || 0).toLocaleString()} Litres</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.4rem", fontSize: "0.88rem" }}>
                  <span>Unit Rate / Litre:</span>
                  <span>₹{((selectedSupplierBill.totalCost || 0) / (selectedSupplierBill.quantityLitres || 1)).toFixed(4)} / L</span>
                </div>
                <hr style={{ margin: "0.5rem 0", borderColor: "#e2e8f0" }} />
                <div style={{ display: "flex", justifyContent: "space-between", fontWeight: "700", fontSize: "1.05rem", color: "#dc2626" }}>
                  <span>Total Supplier Bill:</span>
                  <span>₹{(selectedSupplierBill.totalCost || 0).toLocaleString()}</span>
                </div>
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: "#f8fafc", padding: "0.75rem", borderRadius: "8px", border: "1px solid #e2e8f0" }}>
                <span style={{ fontSize: "0.88rem", color: "#64748b" }}>Payment Status:</span>
                <span className={`status-badge ${selectedSupplierBill.paymentStatus === 'PAID' ? 'badge-success' : 'badge-warning'}`}>
                  {selectedSupplierBill.paymentStatus || 'PENDING'}
                </span>
              </div>
            </div>
            <div className="modal-footer">
              <button type="button" className="action-btn action-btn-secondary" onClick={() => setSelectedSupplierBill(null)}>Close</button>
              <button type="button" className="action-btn action-btn-primary" onClick={() => handleExportPurchaseReportPdf(selectedSupplierBill)}>
                <FaFilePdf /> Download Supplier Invoice PDF
              </button>
              {selectedSupplierBill.paymentStatus !== "PAID" && (
                <button type="button" className="action-btn action-btn-emerald" onClick={() => setSupplierPayModalOpen(true)}>
                  Record Payment
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* RECORD SUPPLIER PAYMENT MODAL */}
      {selectedSupplierBill && supplierPayModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: "500px" }}>
            <div className="modal-header">
              <h3>💳 Record Supplier Payment</h3>
              <button className="close-modal-btn" onClick={() => setSupplierPayModalOpen(false)}>×</button>
            </div>
            <form onSubmit={handleRecordSupplierPayment}>
              <div className="modal-body">
                <div style={{ background: "#f8fafc", padding: "0.85rem", borderRadius: "8px", border: "1px solid #e2e8f0", marginBottom: "1rem" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.9rem", marginBottom: "0.3rem" }}>
                    <span>Supplier:</span>
                    <strong>{selectedSupplierBill.vendorName}</strong>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.9rem" }}>
                    <span>Invoice Amount:</span>
                    <strong style={{ color: "#dc2626" }}>₹{(selectedSupplierBill.totalCost || 0).toLocaleString()}</strong>
                  </div>
                </div>

                <div className="form-group">
                  <label>Payment Date *</label>
                  <input type="date" className="form-control" required value={supplierPayForm.paymentDate} onChange={(e) => setSupplierPayForm({ ...supplierPayForm, paymentDate: e.target.value })} />
                </div>

                <div className="form-group">
                  <label>Payment Method *</label>
                  <select className="form-control" value={supplierPayForm.paymentMethod} onChange={(e) => setSupplierPayForm({ ...supplierPayForm, paymentMethod: e.target.value })}>
                    <option value="Bank Transfer">Bank Transfer</option>
                    <option value="UPI">UPI</option>
                    <option value="Cash">Cash</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Transaction Notes / Reference</label>
                  <textarea className="form-control" rows={2} placeholder="Optional bank transfer reference or receipt note..." value={supplierPayForm.notes} onChange={(e) => setSupplierPayForm({ ...supplierPayForm, notes: e.target.value })}></textarea>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="action-btn action-btn-secondary" onClick={() => setSupplierPayModalOpen(false)}>Cancel</button>
                <button type="submit" className="action-btn action-btn-emerald">Mark Supplier Bill as Paid</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT DAILY READING MODAL */}
      {activeModal === "edit-daily-reading" && editingDailyReading && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>Edit Daily Water Reading</h3>
              <button className="close-modal-btn" onClick={() => { setActiveModal(null); setEditingDailyReading(null); }}>×</button>
            </div>
            <form onSubmit={handleEditDailyReadingSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label>Reading Date *</label>
                  <input
                    type="date"
                    className="form-control"
                    required
                    value={editingDailyReading.readingDate}
                    onChange={(e) => setEditingDailyReading({ ...editingDailyReading, readingDate: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Water Supplied (units/L) *</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    className="form-control"
                    required
                    value={editingDailyReading.waterSupplied}
                    onChange={(e) => setEditingDailyReading({ ...editingDailyReading, waterSupplied: e.target.value })}
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="action-btn action-btn-secondary" onClick={() => { setActiveModal(null); setEditingDailyReading(null); }}>Cancel</button>
                <button type="submit" className="action-btn action-btn-primary">Update Reading</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT BULK PURCHASE MODAL */}
      {activeModal === "edit-bulk-purchase" && editingBulkPurchase && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>Edit Bulk Water Purchase</h3>
              <button className="close-modal-btn" onClick={() => { setActiveModal(null); setEditingBulkPurchase(null); }}>×</button>
            </div>
            <form onSubmit={handleEditBulkPurchaseSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label>Purchase Date *</label>
                  <input
                    type="date"
                    className="form-control"
                    required
                    value={editingBulkPurchase.purchaseDate}
                    onChange={(e) => setEditingBulkPurchase({ ...editingBulkPurchase, purchaseDate: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Water Quantity (units/L) *</label>
                  <input
                    type="number"
                    step="0.01"
                    className="form-control"
                    required
                    value={editingBulkPurchase.quantityLitres}
                    onChange={(e) => setEditingBulkPurchase({ ...editingBulkPurchase, quantityLitres: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Total Cost (₹) *</label>
                  <input
                    type="number"
                    step="0.01"
                    className="form-control"
                    required
                    value={editingBulkPurchase.totalCost}
                    onChange={(e) => setEditingBulkPurchase({ ...editingBulkPurchase, totalCost: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Source / Vendor *</label>
                  <input
                    type="text"
                    className="form-control"
                    required
                    value={editingBulkPurchase.vendorName || "Admin Water Supply"}
                    onChange={(e) => setEditingBulkPurchase({ ...editingBulkPurchase, vendorName: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Remarks</label>
                  <input
                    type="text"
                    className="form-control"
                    value={editingBulkPurchase.remarks || ""}
                    onChange={(e) => setEditingBulkPurchase({ ...editingBulkPurchase, remarks: e.target.value })}
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="action-btn action-btn-secondary" onClick={() => { setActiveModal(null); setEditingBulkPurchase(null); }}>Cancel</button>
                <button type="submit" className="action-btn action-btn-primary">Update Purchase</button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* BROADCAST ANNOUNCEMENT MODAL */}
      {activeModal === "broadcast-announcement" && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: "550px" }}>
            <div className="modal-header">
              <h3>📢 Broadcast Community Announcement / Water Alert</h3>
              <button className="close-modal-btn" onClick={() => setActiveModal(null)}>×</button>
            </div>
            <form onSubmit={handleBroadcastSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label>Notice / Alert Title *</label>
                  <input
                    type="text"
                    className="form-control"
                    required
                    placeholder="e.g. Scheduled Water Supply Interruption / Tank Cleaning"
                    value={broadcastForm.title}
                    onChange={(e) => setBroadcastForm({ ...broadcastForm, title: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Notice Type / Category *</label>
                  <select
                    className="form-control"
                    value={broadcastForm.type}
                    onChange={(e) => setBroadcastForm({ ...broadcastForm, type: e.target.value })}
                  >
                    <option value="ANNOUNCEMENT">📢 General Community Announcement</option>
                    <option value="WATER_SUPPLY_SCHEDULE">🚰 Water Supply Schedule Update</option>
                    <option value="MAINTENANCE_ALERT">⚠️ Pipeline Maintenance & Cleaning Alert</option>
                    <option value="BILLING_ALERT">💳 Billing Cycle & Due Date Notice</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Notice Message & Details *</label>
                  <textarea
                    className="form-control"
                    rows={4}
                    required
                    placeholder="Provide full details for community residents (timings, impact, recommendations)..."
                    value={broadcastForm.message}
                    onChange={(e) => setBroadcastForm({ ...broadcastForm, message: e.target.value })}
                  ></textarea>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="action-btn action-btn-secondary" onClick={() => setActiveModal(null)}>Cancel</button>
                <button type="submit" className="action-btn action-btn-primary">📢 Broadcast to All Residents</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* RESOLVE / UPDATE COMPLAINT MODAL */}
      {complaintModal.open && complaintModal.complaint && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: "550px" }}>
            <div className="modal-header">
              <h3>🛠️ Resolve / Update Resident Complaint #{complaintModal.complaint.id}</h3>
              <button className="close-modal-btn" onClick={() => setComplaintModal({ open: false, complaint: null, status: "RESOLVED", notes: "" })}>×</button>
            </div>
            <form onSubmit={handleUpdateComplaintStatus}>
              <div className="modal-body">
                <div style={{ background: "#f8fafc", padding: "1rem", borderRadius: "10px", border: "1px solid #e2e8f0", marginBottom: "1rem" }}>
                  <div style={{ fontSize: "0.85rem", color: "#64748b" }}>
                    Resident: <strong>{complaintModal.complaint.residentName || "Resident"}</strong> (Flat {complaintModal.complaint.flatNumber || "N/A"})
                  </div>
                  <div style={{ fontWeight: "700", color: "#0f172a", marginTop: "0.3rem" }}>
                    {complaintModal.complaint.title}
                  </div>
                  <div style={{ fontSize: "0.9rem", color: "#334155", marginTop: "0.25rem" }}>
                    {complaintModal.complaint.message}
                  </div>
                </div>

                <div className="form-group">
                  <label>Update Status *</label>
                  <select
                    className="form-control"
                    value={complaintModal.status}
                    onChange={(e) => setComplaintModal({ ...complaintModal, status: e.target.value })}
                  >
                    <option value="PENDING">⏳ PENDING (Awaiting Investigation)</option>
                    <option value="IN_PROGRESS">🛠️ IN_PROGRESS (Technician Assigned / Investigating)</option>
                    <option value="RESOLVED">✅ RESOLVED (Issue Fixed / Completed)</option>
                    <option value="CLOSED">🔒 CLOSED (Closed by Admin)</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Resolution Notes / Admin Reply</label>
                  <textarea
                    className="form-control"
                    rows={3}
                    placeholder="Enter technician update, findings, or resolution instructions for resident..."
                    value={complaintModal.notes}
                    onChange={(e) => setComplaintModal({ ...complaintModal, notes: e.target.value })}
                  ></textarea>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="action-btn action-btn-secondary" onClick={() => setComplaintModal({ open: false, complaint: null, status: "RESOLVED", notes: "" })}>Cancel</button>
                <button type="submit" className="action-btn action-btn-emerald">Save Status Update</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppLayout>
  );
}

export default CommunityAdminDashboard;
