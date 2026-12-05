import React, { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import AppLayout from "../components/Common/AppLayout";
import DashboardCard from "../components/Common/DashboardCard";
import DataTable from "../components/Common/DataTable";
import { FaHome, FaTint, FaFileInvoiceDollar, FaExclamationTriangle, FaCheckCircle, FaCreditCard, FaSync, FaExchangeAlt, FaBell, FaMoneyBillWave } from "react-icons/fa";
import { invoiceAPI, paymentAPI, notificationAPI } from "../services/api";
import { residentDashboardAPI } from "../services/dashboardService";
import { useAuth } from "../services/AuthContext";
import PaymentGatewayModal from "../components/Payment/PaymentGatewayModal";
import toast from "react-hot-toast";
import "./ResidentDashboard.css";

function ResidentDashboard() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get("tab") || "overview";

  const [invoices, setInvoices] = useState([]);
  const [readings, setReadings] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorDetails, setErrorDetails] = useState(null);

  const [selectedBillForPayment, setSelectedBillForPayment] = useState(null);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);

  // Resident Complaint Modal State
  const [isComplaintModalOpen, setIsComplaintModalOpen] = useState(false);
  const [complaintForm, setComplaintForm] = useState({ title: "", category: "WATER_LEAKAGE", message: "" });

  useEffect(() => {
    fetchResidentData();
  }, [user?.id, user?.email]);

  const fetchResidentData = async () => {
    setLoading(true);
    setErrorDetails(null);

    try {
      const data = await residentDashboardAPI.getOverview(user);
      setInvoices(data.invoices || []);
      setReadings(data.waterLogs || []);
      setAlerts(data.notifications || []);
      setPayments(data.payments || []);
    } catch (err) {
      console.error("API error loading resident dashboard:", err);
      const httpStatus = err.response?.status ? `${err.response.status} ${err.response.statusText}` : "Network Error / Server Offline";
      const ep = err.config?.url || "/api/invoices/resident";
      setErrorDetails({
        message: err.response?.data?.message || err.message || "Failed to load resident data from server.",
        endpoint: ep,
        status: httpStatus
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitComplaint = async (e) => {
    e.preventDefault();
    try {
      await notificationAPI.submitComplaint({
        userId: user?.id,
        residentName: user?.fullName || user?.name || "Resident",
        flatNumber: user?.residenceNo || user?.flatNo || "N/A",
        communityName: user?.communityName || "",
        title: complaintForm.title,
        message: complaintForm.message,
        category: complaintForm.category
      });
      toast.success("Water Complaint lodged successfully! Admin has been notified.");
      setComplaintForm({ title: "", category: "WATER_LEAKAGE", message: "" });
      setIsComplaintModalOpen(false);
      fetchResidentData();
    } catch (err) {
      toast.error("Failed to submit complaint");
    }
  };

  const handleOpenPaymentGateway = (bill) => {
    if (!bill) return;
    setSelectedBillForPayment(bill);
    setIsPaymentModalOpen(true);
  };

  const latestInvoice = invoices.length > 0 ? invoices[0] : null;
  const totalDue = invoices.filter(i => i.status === "UNPAID" || i.status === "PENDING" || i.paymentStatus === "PENDING").reduce((sum, i) => sum + (i.totalAmount || i.amount || 0), 0);
  const latestUsage = readings.length > 0 ? (readings[0]?.unitsConsumed || readings[0]?.consumption || 0) : 0;

  return (
    <AppLayout>
      <div className="resident-dashboard-container" style={{ padding: "1.5rem" }}>
        {/* Dashboard Top Header */}
        <div className="dashboard-top-bar glass-card mb-4" style={{ padding: "1.25rem 1.5rem", borderRadius: "18px", background: "#ffffff", border: "1px solid var(--border-color)", marginBottom: "1.5rem", display: "flex", justifyContent: "space-between", alignItems: "center", boxShadow: "var(--shadow-md)" }}>
          <div className="top-title" style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
            <div className="role-icon-box blue" style={{ width: "48px", height: "48px", borderRadius: "14px", background: "linear-gradient(135deg, var(--primary), var(--secondary))", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.4rem", boxShadow: "0 4px 14px var(--primary-glow)" }}>
              <FaHome />
            </div>
            <div>
              <h2 style={{ margin: 0, fontSize: "1.4rem", color: "var(--text-main)", fontWeight: 800 }}>Resident Dashboard</h2>
              <p style={{ margin: "0.2rem 0 0 0", fontSize: "0.875rem", color: "var(--text-muted)", fontWeight: 500 }}>My Water Consumption, Bills & Payments</p>
            </div>
          </div>
          <button className="btn btn-secondary" onClick={fetchResidentData}>
            <FaSync /> Refresh
          </button>
        </div>

        {/* ERROR STATE */}
        {errorDetails && (
          <div className="error-state-box" style={{ padding: "1.5rem", background: "#fff1f2", border: "1px solid #fecdd3", borderRadius: "12px", color: "#9f1239", marginBottom: "1.5rem" }}>
            <h4 style={{ margin: "0 0 0.5rem 0" }}>
              {errorDetails.status?.startsWith("401") || errorDetails.status?.startsWith("403")
                ? "You are not authorized to view these bills."
                : "Unable to load your bills. Please try again."}
            </h4>
            <p style={{ margin: "0 0 0.5rem 0", fontSize: "0.9rem" }}>{errorDetails.message}</p>
            <button className="action-btn action-btn-primary" onClick={fetchResidentData}>
              Retry Connection
            </button>
          </div>
        )}

        {/* LOADING STATE */}
        {loading && (
          <div className="loading-skeleton-box" style={{ padding: "3rem", textAlign: "center", color: "#64748b" }}>
            Loading your resident account telemetry from server...
          </div>
        )}

        {!loading && !errorDetails && (
          <>
            {/* CONDITIONAL TAB CONTENT */}
            {(activeTab === "overview" || !["consumption", "meter", "bills", "invoices", "payments", "notifications"].includes(activeTab)) && (
              <>
                {/* Dashboard Clickable Stat Cards */}
                <div className="stats-cards-grid mb-4" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "1.5rem", marginBottom: "1.5rem" }}>
                  <DashboardCard
                    title="Current Water Usage"
                    value={`${latestUsage} kL`}
                    subtext="Recent Billing Period"
                    icon={<FaTint />}
                    color="blue"
                    onClick={() => setSearchParams({ tab: "consumption" })}
                  />
                  <DashboardCard
                    title="Total Outstanding Bill"
                    value={`₹ ${totalDue.toFixed(2)}`}
                    subtext={totalDue > 0 ? "Payment Due Soon" : "All Bills Paid!"}
                    icon={<FaFileInvoiceDollar />}
                    color={totalDue > 0 ? "rose" : "emerald"}
                    onClick={() => setSearchParams({ tab: "bills" })}
                  />
                  <DashboardCard
                    title="Water Meter Number"
                    value={user?.meterNumber || "WM-CONFIGURED"}
                    subtext="Digital Telemetry Meter"
                    icon={<FaCheckCircle />}
                    color="purple"
                    onClick={() => setSearchParams({ tab: "meter" })}
                  />
                </div>

                {/* Usage Anomaly Banner */}
                {latestInvoice?.isAbnormalUsage && (
                  <div className="glass-card mb-4" style={{ padding: "1.25rem", borderLeft: "4px solid #f43f5e", background: "#fff1f2", borderRadius: "12px", display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1.5rem" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                      <FaExclamationTriangle style={{ fontSize: "1.8rem", color: "#f43f5e" }} />
                      <div>
                        <strong style={{ fontSize: "1.05rem", color: "#9f1239" }}>Abnormal Usage Spike Detected (Average + 2σ Flag)</strong>
                        <p style={{ fontSize: "0.875rem", color: "#be123c", margin: "0.25rem 0 0 0" }}>
                          Your consumption exceeded historical threshold. Please inspect internal fixtures for leaks.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(380px, 1fr))", gap: "1.5rem", marginBottom: "1.5rem" }}>
                <div className="glass-card" style={{ padding: "1.5rem", background: "#ffffff", borderRadius: "16px", border: "1px solid #e2e8f0" }}>
                  {latestInvoice ? (
                    <>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
                        <h3 style={{ margin: 0, fontSize: "1.1rem" }}>Current Bill</h3>
                        <span className={`badge ${latestInvoice.status === "PAID" || latestInvoice.paymentStatus === "PAID" ? "badge-paid" : "badge-unpaid"}`}>
                          {latestInvoice.status || latestInvoice.paymentStatus || "PENDING"}
                        </span>
                      </div>

                      <div style={{ display: "flex", flexDirection: "column", gap: "0.6rem", fontSize: "0.9rem" }}>
                        <div style={{ display: "flex", justifyContent: "space-between" }}>
                          <span>Bill Number:</span>
                          <strong>{latestInvoice.billNumber || latestInvoice.invoiceNumber || `BILL-${latestInvoice.id}`}</strong>
                        </div>
                        <div style={{ display: "flex", justifyContent: "space-between" }}>
                          <span>Meter Serial Number:</span>
                          <span>{latestInvoice.meterNumber || user?.meterNumber || "N/A"}</span>
                        </div>
                        <div style={{ display: "flex", justifyContent: "space-between" }}>
                          <span>House / Flat:</span>
                          <span>{latestInvoice.houseNumber || latestInvoice.residenceNo || "N/A"}</span>
                        </div>
                        <div style={{ display: "flex", justifyContent: "space-between" }}>
                          <span>Units Consumed:</span>
                          <span>{latestInvoice.unitsConsumed || 0} kL</span>
                        </div>
                        <div style={{ display: "flex", justifyContent: "space-between" }}>
                          <span>Rate Per Unit:</span>
                          <span>₹{(latestInvoice.ratePerUnit || 0).toFixed(2)} / kL</span>
                        </div>
                        <div style={{ display: "flex", justifyContent: "space-between" }}>
                          <span>Fixed Charge:</span>
                          <span>₹{(latestInvoice.fixedCharge || 0).toFixed(2)}</span>
                        </div>
                        <div style={{ display: "flex", justifyContent: "space-between" }}>
                          <span>Bill Date:</span>
                          <span>{latestInvoice.billDate || "N/A"}</span>
                        </div>
                        <div style={{ display: "flex", justifyContent: "space-between", borderTop: "1px solid #e2e8f0", paddingTop: "0.6rem", fontSize: "1.1rem" }}>
                          <strong>Total Amount Payable:</strong>
                          <strong style={{ color: "#0f766e" }}>₹ {(latestInvoice.totalAmount || latestInvoice.amount || 0).toFixed(2)}</strong>
                        </div>
                      </div>

                      {latestInvoice.status !== "PAID" && latestInvoice.paymentStatus !== "PAID" && (
                        <button className="action-btn action-btn-primary" style={{ width: "100%", marginTop: "1rem", justifyContent: "center" }} onClick={() => handleOpenPaymentGateway(latestInvoice)}>
                          <FaCreditCard /> Pay Bill Now
                        </button>
                      )}
                    </>
                  ) : (
                    <div>
                      <h3 style={{ margin: 0, fontSize: "1.1rem" }}>Current Bill</h3>
                      <p style={{ color: "#64748b", marginTop: "1rem" }}>
                        No bills available
                      </p>
                    </div>
                  )}
                </div>

                <div className="glass-card" style={{ padding: "1.5rem", background: "#ffffff", borderRadius: "16px", border: "1px solid #e2e8f0" }}>
                  <h3 style={{ margin: "0 0 1rem 0", fontSize: "1.1rem" }}>Recent Meter Logs</h3>
                  {readings.length > 0 ? (
                    <DataTable
                      columns={[
                        { header: "Date", accessor: "readingDate" },
                        { header: "Previous (kL)", accessor: "previousReading" },
                        { header: "Current (kL)", accessor: "currentReading" },
                        { header: "Consumption", accessor: (row) => `${row.unitsConsumed || row.consumption || 0} kL` }
                      ]}
                      data={readings.slice(0, 5)}
                    />
                  ) : (
                    <div className="empty-state-box">No readings available</div>
                  )}
                </div>
              </div>
            </>
          )}

            {/* TAB: CONSUMPTION */}
            {activeTab === "consumption" && (
              <div className="glass-card" style={{ padding: "1.5rem", background: "#ffffff", borderRadius: "16px", border: "1px solid #e2e8f0" }}>
                <h3 style={{ margin: "0 0 1rem 0" }}>My Water Consumption History</h3>
                {readings.length > 0 ? (
                  <DataTable
                    columns={[
                      { header: "Reading Date", accessor: "readingDate" },
                      { header: "Previous Reading (kL)", accessor: "previousReading" },
                      { header: "Current Reading (kL)", accessor: "currentReading" },
                      { header: "Consumption (kL)", accessor: (r) => <strong>{r.unitsConsumed || r.consumption || 0} kL</strong> }
                    ]}
                    data={readings}
                  />
                ) : (
                  <div className="empty-state-box">No water consumption logs recorded</div>
                )}
              </div>
            )}

            {/* TAB: METER */}
            {activeTab === "meter" && (
              <div className="glass-card" style={{ padding: "1.5rem", background: "#ffffff", borderRadius: "16px", border: "1px solid #e2e8f0" }}>
                <h3 style={{ margin: "0 0 1rem 0" }}>My Water Meter Details</h3>
                <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                  <div><strong>Meter Serial Number:</strong> {user?.meterNumber || (readings.length > 0 && readings[0].waterMeter?.meterNumber) || "WM-ONLINE"}</div>
                  <div><strong>Status:</strong> <span className="badge badge-approved">ACTIVE & TELEMETRY SYNCED</span></div>
                </div>
              </div>
            )}

            {/* TAB: BILLS / INVOICES */}
            {(activeTab === "bills" || activeTab === "invoices") && (
              <div className="glass-card" style={{ padding: "1.5rem", background: "#ffffff", borderRadius: "16px", border: "1px solid #e2e8f0" }}>
                <h3 style={{ margin: "0 0 1rem 0" }}>My Water Bills</h3>
                {invoices.length > 0 ? (
                  <DataTable
                    columns={[
                      { header: "Bill Number", accessor: (r) => <strong>{r.billNumber || r.invoiceNumber || `BILL-${r.id}`}</strong> },
                      { header: "Meter", accessor: (r) => r.meterNumber || "N/A" },
                      { header: "Consumption", accessor: (r) => `${r.unitsConsumed || r.meteredUnits || 0} kL` },
                      { header: "Rate", accessor: (r) => r.ratePerUnit ? `₹${r.ratePerUnit}/kL` : "N/A" },
                      { header: "Fixed Charge", accessor: (r) => r.fixedCharge ? `₹${r.fixedCharge}` : "N/A" },
                      { header: "Total", accessor: (r) => <strong>₹{(r.totalAmount || r.amount || 0).toFixed(2)}</strong> },
                      { header: "Bill Date", accessor: (r) => r.billDate || r.issueDate || "N/A" },
                      { header: "Status", accessor: (r) => <span className={`badge badge-${r.status === "PAID" ? "success" : "warning"}`}>{r.status || "PENDING"}</span> },
                      { header: "Action", accessor: (r) => r.status !== "PAID" ? (
                          <button className="action-btn action-btn-primary action-btn-sm" onClick={() => handleOpenPaymentGateway(r)}>
                            <FaCreditCard /> Pay
                          </button>
                        ) : (
                          <span className="badge badge-approved">PAID</span>
                        )
                      }
                    ]}
                    data={invoices}
                  />
                ) : (
                  <div className="empty-state-box">No bills found for this account</div>
                )}
              </div>
            )}

            {/* TAB: PAYMENTS */}
            {activeTab === "payments" && (
              <div className="glass-card" style={{ padding: "1.5rem", background: "var(--bg-card, #ffffff)", borderRadius: "16px", border: "1px solid var(--border-color, #e2e8f0)" }}>
                <h3 style={{ margin: "0 0 1rem 0" }}>My Payment History</h3>
                {payments.length > 0 ? (
                  <DataTable
                    columns={[
                      { header: "Payment ID", accessor: (r) => <strong>#{r.id}</strong> },
                      { header: "Bill Number", accessor: (r) => r.billNumber || r.invoiceNumber || `BILL-${r.billId || "N/A"}` },
                      { header: "Amount Paid", accessor: (r) => <strong style={{ color: "#0284c7" }}>₹{(r.amount || 0).toFixed(2)}</strong> },
                      { header: "Payment Date", accessor: (r) => r.paymentDate ? String(r.paymentDate).replace("T", " ").substring(0, 16) : "N/A" },
                      { header: "Status", accessor: (r) => <span className={`badge badge-${r.status === "CAPTURED" || r.status === "PAID" || r.status === "SUCCESS" ? "approved" : "warning"}`}>{r.status || "CAPTURED"}</span> },
                      { header: "Razorpay Payment ID", accessor: (r) => <code>{r.razorpayPaymentId || r.transactionId || "N/A"}</code> },
                      { header: "Razorpay Order ID", accessor: (r) => <code>{r.razorpayOrderId || "N/A"}</code> }
                    ]}
                    data={payments}
                  />
                ) : (
                  <div className="empty-state-box">No payment transactions recorded</div>
                )}
              </div>
            )}

            {/* TAB: ALERTS & COMPLAINTS */}
            {(activeTab === "notifications" || activeTab === "alerts-complaints") && (() => {
              const myComplaints = alerts.filter(a => (a.type || "").toUpperCase() === "COMPLAINT" || (a.category || "").toUpperCase() === "COMPLAINT");
              const communityAnnouncements = alerts.filter(a => (a.type || "").toUpperCase() !== "COMPLAINT" && (a.category || "").toUpperCase() !== "COMPLAINT");

              return (
                <div style={{ display: "flex", flexDirection: "column", gap: "1.75rem" }}>
                  {/* TOP HEADER */}
                  <div className="glass-card" style={{ padding: "1.5rem", background: "#ffffff", borderRadius: "16px", border: "1px solid #e2e8f0" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1rem" }}>
                      <div>
                        <h3 style={{ margin: 0, fontSize: "1.25rem", color: "#0f172a", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                          <FaBell style={{ color: "#0284c7" }} /> Alerts, Announcements & Resident Complaints
                        </h3>
                        <p style={{ margin: "0.25rem 0 0", fontSize: "0.88rem", color: "#64748b" }}>
                          View community notices, maintenance alerts, and report water service issues to admin.
                        </p>
                      </div>

                      <button className="action-btn action-btn-primary" onClick={() => setIsComplaintModalOpen(true)}>
                        <FaExclamationTriangle /> + Report Water Issue / Complaint
                      </button>
                    </div>
                  </div>

                  {/* SECTION 1: COMMUNITY ANNOUNCEMENTS & ALERTS */}
                  <div className="glass-card" style={{ padding: "1.5rem", background: "#ffffff", borderRadius: "16px", border: "1px solid #e2e8f0" }}>
                    <h4 style={{ margin: "0 0 1rem 0", fontSize: "1.1rem", color: "#0f172a", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                      <FaBell style={{ color: "#0284c7" }} /> Official Community Water Announcements ({communityAnnouncements.length})
                    </h4>

                    {communityAnnouncements.length === 0 ? (
                      <div className="empty-state-box">No community announcements active at this time.</div>
                    ) : (
                      <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                        {communityAnnouncements.map((item) => (
                          <div key={item.id} style={{ padding: "1rem 1.25rem", borderRadius: "12px", background: "#f8fafc", border: "1px solid #e2e8f0", borderLeft: "4px solid #0284c7" }}>
                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.4rem" }}>
                              <strong style={{ fontSize: "1rem", color: "#0f172a" }}>{item.title}</strong>
                              <span className="badge badge-info" style={{ fontSize: "0.75rem" }}>{item.type || item.category || "ANNOUNCEMENT"}</span>
                            </div>
                            <p style={{ margin: 0, fontSize: "0.9rem", color: "#334155", lineHeight: "1.4" }}>{item.message}</p>
                            <div style={{ marginTop: "0.5rem", fontSize: "0.75rem", color: "#94a3b8" }}>
                              Posted: {item.createdAt ? String(item.createdAt).replace("T", " ").substring(0, 16) : "Recently"}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* SECTION 2: MY LODGED COMPLAINTS & GRIEVANCES */}
                  <div className="glass-card" style={{ padding: "1.5rem", background: "#ffffff", borderRadius: "16px", border: "1px solid #e2e8f0" }}>
                    <h4 style={{ margin: "0 0 1rem 0", fontSize: "1.1rem", color: "#0f172a", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                      <FaExclamationTriangle style={{ color: "#d97706" }} /> My Lodged Water Complaints & Grievances ({myComplaints.length})
                    </h4>

                    {myComplaints.length === 0 ? (
                      <div className="empty-state-box">No complaints submitted. Click "+ Report Water Issue" above if you experience any leaks, low pressure, or billing issues.</div>
                    ) : (
                      <DataTable
                        columns={[
                          { header: "Complaint ID", accessor: (r) => <code>#CMP-{r.id}</code> },
                          { header: "Issue Title", accessor: (r) => <strong>{r.title}</strong> },
                          { header: "Category", accessor: (r) => <span className="badge badge-neutral">{r.category || "COMPLAINT"}</span> },
                          { header: "Description", accessor: "message" },
                          { header: "Date Submitted", accessor: (r) => r.createdAt ? String(r.createdAt).replace("T", " ").substring(0, 16) : "N/A" },
                          {
                            header: "Investigation Status", accessor: (r) => {
                              const st = (r.status || "PENDING").toUpperCase();
                              const cls = st === "RESOLVED" || st === "CLOSED" ? "approved" : st === "IN_PROGRESS" ? "info" : "warning";
                              return <span className={`badge badge-${cls}`}>{st}</span>;
                            }
                          },
                          { header: "Admin Response / Notes", accessor: (r) => r.resolutionNotes ? <span style={{ color: "#15803d", fontWeight: "600", fontSize: "0.85rem" }}>{r.resolutionNotes}</span> : <span style={{ color: "#94a3b8" }}>Pending investigation</span> }
                        ]}
                        data={myComplaints}
                      />
                    )}
                  </div>
                </div>
              );
            })()}
          </>
        )}
      </div>

      {/* SUBMIT COMPLAINT MODAL */}
      {isComplaintModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: "550px" }}>
            <div className="modal-header">
              <h3>🚨 Report Water Issue / Submit Complaint</h3>
              <button className="close-modal-btn" onClick={() => setIsComplaintModalOpen(false)}>×</button>
            </div>
            <form onSubmit={handleSubmitComplaint}>
              <div className="modal-body">
                <div className="form-group">
                  <label>Issue Title *</label>
                  <input
                    type="text"
                    className="form-control"
                    required
                    placeholder="e.g. Water Leakage in Main Pipe / Low Water Pressure"
                    value={complaintForm.title}
                    onChange={(e) => setComplaintForm({ ...complaintForm, title: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label>Issue Category *</label>
                  <select
                    className="form-control"
                    value={complaintForm.category}
                    onChange={(e) => setComplaintForm({ ...complaintForm, category: e.target.value })}
                  >
                    <option value="WATER_LEAKAGE">💧 Water Pipe Leakage</option>
                    <option value="LOW_PRESSURE">📉 Low Water Pressure</option>
                    <option value="BILLING_DISPUTE">💳 Bill Amount / Tariff Dispute</option>
                    <option value="WATER_QUALITY">🧼 Water Quality / Discoloration</option>
                    <option value="METER_FAULT">⚙️ Water Meter Fault / Display Issue</option>
                    <option value="OTHER">❓ Other Complaint</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Detailed Description *</label>
                  <textarea
                    className="form-control"
                    rows={4}
                    required
                    placeholder="Describe the issue, location (kitchen/bathroom), and severity so technicians can inspect..."
                    value={complaintForm.message}
                    onChange={(e) => setComplaintForm({ ...complaintForm, message: e.target.value })}
                  ></textarea>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="action-btn action-btn-secondary" onClick={() => setIsComplaintModalOpen(false)}>Cancel</button>
                <button type="submit" className="action-btn action-btn-primary">Submit Complaint to Admin</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <PaymentGatewayModal
        isOpen={isPaymentModalOpen}
        bill={selectedBillForPayment}
        onClose={() => setIsPaymentModalOpen(false)}
        onSuccess={fetchResidentData}
      />
    </AppLayout>
  );
}

export default ResidentDashboard;
