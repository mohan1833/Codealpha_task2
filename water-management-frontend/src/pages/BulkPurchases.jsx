import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import AppLayout from "../components/Common/AppLayout";
import DataTable from "../components/Common/DataTable";
import { FaTruckLoading, FaPlus, FaCloudUploadAlt, FaDownload, FaFilePdf, FaFileDownload } from "react-icons/fa";
import { bulkPurchaseAPI } from "../services/api";
import { useAuth } from "../services/AuthContext";
import toast from "react-hot-toast";

function BulkPurchases() {
  const [purchases, setPurchases] = useState([]);
  const [vendorName, setVendorName] = useState("");
  const [purchaseDate, setPurchaseDate] = useState(new Date().toISOString().substring(0, 10));
  const [quantityLitres, setQuantityLitres] = useState("");
  const [totalCost, setTotalCost] = useState("");
  const [invoiceNumber, setInvoiceNumber] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("PENDING");
  const [paymentMethod, setPaymentMethod] = useState("Bank Transfer");
  const [notes, setNotes] = useState("");
  const [showModal, setShowModal] = useState(false);

  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchPurchases();
  }, [user]);

  const fetchPurchases = async () => {
    try {
      const data = await bulkPurchaseAPI.getAll();
      const rawList = Array.isArray(data) ? data : [];
      if (user?.role === "SUPER_ADMIN") {
        setPurchases(rawList);
      } else {
        const filtered = rawList.filter(p =>
          !user?.communityName ||
          !p.communityName ||
          p.communityName.toLowerCase() === user.communityName.toLowerCase()
        );
        setPurchases(filtered.length > 0 ? filtered : rawList);
      }
    } catch (err) {
      setPurchases([]);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    const qty = Number(quantityLitres || 0);
    const total = Number(totalCost || 0);
    if (qty <= 0) {
      toast.error("Quantity Purchased must be greater than 0");
      return;
    }
    if (total < 0) {
      toast.error("Total Cost cannot be negative");
      return;
    }
    try {
      await bulkPurchaseAPI.create({
        vendorName,
        quantityLitres: qty,
        totalCost: total,
        purchaseDate: purchaseDate || new Date().toISOString().substring(0, 10),
        invoiceNumber: invoiceNumber || `BULK-${String(Date.now()).slice(-4)}`,
        paymentStatus: paymentStatus || "PENDING",
        paymentMethod: paymentMethod || "Bank Transfer",
        remarks: notes || "",
        communityName: user?.communityName || ""
      });
      toast.success("Bulk Water Purchase Logged Successfully!");
      setVendorName("");
      setQuantityLitres("");
      setTotalCost("");
      setInvoiceNumber("");
      setPaymentStatus("PENDING");
      setPaymentMethod("Bank Transfer");
      setNotes("");
      setShowModal(false);
      fetchPurchases();
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || "Failed to record bulk water purchase");
    }
  };

  const handleDownloadCsvTemplate = () => {
    const csvContent =
      "Flat/Household ID,Previous Reading,Current Reading,Reading Date,Billing Cycle\n" +
      "101,12000,20000,2026-08-26,August 2026\n" +
      "102,15000,20000,2026-08-26,August 2026\n" +
      "103,10000,20000,2026-08-26,August 2026\n";

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "Water_Consumption_Template.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Consumption CSV Template downloaded!");
  };

  const handleExportPurchaseReportCsv = (purchaseToExport = null) => {
    const list = purchaseToExport ? [purchaseToExport] : purchases;
    if (list.length === 0) {
      toast.error("No purchase records available to export");
      return;
    }
    let csv = "Supplier/Vendor Name,Quantity (Litres),Rate/Litre,Total Amount,Invoice #,Purchase Date,Payment Status,Payment Method\n";
    list.forEach(p => {
      const qty = Number(p.quantityLitres) || 0;
      const total = Number(p.totalCost) || 0;
      const rate = qty > 0 ? (total / qty).toFixed(4) : "0.0000";
      csv += `"${p.vendorName || ''}",${qty},${rate},${total},"${p.invoiceNumber || ''}","${p.purchaseDate || ''}","${p.paymentStatus || 'PENDING'}","${p.paymentMethod || 'Bank Transfer'}"\n`;
    });
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    const fname = purchaseToExport ? `Purchase_${purchaseToExport.invoiceNumber || 'Record'}.csv` : `Bulk_Water_Purchase_Report.csv`;
    link.setAttribute("download", fname);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success(`Exported ${list.length} purchase record(s) as CSV!`);
  };

  const handleExportPurchaseReportPdf = (purchaseToExport = null) => {
    const list = purchaseToExport ? [purchaseToExport] : purchases;
    if (list.length === 0) {
      toast.error("No purchase records available to export");
      return;
    }
    let htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Bulk Water Purchase Report</title>
        <style>
          body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; padding: 25px; color: #1e293b; }
          h2 { color: #0B5ED7; margin-bottom: 4px; }
          p { color: #64748b; font-size: 13px; margin-top: 0; }
          table { width: 100%; border-collapse: collapse; margin-top: 15px; }
          th, td { border: 1px solid #cbd5e1; padding: 8px 12px; text-align: left; font-size: 12px; }
          th { background-color: #0B5ED7; color: white; }
          tr:nth-child(even) { background-color: #f8fafc; }
          .badge { padding: 3px 8px; border-radius: 4px; font-weight: 600; font-size: 11px; display: inline-block; }
          .paid { background: #dcfce7; color: #15803d; }
          .pending { background: #fef3c7; color: #b45309; }
          .partial { background: #e0f2fe; color: #0369a1; }
        </style>
      </head>
      <body>
        <h2>Bulk Water Purchase Report</h2>
        <p>Generated: ${new Date().toLocaleString()} | Total Records: ${list.length}</p>
        <table>
          <thead>
            <tr>
              <th>Invoice #</th>
              <th>Supplier / Vendor</th>
              <th>Quantity (L)</th>
              <th>Rate / Litre</th>
              <th>Total Cost (₹)</th>
              <th>Purchase Date</th>
              <th>Payment Status</th>
              <th>Payment Method</th>
            </tr>
          </thead>
          <tbody>
    `;
    list.forEach(p => {
      const qty = Number(p.quantityLitres) || 0;
      const total = Number(p.totalCost) || 0;
      const rate = qty > 0 ? (total / qty).toFixed(4) : "0.0000";
      const statusClass = (p.paymentStatus === 'PAID') ? 'paid' : (p.paymentStatus === 'PARTIALLY PAID') ? 'partial' : 'pending';
      htmlContent += `
        <tr>
          <td><strong>${p.invoiceNumber || 'BULK-001'}</strong></td>
          <td>${p.vendorName}</td>
          <td>${qty.toLocaleString()} L</td>
          <td>₹${rate}</td>
          <td><strong>₹${total.toLocaleString()}</strong></td>
          <td>${p.purchaseDate}</td>
          <td><span class="badge ${statusClass}">${p.paymentStatus || 'PENDING'}</span></td>
          <td>${p.paymentMethod || 'Bank Transfer'}</td>
        </tr>
      `;
    });
    htmlContent += `
          </tbody>
        </table>
      </body>
      </html>
    `;
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(htmlContent);
      printWindow.document.close();
      printWindow.focus();
      setTimeout(() => {
        printWindow.print();
      }, 300);
      toast.success(`Exporting ${list.length} purchase record(s) as PDF...`);
    } else {
      const blob = new Blob([htmlContent], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      const fname = purchaseToExport ? `Purchase_${purchaseToExport.invoiceNumber || 'Record'}.pdf` : `Bulk_Water_Purchase_Report.pdf`;
      link.setAttribute("download", fname);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast.success(`Exported ${list.length} purchase record(s) as PDF!`);
    }
  };

  const totalLitres = purchases.reduce((sum, p) => sum + (Number(p.quantityLitres) || 0), 0);
  const totalCostSum = purchases.reduce((sum, p) => sum + (Number(p.totalCost) || 0), 0);

  const columns = [
    { label: "Invoice #", key: "invoiceNumber", render: (v) => <code>{v || "BULK-001"}</code> },
    { label: "Supplier / Vendor", key: "vendorName", render: (v) => <strong>{v}</strong> },
    { label: "Quantity (Litres)", key: "quantityLitres", render: (v) => `${(v || 0).toLocaleString()} L` },
    { label: "Rate / Litre", key: "costPerKL", render: (v, row) => <strong style={{ color: "#0B5ED7" }}>₹{((row.totalCost || 0) / (row.quantityLitres || 1)).toFixed(4)}/L</strong> },
    { label: "Total Amount", key: "totalCost", render: (v) => <strong style={{ color: "#16A34A" }}>₹{(v || 0).toLocaleString()}</strong> },
    { label: "Purchase Date", key: "purchaseDate" },
    {
      label: "Payment Status", key: "paymentStatus", render: (v, row) => {
        const st = row.paymentStatus || 'PENDING';
        const cls = st === 'PAID' ? 'badge-success' : st === 'PARTIALLY PAID' ? 'badge-info' : 'badge-warning';
        return <span className={`status-badge ${cls}`}>{st}</span>;
      }
    },
    { label: "Payment Method", key: "paymentMethod", render: (v, row) => <span className="status-badge badge-neutral">{row.paymentMethod || 'Bank Transfer'}</span> },
    {
      label: "Action (This Purchase)", key: "action", render: (v, row) => (
        <div style={{ display: "flex", gap: "0.35rem" }}>
          <button className="action-btn action-btn-primary action-btn-sm" onClick={() => handleExportPurchaseReportCsv(row)} title="Export CSV for this purchase only">
            Export CSV
          </button>
          <button className="action-btn action-btn-secondary action-btn-sm" onClick={() => handleExportPurchaseReportPdf(row)} title="Export PDF for this purchase only">
            Export PDF
          </button>
        </div>
      )
    }
  ];

  return (
    <AppLayout>
      <div className="bulk-page-container">
        <div className="dashboard-top-bar glass-card mb-4">
          <div className="top-title">
            <div className="role-icon-box blue">
              <FaTruckLoading />
            </div>
            <div>
              <h2>Bulk Water Purchase Management</h2>
              <p>Log and review bulk water procurement from external suppliers for community distribution</p>
            </div>
          </div>
          <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
            <button className="action-btn action-btn-primary" onClick={() => setShowModal(true)}>
              <FaPlus /> + Record Bulk Purchase
            </button>
            <button className="action-btn action-btn-secondary" onClick={() => navigate("/dashboard/community-admin?tab=csv-upload")}>
              <FaCloudUploadAlt /> Upload Consumption CSV
            </button>
            <button className="action-btn action-btn-secondary" onClick={handleDownloadCsvTemplate}>
              <FaFileDownload /> Download CSV Template
            </button>
            <button className="action-btn action-btn-emerald" onClick={() => handleExportPurchaseReportCsv()}>
              <FaDownload /> Export Purchase Report (CSV)
            </button>
            <button className="action-btn action-btn-emerald" onClick={() => handleExportPurchaseReportPdf()}>
              <FaFilePdf /> Export Purchase Report (PDF)
            </button>
          </div>
        </div>

        {/* METRIC CARDS GRID */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "1rem", marginBottom: "1.5rem" }}>
          <div className="glass-card" style={{ padding: "1.25rem", borderLeft: "4px solid #0B5ED7" }}>
            <span style={{ fontSize: "0.8rem", color: "#64748b", fontWeight: "600", textTransform: "uppercase" }}>Total Bulk Water</span>
            <h3 style={{ margin: "0.4rem 0 0", color: "#0B5ED7", fontSize: "1.5rem" }}>{totalLitres.toLocaleString()} L</h3>
          </div>
          <div className="glass-card" style={{ padding: "1.25rem", borderLeft: "4px solid #16A34A" }}>
            <span style={{ fontSize: "0.8rem", color: "#64748b", fontWeight: "600", textTransform: "uppercase" }}>Total Amount Spent</span>
            <h3 style={{ margin: "0.4rem 0 0", color: "#16A34A", fontSize: "1.5rem" }}>₹{totalCostSum.toLocaleString()}</h3>
          </div>
          <div className="glass-card" style={{ padding: "1.25rem", borderLeft: "4px solid #06B6D4" }}>
            <span style={{ fontSize: "0.8rem", color: "#64748b", fontWeight: "600", textTransform: "uppercase" }}>Current Billing Cycle</span>
            <h3 style={{ margin: "0.4rem 0 0", color: "#06B6D4", fontSize: "1.2rem" }}>August 2026</h3>
          </div>
          <div className="glass-card" style={{ padding: "1.25rem", borderLeft: "4px solid #8b5cf6" }}>
            <span style={{ fontSize: "0.8rem", color: "#64748b", fontWeight: "600", textTransform: "uppercase" }}>Total Records</span>
            <h3 style={{ margin: "0.4rem 0 0", color: "#8b5cf6", fontSize: "1.5rem" }}>{purchases.length} Records</h3>
          </div>
          <div className="glass-card" style={{ padding: "1.25rem", borderLeft: "4px solid #f59e0b" }}>
            <span style={{ fontSize: "0.8rem", color: "#64748b", fontWeight: "600", textTransform: "uppercase" }}>Last Purchase Date</span>
            <h3 style={{ margin: "0.4rem 0 0", color: "#f59e0b", fontSize: "1.1rem" }}>
              {purchases.length > 0 ? purchases[0].purchaseDate : new Date().toISOString().substring(0, 10)}
            </h3>
          </div>
          <div className="glass-card" style={{ padding: "1.25rem", borderLeft: "4px solid #64748b" }}>
            <span style={{ fontSize: "0.8rem", color: "#64748b", fontWeight: "600", textTransform: "uppercase" }}>Supplier Account Status</span>
            <p style={{ margin: "0.4rem 0 0", fontWeight: "700", color: "#0f172a", fontSize: "0.95rem" }}>External Vendor</p>
            <span style={{ fontSize: "0.72rem", color: "#64748b" }}>ℹ️ Non-System User</span>
          </div>
        </div>

        {/* TABLE DISPLAY */}
        <div className="glass-card" style={{ padding: "1.5rem" }}>
          <h3 className="table-title mb-3">Bulk Water Purchase Records</h3>
          <DataTable columns={columns} data={purchases} filename="Bulk_Water_Purchases" />
        </div>

        {/* ADD BULK PURCHASE MODAL */}
        {showModal && (
          <div className="modal-overlay">
            <div className="modal-content" style={{ maxWidth: "550px" }}>
              <div className="modal-header">
                <h3>+ Record Bulk Water Purchase</h3>
                <button className="close-modal-btn" onClick={() => setShowModal(false)}>×</button>
              </div>
              <form onSubmit={handleCreate}>
                <div className="modal-body">
                  <div className="form-group">
                    <label>Supplier / Vendor Name *</label>
                    <input type="text" className="form-control" required placeholder="e.g. Aqua Pure Water Supplies" value={vendorName} onChange={(e) => setVendorName(e.target.value)} />
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
                    <div className="form-group">
                      <label>Purchase Date *</label>
                      <input type="date" className="form-control" required value={purchaseDate} onChange={(e) => setPurchaseDate(e.target.value)} />
                    </div>
                    <div className="form-group">
                      <label>Invoice Number *</label>
                      <input type="text" className="form-control" required placeholder="e.g. BULK-001" value={invoiceNumber} onChange={(e) => setInvoiceNumber(e.target.value)} />
                    </div>
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
                    <div className="form-group">
                      <label>Quantity Purchased (Litres) *</label>
                      <input type="number" min="1" className="form-control" required placeholder="10000" value={quantityLitres} onChange={(e) => setQuantityLitres(e.target.value)} />
                    </div>
                    <div className="form-group">
                      <label>Total Cost (₹) *</label>
                      <input type="number" min="0" step="0.01" className="form-control" required placeholder="4500" value={totalCost} onChange={(e) => setTotalCost(e.target.value)} />
                    </div>
                  </div>

                  {/* CALCULATED RATE PER LITRE */}
                  <div className="form-group" style={{ background: "#eff6ff", border: "1px solid #bfdbfe", padding: "0.85rem", borderRadius: "8px" }}>
                    <label style={{ color: "#1e40af", fontWeight: "700", display: "block", marginBottom: "0.25rem" }}>Calculated Rate per Litre</label>
                    <div style={{ fontSize: "1.15rem", fontWeight: "800", color: "#0B5ED7" }}>
                      ₹{Number(quantityLitres || 0) > 0 ? (Number(totalCost || 0) / Number(quantityLitres)).toFixed(4) : "0.0000"} / Litre
                    </div>
                    <span style={{ fontSize: "0.75rem", color: "#3b82f6" }}>Automatically calculated from Total Cost ÷ Quantity Purchased</span>
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
                    <div className="form-group">
                      <label>Payment Status *</label>
                      <select className="form-control" value={paymentStatus} onChange={(e) => setPaymentStatus(e.target.value)}>
                        <option value="PENDING">PENDING</option>
                        <option value="PAID">PAID</option>
                        <option value="PARTIALLY PAID">PARTIALLY PAID</option>
                      </select>
                    </div>
                    <div className="form-group">
                      <label>Payment Method *</label>
                      <select className="form-control" value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)}>
                        <option value="Bank Transfer">Bank Transfer</option>
                        <option value="Cash">Cash</option>
                        <option value="UPI">UPI</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                  </div>
                  <div className="form-group">
                    <label>Notes / Operational Comments</label>
                    <textarea className="form-control" rows={2} placeholder="Optional notes regarding delivery or payment..." value={notes} onChange={(e) => setNotes(e.target.value)}></textarea>
                  </div>
                </div>
                <div className="modal-footer">
                  <button type="button" className="action-btn action-btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                  <button type="submit" className="action-btn action-btn-primary">Save Bulk Purchase Record</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}

export default BulkPurchases;
