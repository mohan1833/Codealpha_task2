import React, { useState, useEffect, useMemo } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import {
  FaUserShield,
  FaCheck,
  FaTimes,
  FaBuilding,
  FaHome,
  FaDoorOpen,
  FaDoorClosed,
  FaUsers,
  FaTint,
  FaFileInvoiceDollar,
  FaCheckCircle,
  FaClock,
  FaExclamationTriangle,
  FaMoneyBillWave,
  FaTruckLoading,
  FaChartBar,
  FaEye,
  FaFilePdf,
  FaSync,
  FaRedo,
  FaFileContract,
  FaUserCog,
  FaCog,
  FaTrash,
  FaRecycle,
  FaUndo,
  FaTrashAlt,
  FaEnvelope,
  FaBell
} from "react-icons/fa";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
  AreaChart,
  Area,
  LineChart,
  Line
} from "recharts";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

import AppLayout from "../components/Common/AppLayout";
import DashboardCard from "../components/Common/DashboardCard";
import DataTable from "../components/Common/DataTable";
import { SkeletonStatCard } from "../components/UI/LoadingSkeleton";
import EmptyState from "../components/UI/EmptyState";
import { superAdminDashboardAPI } from "../services/dashboardService";
import { superAdminAPI, contactAPI, recycleBinAPI, notificationAPI } from "../services/api";
import { useAuth } from "../services/AuthContext";
import toast from "react-hot-toast";
import "./SuperAdminDashboard.css";

function SuperAdminDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const activeTab = searchParams.get("tab") || "overview";
  const filterParam = searchParams.get("filter") || "ALL";
  const sectionParam = searchParams.get("section") || "all";

  const [loading, setLoading] = useState(true);
  const [errorDetails, setErrorDetails] = useState(null);

  const [pendingRequests, setPendingRequests] = useState([]);
  const [communities, setCommunities] = useState([]);
  const [apartments, setApartments] = useState([]);
  const [residences, setResidences] = useState([]);
  const [contactQueries, setContactQueries] = useState([]);
  const [residents, setResidents] = useState([]);
  const [meterReadings, setMeterReadings] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [bulkPurchases, setBulkPurchases] = useState([]);
  const [payments, setPayments] = useState([]);
  const [bills, setBills] = useState([]);
  const [waterMeters, setWaterMeters] = useState([]);
  const [notifications, setNotifications] = useState([]);

  // Recycle Bin State
  const [binCommunities, setBinCommunities] = useState([]);
  const [binResidents, setBinResidents] = useState([]);
  const [binSubTab, setBinSubTab] = useState("communities");
  const [confirmModal, setConfirmModal] = useState({ open: false, type: "", id: null, name: "" });

  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [selectedReqId, setSelectedReqId] = useState(null);
  const [rejectReason, setRejectReason] = useState("");
  const [communityDetailModal, setCommunityDetailModal] = useState(null);

  const [selectedPaymentCommunity, setSelectedPaymentCommunity] = useState("ALL");
  const [paymentStatusFilter, setPaymentStatusFilter] = useState("ALL");

  useEffect(() => {
    loadAllData();
  }, [searchParams]);

  const loadAllData = async () => {
    setLoading(true);
    setErrorDetails(null);
    try {
      const [data, binCommRes, binResRes, allNotifs] = await Promise.all([
        superAdminDashboardAPI.getOverview(),
        superAdminAPI.getBinCommunities().catch(() => []),
        superAdminAPI.getBinResidents().catch(() => []),
        notificationAPI.getAll().catch(() => [])
      ]);
      setPendingRequests(data.pendingRequests || []);
      setCommunities(data.approvedCommunities || []);
      setApartments(data.apartments || []);
      setResidences(data.residences || []);
      setContactQueries(data.contactQueries || []);
      setResidents(data.residents || []);
      setMeterReadings(data.meterReadings || []);
      setInvoices(data.invoices || []);
      setBulkPurchases(data.bulkPurchases || []);
      setPayments(data.payments || []);
      setBills(data.bills || []);
      setWaterMeters(data.waterMeters || []);
      setBinCommunities(binCommRes || []);
      setBinResidents(binResRes || []);
      setNotifications(allNotifs || []);
    } catch (err) {
      console.error("Super Admin Dashboard fetch error:", err);
      const httpStatus = err.response?.status ? `${err.response.status} ${err.response.statusText}` : "Network Error";
      setErrorDetails({
        message: err.message || "Failed to load platform telemetry from Spring Boot backend.",
        endpoint: "/api/superadmin/overview",
        status: httpStatus
      });
    } finally {
      setLoading(false);
    }
  };

  const navigateToTab = (tabName, extraParams = {}) => {
    const params = new URLSearchParams();
    params.set("tab", tabName);
    Object.keys(extraParams).forEach(k => {
      if (extraParams[k]) params.set(k, extraParams[k]);
    });
    setSearchParams(params);
  };

  // --- COMMUNITY ACTIVE SCOPING ---
  const activeCommunityNamesSet = useMemo(() => {
    const set = new Set();
    communities.forEach(c => {
      if (c && !c.deleted) {
        const name = (c.communityName || c.name || c.apartmentName || c.fullName || "").trim().toLowerCase();
        if (name) set.add(name);
      }
    });
    pendingRequests.forEach(p => {
      if (p && !p.deleted) {
        const name = (p.communityName || p.name || p.apartmentName || p.fullName || "").trim().toLowerCase();
        if (name) set.add(name);
      }
    });
    return set;
  }, [communities, pendingRequests]);

  const activeResidents = useMemo(() => {
    if (!residents || residents.length === 0) return [];
    return residents.filter(r => {
      if (!r || r.deleted) return false;
      const memStatus = (r.membershipStatus || "ACTIVE").toUpperCase();
      return memStatus !== "MOVED_OUT" && memStatus !== "INACTIVE";
    });
  }, [residents]);

  const activeResidences = useMemo(() => {
    if (!residences || residences.length === 0) return [];
    return residences.filter(r => r && !r.deleted);
  }, [residences]);

  const activeWaterMeters = useMemo(() => {
    if (!waterMeters || waterMeters.length === 0) return [];
    return waterMeters.filter(wm => wm && !wm.deleted);
  }, [waterMeters]);

  const activeBills = useMemo(() => {
    if (!bills || bills.length === 0) return [];
    return bills.filter(b => b && !b.deleted);
  }, [bills]);

  const activeInvoices = useMemo(() => {
    if (!invoices || invoices.length === 0) return [];
    return invoices.filter(inv => inv && !inv.deleted);
  }, [invoices]);

  const displayInvoices = useMemo(() => {
    const list = [];
    const seenNumbers = new Set();

    (activeInvoices || []).forEach(inv => {
      const num = inv.invoiceNumber || `INV-${inv.id}`;
      if (!seenNumbers.has(num)) {
        seenNumbers.add(num);
        list.push({
          id: inv.id,
          invoiceNumber: num,
          communityName: inv.communityName || "N/A",
          residentName: inv.residentName || (inv.residentId ? `Resident #${inv.residentId}` : "N/A"),
          householdId: inv.householdId || "N/A",
          residentId: inv.residentId || "N/A",
          totalAmount: inv.totalAmount || inv.amount || 0,
          issueDate: inv.issueDate || inv.createdAt || "N/A",
          dueDate: inv.dueDate || "N/A",
          status: inv.status || inv.paymentStatus || "UNPAID"
        });
      }
    });

    (activeBills || []).forEach(b => {
      const num = b.billNumber || `BILL-${b.id}`;
      if (!seenNumbers.has(num)) {
        seenNumbers.add(num);
        list.push({
          id: b.id,
          invoiceNumber: num,
          communityName: b.communityName || "N/A",
          residentName: b.residentName || (b.residentUser ? b.residentUser.fullName : (b.residentEmail || "N/A")),
          householdId: b.residenceNo || b.householdId || "N/A",
          residentId: b.residentUser ? b.residentUser.id : (b.residentEmail || "N/A"),
          totalAmount: b.totalAmount || b.amount || 0,
          issueDate: b.billDate || "N/A",
          dueDate: b.dueDate || "N/A",
          status: b.status || "UNPAID"
        });
      }
    });

    return list;
  }, [activeInvoices, activeBills]);

  const activePayments = useMemo(() => {
    if (!payments || payments.length === 0) return [];
    return payments.filter(p => p && !p.deleted);
  }, [payments]);

  // --- METRICS COMPUTATION ---
  const totalCommunitiesCount = communities.length + pendingRequests.length;
  const approvedCommunitiesCount = communities.length;
  const pendingCommunitiesCount = pendingRequests.length;

  const totalApartmentsCount = approvedCommunitiesCount > 0 ? (apartments.length || communities.reduce((acc, c) => acc + (Number(c.totalFlats || c.flatsCount) || 0), 0)) : 0;
  const totalResidencesCount = approvedCommunitiesCount > 0 ? (activeResidences.length || totalApartmentsCount) : 0;
  const occupiedResidencesCount = approvedCommunitiesCount > 0 ? activeResidences.filter(r => r.status === "OCCUPIED" || r.occupied === true).length : 0;
  const vacantResidencesCount = Math.max(0, totalResidencesCount - occupiedResidencesCount);

  const totalResidentsCount = activeResidents.length;
  const totalWaterMetersCount = activeWaterMeters.length;

  // Compute metrics from active bills / invoices
  const allBillRecords = displayInvoices;
  const totalBillsGeneratedCount = allBillRecords.length;

  const paidBills = allBillRecords.filter(i => {
    const st = (i.status || i.paymentStatus || "").toUpperCase();
    return st === "PAID" || st === "SUCCESS" || st === "CAPTURED" || st === "COMPLETED";
  });
  const pendingBills = allBillRecords.filter(i => {
    const st = (i.status || i.paymentStatus || "").toUpperCase();
    return st === "UNPAID" || st === "PENDING";
  });
  const overdueBills = allBillRecords.filter(i => {
    const st = (i.status || i.paymentStatus || "").toUpperCase();
    return st === "OVERDUE";
  });

  const billsPaidCount = paidBills.length;
  const billsPendingCount = pendingBills.length;

  const revenueAmount = activePayments.length > 0
    ? activePayments.filter(p => {
        const st = (p.status || "").toUpperCase();
        return st === "SUCCESS" || st === "PAID" || st === "CAPTURED" || st === "COMPLETED";
      }).reduce((acc, p) => acc + (Number(p.amount) || 0), 0)
    : 0;

  const outstandingAmount = allBillRecords
    .filter(i => {
      const st = (i.status || i.paymentStatus || "").toUpperCase();
      return st !== "PAID" && st !== "SUCCESS" && st !== "CAPTURED" && st !== "COMPLETED";
    })
    .reduce((acc, i) => acc + (Number(i.totalAmount || i.amount) || 0), 0);

  const bulkPurchasesCount = approvedCommunitiesCount > 0 ? bulkPurchases.filter(bwp => activeCommunityNamesSet.has((bwp.communityName || "").trim().toLowerCase())).length : 0;

  // --- FILTERED DATA COMPUTATION ---
  const allPlatformCommunities = [
    ...communities.map(c => ({
      ...c,
      status: c.status || "APPROVED",
      communityName: c.communityName || c.name || c.apartmentName || c.fullName || (c.email ? c.email.split('@')[0] + "'s Community" : `Community #${c.id}`),
      fullName: c.fullName || c.adminName || c.communityHeadName || "System Admin",
      email: c.email || c.adminEmail || "N/A"
    })),
    ...pendingRequests.map(p => ({
      ...p,
      status: p.status || "PENDING",
      communityName: p.communityName || p.name || p.apartmentName || p.fullName || (p.email ? p.email.split('@')[0] + "'s Community" : `Community #${p.id}`),
      fullName: p.fullName || p.adminName || p.communityHeadName || "Applicant Admin",
      email: p.email || p.adminEmail || "N/A"
    }))
  ];

  const filteredCommunities = allPlatformCommunities.filter(c => {
    if (!filterParam || filterParam.toUpperCase() === "ALL") return true;
    if (filterParam.toLowerCase() === "approved") return c.status === "APPROVED";
    if (filterParam.toLowerCase() === "pending") return c.status === "PENDING";
    if (filterParam.toLowerCase() === "occupied") return (c.totalFlats || c.flatsCount || 0) > 0;
    if (filterParam.toLowerCase() === "vacant") return (c.totalFlats || c.flatsCount || 0) === 0;
    return true;
  });

  // Only show actual payment records - no fake data
  const rawPaymentRecords = payments;

  const filteredPayments = rawPaymentRecords.filter(p => {
    if (!filterParam || filterParam.toUpperCase() === "ALL") return true;
    const st = String(p.status || "").toUpperCase();
    const filter = filterParam.toUpperCase();
    if (filter === "PAID" || filter === "SUCCESS") return st === "PAID" || st === "SUCCESS";
    if (filter === "UNPAID" || filter === "PENDING") return st === "UNPAID" || st === "PENDING";
    if (filter === "OVERDUE") return st === "OVERDUE";
    if (filter === "FAILED") return st === "FAILED";
    return st === filter;
  });

  const handleApprove = async (id) => {
    try {
      await superAdminAPI.approveCommunityAdmin(id);
      toast.success("Community Admin Approved Successfully");
      loadAllData();
    } catch (err) {
      toast.error("Approval action failed");
    }
  };

  const confirmReject = async () => {
    if (selectedReqId) {
      try {
        await superAdminAPI.rejectCommunityAdmin(selectedReqId);
        toast.success("Community Admin Request Rejected");
        setRejectModalOpen(false);
        setSelectedReqId(null);
        loadAllData();
      } catch (err) {
        toast.error("Rejection failed");
      }
    }
  };

  const handleDeleteCommunity = (id, name) => {
    setConfirmModal({
      open: true,
      type: "SOFT_DELETE_COMMUNITY",
      id,
      name: name || id
    });
  };

  const handleDeleteResident = (id, name) => {
    setConfirmModal({
      open: true,
      type: "SOFT_DELETE_RESIDENT",
      id,
      name: name || id
    });
  };

  const handleExecuteModalAction = async () => {
    if (!confirmModal.open || !confirmModal.id) return;
    const { type, id, name } = confirmModal;

    try {
      if (type === "SOFT_DELETE_COMMUNITY") {
        await superAdminAPI.deleteCommunity(id);
        toast.success(`Community "${name}" moved to Recycle Bin.`);
      } else if (type === "SOFT_DELETE_RESIDENT") {
        await superAdminAPI.deleteResident(id);
        toast.success(`Resident "${name}" moved to Recycle Bin.`);
      } else if (type === "RESTORE_COMMUNITY") {
        await superAdminAPI.restoreCommunity(id);
        toast.success(`Community "${name}" restored successfully.`);
      } else if (type === "RESTORE_RESIDENT") {
        try {
          await superAdminAPI.restoreResident(id);
        } catch (e) {
          await recycleBinAPI.restore(id, "RESIDENT");
        }
        toast.success(`Resident "${name}" restored successfully.`);
      } else if (type === "PERMANENT_DELETE_COMMUNITY") {
        await superAdminAPI.permanentDeleteCommunity(id);
        toast.success(`Community "${name}" permanently deleted.`);
      } else if (type === "PERMANENT_DELETE_RESIDENT") {
        try {
          await superAdminAPI.permanentDeleteResident(id);
        } catch (e) {
          await recycleBinAPI.permanentDelete(id, "RESIDENT");
        }
        toast.success(`Resident "${name}" permanently deleted.`);
      } else if (type === "EMPTY_BIN") {
        await recycleBinAPI.emptyBin();
        toast.success("Recycle bin emptied successfully. All soft-deleted records removed.");
      }
      setConfirmModal({ open: false, type: "", id: null, name: "" });
      if (communityDetailModal && (communityDetailModal.id === id || communityDetailModal.communityName === name)) {
        setCommunityDetailModal(null);
      }
      loadAllData();
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || "Action failed.");
    }
  };

  const handleEmptyBin = () => {
    setConfirmModal({
      open: true,
      type: "EMPTY_BIN",
      id: "ALL",
      name: "All Soft-Deleted Items"
    });
  };

  const markQueryResolved = async (id) => {
    try {
      await contactAPI.updateInquiryStatus(id, "RESOLVED");
      toast.success("Query marked as resolved");
      loadAllData();
    } catch (err) {
      toast.error("Failed updating query status");
    }
  };

  const downloadCommunityReport = (community) => {
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.setTextColor(2, 132, 199);
    doc.text("WaterFlow Enterprise Audit Report", 14, 20);

    doc.setFontSize(11);
    doc.setTextColor(100);
    doc.text(`Community: ${community.communityName || community.name}`, 14, 30);
    doc.text(`Admin: ${community.fullName || community.adminName || "N/A"} (${community.email || community.adminEmail || "N/A"})`, 14, 37);
    doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 44);

    autoTable(doc, {
      startY: 52,
      head: [["Metric Parameter", "Audit Value"]],
      body: [
        ["Total Registered Units", `${community.totalFlats || community.flatsCount || 0} Flats`],
        ["Status", "APPROVED & ACTIVE"],
        ["Compliance Rating", "Tier 1 Compliant"]
      ],
      headStyles: { fillColor: [2, 132, 199] }
    });

    doc.save(`Community_Audit_${community.id || "Report"}.pdf`);
  };

  // Chart Data
  const communityComparisonData = communities.map(c => ({
    name: c.communityName || c.name || "Community",
    Flats: Number(c.totalFlats || c.flatsCount) || 0,
    Residents: residents.filter(r => r.communityName === (c.communityName || c.name)).length || 0
  }));

  const collectionRateData = [
    { name: "Paid", value: billsPaidCount, color: "#10b981" },
    { name: "Pending", value: billsPendingCount, color: "#f59e0b" },
    { name: "Overdue", value: overdueBills.length, color: "#ef4444" }
  ];

  // 1. Build list of unique active community names
  const allCommunityNames = useMemo(() => {
    const names = new Set();
    communities.forEach(c => {
      if (c && !c.deleted) {
        const n = c.communityName || c.name;
        if (n && n.trim().toLowerCase() !== "apartment community") names.add(n.trim());
      }
    });
    return Array.from(names);
  }, [communities]);

  // 2. Per-community summary cards metrics
  const communityPaymentSummaries = useMemo(() => {
    const primaryComm = allCommunityNames.length > 0 ? allCommunityNames[0] : null;

    return allCommunityNames.map(commName => {
      const commLower = commName.toLowerCase();
      const commPayments = activePayments.filter(p => {
        let pComm = (p.communityName || (p.bill && p.bill.communityName) || "").trim().toLowerCase();
        if (pComm === "a1" || pComm === "default_community" || pComm === "apartment") {
          if (primaryComm) pComm = primaryComm.toLowerCase();
        }
        return pComm === commLower;
      });
      const commBills = activeBills.filter(b => {
        let bComm = (b.communityName || "").trim().toLowerCase();
        if (bComm === "a1" || bComm === "default_community" || bComm === "apartment") {
          if (primaryComm) bComm = primaryComm.toLowerCase();
        }
        return bComm === commLower;
      });

      const paidPayments = commPayments.filter(p => {
        const st = (p.status || "").toUpperCase();
        const billSt = (p.bill && p.bill.status ? p.bill.status : "").toUpperCase();
        return st === "SUCCESS" || st === "PAID" || st === "CAPTURED" || st === "COMPLETED" || billSt === "PAID";
      });
      
      const paidBills = commBills.filter(b => (b.status || "").toUpperCase() === "PAID");
      const unpaidBills = commBills.filter(b => {
        const st = (b.status || "").toUpperCase();
        return st === "PENDING" || st === "UNPAID";
      });

      const overdueBills = commBills.filter(b => {
        const st = (b.status || "").toUpperCase();
        return st === "OVERDUE";
      });

      const failedPayments = commPayments.filter(p => {
        const st = (p.status || "").toUpperCase();
        return st === "FAILED" || st === "REJECTED";
      });

      const paidCount = Math.max(paidPayments.length, paidBills.length);
      const totalRevenue = paidPayments.reduce((sum, p) => sum + (Number(p.amount) || 0), 0) ||
                           paidBills.reduce((sum, b) => sum + (Number(b.totalAmount) || 0), 0);
      const totalRecords = Math.max(commPayments.length, commBills.length, paidCount + unpaidBills.length + overdueBills.length);

      return {
        communityName: commName,
        totalRecords,
        paidCount,
        unpaidCount: unpaidBills.length,
        overdueCount: overdueBills.length,
        failedCount: failedPayments.length,
        totalRevenue
      };
    });
  }, [allCommunityNames, activePayments, activeBills]);

  const communityRevenueBarData = useMemo(() => {
    return (communityPaymentSummaries || []).map(s => ({
      name: s.communityName,
      "Revenue (₹)": s.totalRevenue,
      "Paid Receipts": s.paidCount,
      "Unpaid Records": s.unpaidCount + s.overdueCount
    }));
  }, [communityPaymentSummaries]);

  const waterConsumptionTrendData = useMemo(() => {
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const monthlyMap = {};
    months.forEach(m => {
      monthlyMap[m] = { month: m, "Metered Usage (kL)": 0, "Bulk Procured (kL)": 0 };
    });

    (meterReadings || []).forEach(mr => {
      if (mr.readingDate) {
        const d = new Date(mr.readingDate);
        if (!isNaN(d.getTime())) {
          const mName = months[d.getMonth()];
          monthlyMap[mName]["Metered Usage (kL)"] += Number(mr.unitsConsumed || 0);
        }
      }
    });

    (bulkPurchases || []).forEach(b => {
      const pDate = b.purchaseDate || b.createdAt;
      if (pDate) {
        const d = new Date(pDate);
        if (!isNaN(d.getTime())) {
          const mName = months[d.getMonth()];
          monthlyMap[mName]["Bulk Procured (kL)"] += Number(b.quantityLitres || 0) / 1000;
        }
      }
    });

    const curMonthIdx = new Date().getMonth();
    const result = [];
    for (let i = 5; i >= 0; i--) {
      const idx = (curMonthIdx - i + 12) % 12;
      result.push(monthlyMap[months[idx]]);
    }
    return result;
  }, [meterReadings, bulkPurchases]);

  // 3. Combined & Filtered Payment / Billing Ledger for Table Presentation
  const displayPaymentRecords = useMemo(() => {
    let combined = [];
    const primaryComm = allCommunityNames.length > 0 ? allCommunityNames[0] : "N/A";

    const resolveResidentName = (rawName, email) => {
      if (rawName && !/^\d+$/.test(rawName.trim()) && rawName.trim() !== "1") {
        return rawName;
      }
      if (email && email.includes("@")) {
        const matched = residents.find(r => r.email && r.email.toLowerCase() === email.toLowerCase());
        if (matched && (matched.fullName || matched.residentName)) {
          return matched.fullName || matched.residentName;
        }
      }
      return (rawName && rawName.trim() !== "1") ? rawName : "Resident";
    };

    activePayments.forEach(p => {
      const st = (p.status || "SUCCESS").toUpperCase();
      const billSt = (p.bill && p.bill.status ? p.bill.status : "").toUpperCase();
      const isPaid = st === "SUCCESS" || st === "PAID" || st === "CAPTURED" || st === "COMPLETED" || billSt === "PAID" || (p.transactionId && String(p.transactionId).startsWith("pay_"));
      const mappedStatus = isPaid ? "PAID" : st === "FAILED" ? "FAILED" : "PENDING";
      let resolvedComm = p.communityName || (p.bill && p.bill.communityName) || "N/A";
      if (resolvedComm === "A1" || resolvedComm === "DEFAULT_COMMUNITY" || resolvedComm === "Apartment" || resolvedComm === "N/A") {
        if (primaryComm !== "N/A") resolvedComm = primaryComm;
      }

      const pEmail = p.residentEmail || (p.bill && p.bill.residentEmail) || "N/A";
      const rawName = p.residentName || p.payerName || (p.bill && p.bill.residentName);
      const finalName = resolveResidentName(rawName, pEmail);

      combined.push({
        id: `pay-${p.id}`,
        transactionId: p.transactionId || `TXN-${p.id}`,
        communityName: resolvedComm,
        residentName: finalName,
        residentEmail: pEmail,
        flatNumber: p.residenceNo || p.flatNumber || "N/A",
        meterNumber: p.meterNumber || (p.bill && p.bill.waterMeterNumber) || "N/A",
        billNumber: p.billNumber || p.invoiceNumber || (p.bill && p.bill.billNumber) || `BILL-${p.id}`,
        amount: Number(p.amount) || 0,
        paymentMethod: p.paymentMethod || "ONLINE",
        paymentDate: p.paymentDate ? (typeof p.paymentDate === "string" ? p.paymentDate.replace("T", " ").slice(0, 16) : new Date(p.paymentDate).toLocaleString()) : "N/A",
        status: mappedStatus,
        rawStatus: st
      });
    });

    activeBills.forEach(b => {
      const bStatus = (b.status || "PENDING").toUpperCase();
      if (bStatus !== "PAID") {
        combined.push({
          id: `bill-${b.id}`,
          transactionId: "—",
          communityName: b.communityName || "N/A",
          residentName: b.residentName || "Resident",
          residentEmail: b.residentEmail || "N/A",
          flatNumber: b.residence?.residenceNo || "N/A",
          meterNumber: b.meterReading?.waterMeter?.meterNumber || "N/A",
          billNumber: b.billNumber || `BILL-${b.id}`,
          amount: Number(b.totalAmount) || 0,
          paymentMethod: "—",
          paymentDate: "—",
          status: bStatus === "OVERDUE" ? "OVERDUE" : "UNPAID",
          rawStatus: bStatus
        });
      }
    });

    if (selectedPaymentCommunity && selectedPaymentCommunity !== "ALL") {
      const commLower = selectedPaymentCommunity.trim().toLowerCase();
      combined = combined.filter(r => (r.communityName || "").trim().toLowerCase() === commLower);
    }

    if (paymentStatusFilter && paymentStatusFilter !== "ALL") {
      const fUpper = paymentStatusFilter.toUpperCase();
      combined = combined.filter(r => {
        if (fUpper === "PAID") return r.status === "PAID";
        if (fUpper === "UNPAID") return r.status === "UNPAID" || r.status === "PENDING";
        if (fUpper === "OVERDUE") return r.status === "OVERDUE";
        if (fUpper === "FAILED") return r.status === "FAILED";
        return true;
      });
    }

    return combined;
  }, [activePayments, activeBills, selectedPaymentCommunity, paymentStatusFilter]);

  return (
    <AppLayout>
      <div className="super-admin-container" style={{ padding: "1.5rem" }}>
        {/* Top Header Banner */}
        <div className="dashboard-top-bar glass-card mb-4" style={{ padding: "1.25rem 1.5rem", borderRadius: "16px", background: "#ffffff", border: "1px solid #e2e8f0", marginBottom: "1.5rem", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div className="top-title" style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
            <div className="role-icon-box blue" style={{ width: "45px", height: "45px", borderRadius: "12px", background: "#0f172a", color: "#38bdf8", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.3rem" }}>
              <FaUserShield />
            </div>
            <div>
              <h2 style={{ margin: 0, fontSize: "1.4rem", color: "#0f172a" }}>Super Admin Dashboard</h2>
              <p style={{ margin: "0.2rem 0 0 0", fontSize: "0.875rem", color: "#64748b" }}>Platform-wide Water Management & Governance</p>
            </div>
          </div>
          <div style={{ display: "flex", gap: "0.75rem", alignItems: "center" }}>
            <button className="btn btn-secondary btn-sm" onClick={loadAllData} title="Refresh System Telemetry">
              <FaSync className={loading ? "spin-icon" : ""} /> Sync Telemetry
            </button>
            <span className="badge badge-approved">Spring Boot Online</span>
          </div>
        </div>

        {/* Error Alert Banner */}
        {errorDetails && (
          <div className="glass-card mb-4" style={{ padding: "1.25rem", background: "#fff1f2", border: "1px solid #fecdd3", borderRadius: "12px", color: "#9f1239", marginBottom: "1.5rem", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <h4 style={{ margin: 0 }}>Backend Telemetry Alert</h4>
              <p style={{ margin: "0.25rem 0", fontSize: "0.875rem" }}>{errorDetails.message}</p>
              <div style={{ fontSize: "0.8rem", fontFamily: "monospace" }}>
                API: {errorDetails.endpoint} | Status: {errorDetails.status}
              </div>
            </div>
            <button className="btn btn-danger btn-sm" onClick={loadAllData}>
              <FaRedo /> Retry Connection
            </button>
          </div>
        )}

        {/* MAIN NAVIGATION TABS */}
        <div className="tab-navigation-bar mb-4" style={{ display: "flex", gap: "0.75rem", overflowX: "auto", paddingBottom: "0.5rem", marginBottom: "1.5rem" }}>
          <button className={`btn ${activeTab === "overview" ? "btn-primary" : "btn-secondary"}`} onClick={() => navigateToTab("overview")}>
            <FaChartBar /> Live Analytics
          </button>
          <button className={`btn ${activeTab === "communities" ? "btn-primary" : "btn-secondary"}`} onClick={() => navigateToTab("communities")}>
            <FaBuilding /> Communities ({approvedCommunitiesCount})
          </button>
          <button className={`btn ${activeTab === "residents" ? "btn-primary" : "btn-secondary"}`} onClick={() => navigateToTab("residents")}>
            <FaUsers /> All Residents ({totalResidentsCount})
          </button>
          <button className={`btn ${activeTab === "community-approvals" || activeTab === "registrations" ? "btn-primary" : "btn-secondary"}`} onClick={() => navigateToTab("community-approvals")}>
            <FaUserShield /> Approvals ({pendingCommunitiesCount})
          </button>
          <button className={`btn ${activeTab === "contact-queries" || activeTab === "queries" ? "btn-primary" : "btn-secondary"}`} onClick={() => navigateToTab("contact-queries")}>
            <FaEnvelope /> Contact Queries ({contactQueries.length})
          </button>
          <button className={`btn ${activeTab === "payments" ? "btn-primary" : "btn-secondary"}`} onClick={() => navigateToTab("payments")}>
            <FaMoneyBillWave /> Payments ({activePayments.length})
          </button>
          <button className={`btn ${activeTab === "billing-overview" ? "btn-primary" : "btn-secondary"}`} onClick={() => navigateToTab("billing-overview")}>
            <FaFileContract /> Billing Overview ({activeBills.length})
          </button>
          <button className={`btn ${activeTab === "invoices" ? "btn-primary" : "btn-secondary"}`} onClick={() => navigateToTab("invoices")}>
            <FaFileInvoiceDollar /> Invoices ({displayInvoices.length})
          </button>
          <button className={`btn ${activeTab === "notifications" || activeTab === "alerts-complaints" ? "btn-primary" : "btn-secondary"}`} onClick={() => navigateToTab("notifications")}>
            <FaBell /> Alerts & Complaints ({notifications.length})
          </button>
          <button className={`btn ${activeTab === "recycle-bin" ? "btn-primary" : "btn-secondary"}`} onClick={() => navigateToTab("recycle-bin")}>
            <FaRecycle /> Recycle Bin ({binCommunities.length + binResidents.length})
          </button>
          <button className={`btn ${activeTab === "system-reports" ? "btn-primary" : "btn-secondary"}`} onClick={() => navigateToTab("system-reports")}>
            <FaChartBar /> System Reports
          </button>
          <button className={`btn ${activeTab === "profile" ? "btn-primary" : "btn-secondary"}`} onClick={() => navigateToTab("profile")}>
            <FaUserCog /> My Profile
          </button>
          <button className={`btn ${activeTab === "settings" ? "btn-primary" : "btn-secondary"}`} onClick={() => navigateToTab("settings")}>
            <FaCog /> Settings
          </button>
        </div>

        {/* --- TAB RENDERING SWITCH WITH DEFAULT FALLBACK --- */}

        {/* 1. OVERVIEW TAB */}
        {activeTab === "overview" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "1.75rem" }}>
            
            {/* --- 1. TOP 4 HIGHLIGHT KPI CARDS --- */}
            {loading ? (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: "1.25rem" }}>
                {Array.from({ length: 4 }).map((_, idx) => <SkeletonStatCard key={idx} />)}
              </div>
            ) : (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: "1.25rem" }}>
                <DashboardCard
                  title="Total Communities"
                  value={`${totalCommunitiesCount}`}
                  subtext={`${approvedCommunitiesCount} Approved • ${pendingCommunitiesCount} Pending`}
                  icon={<FaBuilding />}
                  color="blue"
                  onClick={() => navigateToTab("communities")}
                />
                <DashboardCard
                  title="Total Residents"
                  value={`${totalResidentsCount}`}
                  subtext={`${occupiedResidencesCount} Occupied Dwellings`}
                  icon={<FaUsers />}
                  color="emerald"
                  onClick={() => navigateToTab("residents")}
                />
                <DashboardCard
                  title="Revenue Collected"
                  value={`₹${revenueAmount.toLocaleString()}`}
                  subtext={`${billsPaidCount} Receipts Settled`}
                  icon={<FaMoneyBillWave />}
                  color="emerald"
                  onClick={() => navigateToTab("payments", { filter: "PAID" })}
                />
                <DashboardCard
                  title="Outstanding Amount"
                  value={`₹${outstandingAmount.toLocaleString()}`}
                  subtext={`${billsPendingCount} Bills Pending / Overdue`}
                  icon={<FaExclamationTriangle />}
                  color="rose"
                  onClick={() => navigateToTab("payments", { filter: "UNPAID" })}
                />
              </div>
            )}

            {/* --- 2. 2x2 ENTERPRISE ANALYTICS CHARTS GRID (ON TOP BELOW HERO CARDS) --- */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(480px, 1fr))", gap: "1.5rem" }}>
              
              {/* CHART 1: Water Usage vs Procurement Trends */}
              <div className="glass-card" style={{ padding: "1.5rem", background: "#ffffff", borderRadius: "16px", border: "1px solid #e2e8f0" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.25rem" }}>
                  <div>
                    <h3 style={{ fontSize: "1.1rem", fontWeight: "700", margin: 0, color: "#0f172a" }}>
                      Water Consumption vs Bulk Procurement (kL)
                    </h3>
                    <p style={{ margin: "0.2rem 0 0 0", fontSize: "0.825rem", color: "#64748b" }}>
                      6-month trend comparing metered household usage vs tanker bulk water procurement
                    </p>
                  </div>
                  <span className="badge badge-info">Telemetry Trend</span>
                </div>
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart data={waterConsumptionTrendData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorUsage" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.4}/>
                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                      </linearGradient>
                      <linearGradient id="colorBulk" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.4}/>
                        <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                    <XAxis dataKey="month" stroke="#64748b" style={{ fontSize: "0.85rem" }} />
                    <YAxis stroke="#64748b" style={{ fontSize: "0.85rem" }} />
                    <Tooltip contentStyle={{ background: "#ffffff", borderColor: "#cbd5e1", borderRadius: "8px" }} />
                    <Legend />
                    <Area type="monotone" dataKey="Metered Usage (kL)" stroke="#3b82f6" fillOpacity={1} fill="url(#colorUsage)" />
                    <Area type="monotone" dataKey="Bulk Procured (kL)" stroke="#0ea5e9" fillOpacity={1} fill="url(#colorBulk)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              {/* CHART 2: Community Units & Occupancy Capacity */}
              <div className="glass-card" style={{ padding: "1.5rem", background: "#ffffff", borderRadius: "16px", border: "1px solid #e2e8f0" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.25rem" }}>
                  <div>
                    <h3 style={{ fontSize: "1.1rem", fontWeight: "700", margin: 0, color: "#0f172a" }}>
                      Community Capacity vs Resident Occupancy
                    </h3>
                    <p style={{ margin: "0.2rem 0 0 0", fontSize: "0.825rem", color: "#64748b" }}>
                      Total flats vs registered resident occupancy per community
                    </p>
                  </div>
                  <span className="badge badge-approved">Capacity</span>
                </div>
                {communityComparisonData.length === 0 ? (
                  <EmptyState title="No Community Data" description="Register apartment communities to view capacity breakdown." />
                ) : (
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={communityComparisonData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                      <XAxis dataKey="name" stroke="#64748b" style={{ fontSize: "0.85rem" }} />
                      <YAxis stroke="#64748b" style={{ fontSize: "0.85rem" }} />
                      <Tooltip contentStyle={{ background: "#ffffff", borderColor: "#cbd5e1", borderRadius: "8px" }} />
                      <Legend />
                      <Bar dataKey="Flats" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={25} />
                      <Bar dataKey="Residents" fill="#10b981" radius={[4, 4, 0, 0]} barSize={25} />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>

              {/* CHART 3: Community Revenue & Collection Financials */}
              <div className="glass-card" style={{ padding: "1.5rem", background: "#ffffff", borderRadius: "16px", border: "1px solid #e2e8f0" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.25rem" }}>
                  <div>
                    <h3 style={{ fontSize: "1.1rem", fontWeight: "700", margin: 0, color: "#0f172a" }}>
                      Community Revenue & Collections (₹)
                    </h3>
                    <p style={{ margin: "0.2rem 0 0 0", fontSize: "0.825rem", color: "#64748b" }}>
                      Revenue collected vs total billed volume per active community
                    </p>
                  </div>
                  <span className="badge badge-info">Financials</span>
                </div>
                {communityRevenueBarData.length === 0 ? (
                  <EmptyState title="No Revenue Data" description="No billing records available for communities." />
                ) : (
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={communityRevenueBarData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                      <XAxis dataKey="name" stroke="#64748b" style={{ fontSize: "0.85rem" }} />
                      <YAxis stroke="#64748b" style={{ fontSize: "0.85rem" }} />
                      <Tooltip formatter={(value) => `₹${Number(value).toLocaleString()}`} contentStyle={{ background: "#ffffff", borderColor: "#cbd5e1", borderRadius: "8px", boxShadow: "0 4px 6px -1px rgba(0,0,0,0.1)" }} />
                      <Legend />
                      <Bar dataKey="Revenue (₹)" fill="#10b981" radius={[6, 6, 0, 0]} barSize={35} />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>

              {/* CHART 4: Invoice Settlement & Payment Status Distribution */}
              <div className="glass-card" style={{ padding: "1.5rem", background: "#ffffff", borderRadius: "16px", border: "1px solid #e2e8f0" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.25rem" }}>
                  <div>
                    <h3 style={{ fontSize: "1.1rem", fontWeight: "700", margin: 0, color: "#0f172a" }}>
                      Invoice Settlement & Collection Rate
                    </h3>
                    <p style={{ margin: "0.2rem 0 0 0", fontSize: "0.825rem", color: "#64748b" }}>
                      Distribution of Paid vs Pending vs Overdue bills
                    </p>
                  </div>
                  <span className="badge badge-approved">Distribution</span>
                </div>
                {displayInvoices.length === 0 ? (
                  <EmptyState title="No Invoice Ledger Records" description="Generate billing cycles to view collection analytics." />
                ) : (
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={collectionRateData}
                        cx="50%"
                        cy="50%"
                        innerRadius={65}
                        outerRadius={105}
                        paddingAngle={4}
                        dataKey="value"
                      >
                        {collectionRateData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={{ background: "#ffffff", borderColor: "#cbd5e1", borderRadius: "8px" }} />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </div>

            </div>

            {/* --- 3. COMPACT METRICS EXPANDER GRID (BELOW CHARTS) --- */}
            <div className="glass-card" style={{ padding: "1.25rem", background: "#ffffff", borderRadius: "16px", border: "1px solid #e2e8f0" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
                <h4 style={{ margin: 0, fontSize: "0.95rem", fontWeight: "700", color: "#334155", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                  📊 System Telemetry & Operational Metrics
                </h4>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))", gap: "1rem" }}>
                <DashboardCard title="Apartments" value={`${totalApartmentsCount}`} subtext="Managed Complex Units" icon={<FaHome />} color="blue" onClick={() => navigateToTab("communities")} />
                <DashboardCard title="Residences" value={`${totalResidencesCount}`} subtext="Registered Dwellings" icon={<FaHome />} color="purple" onClick={() => navigateToTab("communities")} />
                <DashboardCard title="Occupied" value={`${occupiedResidencesCount}`} subtext="Active Dwellings" icon={<FaDoorOpen />} color="emerald" onClick={() => navigateToTab("communities", { filter: "occupied" })} />
                <DashboardCard title="Vacant" value={`${vacantResidencesCount}`} subtext="Unoccupied Dwellings" icon={<FaDoorClosed />} color="rose" onClick={() => navigateToTab("communities", { filter: "vacant" })} />
                <DashboardCard title="Water Meters" value={`${totalWaterMetersCount}`} subtext="Telemetry Sensors" icon={<FaTint />} color="emerald" onClick={() => navigateToTab("system-reports", { section: "meters" })} />
                <DashboardCard title="Bills Generated" value={`${totalBillsGeneratedCount}`} subtext="Total Invoices" icon={<FaFileInvoiceDollar />} color="purple" onClick={() => navigateToTab("billing-overview")} />
                <DashboardCard title="Bills Paid" value={`${billsPaidCount}`} subtext="Settled Receipts" icon={<FaCheckCircle />} color="emerald" onClick={() => navigateToTab("payments", { filter: "PAID" })} />
                <DashboardCard title="Bills Pending" value={`${billsPendingCount}`} subtext="Outstanding Receivables" icon={<FaClock />} color="amber" onClick={() => navigateToTab("billing-overview", { filter: "pending" })} />
                <DashboardCard title="Bulk Purchases" value={`${bulkPurchasesCount}`} subtext="Procurement Orders" icon={<FaTruckLoading />} color="blue" onClick={() => navigateToTab("system-reports", { section: "procurement" })} />
                <DashboardCard title="Recycle Bin" value={`${binCommunities.length + binResidents.length}`} subtext="Soft-Deleted Items" icon={<FaRecycle />} color="rose" onClick={() => navigateToTab("recycle-bin")} />
              </div>
            </div>

            {/* --- 4. RECENT PLATFORM SETTLEMENT & TRANSACTION FEED --- */}
            <div className="glass-card" style={{ padding: "1.5rem", background: "#ffffff", borderRadius: "16px", border: "1px solid #e2e8f0" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
                <div>
                  <h3 style={{ fontSize: "1.1rem", fontWeight: "700", margin: 0, color: "#0f172a" }}>
                    Recent Settlement & Billing Stream
                  </h3>
                  <p style={{ margin: "0.2rem 0 0 0", fontSize: "0.825rem", color: "#64748b" }}>
                    Real-time transaction activity feed across platform communities
                  </p>
                </div>
                <button className="btn btn-secondary btn-sm" onClick={() => navigateToTab("payments")}>
                  View All Payments
                </button>
              </div>

              {displayPaymentRecords.length === 0 ? (
                <EmptyState title="No Transaction Logs" description="No recent payment records or bills logged in backend." />
              ) : (
                <DataTable
                  columns={[
                    { header: "Transaction ID", accessor: (r) => <strong style={{ fontFamily: "monospace", color: "#2563eb" }}>{r.transactionId}</strong> },
                    { header: "Resident Name", accessor: (r) => <strong>{r.residentName}</strong> },
                    { header: "Community", accessor: (r) => <span className="badge badge-info">{r.communityName}</span> },
                    { header: "Bill #", accessor: (r) => <code style={{ fontSize: "0.85rem" }}>{r.billNumber}</code> },
                    { header: "Amount Billed", accessor: (r) => <strong>₹{(Number(r.amount) || 0).toLocaleString()}</strong> },
                    { header: "Payment Date", accessor: "paymentDate" },
                    {
                      header: "Status",
                      accessor: (r) => {
                        const st = (r.status || "").toUpperCase();
                        return (
                          <span className={`badge badge-${st === "PAID" || st === "SUCCESS" ? "success" : st === "OVERDUE" ? "danger" : "warning"}`}>
                            {st}
                          </span>
                        );
                      }
                    }
                  ]}
                  data={displayPaymentRecords.slice(0, 5)}
                />
              )}
            </div>

          </div>
        )}

        {/* 2. COMMUNITIES TAB */}
        {activeTab === "communities" && (
          <div className="glass-card" style={{ padding: "1.5rem", background: "#ffffff", borderRadius: "16px", border: "1px solid #e2e8f0" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem", flexWrap: "wrap", gap: "1rem" }}>
              <div>
                <h3 style={{ margin: 0 }}>Registered & Pending Communities ({allPlatformCommunities.length} Total)</h3>
                <span style={{ fontSize: "0.85rem", color: "#64748b" }}>Active Filter: {filterParam}</span>
              </div>
              <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
                {["ALL", "APPROVED", "PENDING", "OCCUPIED", "VACANT"].map(f => (
                  <button
                    key={f}
                    className={`btn btn-sm ${filterParam.toUpperCase() === f ? "btn-primary" : "btn-secondary"}`}
                    onClick={() => navigateToTab("communities", { filter: f.toLowerCase() })}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>

            {filteredCommunities.length === 0 ? (
              <EmptyState title="No Communities Found" description="No communities match the selected filter criteria." />
            ) : (
              <DataTable
                columns={[
                  { header: "ID", accessor: "id" },
                  { header: "Community Name", accessor: (r) => <strong>{r.communityName || r.name}</strong> },
                  { header: "Admin / Lead", accessor: (r) => r.fullName || r.adminName || "N/A" },
                  { header: "Email Contact", accessor: (r) => r.email || r.adminEmail || "N/A" },
                  { header: "Total Units", accessor: (r) => <span className="badge badge-info">{r.totalFlats || r.flatsCount || 0} Flats</span> },
                  { header: "Registration Status", accessor: (r) => <span className={`badge badge-${r.status === "APPROVED" ? "success" : "pending"}`}>{r.status}</span> },
                  {
                    header: "Actions", accessor: (row) => (
                      <div style={{ display: "flex", gap: "0.5rem" }}>
                        <button className="btn btn-primary btn-sm" onClick={() => downloadCommunityReport(row)}>
                          <FaFilePdf /> Audit PDF
                        </button>
                        <button className="btn btn-danger btn-sm" onClick={() => handleDeleteCommunity(row.id, row.communityName)} title="Delete Community">
                          <FaTrash /> Delete
                        </button>
                      </div>
                    )
                  }
                ]}
                data={filteredCommunities}
              />
            )}
          </div>
        )}

        {/* 2.5 ALL RESIDENTS TAB */}
        {activeTab === "residents" && (
          <div className="glass-card" style={{ padding: "1.5rem", background: "#ffffff", borderRadius: "16px", border: "1px solid #e2e8f0" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
              <div>
                <h3 style={{ margin: 0, display: "flex", alignItems: "center", gap: "0.5rem" }}>
                  <FaUsers style={{ color: "#0284c7" }} /> Registered Platform Residents ({totalResidentsCount})
                </h3>
                <span style={{ fontSize: "0.85rem", color: "#64748b" }}>
                  Showing all active resident users belonging to active platform communities.
                </span>
              </div>
            </div>

            {activeResidents.length === 0 ? (
              <EmptyState title="No Residents Found" description="No active residents currently registered in backend." />
            ) : (
              <DataTable
                columns={[
                  { header: "ID", accessor: "id" },
                  { header: "Resident Name", accessor: (r) => <strong>{r.fullName || r.residentName || "Resident"}</strong> },
                  { header: "Email Address", accessor: (r) => r.email || "N/A" },
                  { header: "Community", accessor: (r) => <span className="badge badge-info">{r.communityName || "N/A"}</span> },
                  { header: "Residence / Flat", accessor: (r) => r.residenceNo || r.flatNo || "N/A" },
                  { header: "Water Meter #", accessor: (r) => <code>{r.meterNumber || "N/A"}</code> },
                  { header: "Status", accessor: (r) => <span className="badge badge-success">{r.status || "APPROVED"}</span> },
                  {
                    header: "Actions", accessor: (r) => (
                      <button
                        className="btn btn-danger btn-sm"
                        onClick={() => handleDeleteResident(r.id, r.fullName || r.residentName)}
                        title="Move Resident to Recycle Bin"
                      >
                        <FaTrash /> Delete
                      </button>
                    )
                  }
                ]}
                data={activeResidents}
              />
            )}
          </div>
        )}

        {/* 3. COMMUNITY APPROVALS TAB */}
        {(activeTab === "community-approvals" || activeTab === "registrations") && (
          <div className="glass-card" style={{ padding: "1.5rem", background: "#ffffff", borderRadius: "16px", border: "1px solid #e2e8f0" }}>
            <h3 style={{ margin: "0 0 1.5rem 0" }}>Pending Community Admin Approvals</h3>
            {pendingRequests.length === 0 ? (
              <EmptyState title="No Pending Approvals" description="All community admin registration requests have been reviewed." />
            ) : (
              <DataTable
                columns={[
                  { header: "Req ID", accessor: "id" },
                  { header: "Community Name", accessor: (r) => <strong style={{ color: "#2563eb" }}>{r.communityName || r.fullName}</strong> },
                  { header: "Applicant Name", accessor: (r) => <strong>{r.communityHeadName || r.fullName || r.name || "Applicant"}</strong> },
                  { header: "Email Address", accessor: (r) => r.email || "N/A" },
                  { header: "Total Flats", accessor: (r) => <span className="badge badge-info">{r.totalFlats || 0} Units</span> },
                  { header: "Status", accessor: () => <span className="badge badge-pending">PENDING</span> },
                  {
                    header: "Actions", accessor: (r) => (
                      <div style={{ display: "flex", gap: "0.5rem" }}>
                        <button className="btn btn-success btn-sm" onClick={() => handleApprove(r.id)}>
                          <FaCheck /> Approve
                        </button>
                        <button className="btn btn-danger btn-sm" onClick={() => { setSelectedReqId(r.id); setRejectModalOpen(true); }}>
                          <FaTimes /> Reject
                        </button>
                      </div>
                    )
                  }
                ]}
                data={pendingRequests}
              />
            )}
          </div>
        )}

        {/* 3.5 CONTACT QUERIES / DEMO INQUIRIES TAB */}
        {(activeTab === "contact-queries" || activeTab === "queries") && (
          <div className="glass-card" style={{ padding: "1.5rem", background: "#ffffff", borderRadius: "16px", border: "1px solid #e2e8f0" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
              <div>
                <h3 style={{ margin: 0, display: "flex", alignItems: "center", gap: "0.5rem" }}>
                  <FaEnvelope style={{ color: "#0284c7" }} /> Website Visitor Demo Inquiries & Contact Queries ({contactQueries.length})
                </h3>
                <span style={{ fontSize: "0.85rem", color: "#64748b" }}>
                  Questions and demo requests submitted from the landing page contact form.
                </span>
              </div>
            </div>

            {contactQueries.length === 0 ? (
              <EmptyState title="No Contact Inquiries" description="No website visitor demo inquiries submitted yet." />
            ) : (
              <DataTable
                columns={[
                  { header: "ID", accessor: "id" },
                  { header: "Visitor Name", accessor: (r) => <strong>{r.name || r.communityHeadName || "Visitor"}</strong> },
                  { header: "Community Name", accessor: (r) => <strong style={{ color: "#2563eb" }}>{r.communityName || "N/A"}</strong> },
                  {
                    header: "Email & Phone", accessor: (r) => (
                      <div>
                        <div>{r.email}</div>
                        {r.phone && r.phone !== "N/A" && <div style={{ fontSize: "0.8rem", color: "#64748b" }}>📞 {r.phone}</div>}
                      </div>
                    )
                  },
                  {
                    header: "Message / Inquiry Text", accessor: (r) => (
                      <div style={{ maxWidth: "300px", fontSize: "0.85rem", color: "#334155", background: "#f8fafc", padding: "0.5rem 0.75rem", borderRadius: "6px", border: "1px solid #e2e8f0" }}>
                        {r.message || r.address || "Website Demo Request"}
                      </div>
                    )
                  },
                  {
                    header: "Status", accessor: (r) => {
                      const st = (r.status || "NEW").toUpperCase();
                      return <span className={`badge badge-${st === "RESOLVED" || st === "CONTACTED" ? "success" : "pending"}`}>{st}</span>;
                    }
                  },
                  {
                    header: "Actions", accessor: (r) => (
                      <div style={{ display: "flex", gap: "0.5rem" }}>
                        {(r.status || "").toUpperCase() !== "RESOLVED" && (
                          <button className="btn btn-success btn-sm" onClick={() => markQueryResolved(r.id)}>
                            <FaCheck /> Mark Resolved
                          </button>
                        )}
                      </div>
                    )
                  }
                ]}
                data={contactQueries}
              />
            )}
          </div>
        )}

        {/* 3.5 ALERTS & COMPLAINTS TAB */}
        {(activeTab === "notifications" || activeTab === "alerts-complaints") && (
          <div className="glass-card" style={{ padding: "1.5rem", background: "#ffffff", borderRadius: "16px", border: "1px solid #e2e8f0" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
              <div>
                <h3 style={{ margin: 0, display: "flex", alignItems: "center", gap: "0.5rem" }}>
                  <FaBell style={{ color: "#0284c7" }} /> Platform Alerts & Resident Complaints ({notifications.length})
                </h3>
                <span style={{ fontSize: "0.85rem", color: "#64748b" }}>
                  Real-time telemetry feed of all community announcements, water notices, and resident grievances.
                </span>
              </div>
            </div>

            {notifications.length === 0 ? (
              <EmptyState title="No Platform Alerts Found" description="No announcements or complaints currently recorded." />
            ) : (
              <DataTable
                columns={[
                  { header: "ID / Ref", accessor: (r) => <code>{(r.type === 'COMPLAINT' || r.category === 'COMPLAINT' || (r.category && r.category.includes('LEAK')) ? '#CMP-' : '#NOTIF-') + r.id}</code> },
                  { header: "Category", accessor: (r) => <span className={`badge badge-${r.category === 'COMPLAINT' || r.type === 'COMPLAINT' ? 'warning' : 'info'}`}>{r.category || r.type || "ANNOUNCEMENT"}</span> },
                  { header: "Title / Issue", accessor: (r) => <strong>{r.title}</strong> },
                  { header: "Community", accessor: (r) => <span className="badge badge-info">{r.communityName || "All Communities"}</span> },
                  { header: "Details / Message", accessor: "message" },
                  { header: "Resident / Flat", accessor: (r) => r.residentName ? `${r.residentName} (Flat ${r.flatNumber || 'N/A'})` : "Admin Notice" },
                  { header: "Status", accessor: (r) => <span className={`badge badge-${r.status === 'RESOLVED' || r.status === 'CLOSED' ? 'success' : r.status === 'IN_PROGRESS' ? 'info' : 'warning'}`}>{r.status || 'BROADCAST'}</span> },
                  { header: "Created Date", accessor: (r) => r.createdAt ? String(r.createdAt).replace("T", " ").substring(0, 16) : "N/A" }
                ]}
                data={notifications}
              />
            )}
          </div>
        )}

        {/* 4. PAYMENTS TAB */}
        {activeTab === "payments" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>

            {/* COMMUNITY PAYMENT SUMMARY CARDS GRID */}
            <div>
              <h3 style={{ fontSize: "1.1rem", fontWeight: "700", marginBottom: "1rem", color: "#334155" }}>
                🏘️ Community-Wise Payments & Settlement Overview ({allCommunityNames.length} Communities)
              </h3>
              
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: "1rem" }}>
                <div
                  className="glass-card"
                  style={{
                    padding: "1.25rem",
                    cursor: "pointer",
                    border: selectedPaymentCommunity === "ALL" ? "2px solid #0284c7" : "1px solid #e2e8f0",
                    background: selectedPaymentCommunity === "ALL" ? "rgba(2, 132, 199, 0.05)" : "#ffffff"
                  }}
                  onClick={() => setSelectedPaymentCommunity("ALL")}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.5rem" }}>
                    <strong style={{ fontSize: "1.05rem", color: "#0284c7" }}>🌐 All Communities</strong>
                    <span className="badge badge-info">Overview</span>
                  </div>
                  <div style={{ fontSize: "0.85rem", color: "#64748b" }}>
                    Click to view all settlement records across platform.
                  </div>
                </div>

                {communityPaymentSummaries.map((cSummary, idx) => {
                  const isSelected = selectedPaymentCommunity.toLowerCase() === cSummary.communityName.toLowerCase();
                  return (
                    <div
                      key={`csum-${idx}`}
                      className="glass-card"
                      style={{
                        padding: "1.25rem",
                        cursor: "pointer",
                        border: isSelected ? "2px solid #16a34a" : "1px solid #e2e8f0",
                        background: isSelected ? "rgba(22, 163, 74, 0.05)" : "#ffffff",
                        transition: "all 0.2s ease"
                      }}
                      onClick={() => setSelectedPaymentCommunity(cSummary.communityName)}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.75rem" }}>
                        <strong style={{ fontSize: "1.05rem", color: "#0f172a" }}>{cSummary.communityName}</strong>
                        <span className="badge badge-approved">₹{cSummary.totalRevenue.toLocaleString()}</span>
                      </div>
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "0.5rem", fontSize: "0.8rem", textAlign: "center" }}>
                        <div style={{ background: "#f8fafc", padding: "0.4rem", borderRadius: "6px" }}>
                          <span style={{ color: "#64748b", display: "block" }}>Total</span>
                          <strong>{cSummary.totalRecords}</strong>
                        </div>
                        <div style={{ background: "#ecfdf5", padding: "0.4rem", borderRadius: "6px" }}>
                          <span style={{ color: "#16a34a", display: "block" }}>Paid</span>
                          <strong style={{ color: "#16a34a" }}>{cSummary.paidCount}</strong>
                        </div>
                        <div style={{ background: "#fffbeb", padding: "0.4rem", borderRadius: "6px" }}>
                          <span style={{ color: "#d97706", display: "block" }}>Unpaid</span>
                          <strong style={{ color: "#d97706" }}>{cSummary.unpaidCount}</strong>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* PAYMENTS TABLE WITH COMMUNITY SELECTOR & STATUS FILTERS */}
            <div className="glass-card" style={{ padding: "1.5rem", background: "#ffffff", borderRadius: "16px", border: "1px solid #e2e8f0" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem", flexWrap: "wrap", gap: "1rem" }}>
                <div>
                  <h3 style={{ margin: 0 }}>
                    💳 Payments & Settlement Ledger {selectedPaymentCommunity !== "ALL" ? `— ${selectedPaymentCommunity}` : ""}
                  </h3>
                  <span style={{ fontSize: "0.85rem", color: "#64748b" }}>
                    Showing {displayPaymentRecords.length} records for Community: <strong>{selectedPaymentCommunity}</strong>
                  </span>
                </div>

                <div style={{ display: "flex", gap: "1rem", alignItems: "center", flexWrap: "wrap" }}>
                  {/* Community Selector Dropdown */}
                  <div>
                    <label style={{ fontSize: "0.8rem", color: "#64748b", marginRight: "0.5rem", fontWeight: "600" }}>Community:</label>
                    <select
                      className="form-control"
                      style={{ width: "auto", display: "inline-block", padding: "0.4rem 0.75rem", fontSize: "0.85rem" }}
                      value={selectedPaymentCommunity}
                      onChange={(e) => setSelectedPaymentCommunity(e.target.value)}
                    >
                      <option value="ALL">-- All Communities --</option>
                      {allCommunityNames.map((cn, idx) => (
                        <option key={`opt-${idx}`} value={cn}>{cn}</option>
                      ))}
                    </select>
                  </div>

                  {/* Status Filter Buttons */}
                  <div className="btn-group" style={{ display: "flex", gap: "0.35rem" }}>
                    {["ALL", "PAID", "UNPAID", "OVERDUE", "FAILED"].map(status => (
                      <button
                        key={status}
                        className={`btn btn-sm ${paymentStatusFilter === status ? "btn-primary" : "btn-secondary"}`}
                        onClick={() => setPaymentStatusFilter(status)}
                      >
                        {status}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {displayPaymentRecords.length === 0 ? (
                <EmptyState title={`No Payment / Billing Records Found`} description={`No records match Community: "${selectedPaymentCommunity}" and Status Filter: "${paymentStatusFilter}".`} />
              ) : (
                <DataTable
                  columns={[
                    { header: "Community", accessor: (r) => <strong>{r.communityName}</strong> },
                    { header: "Resident Name", accessor: (r) => r.residentName },
                    { header: "Resident Email", accessor: (r) => r.residentEmail },
                    { header: "Residence / Meter", accessor: (r) => <span className="badge badge-info">{r.flatNumber !== "N/A" ? r.flatNumber : r.meterNumber}</span> },
                    { header: "Water Meter #", accessor: (r) => r.meterNumber },
                    { header: "Bill #", accessor: (r) => <strong>{r.billNumber}</strong> },
                    { header: "Amount", accessor: (r) => <strong>₹{(r.amount || 0).toLocaleString()}</strong> },
                    { header: "Method", accessor: (r) => r.paymentMethod },
                    { header: "Txn ID", accessor: (r) => <code>{r.transactionId}</code> },
                    { header: "Payment Date", accessor: (r) => r.paymentDate },
                    {
                      header: "Payment Status", accessor: (r) => {
                        const st = r.status;
                        const isGood = st === "PAID" || st === "SUCCESS";
                        const isBad = st === "FAILED";
                        const isOverdue = st === "OVERDUE";
                        return (
                          <span className={`badge badge-${isGood ? "success" : isBad || isOverdue ? "danger" : "warning"}`}>
                            {st}
                          </span>
                        );
                      }
                    }
                  ]}
                  data={displayPaymentRecords}
                />
              )}
            </div>
          </div>
        )}

        {/* 5. BILLING OVERVIEW TAB */}
        {activeTab === "billing-overview" && (
          <div className="glass-card" style={{ padding: "1.5rem", background: "#ffffff", borderRadius: "16px", border: "1px solid #e2e8f0" }}>
            <h3 style={{ margin: "0 0 1.5rem 0" }}>Platform Bills ({activeBills.length})</h3>
            {activeBills.length === 0 ? (
              <EmptyState title="No Bills Found" description="No active bills generated yet." />
            ) : (
              <DataTable
                columns={[
                  { header: "Bill #", accessor: (r) => <strong>{r.billNumber || `BILL-${r.id}`}</strong> },
                  { header: "Resident", accessor: (r) => r.residentName || "N/A" },
                  { header: "Units (kL)", accessor: (r) => `${r.unitsConsumed || 0} kL` },
                  { header: "Amount", accessor: (r) => <strong>₹{(Number(r.totalAmount) || 0).toLocaleString()}</strong> },
                  { header: "Bill Date", accessor: (r) => r.billDate || "N/A" },
                  { header: "Status", accessor: (r) => {
                    const st = (r.status || "PENDING").toUpperCase();
                    return <span className={`badge badge-${st === "PAID" ? "success" : st === "OVERDUE" ? "danger" : "warning"}`}>{st}</span>;
                  }}
                ]}
                data={activeBills}
              />
            )}
          </div>
        )}

        {/* 6. INVOICES TAB */}
        {activeTab === "invoices" && (
          <div className="glass-card" style={{ padding: "1.5rem", background: "#ffffff", borderRadius: "16px", border: "1px solid #e2e8f0" }}>
            <h3 style={{ margin: "0 0 1.5rem 0" }}>Invoices & Billing Ledger ({displayInvoices.length})</h3>
            {displayInvoices.length === 0 ? (
              <EmptyState title="No Invoices Found" description="No active invoices generated yet." />
            ) : (
              <DataTable
                columns={[
                  { header: "ID", accessor: "id" },
                  { header: "Invoice / Bill #", accessor: (r) => <strong>{r.invoiceNumber}</strong> },
                  { header: "Community", accessor: (r) => <span className="badge badge-info">{r.communityName}</span> },
                  { header: "Resident", accessor: (r) => r.residentName },
                  { header: "Residence / Flat", accessor: (r) => r.householdId },
                  { header: "Total Amount", accessor: (r) => <strong>₹{(Number(r.totalAmount) || 0).toLocaleString()}</strong> },
                  { header: "Bill / Issue Date", accessor: (r) => r.issueDate },
                  { header: "Status", accessor: (r) => {
                    const st = (r.status || "UNPAID").toUpperCase();
                    return <span className={`badge badge-${st === "PAID" || st === "SUCCESS" ? "success" : st === "OVERDUE" ? "danger" : "warning"}`}>{st}</span>;
                  }}
                ]}
                data={displayInvoices}
              />
            )}
          </div>
        )}

        {/* 7. SYSTEM REPORTS TAB */}
        {activeTab === "system-reports" && (() => {
          const currentSection = sectionParam || "all";
          const telemetryBulkVolume = bulkPurchases.reduce((sum, b) => sum + (Number(b.quantityLitres || b.volumeLitres || 0)), 0);
          const telemetryBulkCost = bulkPurchases.reduce((sum, b) => sum + (Number(b.totalCost || b.cost || 0)), 0);

          const handleExportTelemetryPDF = () => {
            try {
              const doc = new jsPDF();
              doc.setFontSize(16);
              doc.setTextColor(15, 23, 42);
              doc.text("Platform Water System Telemetry Report", 14, 18);
              doc.setFontSize(9);
              doc.setTextColor(100);
              doc.text(`Generated on: ${new Date().toLocaleString()} | Scope: ${currentSection.toUpperCase()}`, 14, 25);

              if (currentSection === "meters" || currentSection === "all") {
                const tableData = activeWaterMeters.map(wm => [
                  wm.meterNumber || "N/A",
                  wm.residentName || (wm.resident ? wm.resident.fullName : "Resident"),
                  wm.communityName || "N/A",
                  wm.previousReading != null ? wm.previousReading : "0",
                  wm.currentReading != null ? wm.currentReading : "0",
                  ((wm.currentReading || 0) - (wm.previousReading || 0)).toFixed(1) + " kL"
                ]);

                autoTable(doc, {
                  startY: 30,
                  head: [["Meter #", "Resident", "Community", "Prev (kL)", "Curr (kL)", "Consumed"]],
                  body: tableData,
                  theme: "striped",
                  headStyles: { fillColor: [37, 99, 235] }
                });
              } else if (currentSection === "procurement") {
                const tableData = bulkPurchases.map(b => [
                  b.vendorName || b.supplierName || "Vendor",
                  b.communityName || "N/A",
                  Number(b.quantityLitres || 0).toLocaleString() + " L",
                  `₹${Number(b.totalCost || 0).toLocaleString()}`,
                  b.purchaseDate ? String(b.purchaseDate).slice(0, 10) : "N/A"
                ]);

                autoTable(doc, {
                  startY: 30,
                  head: [["Vendor", "Community", "Volume", "Total Cost", "Date"]],
                  body: tableData,
                  theme: "striped",
                  headStyles: { fillColor: [37, 99, 235] }
                });
              } else if (currentSection === "readings") {
                const tableData = meterReadings.map(mr => [
                  mr.readingDate ? String(mr.readingDate).slice(0, 10) : "N/A",
                  mr.waterMeter ? mr.waterMeter.meterNumber : "N/A",
                  mr.communityName || "N/A",
                  mr.previousReading != null ? mr.previousReading : 0,
                  mr.currentReading != null ? mr.currentReading : 0,
                  mr.unitsConsumed != null ? mr.unitsConsumed : 0
                ]);

                autoTable(doc, {
                  startY: 30,
                  head: [["Date", "Meter #", "Community", "Prev (kL)", "Curr (kL)", "Units Consumed"]],
                  body: tableData,
                  theme: "striped",
                  headStyles: { fillColor: [37, 99, 235] }
                });
              }

              doc.save(`Water_Telemetry_Report_${currentSection}_${new Date().toISOString().slice(0, 10)}.pdf`);
              toast.success("Telemetry report exported to PDF!");
            } catch (err) {
              console.error("PDF export failed:", err);
              toast.error("Failed to export PDF report.");
            }
          };

          return (
            <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
              {/* TOP HEADER & SECTION SUB-NAV */}
              <div className="glass-card" style={{ padding: "1.5rem", background: "#ffffff", borderRadius: "16px", border: "1px solid #e2e8f0" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1rem", marginBottom: "1.25rem" }}>
                  <div>
                    <h3 style={{ margin: 0, color: "#0f172a", fontSize: "1.25rem", fontWeight: "700" }}>
                      Platform Water System Telemetry & Analytical Reports
                    </h3>
                    <p style={{ margin: "0.25rem 0 0 0", color: "#64748b", fontSize: "0.875rem" }}>
                      Live telemetry logs, IoT meter readings stream, bulk procurement orders, and community analytics.
                    </p>
                  </div>
                  <button className="btn btn-secondary btn-sm" onClick={handleExportTelemetryPDF} style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                    <FaFilePdf style={{ color: "#ef4444" }} /> Export PDF Report
                  </button>
                </div>

                {/* SUB-SECTION SWITCHER BUTTONS */}
                <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", borderTop: "1px solid #f1f5f9", paddingTop: "1rem" }}>
                  <button
                    className={`btn btn-sm ${currentSection === "all" ? "btn-primary" : "btn-secondary"}`}
                    onClick={() => navigateToTab("system-reports", { section: "all" })}
                  >
                    All Telemetry Summary
                  </button>
                  <button
                    className={`btn btn-sm ${currentSection === "meters" ? "btn-primary" : "btn-secondary"}`}
                    onClick={() => navigateToTab("system-reports", { section: "meters" })}
                  >
                    Water Meters ({activeWaterMeters.length})
                  </button>
                  <button
                    className={`btn btn-sm ${currentSection === "procurement" ? "btn-primary" : "btn-secondary"}`}
                    onClick={() => navigateToTab("system-reports", { section: "procurement" })}
                  >
                    Bulk Procurement ({bulkPurchases.length})
                  </button>
                  <button
                    className={`btn btn-sm ${currentSection === "readings" ? "btn-primary" : "btn-secondary"}`}
                    onClick={() => navigateToTab("system-reports", { section: "readings" })}
                  >
                    Meter Readings Log ({meterReadings.length})
                  </button>
                  <button
                    className={`btn btn-sm ${currentSection === "consumption" ? "btn-primary" : "btn-secondary"}`}
                    onClick={() => navigateToTab("system-reports", { section: "consumption" })}
                  >
                    Community Consumption
                  </button>
                </div>
              </div>

              {/* STAT CARDS SUMMARY GRID */}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: "1rem" }}>
                <DashboardCard
                  title="Telemetry Meters"
                  value={`${activeWaterMeters.length}`}
                  subtext="Sensors Monitored"
                  icon={<FaTint />}
                  color="blue"
                  onClick={() => navigateToTab("system-reports", { section: "meters" })}
                />
                <DashboardCard
                  title="Meter Readings"
                  value={`${meterReadings.length}`}
                  subtext="Logged Telemetry Streams"
                  icon={<FaChartBar />}
                  color="emerald"
                  onClick={() => navigateToTab("system-reports", { section: "readings" })}
                />
                <DashboardCard
                  title="Bulk Procurement"
                  value={`${bulkPurchases.length}`}
                  subtext="Water Orders Executed"
                  icon={<FaTruckLoading />}
                  color="purple"
                  onClick={() => navigateToTab("system-reports", { section: "procurement" })}
                />
                <DashboardCard
                  title="Procured Volume"
                  value={`${telemetryBulkVolume.toLocaleString()} L`}
                  subtext="Total Water Tanker Volume"
                  icon={<FaTint />}
                  color="emerald"
                  onClick={() => navigateToTab("system-reports", { section: "procurement" })}
                />
                <DashboardCard
                  title="Bulk Spend"
                  value={`₹${telemetryBulkCost.toLocaleString()}`}
                  subtext="Total Procurement Expense"
                  icon={<FaMoneyBillWave />}
                  color="amber"
                  onClick={() => navigateToTab("system-reports", { section: "procurement" })}
                />
              </div>

              {/* 1. SECTION: ALL SUMMARY OR METERS */}
              {(currentSection === "all" || currentSection === "meters") && (
                <div className="glass-card" style={{ padding: "1.5rem", background: "#ffffff", borderRadius: "16px", border: "1px solid #e2e8f0" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
                    <h4 style={{ margin: 0, fontSize: "1.1rem", fontWeight: "700" }}>
                      Water Meters Telemetry ({activeWaterMeters.length} Monitored)
                    </h4>
                  </div>
                  {activeWaterMeters.length === 0 ? (
                    <EmptyState title="No Telemetry Sensors" description="No active water meters registered in backend." />
                  ) : (
                    <DataTable
                      columns={[
                        {
                          header: "Meter Number",
                          accessor: (r) => (
                            <span style={{ fontFamily: "monospace", fontWeight: "700", color: "#2563eb" }}>
                              {r.meterNumber || `WM-${r.id}`}
                            </span>
                          )
                        },
                        {
                          header: "Resident / Owner",
                          accessor: (r) => (
                            <div>
                              <strong>{r.residentName || (r.resident ? r.resident.fullName : "Resident")}</strong>
                              {r.residentEmail && <div style={{ fontSize: "0.8rem", color: "#64748b" }}>{r.residentEmail}</div>}
                            </div>
                          )
                        },
                        {
                          header: "Community",
                          accessor: (r) => r.communityName || (r.residence ? r.residence.communityName : "N/A")
                        },
                        {
                          header: "Residence / Flat",
                          accessor: (r) => r.residence ? r.residence.residenceNo : (r.houseNo || "N/A")
                        },
                        {
                          header: "Previous (kL)",
                          accessor: (r) => (r.previousReading != null ? r.previousReading : "0")
                        },
                        {
                          header: "Current (kL)",
                          accessor: (r) => <strong>{r.currentReading != null ? r.currentReading : "0"}</strong>
                        },
                        {
                          header: "Consumed (kL)",
                          accessor: (r) => {
                            const diff = (r.currentReading || 0) - (r.previousReading || 0);
                            return (
                              <span className={`badge ${diff > 50 ? "badge-warning" : "badge-approved"}`}>
                                {diff >= 0 ? `${diff.toFixed(1)} kL` : "0 kL"}
                              </span>
                            );
                          }
                        },
                        {
                          header: "Status",
                          accessor: (r) => (
                            <span className="badge badge-success" style={{ display: "inline-flex", alignItems: "center", gap: "0.25rem" }}>
                              <FaCheckCircle style={{ fontSize: "0.75rem" }} /> ONLINE
                            </span>
                          )
                        }
                      ]}
                      data={activeWaterMeters}
                    />
                  )}
                </div>
              )}

              {/* 2. SECTION: ALL SUMMARY OR PROCUREMENT */}
              {(currentSection === "all" || currentSection === "procurement") && (
                <div className="glass-card" style={{ padding: "1.5rem", background: "#ffffff", borderRadius: "16px", border: "1px solid #e2e8f0" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
                    <h4 style={{ margin: 0, fontSize: "1.1rem", fontWeight: "700" }}>
                      Bulk Water Procurement Telemetry ({bulkPurchases.length} Orders)
                    </h4>
                  </div>
                  {bulkPurchases.length === 0 ? (
                    <EmptyState title="No Bulk Purchases" description="No bulk water purchases logged in backend telemetry." />
                  ) : (
                    <DataTable
                      columns={[
                        {
                          header: "Vendor Supplier",
                          accessor: (r) => <strong>{r.vendorName || r.supplierName || "Water Vendor"}</strong>
                        },
                        {
                          header: "Community",
                          accessor: (r) => r.communityName || "N/A"
                        },
                        {
                          header: "Volume (Litres)",
                          accessor: (r) => (
                            <span style={{ fontWeight: "700", color: "#0284c7" }}>
                              {Number(r.quantityLitres || r.volumeLitres || 0).toLocaleString()} L
                            </span>
                          )
                        },
                        {
                          header: "Total Cost",
                          accessor: (r) => (
                            <span style={{ fontWeight: "700", color: "#16a34a" }}>
                              ₹{Number(r.totalCost || r.cost || 0).toLocaleString()}
                            </span>
                          )
                        },
                        {
                          header: "Order / Invoice #",
                          accessor: (r) => (
                            <span style={{ fontFamily: "monospace", fontSize: "0.85rem", color: "#64748b" }}>
                              {r.invoiceNumber || r.billNumber || `PO-${r.id}`}
                            </span>
                          )
                        },
                        {
                          header: "Date Logged",
                          accessor: (r) => (r.purchaseDate ? String(r.purchaseDate).slice(0, 10) : (r.createdAt ? String(r.createdAt).slice(0, 10) : "N/A"))
                        }
                      ]}
                      data={bulkPurchases}
                    />
                  )}
                </div>
              )}

              {/* 3. SECTION: ALL SUMMARY OR READINGS */}
              {(currentSection === "all" || currentSection === "readings") && (
                <div className="glass-card" style={{ padding: "1.5rem", background: "#ffffff", borderRadius: "16px", border: "1px solid #e2e8f0" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
                    <h4 style={{ margin: 0, fontSize: "1.1rem", fontWeight: "700" }}>
                      Meter Readings Telemetry Log ({meterReadings.length} Logged)
                    </h4>
                  </div>
                  {meterReadings.length === 0 ? (
                    <EmptyState title="No Reading Telemetry Logs" description="No meter reading records stored in system database." />
                  ) : (
                    <DataTable
                      columns={[
                        {
                          header: "Reading Date",
                          accessor: (r) => (r.readingDate ? String(r.readingDate).slice(0, 10) : "N/A")
                        },
                        {
                          header: "Meter Number",
                          accessor: (r) => (
                            <span style={{ fontFamily: "monospace", fontWeight: "700", color: "#2563eb" }}>
                              {r.waterMeter ? r.waterMeter.meterNumber : (r.meterNumber || `WM-${r.id}`)}
                            </span>
                          )
                        },
                        {
                          header: "Community",
                          accessor: (r) => r.communityName || (r.waterMeter ? r.waterMeter.communityName : "N/A")
                        },
                        {
                          header: "Previous (kL)",
                          accessor: (r) => r.previousReading != null ? r.previousReading : "0"
                        },
                        {
                          header: "Current (kL)",
                          accessor: (r) => <strong>{r.currentReading != null ? r.currentReading : "0"}</strong>
                        },
                        {
                          header: "Units Consumed",
                          accessor: (r) => (
                            <span style={{ fontWeight: "700", color: "#0d9488" }}>
                              {r.unitsConsumed != null ? `${r.unitsConsumed} kL` : "0 kL"}
                            </span>
                          )
                        }
                      ]}
                      data={meterReadings}
                    />
                  )}
                </div>
              )}

              {/* 4. SECTION: CONSUMPTION BREAKDOWN */}
              {(currentSection === "consumption") && (() => {
                const commStatsMap = {};
                activeCommunityNamesSet.forEach(comm => {
                  commStatsMap[comm] = {
                    name: comm,
                    metersCount: 0,
                    readingsCount: 0,
                    totalConsumedKL: 0,
                    totalProcuredL: 0,
                    totalProcurementSpend: 0
                  };
                });

                activeWaterMeters.forEach(wm => {
                  const cName = (wm.communityName || (wm.residence ? wm.residence.communityName : "")).trim().toLowerCase();
                  if (commStatsMap[cName]) {
                    commStatsMap[cName].metersCount += 1;
                  }
                });

                meterReadings.forEach(mr => {
                  const cName = (mr.communityName || (mr.waterMeter ? mr.waterMeter.communityName : "")).trim().toLowerCase();
                  if (commStatsMap[cName]) {
                    commStatsMap[cName].readingsCount += 1;
                    commStatsMap[cName].totalConsumedKL += Number(mr.unitsConsumed || 0);
                  }
                });

                bulkPurchases.forEach(b => {
                  const cName = (b.communityName || "").trim().toLowerCase();
                  if (commStatsMap[cName]) {
                    commStatsMap[cName].totalProcuredL += Number(b.quantityLitres || 0);
                    commStatsMap[cName].totalProcurementSpend += Number(b.totalCost || 0);
                  }
                });

                const commStatsList = Object.values(commStatsMap);

                return (
                  <div className="glass-card" style={{ padding: "1.5rem", background: "#ffffff", borderRadius: "16px", border: "1px solid #e2e8f0" }}>
                    <h4 style={{ margin: "0 0 1rem 0", fontSize: "1.1rem", fontWeight: "700" }}>
                      Community Water Consumption Breakdown
                    </h4>
                    {commStatsList.length === 0 ? (
                      <EmptyState title="No Consumption Telemetry" description="No community consumption records available." />
                    ) : (
                      <DataTable
                        columns={[
                          {
                            header: "Community Name",
                            accessor: (r) => <strong style={{ textTransform: "capitalize" }}>{r.name}</strong>
                          },
                          {
                            header: "Active Water Meters",
                            accessor: "metersCount"
                          },
                          {
                            header: "Logged Readings",
                            accessor: "readingsCount"
                          },
                          {
                            header: "Total Metered Consumption",
                            accessor: (r) => (
                              <span style={{ fontWeight: "700", color: "#2563eb" }}>
                                {r.totalConsumedKL.toFixed(1)} kL ({ (r.totalConsumedKL * 1000).toLocaleString() } L)
                              </span>
                            )
                          },
                          {
                            header: "Bulk Water Procured",
                            accessor: (r) => (
                              <span style={{ fontWeight: "700", color: "#0284c7" }}>
                                {r.totalProcuredL.toLocaleString()} L
                              </span>
                            )
                          },
                          {
                            header: "Bulk Spend",
                            accessor: (r) => `₹${r.totalProcurementSpend.toLocaleString()}`
                          }
                        ]}
                        data={commStatsList}
                      />
                    )}
                  </div>
                );
              })()}
            </div>
          );
        })()}

        {/* 8. PROFILE TAB */}
        {activeTab === "profile" && (
          <div className="glass-card" style={{ padding: "2rem", background: "#ffffff", borderRadius: "16px", border: "1px solid #e2e8f0", maxWidth: "650px" }}>
            <h3 style={{ margin: "0 0 1.5rem 0" }}>Super Admin User Profile</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid #e2e8f0", paddingBottom: "0.75rem" }}>
                <span style={{ color: "#64748b" }}>Full Name:</span>
                <strong>{user?.fullName || user?.name || "Super Admin"}</strong>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid #e2e8f0", paddingBottom: "0.75rem" }}>
                <span style={{ color: "#64748b" }}>Account Email:</span>
                <span>{user?.email || "superadmin@platform.com"}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid #e2e8f0", paddingBottom: "0.75rem" }}>
                <span style={{ color: "#64748b" }}>System Authority Role:</span>
                <span className="badge badge-approved">SUPER_ADMIN</span>
              </div>
            </div>
          </div>
        )}

        {/* 9. SETTINGS TAB */}
        {activeTab === "settings" && (
          <div className="glass-card" style={{ padding: "2rem", background: "#ffffff", borderRadius: "16px", border: "1px solid #e2e8f0", maxWidth: "650px" }}>
            <h3 style={{ margin: "0 0 1rem 0" }}>Platform System Settings</h3>
            <p style={{ color: "#64748b", fontSize: "0.9rem" }}>Spring Boot REST API Security & Database Connection Configuration active.</p>
          </div>
        )}

        {/* DEFAULT FALLBACK FOR UNKNOWN TABS */}
        {!["overview", "communities", "residents", "community-approvals", "registrations", "payments", "billing-overview", "invoices", "recycle-bin", "system-reports", "profile", "settings"].includes(activeTab) && (
          <div className="glass-card" style={{ padding: "2rem", background: "#ffffff", borderRadius: "16px", border: "1px solid #e2e8f0" }}>
            <h3>Telemetry Overview</h3>
            <p style={{ color: "#64748b" }}>Showing main platform overview analytics.</p>
            <button className="btn btn-primary" onClick={() => navigateToTab("overview")}>
              Return to Overview
            </button>
          </div>
        )}

        {/* COMMUNITY DETAILS MODAL */}
        {communityDetailModal && (() => {
          const commName = communityDetailModal.communityName || communityDetailModal.name || "";
          const targetCommLower = commName.trim().toLowerCase();
          const commResidents = residents.filter(r => (r.communityName || r.community || "").trim().toLowerCase() === targetCommLower);
          const commResidences = residences.filter(r => (r.communityName || "").trim().toLowerCase() === targetCommLower);
          const commMeters = waterMeters.filter(m => (m.communityName || "").trim().toLowerCase() === targetCommLower);

          return (
            <div className="modal-backdrop">
              <div className="glass-card" style={{ width: "750px", maxWidth: "95vw", padding: "2rem", background: "#ffffff", maxHeight: "90vh", overflowY: "auto" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
                  <h3 style={{ fontSize: "1.35rem", fontWeight: "700", margin: 0, color: "#1e293b" }}>
                    🏘️ {commName} — Community Details & Residents
                  </h3>
                  <button className="btn btn-ghost btn-sm" onClick={() => setCommunityDetailModal(null)}><FaTimes /></button>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: "1rem", marginBottom: "1.5rem" }}>
                  <div style={{ background: "#f8fafc", padding: "0.85rem", borderRadius: "10px", border: "1px solid #e2e8f0" }}>
                    <span style={{ fontSize: "0.75rem", color: "#64748b", textTransform: "uppercase", display: "block" }}>Total Units</span>
                    <strong style={{ fontSize: "1.25rem", color: "#0f172a" }}>{communityDetailModal.totalFlats || communityDetailModal.flatsCount || 0}</strong>
                  </div>
                  <div style={{ background: "#f8fafc", padding: "0.85rem", borderRadius: "10px", border: "1px solid #e2e8f0" }}>
                    <span style={{ fontSize: "0.75rem", color: "#64748b", textTransform: "uppercase", display: "block" }}>Residences</span>
                    <strong style={{ fontSize: "1.25rem", color: "#0284c7" }}>{commResidences.length}</strong>
                  </div>
                  <div style={{ background: "#f8fafc", padding: "0.85rem", borderRadius: "10px", border: "1px solid #e2e8f0" }}>
                    <span style={{ fontSize: "0.75rem", color: "#64748b", textTransform: "uppercase", display: "block" }}>Residents</span>
                    <strong style={{ fontSize: "1.25rem", color: "#16a34a" }}>{commResidents.length}</strong>
                  </div>
                  <div style={{ background: "#f8fafc", padding: "0.85rem", borderRadius: "10px", border: "1px solid #e2e8f0" }}>
                    <span style={{ fontSize: "0.75rem", color: "#64748b", textTransform: "uppercase", display: "block" }}>Water Meters</span>
                    <strong style={{ fontSize: "1.25rem", color: "#9333ea" }}>{commMeters.length}</strong>
                  </div>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem", marginBottom: "1.5rem" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid #f1f5f9", paddingBottom: "0.5rem" }}>
                    <span style={{ color: "#64748b" }}>Admin Full Name:</span>
                    <strong>{communityDetailModal.fullName || communityDetailModal.adminName || "N/A"}</strong>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid #f1f5f9", paddingBottom: "0.5rem" }}>
                    <span style={{ color: "#64748b" }}>Admin Email:</span>
                    <span>{communityDetailModal.email || communityDetailModal.adminEmail || "N/A"}</span>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid #f1f5f9", paddingBottom: "0.5rem" }}>
                    <span style={{ color: "#64748b" }}>Address & Location:</span>
                    <span>{[communityDetailModal.address, communityDetailModal.city, communityDetailModal.state].filter(Boolean).join(", ") || "N/A"}</span>
                  </div>
                </div>

                {/* COMMUNITY RESIDENTS ROSTER */}
                <div style={{ marginTop: "1.5rem" }}>
                  <h4 style={{ fontSize: "1rem", fontWeight: "700", marginBottom: "1rem", color: "#334155" }}>
                    👤 Registered Residents in {commName} ({commResidents.length})
                  </h4>

                  {commResidents.length === 0 ? (
                    <div style={{ padding: "1.25rem", background: "#f8fafc", borderRadius: "8px", textAlign: "center", color: "#64748b", fontSize: "0.9rem" }}>
                      No residents registered under {commName} yet.
                    </div>
                  ) : (
                    <table className="data-table" style={{ width: "100%", fontSize: "0.85rem" }}>
                      <thead>
                        <tr>
                          <th>Resident Name</th>
                          <th>Email</th>
                          <th>Water Meter #</th>
                          <th>Status</th>
                          <th>Access Code</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {commResidents.map((r, idx) => (
                          <tr key={`r-${idx}`}>
                            <td><strong>{r.residentName || r.fullName || "Resident"}</strong></td>
                            <td>{r.email || "N/A"}</td>
                            <td><span className="badge badge-info">{r.meterNumber || "N/A"}</span></td>
                            <td><span className="badge badge-success">{r.status || "APPROVED"}</span></td>
                            <td><code>{r.accessCode || "N/A"}</code></td>
                            <td>
                              <button
                                className="btn btn-danger btn-sm"
                                style={{ padding: "0.2rem 0.5rem", fontSize: "0.75rem" }}
                                onClick={() => handleDeleteResident(r.id, r.residentName || r.fullName)}
                                title="Delete Resident"
                              >
                                <FaTrash /> Delete
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>

                <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.75rem", marginTop: "2rem" }}>
                  <button className="btn btn-danger" onClick={() => handleDeleteCommunity(communityDetailModal.id, communityDetailModal.communityName)}>
                    <FaTrash /> Delete Community
                  </button>
                  <button className="btn btn-secondary" onClick={() => setCommunityDetailModal(null)}>Close</button>
                  <button className="btn btn-primary" onClick={() => downloadCommunityReport(communityDetailModal)}>
                    <FaFilePdf /> Download Audit PDF
                  </button>
                </div>
              </div>
            </div>
          );
        })()}

        {/* RECYCLE BIN TAB */}
        {activeTab === "recycle-bin" && (
          <div className="glass-card" style={{ padding: "1.5rem", background: "#ffffff", borderRadius: "16px", border: "1px solid #e2e8f0" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem", flexWrap: "wrap", gap: "1rem" }}>
              <div>
                <h3 style={{ margin: 0, display: "flex", alignItems: "center", gap: "0.5rem" }}>
                  <FaRecycle style={{ color: "#0284c7" }} /> Recycle Bin / Trash System
                </h3>
                <span style={{ fontSize: "0.85rem", color: "#64748b" }}>
                  Soft-deleted entities are retained here. You can restore them or permanently remove them from the database.
                </span>
              </div>
              <div style={{ display: "flex", gap: "0.5rem" }}>
                <button
                  className={`btn btn-sm ${binSubTab === "communities" ? "btn-primary" : "btn-secondary"}`}
                  onClick={() => setBinSubTab("communities")}
                >
                  <FaBuilding /> Communities ({binCommunities.length})
                </button>
                <button
                  className={`btn btn-sm ${binSubTab === "residents" ? "btn-primary" : "btn-secondary"}`}
                  onClick={() => setBinSubTab("residents")}
                >
                  <FaUsers /> Residents ({binResidents.length})
                </button>
                {(binCommunities.length > 0 || binResidents.length > 0) && (
                  <button className="btn btn-danger btn-sm" onClick={handleEmptyBin}>
                    <FaTrashAlt /> Empty Recycle Bin
                  </button>
                )}
              </div>
            </div>

            {binSubTab === "communities" && (
              <div>
                <h4 style={{ fontSize: "1rem", color: "#334155", marginBottom: "1rem" }}>Deleted Communities ({binCommunities.length})</h4>
                {binCommunities.length === 0 ? (
                  <EmptyState title="Recycle Bin Empty" description="No soft-deleted communities in the bin." />
                ) : (
                  <DataTable
                    columns={[
                      { header: "ID", accessor: "id" },
                      { header: "Community Name", accessor: (r) => <strong>{r.communityName}</strong> },
                      { header: "Admin Name", accessor: (r) => r.adminName },
                      { header: "Admin Email", accessor: (r) => r.adminEmail },
                      { header: "Deleted On", accessor: (r) => r.deletedAt ? new Date(r.deletedAt).toLocaleString() : "N/A" },
                      { header: "Deleted By", accessor: (r) => <span className="badge badge-pending">{r.deletedBy}</span> },
                      {
                        header: "Actions", accessor: (row) => (
                          <div style={{ display: "flex", gap: "0.5rem" }}>
                            <button
                              className="btn btn-success btn-sm"
                              onClick={() => setConfirmModal({ open: true, type: "RESTORE_COMMUNITY", id: row.id, name: row.communityName })}
                            >
                              <FaUndo /> Restore
                            </button>
                            <button
                              className="btn btn-danger btn-sm"
                              onClick={() => setConfirmModal({ open: true, type: "PERMANENT_DELETE_COMMUNITY", id: row.id, name: row.communityName })}
                            >
                              <FaTrashAlt /> Delete Permanently
                            </button>
                          </div>
                        )
                      }
                    ]}
                    data={binCommunities}
                  />
                )}
              </div>
            )}

            {binSubTab === "residents" && (
              <div>
                <h4 style={{ fontSize: "1rem", color: "#334155", marginBottom: "1rem" }}>Deleted Residents ({binResidents.length})</h4>
                {binResidents.length === 0 ? (
                  <EmptyState title="Recycle Bin Empty" description="No soft-deleted residents in the bin." />
                ) : (
                  <DataTable
                    columns={[
                      { header: "ID", accessor: "id" },
                      { header: "Resident Name", accessor: (r) => <strong>{r.fullName}</strong> },
                      { header: "Email", accessor: (r) => r.email || "N/A" },
                      { header: "Community", accessor: (r) => r.communityName || "N/A" },
                      { header: "Deleted On", accessor: (r) => r.deletedAt ? new Date(r.deletedAt).toLocaleString() : "N/A" },
                      { header: "Deleted By", accessor: (r) => <span className="badge badge-pending">{r.deletedBy}</span> },
                      {
                        header: "Actions", accessor: (row) => (
                          <div style={{ display: "flex", gap: "0.5rem" }}>
                            <button
                              className="btn btn-success btn-sm"
                              onClick={() => setConfirmModal({ open: true, type: "RESTORE_RESIDENT", id: row.id, name: row.fullName })}
                            >
                              <FaUndo /> Restore
                            </button>
                            <button
                              className="btn btn-danger btn-sm"
                              onClick={() => setConfirmModal({ open: true, type: "PERMANENT_DELETE_RESIDENT", id: row.id, name: row.fullName })}
                            >
                              <FaTrashAlt /> Delete Permanently
                            </button>
                          </div>
                        )
                      }
                    ]}
                    data={binResidents}
                  />
                )}
              </div>
            )}
          </div>
        )}

        {/* REJECT MODAL */}
        {rejectModalOpen && (
          <div className="modal-backdrop">
            <div className="glass-card" style={{ width: "450px", padding: "1.5rem", background: "#ffffff" }}>
              <h3>Reject Registration Request</h3>
              <p className="mt-2" style={{ fontSize: "0.9rem", color: "#64748b" }}>
                Specify reason for rejecting request #{selectedReqId}:
              </p>
              <textarea
                className="form-textarea mt-3"
                rows="3"
                placeholder="Reason (e.g., Unverified contact details)"
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
              />
              <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.75rem", marginTop: "1rem" }}>
                <button className="btn btn-secondary" onClick={() => setRejectModalOpen(false)}>Cancel</button>
                <button className="btn btn-danger" onClick={confirmReject}>Confirm Rejection</button>
              </div>
            </div>
          </div>
        )}

        {/* CONFIRMATION MODAL FOR DELETION / RESTORE / PERMANENT DELETE */}
        {confirmModal.open && (
          <div className="modal-backdrop" style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, background: "rgba(15, 23, 42, 0.6)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 }}>
            <div className="glass-card" style={{ width: "480px", padding: "1.75rem", background: "#ffffff", borderRadius: "16px", boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1)" }}>
              {confirmModal.type === "EMPTY_BIN" ? (
                <div>
                  <div style={{ color: "#dc2626", fontSize: "2rem", marginBottom: "0.5rem" }}>
                    <FaExclamationTriangle />
                  </div>
                  <h3 style={{ color: "#991b1b", margin: 0 }}>EMPTY RECYCLE BIN</h3>
                  <p style={{ marginTop: "0.75rem", fontSize: "0.925rem", color: "#334155", lineHeight: "1.5" }}>
                    This action <strong>CANNOT be undone</strong>. All soft-deleted communities, residents, water meters, readings, and bills in the Recycle Bin will be permanently wiped from PostgreSQL.
                  </p>
                  <div style={{ background: "#fef2f2", borderLeft: "4px solid #ef4444", padding: "0.75rem", borderRadius: "6px", margin: "1rem 0", fontSize: "0.85rem", color: "#991b1b" }}>
                    ⚠️ Are you sure you want to permanently empty the Recycle Bin?
                  </div>
                </div>
              ) : confirmModal.type.startsWith("PERMANENT_DELETE") ? (
                <div>
                  <div style={{ color: "#dc2626", fontSize: "2rem", marginBottom: "0.5rem" }}>
                    <FaExclamationTriangle />
                  </div>
                  <h3 style={{ color: "#991b1b", margin: 0 }}>PERMANENT DELETE</h3>
                  <p style={{ marginTop: "0.75rem", fontSize: "0.925rem", color: "#334155", lineHeight: "1.5" }}>
                    This action <strong>CANNOT be undone</strong>. All related application database records (residents, water meters, readings, bills, invoices, payments) for <strong>"{confirmModal.name}"</strong> will be permanently wiped from PostgreSQL.
                  </p>
                  <div style={{ background: "#fef2f2", borderLeft: "4px solid #ef4444", padding: "0.75rem", borderRadius: "6px", margin: "1rem 0", fontSize: "0.85rem", color: "#991b1b" }}>
                    ⚠️ Are you sure you want to proceed with permanent deletion?
                  </div>
                </div>
              ) : confirmModal.type.startsWith("RESTORE") ? (
                <div>
                  <div style={{ color: "#16a34a", fontSize: "2rem", marginBottom: "0.5rem" }}>
                    <FaUndo />
                  </div>
                  <h3 style={{ color: "#15803d", margin: 0 }}>Restore Item</h3>
                  <p style={{ marginTop: "0.75rem", fontSize: "0.925rem", color: "#334155" }}>
                    Restore <strong>"{confirmModal.name}"</strong> and all its related records back to active platform views?
                  </p>
                </div>
              ) : (
                <div>
                  <div style={{ color: "#0284c7", fontSize: "2rem", marginBottom: "0.5rem" }}>
                    <FaRecycle />
                  </div>
                  <h3 style={{ color: "#0369a1", margin: 0 }}>Move to Recycle Bin</h3>
                  <p style={{ marginTop: "0.75rem", fontSize: "0.925rem", color: "#334155" }}>
                    Move <strong>"{confirmModal.name}"</strong> to the Recycle Bin? Item and related data will be safely hidden from active screens until restored or permanently deleted.
                  </p>
                </div>
              )}

              <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.75rem", marginTop: "1.5rem" }}>
                <button className="btn btn-secondary" onClick={() => setConfirmModal({ open: false, type: "", id: null, name: "" })}>
                  Cancel
                </button>
                <button
                  className={`btn ${confirmModal.type.startsWith("PERMANENT_DELETE") ? "btn-danger" : confirmModal.type.startsWith("RESTORE") ? "btn-success" : "btn-primary"}`}
                  onClick={handleExecuteModalAction}
                >
                  {confirmModal.type.startsWith("PERMANENT_DELETE") ? "Confirm Permanent Delete" : confirmModal.type.startsWith("RESTORE") ? "Confirm Restore" : "Move to Bin"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}

export default SuperAdminDashboard;
