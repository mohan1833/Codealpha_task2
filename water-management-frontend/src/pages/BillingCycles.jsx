import React, { useState, useEffect } from "react";
import AppLayout from "../components/Common/AppLayout";
import DataTable from "../components/Common/DataTable";
import { FaFileContract, FaPlus, FaCheck, FaArchive } from "react-icons/fa";
import { billingCycleAPI } from "../services/api";
import { useAuth } from "../services/AuthContext";
import toast from "react-hot-toast";

function BillingCycles() {
  const [cycles, setCycles] = useState([]);
  const [cycleName, setCycleName] = useState("");
  const [startDate, setStartDate] = useState(new Date().toISOString().substring(0, 10));
  const [endDate, setEndDate] = useState(new Date(Date.now() + 30*24*3600*1000).toISOString().substring(0, 10));

  const { user } = useAuth();

  useEffect(() => {
    fetchCycles();
  }, [user]);

  const fetchCycles = async () => {
    try {
      const data = await billingCycleAPI.getAll();
      const rawList = Array.isArray(data) ? data : [];
      if (user?.role === "SUPER_ADMIN") {
        setCycles(rawList);
      } else {
        const filtered = rawList.filter(c =>
          !user?.communityName ||
          !c.communityName ||
          c.communityName.toLowerCase() === user.communityName.toLowerCase()
        );
        setCycles(filtered.length > 0 ? filtered : rawList);
      }
    } catch (err) {
      setCycles([]);
    }
  };

  const handleOpenCycle = async (e) => {
    e.preventDefault();
    if (!cycleName || !cycleName.trim()) {
      toast.error("Please enter a Cycle Name");
      return;
    }

    try {
      await billingCycleAPI.openCycle({
        cycleName: cycleName.trim(),
        startDate: startDate || new Date().toISOString().substring(0, 10),
        endDate: endDate || new Date(Date.now() + 30 * 24 * 3600 * 1000).toISOString().substring(0, 10),
        communityName: user?.communityName || ""
      });
      toast.success("Billing Cycle Opened Successfully!");
      setCycleName("");
      fetchCycles();
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || "Failed to open billing cycle");
    }
  };

  const handleFinalize = async (id) => {
    try {
      await billingCycleAPI.finalizeCycle(id);
      toast.success("Billing Cycle Finalized & Invoices Generated!");
      fetchCycles();
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || "Failed to finalize billing cycle");
    }
  };

  const handleArchive = async (id) => {
    try {
      await billingCycleAPI.archiveCycle(id);
      toast.success("Billing Cycle Archived");
      fetchCycles();
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || "Failed to archive billing cycle");
    }
  };

  const columns = [
    { label: "Cycle Name", key: "cycleName", render: (val) => <strong>{val}</strong> },
    { label: "Start Date", key: "startDate" },
    { label: "End Date", key: "endDate" },
    { label: "Procurement Cost", key: "totalProcurementCost", render: (val) => `₹ ${val ? val.toFixed(2) : "0.00"}` },
    { label: "Invoices Count", key: "generatedBillsCount" },
    {
      label: "Status",
      key: "status",
      render: (val) => (
        <span className={`badge ${val === "OPEN" ? "badge-pending" : val === "FINALISED" ? "badge-registered" : "badge-info"}`}>
          {val}
        </span>
      )
    },
    {
      label: "Actions",
      key: "id",
      sortable: false,
      render: (id, row) => (
        <div style={{ display: "flex", gap: "0.5rem" }}>
          {row.status === "OPEN" && (
            <button className="btn btn-success btn-sm" onClick={() => handleFinalize(id)}>
              Finalize & Generate
            </button>
          )}
          {row.status === "FINALISED" && (
            <button className="btn btn-secondary btn-sm" onClick={() => handleArchive(id)}>
              Archive
            </button>
          )}
        </div>
      )
    }
  ];

  return (
    <AppLayout>
      <div className="cycles-page-container">
        <div className="dashboard-top-bar glass-card mb-4">
          <div className="top-title">
            <div className="role-icon-box blue">
              <FaFileContract />
            </div>
            <div>
              <h2>Billing Cycle Management</h2>
              <p>Control cycle lifecycle transitions from OPEN to FINALISED and ARCHIVED</p>
            </div>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 2fr", gap: "1.5rem" }}>
          <div className="glass-card" style={{ padding: "1.5rem" }}>
            <h3><FaPlus /> Open New Cycle</h3>
            <form onSubmit={handleOpenCycle} className="mt-3">
              <div className="form-group">
                <label>Cycle Name</label>
                <input type="text" className="form-input" value={cycleName} onChange={(e) => setCycleName(e.target.value)} required />
              </div>
              <div className="form-group">
                <label>Start Date</label>
                <input type="date" className="form-input" value={startDate} onChange={(e) => setStartDate(e.target.value)} required />
              </div>
              <div className="form-group">
                <label>End Date</label>
                <input type="date" className="form-input" value={endDate} onChange={(e) => setEndDate(e.target.value)} required />
              </div>
              <button type="submit" className="btn btn-primary btn-full mt-2">Open Cycle</button>
            </form>
          </div>

          <div className="glass-card" style={{ padding: "1.5rem" }}>
            <DataTable columns={columns} data={cycles} filename="Billing_Cycles" />
          </div>
        </div>
      </div>
    </AppLayout>
  );
}

export default BillingCycles;
