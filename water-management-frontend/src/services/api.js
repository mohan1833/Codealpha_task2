import axios from "axios";

// Base URL for Spring Boot REST API
const API_BASE_URL = "http://localhost:8080/api";

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json"
  }
});

// Interceptor to attach JWT token if present
apiClient.interceptors.request.use(
  (config) => {
    const user = JSON.parse(localStorage.getItem("wm_user") || "null");
    if (user && user.token) {
      config.headers.Authorization = `Bearer ${user.token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// --- 1. AUTH API ---
export const authAPI = {
  login: async (email, password) => {
    const response = await apiClient.post("/auth/login", { email, password });
    return response.data;
  },
  registerCommunityAdmin: async (userData) => {
    const response = await apiClient.post("/auth/community/register", userData);
    return response.data;
  },
  profile: async () => {
    const response = await apiClient.get("/auth/me");
    return response.data;
  },
  forgotPassword: async (email) => {
    const response = await apiClient.post("/auth/forgot-password", { email });
    return response.data;
  },
  resetPassword: async (token, newPassword) => {
    const response = await apiClient.post("/auth/reset-password", { token, newPassword });
    return response.data;
  }
};

export const waterMeterAPI = {
  getAll: async () => {
    const response = await apiClient.get("/water-meters");
    return response.data || [];
  },
  getById: async (id) => {
    const response = await apiClient.get(`/water-meters/${id}`);
    return response.data;
  },
  create: async (data) => {
    const response = await apiClient.post("/water-meters", data);
    return response.data;
  },
  update: async (id, data) => {
    const response = await apiClient.put(`/water-meters/${id}`, data);
    return response.data;
  },
  delete: async (id) => {
    const response = await apiClient.delete(`/water-meters/${id}`);
    return response.data;
  }
};

// --- 2. SUPER ADMIN API ---
export const superAdminAPI = {
  getPendingRequests: async () => {
    const response = await apiClient.get("/superadmin/pending-community-admins");
    return response.data || [];
  },
  getApprovedCommunities: async () => {
    const response = await apiClient.get("/superadmin/approved-community-admins");
    return response.data || [];
  },
  approveCommunityAdmin: async (id) => {
    const response = await apiClient.put(`/superadmin/approve/${id}`);
    return response.data;
  },
  rejectCommunityAdmin: async (id) => {
    const response = await apiClient.put(`/superadmin/reject/${id}`);
    return response.data;
  },
  deleteCommunity: async (id) => {
    const response = await apiClient.delete(`/superadmin/community/${id}`);
    return response.data;
  },
  deleteResident: async (id) => {
    const response = await apiClient.delete(`/superadmin/resident/${id}`);
    return response.data;
  },
  getBinCommunities: async () => {
    const response = await apiClient.get("/superadmin/bin/communities");
    return response.data || [];
  },
  getBinResidents: async () => {
    const response = await apiClient.get("/superadmin/bin/residents");
    return response.data || [];
  },
  restoreCommunity: async (id) => {
    const response = await apiClient.post(`/superadmin/bin/community/${id}/restore`);
    return response.data;
  },
  restoreResident: async (id) => {
    const response = await apiClient.post(`/superadmin/bin/resident/${id}/restore`);
    return response.data;
  },
  permanentDeleteCommunity: async (id) => {
    const response = await apiClient.delete(`/superadmin/bin/community/${id}/permanent`);
    return response.data;
  },
  permanentDeleteResident: async (id) => {
    const response = await apiClient.delete(`/superadmin/bin/resident/${id}/permanent`);
    return response.data;
  }
};

// --- RECYCLE BIN API ---
export const recycleBinAPI = {
  getBin: async () => {
    const response = await apiClient.get("/recycle-bin");
    return response.data;
  },
  restore: async (id, type) => {
    const response = await apiClient.post(`/recycle-bin/${id}/restore${type ? `?type=${type}` : ''}`);
    return response.data;
  },
  permanentDelete: async (id, type) => {
    const response = await apiClient.delete(`/recycle-bin/${id}/permanent${type ? `?type=${type}` : ''}`);
    return response.data;
  },
  emptyBin: async () => {
    const response = await apiClient.delete("/recycle-bin/empty");
    return response.data;
  }
};

// --- 3. CONTACT & DEMO INQUIRIES API ---
export const contactAPI = {
  sendInquiry: async (inquiryData) => {
    const response = await apiClient.post("/contact-inquiries", {
      name: inquiryData.name,
      email: inquiryData.email,
      communityName: inquiryData.communityName,
      phone: inquiryData.phone || "N/A",
      message: inquiryData.message,
      status: "NEW"
    });
    return response.data;
  },
  getInquiries: async () => {
    const response = await apiClient.get("/contact-inquiries");
    return response.data || [];
  },
  updateInquiryStatus: async (id, status) => {
    const response = await apiClient.put(`/contact-inquiries/${id}/status`, { status });
    return response.data;
  },
  deleteInquiry: async (id) => {
    const response = await apiClient.delete(`/contact-inquiries/${id}`);
    return response.data;
  }
};

// --- 4. APARTMENT API ---
export const apartmentAPI = {
  getAll: async () => {
    const response = await apiClient.get("/apartments");
    return response.data || [];
  },
  getById: async (id) => {
    const response = await apiClient.get(`/apartments/${id}`);
    return response.data;
  },
  create: async (data) => {
    const response = await apiClient.post("/apartments", data);
    return response.data;
  },
  update: async (id, data) => {
    const response = await apiClient.put(`/apartments/${id}`, data);
    return response.data;
  },
  delete: async (id) => {
    const response = await apiClient.delete(`/apartments/${id}`);
    return response.data;
  }
};

// --- 5. RESIDENCE API ---
export const residenceAPI = {
  getAll: async () => {
    const response = await apiClient.get("/residences");
    return response.data || [];
  },
  getById: async (id) => {
    const response = await apiClient.get(`/residences/${id}`);
    return response.data;
  },
  create: async (data) => {
    const response = await apiClient.post("/residences", data);
    return response.data;
  },
  update: async (id, data) => {
    const response = await apiClient.put(`/residences/${id}`, data);
    return response.data;
  },
  delete: async (id) => {
    const response = await apiClient.delete(`/residences/${id}`);
    return response.data;
  }
};

// --- 6. HOUSEHOLD API ---
export const householdAPI = {
  getAll: async () => {
    const response = await apiClient.get("/households");
    return response.data || [];
  },
  getById: async (id) => {
    const response = await apiClient.get(`/households/${id}`);
    return response.data;
  },
  create: async (data) => {
    const response = await apiClient.post("/households", data);
    return response.data;
  },
  update: async (id, data) => {
    const response = await apiClient.put(`/households/${id}`, data);
    return response.data;
  },
  delete: async (id) => {
    const response = await apiClient.delete(`/households/${id}`);
    return response.data;
  },
  assignResident: async (householdId, userId) => {
    const response = await apiClient.put(`/households/${householdId}/assign-resident/${userId}`);
    return response.data;
  },
  configureMeter: async (householdId, meterNumber) => {
    const response = await apiClient.put(`/households/${householdId}/configure-meter?meterNumber=${meterNumber}`);
    return response.data;
  }
};

// --- 7. RESIDENT API & INVITATIONS ---
export const residentAPI = {
  getInvitations: async () => {
    const response = await apiClient.get("/resident-requests/pending");
    return response.data || [];
  },
  getInvitationLimit: async () => {
    const response = await apiClient.get("/resident-requests/invitation-limit");
    return response.data;
  },
  sendInvitation: async (data) => {
    const response = await apiClient.post("/resident-requests", data);
    return response.data;
  },
  approveInvitation: async (id) => {
    const response = await apiClient.put(`/resident-requests/${id}/approve`);
    return response.data;
  },
  rejectInvitation: async (id) => {
    const response = await apiClient.put(`/resident-requests/${id}/reject`);
    return response.data;
  },
  getResidents: async () => {
    const response = await apiClient.get("/resident-requests/residents");
    return response.data || [];
  },
  setupAccount: async (data) => {
    const response = await apiClient.post("/resident-requests/setup", data);
    return response.data;
  }
};

// --- 8. METER READING & WATER USAGE API ---
export const meterReadingAPI = {
  getAll: async () => {
    const response = await apiClient.get("/meter-readings");
    return response.data || [];
  },
  getById: async (id) => {
    const response = await apiClient.get(`/meter-readings/${id}`);
    return response.data;
  },
  create: async (readingData) => {
    const response = await apiClient.post("/meter-readings", readingData);
    return response.data;
  },
  update: async (id, readingData) => {
    const response = await apiClient.put(`/meter-readings/${id}`, readingData);
    return response.data;
  },
  delete: async (id) => {
    const response = await apiClient.delete(`/meter-readings/${id}`);
    return response.data;
  },
  getWaterLogs: async () => {
    const response = await apiClient.get("/water-usage");
    return response.data || [];
  }
};

// --- 9. TARIFF API ---
export const tariffAPI = {
  getAll: async () => {
    const response = await apiClient.get("/tariff-plans");
    return response.data || [];
  },
  getByApartment: async (apartmentId) => {
    const response = await apiClient.get(`/tariff-plans/apartment/${apartmentId}`);
    return response.data || [];
  },
  getById: async (id) => {
    const response = await apiClient.get(`/tariff-plans/${id}`);
    return response.data;
  },
  create: async (tariffData) => {
    const response = await apiClient.post("/tariff-plans", tariffData);
    return response.data;
  },
  update: async (id, tariffData) => {
    const response = await apiClient.put(`/tariff-plans/${id}`, tariffData);
    return response.data;
  },
  delete: async (id) => {
    const response = await apiClient.delete(`/tariff-plans/${id}`);
    return response.data;
  }
};

// --- 10. BULK WATER PURCHASE API ---
export const bulkPurchaseAPI = {
  getAll: async () => {
    const response = await apiClient.get("/bulk-water-purchases");
    return response.data || [];
  },
  getByApartment: async (apartmentId) => {
    const response = await apiClient.get(`/bulk-water-purchases/apartment/${apartmentId}`);
    return response.data || [];
  },
  getByCycle: async (cycleId) => {
    const response = await apiClient.get(`/bulk-water-purchases/cycle/${cycleId}`);
    return response.data || [];
  },
  create: async (data) => {
    const response = await apiClient.post("/bulk-water-purchases", data);
    return response.data;
  },
  delete: async (id) => {
    const response = await apiClient.delete(`/bulk-water-purchases/${id}`);
    return response.data;
  }
};

// --- 11. BILLING CYCLE API ---
export const billingCycleAPI = {
  getAll: async () => {
    const response = await apiClient.get("/billing-cycles");
    return response.data || [];
  },
  getByApartment: async (apartmentId) => {
    const response = await apiClient.get(`/billing-cycles/apartment/${apartmentId}`);
    return response.data || [];
  },
  getById: async (id) => {
    const response = await apiClient.get(`/billing-cycles/${id}`);
    return response.data;
  },
  openCycle: async (cycleData) => {
    const response = await apiClient.post("/billing-cycles/open", cycleData);
    return response.data;
  },
  finalizeCycle: async (id) => {
    const response = await apiClient.post(`/billing-cycles/${id}/finalize`);
    return response.data;
  },
  archiveCycle: async (id) => {
    const response = await apiClient.post(`/billing-cycles/${id}/archive`);
    return response.data;
  }
};

// --- 12. BILL & INVOICE API ---
export const billAPI = {
  generateBill: async (data) => {
    const response = await apiClient.post("/bills/generate", data);
    return response.data;
  },
  getAllBills: async () => {
    const response = await apiClient.get("/bills");
    return response.data || [];
  },
  getBillById: async (id) => {
    const response = await apiClient.get(`/bills/${id}`);
    return response.data;
  },
  getBillsByResidence: async (residenceId) => {
    const response = await apiClient.get(`/bills/residence/${residenceId}`);
    return response.data || [];
  }
};

// --- BULK WATER PROCUREMENT & DAILY READINGS API ---
export const bulkWaterPurchaseAPI = {
  getAll: async () => {
    const response = await apiClient.get("/bulk-water-purchases");
    return response.data || [];
  },
  create: async (data) => {
    const response = await apiClient.post("/bulk-water-purchases", data);
    return response.data;
  },
  update: async (id, data) => {
    const response = await apiClient.put(`/bulk-water-purchases/${id}`, data);
    return response.data;
  },
  delete: async (id) => {
    const response = await apiClient.delete(`/bulk-water-purchases/${id}`);
    return response.data;
  }
};

export const dailyWaterReadingAPI = {
  getAll: async () => {
    const response = await apiClient.get("/daily-water-readings");
    return response.data || [];
  },
  create: async (data) => {
    const response = await apiClient.post("/daily-water-readings", data);
    return response.data;
  },
  update: async (id, data) => {
    const response = await apiClient.put(`/daily-water-readings/${id}`, data);
    return response.data;
  },
  delete: async (id) => {
    const response = await apiClient.delete(`/daily-water-readings/${id}`);
    return response.data;
  },
  exportCsvUrl: (year, month) => {
    let url = `${API_BASE_URL}/daily-water-readings/export`;
    if (year && month) {
      url += `?year=${year}&month=${month}`;
    } else if (year) {
      url += `?year=${year}`;
    }
    return url;
  }
};

export const invoiceAPI = {
  getAll: async () => {
    const response = await apiClient.get("/invoices");
    return response.data || [];
  },
  getByCycle: async (cycleId) => {
    const response = await apiClient.get(`/invoices/cycle/${cycleId}`);
    return response.data || [];
  },
  getByHousehold: async (householdId) => {
    const response = await apiClient.get(`/invoices/household/${householdId}`);
    return response.data || [];
  },
  getByResident: async (residentId) => {
    const response = await apiClient.get(`/invoices/resident/${residentId}`);
    return response.data || [];
  },
  getById: async (id) => {
    const response = await apiClient.get(`/invoices/${id}`);
    return response.data;
  },
  pay: async (id) => {
    const response = await apiClient.put(`/invoices/${id}/pay`);
    return response.data;
  }
};

// --- 13. PAYMENT API ---
export const paymentAPI = {
  createOrder: async (billId) => {
    const response = await apiClient.post(`/payments/create-order/${billId}`);
    return response.data;
  },
  verifyPayment: async (payload) => {
    const response = await apiClient.post("/payments/verify", payload);
    return response.data;
  },
  getMyPayments: async () => {
    const response = await apiClient.get("/payments/my-payments");
    return response.data || [];
  },
  getByBill: async (billId) => {
    const response = await apiClient.get(`/payments/bill/${billId}`);
    return response.data || [];
  },
  makePayment: async (data) => {
    const response = await apiClient.post("/payments", data);
    return response.data;
  },
  getAll: async () => {
    const response = await apiClient.get("/payments");
    return response.data || [];
  },
  getById: async (id) => {
    const response = await apiClient.get(`/payments/${id}`);
    return response.data;
  }
};

// --- 14. NOTIFICATION API ---
export const notificationAPI = {
  getByUser: async (userId) => {
    const response = await apiClient.get(`/notifications/user/${userId}`);
    return response.data || [];
  },
  getByCommunity: async (communityName) => {
    const response = await apiClient.get(`/notifications/community/${encodeURIComponent(communityName)}`);
    return response.data || [];
  },
  getAll: async () => {
    const response = await apiClient.get("/notifications/all");
    return response.data || [];
  },
  getUnreadCount: async (userId) => {
    const response = await apiClient.get(`/notifications/user/${userId}/unread-count`);
    return response.data || 0;
  },
  broadcast: async (data) => {
    const response = await apiClient.post("/notifications/broadcast", data);
    return response.data;
  },
  submitComplaint: async (data) => {
    const response = await apiClient.post("/notifications/complaint", data);
    return response.data;
  },
  updateStatus: async (id, status, resolutionNotes = "") => {
    const response = await apiClient.put(`/notifications/${id}/status`, { status, resolutionNotes });
    return response.data;
  },
  markRead: async (id) => {
    const response = await apiClient.put(`/notifications/${id}/read`);
    return response.data;
  },
  markAllRead: async (userId) => {
    const response = await apiClient.put(`/notifications/user/${userId}/read-all`);
    return response.data;
  }
};

// MODULAR API ALIAS EXPORTS FOR CLEAN IMPORTS
export const superAdminApi = superAdminAPI;
export const communityApi = contactAPI;
export const apartmentApi = apartmentAPI;
export const residenceApi = residenceAPI;
export const householdApi = householdAPI;
export const residentApi = residentAPI;
export const waterMeterApi = waterMeterAPI;
export const meterReadingApi = meterReadingAPI;
export const billApi = billAPI;
export const invoiceApi = invoiceAPI;
export const paymentApi = paymentAPI;
export const bulkPurchaseApi = bulkPurchaseAPI;
export const tariffApi = tariffAPI;
export const billingCycleApi = billingCycleAPI;
export const notificationApi = notificationAPI;

export default apiClient;
