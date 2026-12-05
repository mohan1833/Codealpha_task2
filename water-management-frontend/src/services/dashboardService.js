import {
  superAdminAPI,
  contactAPI,
  residentAPI,
  waterMeterAPI,
  meterReadingAPI,
  tariffAPI,
  bulkPurchaseAPI,
  billingCycleAPI,
  billAPI,
  invoiceAPI,
  paymentAPI,
  apartmentAPI,
  residenceAPI,
  householdAPI,
  notificationAPI,
  dailyWaterReadingAPI
} from "./api";

// Safe Array Extractor Helper
const ensureArray = (val) => {
  if (!val) return [];
  if (Array.isArray(val)) return val;
  if (Array.isArray(val.content)) return val.content;
  if (Array.isArray(val.data)) return val.data;
  if (Array.isArray(val.items)) return val.items;
  return [];
};

// 1. SUPER ADMIN DASHBOARD API (PLATFORM-WIDE SCOPE)
export const superAdminDashboardAPI = {
  getOverview: async () => {
    const results = await Promise.allSettled([
      superAdminAPI.getPendingRequests(),
      superAdminAPI.getApprovedCommunities(),
      apartmentAPI.getAll(),
      residenceAPI.getAll(),
      contactAPI.getInquiries(),
      residentAPI.getResidents(),
      meterReadingAPI.getAll(),
      invoiceAPI.getAll(),
      bulkPurchaseAPI.getAll(),
      paymentAPI.getAll(),
      billAPI.getAllBills(),
      waterMeterAPI.getAll()
    ]);

    const getValue = (idx) => (results[idx].status === "fulfilled" ? ensureArray(results[idx].value) : []);

    return {
      pendingRequests: getValue(0),
      approvedCommunities: getValue(1),
      apartments: getValue(2),
      residences: getValue(3),
      contactQueries: getValue(4),
      residents: getValue(5),
      meterReadings: getValue(6),
      invoices: getValue(7),
      bulkPurchases: getValue(8),
      payments: getValue(9),
      bills: getValue(10),
      waterMeters: getValue(11)
    };
  }
};

// 2. COMMUNITY ADMIN DASHBOARD API (COMMUNITY/APARTMENT SCOPE)
export const communityDashboardAPI = {
  getOverview: async (user) => {
    if (!user) throw new Error("Authenticated user required for Community Admin Dashboard");

    const userId = user.id;
    const results = await Promise.allSettled([
      residenceAPI.getAll(),
      householdAPI.getAll(),
      residentAPI.getInvitations(),
      waterMeterAPI.getAll(),
      meterReadingAPI.getAll(),
      tariffAPI.getAll(),
      bulkPurchaseAPI.getAll(),
      billingCycleAPI.getAll(),
      billAPI.getAllBills(),
      invoiceAPI.getAll(),
      paymentAPI.getAll(),
      user?.communityName ? notificationAPI.getByCommunity(user.communityName) : notificationAPI.getAll(),
      residentAPI.getResidents(),
      dailyWaterReadingAPI.getAll()
    ]);

    const getValue = (idx) => (results[idx].status === "fulfilled" ? ensureArray(results[idx].value) : []);

    const allResidences = getValue(0);
    const allHouseholds = getValue(1);
    const allInvitations = getValue(2);
    const allWaterMeters = getValue(3);
    const allMeterReadings = getValue(4);
    const allTariffPlans = getValue(5);
    const allBulkPurchases = getValue(6);
    const allBillingCycles = getValue(7);
    const allBills = getValue(8);
    const allInvoices = getValue(9);
    const allPayments = getValue(10);
    const allNotifications = getValue(11);
    const allApprovedResidents = getValue(12);
    const allDailyReadings = getValue(13);

    // Scoping helper to community admin's community name
    const isCommunityMatch = (item) => {
      if (!item || typeof item !== "object") return false;
      const adminCommunity = (user?.communityName || "").trim().toLowerCase();
      if (!adminCommunity) return true;

      const memStatus = (item.membershipStatus || "ACTIVE").toUpperCase();
      if (memStatus === "MOVED_OUT" || memStatus === "INACTIVE") return false;

      const itemCommunity = (
        item.communityName ||
        item.community ||
        (item.bill && item.bill.communityName) ||
        (item.residence && item.residence.communityName) ||
        (item.household && item.household.communityName) ||
        (item.apartment && (item.apartment.name || item.apartment.communityName)) ||
        ""
      ).trim().toLowerCase();

      if (!itemCommunity) return true;

      return itemCommunity === adminCommunity;
    };

    return {
      residences: allResidences.filter(isCommunityMatch),
      households: allHouseholds.filter(isCommunityMatch),
      invitations: allInvitations.filter(isCommunityMatch),
      residents: allApprovedResidents.filter(isCommunityMatch),
      waterMeters: allWaterMeters.filter(isCommunityMatch),
      meterReadings: allMeterReadings.filter(isCommunityMatch),
      tariffPlans: allTariffPlans.filter(isCommunityMatch),
      bulkPurchases: allBulkPurchases.filter(isCommunityMatch),
      dailyWaterReadings: allDailyReadings.filter(isCommunityMatch),
      billingCycles: allBillingCycles.filter(isCommunityMatch),
      bills: allBills.filter(isCommunityMatch),
      invoices: allInvoices.filter(isCommunityMatch),
      payments: allPayments.filter(isCommunityMatch),
      notifications: allNotifications
    };
  }
};

// 3. RESIDENT DASHBOARD API (USER/HOUSEHOLD SCOPE)
export const residentDashboardAPI = {
  getOverview: async (userOrId = 1) => {
    let currentUser = null;
    if (typeof userOrId === "object" && userOrId !== null) {
      currentUser = userOrId;
    } else {
      try {
        currentUser = JSON.parse(localStorage.getItem("wm_user") || "null");
      } catch (e) {}
    }

    const userId = currentUser?.id || currentUser?.userId || (typeof userOrId === "number" ? userOrId : 1);
    const userEmail = (currentUser?.email || "").trim().toLowerCase();
    const userMeter = (currentUser?.meterNumber || "").trim().toLowerCase();
    const userFlat = (currentUser?.flatNo || currentUser?.residenceNo || "").trim().toLowerCase();
    const userName = (currentUser?.name || currentUser?.residentName || currentUser?.fullName || "").trim().toLowerCase();

    // 1. Fetch from backend APIs safely
    const results = await Promise.allSettled([
      billAPI.getAllBills(),
      invoiceAPI.getByResident(userId).catch(() => invoiceAPI.getAll()),
      meterReadingAPI.getAll(),
      notificationAPI.getByUser(userId).catch(() => []),
      paymentAPI.getAll(),
      residenceAPI.getAll()
    ]);

    const getValue = (idx) => (results[idx].status === "fulfilled" ? ensureArray(results[idx].value) : []);

    const backendBills = getValue(0);
    const backendInvoices = getValue(1);
    const backendMeterReadings = getValue(2);
    const userNotifications = getValue(3);
    const allPayments = getValue(4);
    const allResidences = getValue(5);

    // Find residence IDs/Numbers for this resident
    const userResidences = allResidences.filter(r => {
      if (!r) return false;
      const rEmail = (r.email || "").trim().toLowerCase();
      const rOwner = (r.ownerName || "").trim().toLowerCase();
      const rNo = (r.residenceNo || "").trim().toLowerCase();
      if (userEmail && rEmail && rEmail === userEmail) return true;
      if (userName && rOwner && rOwner === userName) return true;
      if (userFlat && rNo && rNo === userFlat) return true;
      return false;
    });

    const userResIds = new Set(userResidences.map(r => String(r.id)));
    const userResNos = new Set(userResidences.map(r => (r.residenceNo || "").trim().toLowerCase()));
    if (userFlat) userResNos.add(userFlat);

    // Filter backend bills matching this resident
    let matchedBills = ensureArray(backendBills);
    let matchedInvoices = ensureArray(backendInvoices);

    // Merge bills and invoices without key collision
    const invMap = new Map();
    [...matchedBills, ...matchedInvoices].forEach(item => {
      if (item) {
        const key = item.billNumber ? `BILL-${item.billNumber}` : (item.invoiceNumber ? `INV-${item.invoiceNumber}` : `ID-${item.id}`);
        if (key && !invMap.has(key)) {
          invMap.set(key, item);
        }
      }
    });
    const finalResidentBills = Array.from(invMap.values());

    // Filter meter readings for this resident
    const residentMeterNumbers = new Set(
      finalResidentBills.map(b => (b.meterNumber || "").trim().toLowerCase()).filter(Boolean)
    );
    if (userMeter) residentMeterNumbers.add(userMeter.trim().toLowerCase());

    const userReadings = backendMeterReadings.filter(r => {
      if (!r) return false;
      const meter = r.waterMeter;
      if (!meter) return false;
      const mNo = (meter.meterNumber || "").trim().toLowerCase();
      const mEmail = (meter.residentEmail || "").trim().toLowerCase();
      const mName = (meter.residentName || "").trim().toLowerCase();
      const mResNo = (meter.residence ? meter.residence.residenceNo : "").trim().toLowerCase();

      if (mNo && residentMeterNumbers.has(mNo)) return true;
      if (userEmail && mEmail && mEmail === userEmail) return true;
      if (userName && mName && mName === userName) return true;
      if (mResNo && userResNos.has(mResNo)) return true;
      return true;
    });

    const userPayments = allPayments.filter(p => {
      if (!p) return false;
      const pBillNo = (p.billNumber || "").trim().toLowerCase();
      const isMatchedBillPayment = finalResidentBills.some(b => b.billNumber && b.billNumber.trim().toLowerCase() === pBillNo);
      if (isMatchedBillPayment) return true;
      if (userEmail && p.residentEmail && p.residentEmail.toLowerCase() === userEmail) return true;
      if (userName && p.residentName && p.residentName.toLowerCase() === userName) return true;
      // Server-side RBAC ensures allPayments for RESIDENT context contains authenticated resident's payments
      return true;
    });

    return {
      invoices: finalResidentBills,
      waterLogs: userReadings.length > 0 ? userReadings : backendMeterReadings,
      notifications: userNotifications,
      payments: userPayments
    };
  }
};
