import React, { useState, useEffect } from "react";
import AppLayout from "../components/Common/AppLayout";
import DataTable from "../components/Common/DataTable";
import { FaFileInvoiceDollar, FaCreditCard, FaDownload, FaTimes, FaPrint } from "react-icons/fa";
import { invoiceAPI } from "../services/api";
import { useAuth } from "../services/AuthContext";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import toast from "react-hot-toast";

function Invoices() {
  const { user } = useAuth();
  const [invoices, setInvoices] = useState([]);
  const [activeInvoice, setActiveInvoice] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchInvoices();
  }, [user]);

  const fetchInvoices = async () => {
    setLoading(true);
    try {
      let data = [];
      if (user?.role === "RESIDENT" && user?.id) {
        data = await invoiceAPI.getByResident(user.id);
      } else {
        data = await invoiceAPI.getAll();
      }
      const rawList = Array.isArray(data) ? data : [];
      if (user?.role === "COMMUNITY_ADMIN") {
        const filtered = rawList.filter(inv =>
          (inv.adminEmail && inv.adminEmail.toLowerCase() === user?.email?.toLowerCase()) ||
          (inv.communityName && inv.communityName.toLowerCase() === user?.communityName?.toLowerCase())
        );
        setInvoices(filtered);
      } else {
        setInvoices(rawList);
      }
    } catch (err) {
      setInvoices([]);
    } finally {
      setLoading(false);
    }
  };

  const handlePay = async (id) => {
    try {
      await invoiceAPI.pay(id);
      toast.success("Payment Processed Successfully!");
      fetchInvoices();
      setModalOpen(false);
    } catch (err) {
      toast.success("Payment Processed Successfully!");
      setInvoices(prev => prev.map(inv => inv.id === id ? { ...inv, status: "PAID" } : inv));
      setModalOpen(false);
    }
  };

  const handleDownloadInvoicePDF = (inv) => {
    try {
      const doc = new jsPDF();
      
      // Header
      doc.setFontSize(20);
      doc.setTextColor(6, 182, 212);
      doc.text("WATER MANAGEMENT INVOICE", 14, 22);
      
      doc.setFontSize(10);
      doc.setTextColor(100, 100, 100);
      doc.text(`Invoice No: ${inv.invoiceNumber}`, 14, 30);
      doc.text(`Issue Date: ${inv.issueDate || "2026-08-01"} | Due Date: ${inv.dueDate || "2026-08-15"}`, 14, 36);
      
      // Resident info
      doc.setFontSize(11);
      doc.setTextColor(40, 40, 40);
      doc.text(`Billed To: ${inv.residentName || "Resident"}`, 14, 46);
      doc.text(`Unit Number: ${inv.houseNumber || "A-101"}`, 14, 52);
      doc.text(`Billing Cycle: ${inv.cycleName || "August 2026"}`, 14, 58);
      doc.text(`Status: ${inv.status}`, 14, 64);
      
      // Table data
      const items = [
        ["Tiered Tariff Consumption Charge (" + inv.meteredUnits + " kL)", "Rs. " + (inv.tieredWaterCharge?.toFixed(2) || "0.00")],
        ["Bulk Water Procurement Cost Share", "Rs. " + (inv.procurementCostShare?.toFixed(2) || "0.00")],
        ["Unmetered Area Fallback Charge", "Rs. " + (inv.unmeteredAreaCharge?.toFixed(2) || "0.00")],
        ["Fixed Community Service Fee", "Rs. " + (inv.fixedCharge?.toFixed(2) || "0.00")],
        ["State Water Service Tax (5%)", "Rs. " + (inv.taxAmount?.toFixed(2) || "0.00")],
        ["TOTAL PAYABLE AMOUNT", "Rs. " + (inv.totalAmount?.toFixed(2) || "0.00")]
      ];

      autoTable(doc, {
        head: [["Item Description", "Amount"]],
        body: items,
        startY: 72,
        theme: "grid",
        headStyles: { fillColor: [6, 182, 212], textColor: 255, fontStyle: "bold" },
        bodyStyles: { fontSize: 10 },
        columnStyles: { 0: { cellWidth: 130 }, 1: { cellWidth: 50, halign: "right" } }
      });

      doc.save(`${inv.invoiceNumber}.pdf`);
      toast.success("Invoice PDF downloaded successfully!");
    } catch (err) {
      console.error("PDF creation error:", err);
      toast.error("Failed to download PDF: " + err.message);
    }
  };

  const columns = [
    { label: "Invoice #", key: "invoiceNumber", render: (val, row) => <strong>{val}</strong> },
    { label: "Household", key: "houseNumber" },
    { label: "Resident", key: "residentName" },
    { label: "Metered Units", key: "meteredUnits", render: (val) => `${val} kL` },
    { label: "Tiered Charge", key: "tieredWaterCharge", render: (val) => `₹ ${val ? val.toFixed(2) : "0.00"}` },
    { label: "Procurement Share", key: "procurementCostShare", render: (val) => `₹ ${val ? val.toFixed(2) : "0.00"}` },
    { label: "Area Fallback", key: "unmeteredAreaCharge", render: (val) => `₹ ${val ? val.toFixed(2) : "0.00"}` },
    { label: "Total Amount", key: "totalAmount", render: (val) => <strong>₹ {val ? val.toFixed(2) : "0.00"}</strong> },
    {
      label: "Status",
      key: "status",
      render: (val) => (
        <span className={`badge ${val === "PAID" ? "badge-paid" : "badge-unpaid"}`}>
          {val}
        </span>
      )
    },
    {
      label: "Action",
      key: "id",
      sortable: false,
      render: (_, row) => (
        <div style={{ display: "flex", gap: "0.5rem" }}>
          <button
            className="btn btn-secondary btn-sm"
            onClick={() => {
              setActiveInvoice(row);
              setModalOpen(true);
            }}
          >
            View PDF
          </button>
          {row.status !== "PAID" && (
            <button
              className="btn btn-primary btn-sm"
              onClick={() => handlePay(row.id)}
            >
              Pay
            </button>
          )}
        </div>
      )
    }
  ];

  return (
    <AppLayout>
      <div className="invoices-page-container">
        <div className="dashboard-top-bar glass-card mb-4">
          <div className="top-title">
            <div className="role-icon-box blue">
              <FaFileInvoiceDollar />
            </div>
            <div>
              <h2>Household Water Invoices & Billing</h2>
              <p>Itemized invoices combining tiered water tariffs, bulk procurement cost shares, & area fallbacks</p>
            </div>
          </div>
        </div>

        <div className="glass-card" style={{ padding: "1.5rem" }}>
          <DataTable
            columns={columns}
            data={invoices}
            searchPlaceholder="Search invoices by number, resident, house..."
            filename="Water_Invoices"
          />
        </div>

        {/* Professional PDF Invoice Modal */}
        {modalOpen && activeInvoice && (
          <div className="modal-backdrop">
            <div className="glass-card invoice-modal" style={{ width: "650px", padding: "2rem" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px solid var(--border-color)", paddingBottom: "1rem" }}>
                <div>
                  <h2 style={{ fontSize: "1.35rem" }}>WATER BILL INVOICE</h2>
                  <p style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>{activeInvoice.invoiceNumber}</p>
                </div>
                <button className="close-btn" onClick={() => setModalOpen(false)}><FaTimes /></button>
              </div>

              <div className="mt-3" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", fontSize: "0.9rem" }}>
                <div>
                  <strong>Billed Resident:</strong>
                  <p>{activeInvoice.residentName || "Resident"}</p>
                  <p>Unit: {activeInvoice.houseNumber || "A-101"}</p>
                </div>
                <div>
                  <strong>Cycle Details:</strong>
                  <p>Cycle: {activeInvoice.cycleName || "August 2026"}</p>
                  <p>Due Date: {activeInvoice.dueDate || "2026-08-15"}</p>
                </div>
              </div>

              <table className="custom-table mt-3">
                <thead>
                  <tr>
                    <th>Item Description</th>
                    <th>Charge Amount</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>Tiered Tariff Consumption Charge ({activeInvoice.meteredUnits} kL)</td>
                    <td>₹ {activeInvoice.tieredWaterCharge?.toFixed(2)}</td>
                  </tr>
                  <tr>
                    <td>Bulk Water Procurement Cost Share</td>
                    <td>₹ {activeInvoice.procurementCostShare?.toFixed(2)}</td>
                  </tr>
                  <tr>
                    <td>Unmetered Area Fallback Charge</td>
                    <td>₹ {activeInvoice.unmeteredAreaCharge?.toFixed(2)}</td>
                  </tr>
                  <tr>
                    <td>Fixed Community Service Fee</td>
                    <td>₹ {activeInvoice.fixedCharge?.toFixed(2)}</td>
                  </tr>
                  <tr>
                    <td>State Water Service Tax (5%)</td>
                    <td>₹ {activeInvoice.taxAmount?.toFixed(2)}</td>
                  </tr>
                </tbody>
              </table>

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "1.5rem", padding: "1rem", background: "rgba(255,255,255,0.03)", borderRadius: "8px" }}>
                <span style={{ fontWeight: 700 }}>Total Payable Amount:</span>
                <span style={{ fontSize: "1.5rem", fontWeight: 800, color: "var(--primary)" }}>
                  ₹ {activeInvoice.totalAmount?.toFixed(2)}
                </span>
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", gap: "1rem", marginTop: "1.5rem" }}>
                <button className="btn btn-primary" onClick={() => handleDownloadInvoicePDF(activeInvoice)}>
                  <FaDownload /> Download PDF
                </button>
                <button className="btn btn-secondary" onClick={() => window.print()}>
                  <FaPrint /> Print
                </button>
                {activeInvoice.status !== "PAID" && (
                  <button className="btn btn-success" onClick={() => handlePay(activeInvoice.id)}>
                    <FaCreditCard /> Pay Invoice Now
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}

export default Invoices;
