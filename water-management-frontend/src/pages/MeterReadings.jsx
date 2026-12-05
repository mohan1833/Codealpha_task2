import React, { useState, useEffect } from "react";
import AppLayout from "../components/Common/AppLayout";
import DataTable from "../components/Common/DataTable";
import { FaTint, FaPlus } from "react-icons/fa";
import { meterReadingAPI, waterMeterAPI } from "../services/api";
import { useAuth } from "../services/AuthContext";
import toast from "react-hot-toast";

function MeterReadings() {
  const [readings, setReadings] = useState([]);
  const [waterMeters, setWaterMeters] = useState([]);
  const [selectedMeterId, setSelectedMeterId] = useState("");
  const [prevVal, setPrevVal] = useState("");
  const [currVal, setCurrVal] = useState("");

  const { user } = useAuth();

  useEffect(() => {
    fetchData();
  }, [user]);

  const fetchData = async () => {
    try {
      const [rData, mData] = await Promise.all([
        meterReadingAPI.getAll(),
        waterMeterAPI.getAll()
      ]);
      const rawList = Array.isArray(rData) ? rData : [];
      setReadings(rawList);
      if (Array.isArray(mData)) setWaterMeters(mData);
    } catch (err) {
      setReadings([]);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!selectedMeterId) {
      toast.error("Please select a Water Meter");
      return;
    }

    const prev = Number(prevVal);
    const curr = Number(currVal);

    if (isNaN(prev) || prev < 0 || isNaN(curr) || curr < 0) {
      toast.error("Reading values cannot be negative");
      return;
    }
    if (curr < prev) {
      toast.error("Current reading cannot be less than previous reading");
      return;
    }

    try {
      const selectedMeter = waterMeters.find(m => String(m.id) === String(selectedMeterId));
      if (!selectedMeter) {
        toast.error("Invalid water meter selected");
        return;
      }

      await meterReadingAPI.create({
        waterMeter: { id: selectedMeter.id, meterNumber: selectedMeter.meterNumber },
        previousReading: prev,
        currentReading: curr,
        communityName: user?.communityName || selectedMeter.communityName || "",
        month: new Date().toLocaleString("default", { month: "long" }),
        year: new Date().getFullYear(),
        readingDate: new Date().toISOString().substring(0, 10)
      });

      toast.success(`Meter Reading for ${selectedMeter.meterNumber} Logged Successfully!`);
      setPrevVal("");
      setCurrVal("");
      setSelectedMeterId("");
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || "Failed to log meter reading");
    }
  };

  const columns = [
    { label: "Meter Serial #", key: "waterMeter", render: (v) => <strong>{v?.meterNumber || "WM"}</strong> },
    { label: "Resident", key: "waterMeter", render: (v) => v?.residentName || (v?.residence ? v.residence.ownerName : "Resident") },
    { label: "Previous Reading", key: "previousReading", render: (v) => `${v || 0} kL` },
    { label: "Current Reading", key: "currentReading", render: (v) => `${v || 0} kL` },
    { label: "Consumption", key: "unitsConsumed", render: (v, row) => <span className="badge badge-info">{v ?? Math.max(0, (row?.currentReading || 0) - (row?.previousReading || 0))} kL</span> },
    { label: "Reading Date", key: "readingDate" }
  ];

  return (
    <AppLayout>
      <div className="meter-page-container">
        <div className="dashboard-top-bar glass-card mb-4">
          <div className="top-title">
            <div className="role-icon-box blue">
              <FaTint />
            </div>
            <div>
              <h2>Household Meter Readings Telemetry</h2>
              <p>Log and review monthly water meter consumption logs across apartment units</p>
            </div>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 2fr", gap: "1.5rem" }}>
          <div className="glass-card" style={{ padding: "1.5rem" }}>
            <h3><FaPlus /> Log Meter Reading</h3>
            <form onSubmit={handleCreate} className="mt-3">
              <div className="form-group">
                <label>Select Registered Water Meter</label>
                <select
                  className="form-select"
                  value={selectedMeterId}
                  onChange={(e) => {
                    const selId = e.target.value;
                    setSelectedMeterId(selId);
                    const selectedMeter = waterMeters.find((m) => String(m.id) === String(selId));
                    if (selectedMeter) {
                      const lastVal = selectedMeter.currentReading ?? selectedMeter.previousReading ?? 0;
                      setPrevVal(lastVal);
                    }
                  }}
                  required
                >
                  <option value="">-- Select Water Meter --</option>
                  {waterMeters.map((m, idx) => (
                    <option key={idx} value={m.id}>
                      Meter #{m.meterNumber} - {m.residentName || (m.residence ? m.residence.ownerName : "Resident")}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Previous Reading (kL)</label>
                <input type="number" className="form-input" value={prevVal} onChange={(e) => setPrevVal(e.target.value)} required />
              </div>
              <div className="form-group">
                <label>Current Reading (kL)</label>
                <input type="number" className="form-input" value={currVal} onChange={(e) => setCurrVal(e.target.value)} required />
              </div>
              <button type="submit" className="btn btn-primary btn-full mt-2">Save Meter Reading</button>
            </form>
          </div>

          <div className="glass-card" style={{ padding: "1.5rem" }}>
            <DataTable columns={columns} data={readings} filename="Meter_Readings" />
          </div>
        </div>
      </div>
    </AppLayout>
  );
}

export default MeterReadings;
