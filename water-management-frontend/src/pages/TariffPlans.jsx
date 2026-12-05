import React, { useState, useEffect } from "react";
import AppLayout from "../components/Common/AppLayout";
import DataTable from "../components/Common/DataTable";
import { FaSlidersH, FaPlus } from "react-icons/fa";
import { tariffAPI } from "../services/api";
import { useAuth } from "../services/AuthContext";
import toast from "react-hot-toast";

function TariffPlans() {
  const [plans, setPlans] = useState([]);
  const [name, setName] = useState("");
  const [fixedCharge, setFixedCharge] = useState("");
  const [tierType, setTierType] = useState("3");
  const [t1Max, setT1Max] = useState("10");
  const [t1Price, setT1Price] = useState("");
  const [t2Max, setT2Max] = useState("15");
  const [t2Price, setT2Price] = useState("");
  const [t3Price, setT3Price] = useState("");

  const { user } = useAuth();

  useEffect(() => {
    fetchPlans();
  }, [user]);

  const fetchPlans = async () => {
    try {
      const data = await tariffAPI.getAll();
      const rawList = Array.isArray(data) ? data : [];
      if (user?.role === "SUPER_ADMIN") {
        setPlans(rawList);
      } else {
        const filtered = rawList.filter(p =>
          !user?.communityName ||
          !p.communityName ||
          p.communityName.toLowerCase() === user.communityName.toLowerCase()
        );
        setPlans(filtered.length > 0 ? filtered : rawList);
      }
    } catch (err) {
      setPlans([]);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      const fc = Number(fixedCharge);
      const p1 = Number(t1Price);
      const boundary1 = Number(t1Max);
      const p2 = Number(t2Price);

      if (isNaN(fc) || fc < 0) {
        toast.error("Please enter a valid fixed charge (>= 0)");
        return;
      }
      if (isNaN(boundary1) || boundary1 <= 0) {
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
        { minUnits: 0, maxUnits: boundary1, ratePerUnit: p1, tierOrder: 1 }
      ];

      if (tierType === "2") {
        tiers.push({ minUnits: boundary1, maxUnits: null, ratePerUnit: p2, tierOrder: 2 });
      } else {
        const boundary2 = Number(t2Max);
        const p3 = Number(t3Price);
        if (isNaN(boundary2) || boundary2 <= boundary1) {
          toast.error("Tier 2 boundary must be greater than Tier 1 boundary");
          return;
        }
        if (isNaN(p3) || p3 < 0) {
          toast.error("Please enter a valid Tier 3 price (>= 0)");
          return;
        }
        tiers.push({ minUnits: boundary1, maxUnits: boundary2, ratePerUnit: p2, tierOrder: 2 });
        tiers.push({ minUnits: boundary2, maxUnits: null, ratePerUnit: p3, tierOrder: 3 });
      }

      await tariffAPI.create({
        name: name || "Community Tariff Plan",
        fixedCharge: fc,
        pricePerUnit: p1,
        season: "SUMMER",
        effectiveFrom: new Date().toISOString().substring(0, 10),
        effectiveTo: new Date(Date.now() + 180 * 24 * 3600 * 1000).toISOString().substring(0, 10),
        isActive: true,
        communityName: user?.communityName || "",
        tiers: tiers
      });

      toast.success("Active Tariff Plan Created Successfully!");
      setName("");
      setFixedCharge("");
      setT1Price("");
      setT2Price("");
      setT3Price("");
      fetchPlans();
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || "Failed to create tariff plan");
    }
  };

  const columns = [
    { label: "Plan Name", key: "name", render: (v) => <strong>{v}</strong> },
    { label: "Fixed Charge", key: "fixedCharge", render: (v) => `₹ ${v}` },
    {
      label: "Configured Slabs",
      key: "tiers",
      render: (tiers) => (
        <div>
          {tiers && tiers.length > 0 ? (
            tiers.map((t, i) => (
              <span key={i} className="badge badge-info me-1">
                Tier {t.tierOrder}: {t.minUnits}–{t.maxUnits || '∞'} @ ₹{t.ratePerUnit}/unit
              </span>
            ))
          ) : (
            <span>No slabs</span>
          )}
        </div>
      )
    },
    { label: "Status", key: "isActive", render: (v) => <span className="badge badge-registered">{v ? "ACTIVE" : "INACTIVE"}</span> }
  ];

  return (
    <AppLayout>
      <div className="tariffs-page-container">
        <div className="dashboard-top-bar glass-card mb-4">
          <div className="top-title">
            <div className="role-icon-box blue">
              <FaSlidersH />
            </div>
            <div>
              <h2>Tiered Tariff Engine</h2>
              <p>Configure administrator-defined volume slabs and pricing structures</p>
            </div>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 2fr", gap: "1.5rem" }}>
          <div className="glass-card" style={{ padding: "1.5rem" }}>
            <h3><FaPlus /> Create Tariff Plan</h3>
            <form onSubmit={handleCreate} className="mt-3">
              <div className="form-group">
                <label>Plan Name *</label>
                <input type="text" className="form-input" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Standard Water Tariff" required />
              </div>
              <div className="form-group">
                <label>Fixed Monthly Charge (₹) *</label>
                <input type="number" step="0.01" className="form-input" value={fixedCharge} onChange={(e) => setFixedCharge(e.target.value)} placeholder="e.g. 150" required />
              </div>

              <div className="form-group">
                <label>Pricing Slabs Setup *</label>
                <select className="form-input" value={tierType} onChange={(e) => setTierType(e.target.value)}>
                  <option value="3">3-Tier Pricing (e.g. 0-10, 10-15, &gt;15)</option>
                  <option value="2">2-Tier Pricing (e.g. 0-10, &gt;10)</option>
                </select>
              </div>

              <div style={{ border: "1px solid #cbd5e1", borderRadius: "6px", padding: "0.75rem", marginBottom: "0.75rem" }}>
                <strong>Tier 1: 0 to {t1Max || 10} L/kL</strong>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.5rem", marginTop: "0.25rem" }}>
                  <input type="number" className="form-input" placeholder="To (e.g. 10)" value={t1Max} onChange={(e) => setT1Max(e.target.value)} required />
                  <input type="number" step="0.01" className="form-input" placeholder="Rate (₹/unit)" value={t1Price} onChange={(e) => setT1Price(e.target.value)} required />
                </div>
              </div>

              <div style={{ border: "1px solid #cbd5e1", borderRadius: "6px", padding: "0.75rem", marginBottom: "0.75rem" }}>
                <strong>Tier 2: {t1Max || 10} to {tierType === "2" ? "Above" : (t2Max || 15)} L/kL</strong>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.5rem", marginTop: "0.25rem" }}>
                  {tierType === "2" ? (
                    <input type="text" className="form-input" value="Above" disabled />
                  ) : (
                    <input type="number" className="form-input" placeholder="To (e.g. 15)" value={t2Max} onChange={(e) => setT2Max(e.target.value)} required />
                  )}
                  <input type="number" step="0.01" className="form-input" placeholder="Rate (₹/unit)" value={t2Price} onChange={(e) => setT2Price(e.target.value)} required />
                </div>
              </div>

              {tierType === "3" && (
                <div style={{ border: "1px solid #cbd5e1", borderRadius: "6px", padding: "0.75rem", marginBottom: "0.75rem" }}>
                  <strong>Tier 3: {t2Max || 15} to Above L/kL</strong>
                  <div style={{ marginTop: "0.25rem" }}>
                    <input type="number" step="0.01" className="form-input" placeholder="Rate (₹/unit)" value={t3Price} onChange={(e) => setT3Price(e.target.value)} required />
                  </div>
                </div>
              )}

              <button type="submit" className="btn btn-primary btn-full mt-2">Save Active Tariff Plan</button>
            </form>
          </div>

          <div className="glass-card" style={{ padding: "1.5rem" }}>
            <DataTable columns={columns} data={plans} filename="Tariff_Plans" />
          </div>
        </div>
      </div>
    </AppLayout>
  );
}

export default TariffPlans;
