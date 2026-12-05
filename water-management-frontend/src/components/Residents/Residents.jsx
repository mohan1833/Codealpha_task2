import React from "react";
import { FaChartBar, FaFilePdf, FaExclamationTriangle, FaLeaf } from "react-icons/fa";
import "./Residents.css";

function Residents() {
  const residentBenefits = [
    {
      icon: <FaChartBar />,
      title: "Daily & Monthly Consumption Charts",
      desc: "Track daily water consumption patterns, analyze usage trends, and benchmark against community averages."
    },
    {
      icon: <FaFilePdf />,
      title: "Transparent Itemized Billing",
      desc: "No hidden charges! View precise breakdown of individual meter consumption + apportioned common area cost."
    },
    {
      icon: <FaExclamationTriangle />,
      title: "Instant Leak & Spike Alerts",
      desc: "Get notified via dashboard banner and email if continuous flow or flush tank leaks are detected during low-usage hours."
    },
    {
      icon: <FaLeaf />,
      title: "Water Conservation Score",
      desc: "Receive actionable household water-saving tips to reduce consumption tier and lower monthly bills."
    }
  ];

  return (
    <section id="residents" className="residents-section">
      <div className="section-header">
        <span className="section-tag">Resident Experience</span>
        <h2 className="section-title">Complete Water & Billing Transparency</h2>
        <p className="section-subtitle">
          Residents enjoy full insight into personal usage metrics, historical trends, itemized bills, and smart conservation alerts.
        </p>
      </div>

      <div className="residents-grid">
        {residentBenefits.map((b, i) => (
          <div key={i} className="glass-card resident-card">
            <div className="resident-icon-box">{b.icon}</div>
            <h3>{b.title}</h3>
            <p>{b.desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export default Residents;