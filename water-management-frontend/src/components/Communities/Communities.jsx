import React from "react";
import { Link } from "react-router-dom";
import { FaUserShield, FaUserCheck, FaPaperPlane, FaHome, FaArrowRight } from "react-icons/fa";
import "./Communities.css";

function Communities() {
  const workflowSteps = [
    {
      step: "01",
      icon: <FaUserShield />,
      title: "1. Community Registration",
      desc: "Community Admin registers apartment details (Community Name, Unit Count, Contact Info). Status set to PENDING."
    },
    {
      step: "02",
      icon: <FaUserCheck />,
      title: "2. Super Admin Approval",
      desc: "Pre-registered Super Admin verifies community details in Super Admin Dashboard and approves or rejects request."
    },
    {
      step: "03",
      icon: <FaPaperPlane />,
      title: "3. Send Resident Invitations",
      desc: "Approved Community Admin logs in, configures water tariffs, and sends registration invitations & access codes to residents."
    },
    {
      step: "04",
      icon: <FaHome />,
      title: "4. Resident Access & Dashboard",
      desc: "Residents register using their unique access code to access live daily usage charts, itemized bills, and leak alerts."
    }
  ];

  return (
    <section id="communities" className="communities-section">
      <div className="section-header">
        <span className="section-tag">Role Architecture & Onboarding</span>
        <h2 className="section-title">How Community Approval & Access Works</h2>
        <p className="section-subtitle">
          Multi-level role management ensuring secure onboarding for Super Admins, Community Admins, and Apartment Residents.
        </p>
      </div>

      <div className="workflow-grid">
        {workflowSteps.map((s, index) => (
          <div key={index} className="glass-card workflow-card">
            <div className="step-number">{s.step}</div>
            <div className="workflow-icon">{s.icon}</div>
            <h3>{s.title}</h3>
            <p>{s.desc}</p>
          </div>
        ))}
      </div>

      <div className="community-cta-box glass-card">
        <div>
          <h3>Are you an Apartment Association Admin?</h3>
          <p>Register your community today. Request is instantly dispatched to Super Admin for fast track approval.</p>
        </div>
        <Link to="/register" className="btn btn-primary">
          Register Your Community <FaArrowRight />
        </Link>
      </div>
    </section>
  );
}

export default Communities;