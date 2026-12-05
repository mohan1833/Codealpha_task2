import React from "react";
import { FaLayerGroup, FaBalanceScale, FaExclamationTriangle, FaFileInvoiceDollar } from "react-icons/fa";
import "./About.css";

function About() {
  const problemPillars = [
    {
      icon: <FaLayerGroup className="pillar-icon" />,
      title: "Configurable Tiered Tariffs",
      description: "Fair consumption-based billing with slab rates (e.g. 0-10kL base, 10-20kL standard, 20kL+ heavy rate) encouraging water conservation across households."
    },
    {
      icon: <FaBalanceScale className="pillar-icon" />,
      title: "Shared-Area Cost Apportionment",
      description: "Automatically apportions common area water usage (lobby cleaning, swimming pool, gardens) fairly by apartment square footage or unit count."
    },
    {
      icon: <FaExclamationTriangle className="pillar-icon" />,
      title: "Real-Time Anomaly & Leak Detection",
      description: "Flags abnormal continuous midnight usage spikes or uncharacteristic usage jumps as potential flush tank or pipe leaks before bills spike."
    },
    {
      icon: <FaFileInvoiceDollar className="pillar-icon" />,
      title: "Transparent PDF Invoices & Email Alerts",
      description: "Generates itemized PDF invoices for every flat with clear breakdown of metered usage vs. shared cost, sent directly via automated email."
    }
  ];

  return (
    <section id="about" className="about-section">
      <div className="section-header">
        <span className="section-tag">Platform Overview</span>
        <h2 className="section-title">Solving the Urban Residential Water Crisis</h2>
        <p className="section-subtitle">
          Apartment communities face growing water scarcity and unmanaged expenditure. Our system provides an integrated Spring Boot + React solution for complete transparency.
        </p>
      </div>

      <div className="about-grid">
        {problemPillars.map((item, index) => (
          <div key={index} className="glass-card about-card">
            <div className="pillar-icon-wrapper">{item.icon}</div>
            <h3>{item.title}</h3>
            <p>{item.description}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export default About;