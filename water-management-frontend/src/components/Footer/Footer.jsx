import React from "react";
import { FaTint } from "react-icons/fa";
import "./Footer.css";

function Footer() {
  return (
    <footer className="footer-section">
      <div className="footer-container">
        <div className="footer-brand">
          <div className="logo">
            <div className="logo-icon-wrapper">
              <FaTint className="logo-icon" />
            </div>
          </div>
          <p>Full-stack Java Spring Boot & React.js Residential Water Monitoring & Billing Platform.</p>
        </div>

        <div className="footer-links">
          <div className="footer-col">
            <h4>Quick Navigation</h4>
            <ul>
              <li><a href="#home">Home</a></li>
              <li><a href="#about">About System</a></li>
              <li><a href="#features">Features</a></li>
              <li><a href="#communities">Communities</a></li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Dashboards</h4>
            <ul>
              <li><a href="#preview">Super Admin</a></li>
              <li><a href="#preview">Community Admin</a></li>
              <li><a href="#preview">Residence Panel</a></li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>System Architecture</h4>
            <ul>
              <li>Spring Boot REST API</li>
              <li>PostgreSQL / H2 DB</li>
              <li>React.js Vite Frontend</li>
              <li>Tiered Tariff Engine</li>
            </ul>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <p>© {new Date().getFullYear()} Water Management Platform. Built for Apartment Communities & Water Conservation.</p>
      </div>
    </footer>
  );
}

export default Footer;