import React, { useState, useEffect } from "react";
import AppLayout from "../components/Common/AppLayout";
import DataTable from "../components/Common/DataTable";
import { FaPaperPlane, FaPlus, FaBuilding, FaUserCheck, FaUserClock, FaExclamationTriangle } from "react-icons/fa";
import { residentAPI } from "../services/api";
import { useAuth } from "../services/AuthContext";
import toast from "react-hot-toast";

function Residents() {
  const [invitations, setInvitations] = useState([]);
  const [limitStats, setLimitStats] = useState({ totalFlats: 0, invitationsUsed: 0, remaining: 0 });
  const [flatNo, setFlatNo] = useState("");
  const [residentName, setResidentName] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const { user } = useAuth();

  useEffect(() => {
    fetchInvitations();
    fetchLimitStats();
  }, [user]);

  const fetchLimitStats = async () => {
    try {
      const stats = await residentAPI.getInvitationLimit();
      if (stats) {
        setLimitStats({
          totalFlats: stats.totalFlats || 0,
          invitationsUsed: stats.invitationsUsed || 0,
          remaining: stats.remaining !== undefined ? stats.remaining : (stats.totalFlats || 0) - (stats.invitationsUsed || 0)
        });
      }
    } catch (err) {
      console.warn("Failed to fetch invitation limit stats:", err);
    }
  };

  const fetchInvitations = async () => {
    try {
      const data = await residentAPI.getInvitations();
      const rawList = Array.isArray(data) ? data : [];
      setInvitations(rawList);
    } catch (err) {
      setInvitations([]);
    }
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!residentName || !email) {
      toast.error("Please fill in all required fields");
      return;
    }

    if (limitStats.totalFlats > 0 && limitStats.remaining <= 0) {
      toast.error(`Resident invitation limit reached. This community has ${limitStats.totalFlats} flats.`);
      return;
    }

    setLoading(true);
    const prefix = user?.communityName ? user.communityName.substring(0, 3).toUpperCase() : "COM";
    const code = `${prefix}-${Math.floor(10000 + Math.random() * 90000)}`;

    try {
      const result = await residentAPI.sendInvitation({
        residentName,
        email: email.trim().toLowerCase(),
        accessCode: code,
        adminEmail: user?.email,
        communityName: user?.communityName,
        residenceNo: "N/A"
      });

      toast.success(`Invitation Created! Access Code: ${result?.accessCode || code}`);
      setResidentName("");
      setEmail("");
      fetchInvitations();
      fetchLimitStats();
    } catch (err) {
      const errorMsg = err.response?.data?.message || err.message || "Failed to create invitation";
      toast.error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    { label: "Resident Name", key: "residentName", render: (v) => <strong>{v || "Resident"}</strong> },
    { label: "Email", key: "email" },
    { label: "Meter Serial #", key: "meterNumber", render: (v) => v || "N/A" },
    { label: "Access Key", key: "accessCode", render: (v) => <code>{v}</code> },
    { label: "Status", key: "status", render: (v) => <span className={`badge ${v === "APPROVED" || v === "REGISTERED" ? "badge-registered" : "badge-pending"}`}>{v || "INVITED"}</span> },
    {
      label: "Copy Link",
      key: "accessCode",
      sortable: false,
      render: (code) => (
        <button
          className="btn btn-secondary btn-sm"
          onClick={() => {
            const link = `${window.location.origin}/accept-invitation?code=${code}`;
            navigator.clipboard.writeText(link);
            toast.success("Invitation Link Copied!");
          }}
        >
          Copy Link
        </button>
      )
    }
  ];

  const isLimitReached = limitStats.totalFlats > 0 && limitStats.remaining <= 0;

  return (
    <AppLayout>
      <div className="residents-page-container">
        <div className="dashboard-top-bar glass-card mb-4">
          <div className="top-title">
            <div className="role-icon-box blue">
              <FaPaperPlane />
            </div>
            <div>
              <h2>Resident Invitations & Capacity</h2>
              <p>Manage resident access keys for {user?.communityName || "your community"}</p>
            </div>
          </div>
        </div>

        {/* Metric Cards */}
        <div className="stats-row mb-4" style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "1rem" }}>
          <div className="glass-card" style={{ padding: "1.2rem", display: "flex", alignItems: "center", gap: "1rem" }}>
            <div className="role-icon-box blue"><FaBuilding /></div>
            <div>
              <div style={{ fontSize: "0.85rem", opacity: 0.8 }}>Total Registered Flats</div>
              <h3 style={{ margin: 0, fontSize: "1.6rem" }}>{limitStats.totalFlats}</h3>
            </div>
          </div>
          <div className="glass-card" style={{ padding: "1.2rem", display: "flex", alignItems: "center", gap: "1rem" }}>
            <div className="role-icon-box green"><FaUserCheck /></div>
            <div>
              <div style={{ fontSize: "0.85rem", opacity: 0.8 }}>Active Invitations / Residents</div>
              <h3 style={{ margin: 0, fontSize: "1.6rem" }}>{limitStats.invitationsUsed}</h3>
            </div>
          </div>
          <div className="glass-card" style={{ padding: "1.2rem", display: "flex", alignItems: "center", gap: "1rem" }}>
            <div className={`role-icon-box ${isLimitReached ? "red" : "gold"}`}><FaUserClock /></div>
            <div>
              <div style={{ fontSize: "0.85rem", opacity: 0.8 }}>Remaining Invitation Capacity</div>
              <h3 style={{ margin: 0, fontSize: "1.6rem", color: isLimitReached ? "#ef4444" : "inherit" }}>
                {limitStats.remaining}
              </h3>
            </div>
          </div>
        </div>

        {isLimitReached && (
          <div className="glass-card mb-4" style={{ padding: "1rem 1.5rem", borderLeft: "4px solid #ef4444", background: "rgba(239, 68, 68, 0.1)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", color: "#ef4444", fontWeight: 600 }}>
              <FaExclamationTriangle />
              <span>Resident invitation limit reached. This community has {limitStats.totalFlats} flats.</span>
            </div>
          </div>
        )}

        <div style={{ display: "grid", gridTemplateColumns: "1fr 2fr", gap: "1.5rem" }}>
          <div className="glass-card" style={{ padding: "1.5rem" }}>
            <h3><FaPlus /> Invite Resident</h3>
            <form onSubmit={handleSend} className="mt-3">
              <div className="form-group">
                <label>Resident Full Name *</label>
                <input type="text" className="form-input" value={residentName} onChange={(e) => setResidentName(e.target.value)} disabled={isLimitReached} required placeholder="Full Name" />
              </div>
              <div className="form-group">
                <label>Resident Email *</label>
                <input type="email" className="form-input" value={email} onChange={(e) => setEmail(e.target.value)} disabled={isLimitReached} required placeholder="email@example.com" />
              </div>
              <button type="submit" className="btn btn-primary btn-full mt-2" disabled={isLimitReached || loading}>
                {loading ? "Sending..." : "Generate & Send Access Key"}
              </button>
            </form>
          </div>

          <div className="glass-card" style={{ padding: "1.5rem" }}>
            <DataTable columns={columns} data={invitations} filename="Resident_Invitations" />
          </div>
        </div>
      </div>
    </AppLayout>
  );
}

export default Residents;
