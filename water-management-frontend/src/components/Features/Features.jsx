import React, { useState } from "react";
import { FaTruckLoading, FaSlidersH, FaBuilding, FaUserPlus, FaFilePdf, FaExclamationCircle } from "react-icons/fa";
import "./Features.css";

function Features() {
  const [activeTab, setActiveTab] = useState(0);

  const featureDetails = [
    {
      id: "tariff",
      icon: <FaSlidersH />,
      title: "Configurable Tariff Engine",
      badge: "Backend Calculation",
      description: "Define baseline consumption thresholds and multiplier rates. Automatically penalizes excessive water waste while rewarding eco-conscious households.",
      highlights: ["Multi-tier consumption slabs", "Custom currency & unit rates", "Automatic bill calculation"]
    },
    {
      id: "apportionment",
      icon: <FaBuilding />,
      title: "Shared Area Apportionment",
      description: "Fairly divide common pool, lobby, garden, and fire-hydrant usage costs among residents by flat size (sq ft) or equal unit division.",
      highlights: ["Equal vs Sq.Ft apportionment", "Zero-dispute transparency", "Integrated into final invoice"]
    },
    {
      id: "anomaly",
      icon: <FaExclamationCircle />,
      title: "Anomaly Spike Detection",
      description: "Algorithmic monitoring flags sudden midnight spikes or continuous uncharacteristic flows to prevent massive water loss and huge surprise bills.",
      highlights: ["24/7 continuous log audit", "Instant visual dashboard warning", "Email alert notification"]
    },
    {
      id: "bulk",
      icon: <FaTruckLoading />,
      title: "Bulk Water Purchase Tracker",
      description: "Log water tanker deliveries and municipal bulk supply bills to cross-verify physical meter readings against total community intake.",
      highlights: ["Tanker vs Municipal tracking", "Cost per Kiloliter comparison", "Monthly supply auditing"]
    },
    {
      id: "invitation",
      icon: <FaUserPlus />,
      title: "Resident Invitation Workflow",
      description: "Community Admins send encrypted access keys to flat owners to self-register into their respective apartment units.",
      highlights: ["Unique invitation code generation", "Unit-to-resident linking", "Registration status tracking"]
    },
    {
      id: "pdf",
      icon: <FaFilePdf />,
      title: "Downloadable PDF Invoices",
      description: "Generate itemized monthly invoices with one click. Download high-resolution PDFs with complete usage logs and payment breakdown.",
      highlights: ["One-click PDF generation", "Itemized cost breakdown", "Automated email delivery"]
    }
  ];

  return (
    <section id="features" className="features-section">
      <div className="section-header">
        <span className="section-tag">Powerful Features</span>
        <h2 className="section-title">Designed for Admins & Residents Alike</h2>
        <p className="section-subtitle">
          Everything you need to automate apartment water monitoring, cost calculation, and community management.
        </p>
      </div>

      <div className="features-container">
        {/* Sidebar Nav Tabs */}
        <div className="features-tabs">
          {featureDetails.map((feat, index) => (
            <button
              key={feat.id}
              className={`feature-tab-btn ${activeTab === index ? "active" : ""}`}
              onClick={() => setActiveTab(index)}
            >
              <div className="tab-icon">{feat.icon}</div>
              <span>{feat.title}</span>
            </button>
          ))}
        </div>

        {/* Feature Detail Showcase Card */}
        <div className="glass-card feature-display-card">
          <div className="display-header">
            <div className="display-icon-box">{featureDetails[activeTab].icon}</div>
            <div>
              <h3>{featureDetails[activeTab].title}</h3>
              <span className="badge badge-info">{featureDetails[activeTab].badge || "Active Module"}</span>
            </div>
          </div>

          <p className="display-description">{featureDetails[activeTab].description}</p>

          <div className="display-highlights">
            <h4>Key Capabilities:</h4>
            <ul>
              {featureDetails[activeTab].highlights.map((h, i) => (
                <li key={i}>✓ {h}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Features;