import React, { useState } from "react";
import { FaShieldAlt, FaTimes, FaCheckCircle, FaLock, FaCreditCard } from "react-icons/fa";
import { paymentAPI } from "../../services/api";
import { loadRazorpayScript } from "../../utils/razorpay";
import toast from "react-hot-toast";
import "./PaymentGatewayModal.css";

function PaymentGatewayModal({ isOpen, bill, onClose, onSuccess, user }) {
  const [loading, setLoading] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(null);

  if (!isOpen || !bill) return null;

  const billId = bill.id;
  const amount = Number(bill.totalAmount || bill.amount || 0);
  const billNo = bill.billNumber || bill.invoiceNumber || `BILL-${billId}`;

  const handlePayNow = async () => {
    if (!billId) {
      toast.error("Invalid bill selection.");
      return;
    }

    setLoading(true);
    const toastId = toast.loading("Initializing Razorpay Secure Order...");

    try {
      // 1. Load Razorpay CDN Checkout Script
      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded || !window.Razorpay) {
        toast.error("Failed to load Razorpay SDK. Please check your internet connection.", { id: toastId });
        setLoading(false);
        return;
      }

      // 2. Call backend to create REAL Razorpay Order
      const orderData = await paymentAPI.createOrder(billId);
      toast.dismiss(toastId);

      // 3. Configure Official Razorpay Standard Checkout Options
      const options = {
        key: orderData.razorpayKeyId,
        amount: orderData.amount,
        currency: orderData.currency || "INR",
        name: "WaterFlow Management System",
        description: `Water Invoice #${orderData.billNumber || billNo}`,
        order_id: orderData.razorpayOrderId,
        prefill: {
          email: user?.email || orderData.residentEmail || "",
          contact: user?.phone || ""
        },
        theme: {
          color: "#0284c7"
        },
        handler: async function (response) {
          const verifyToast = toast.loading("Verifying payment signature with backend server...");
          try {
            const verifyRes = await paymentAPI.verifyPayment({
              razorpayPaymentId: response.razorpay_payment_id,
              razorpayOrderId: response.razorpay_order_id,
              razorpaySignature: response.razorpay_signature
            });

            toast.success("Payment verified successfully & receipt emailed!", { id: verifyToast });
            setPaymentSuccess(verifyRes);

            setTimeout(() => {
              setLoading(false);
              onSuccess && onSuccess();
              onClose();
              setPaymentSuccess(null);
            }, 2500);
          } catch (err) {
            setLoading(false);
            toast.error(
              err.response?.data?.message || "Server signature verification failed. Bill was not marked as paid.",
              { id: verifyToast }
            );
          }
        },
        modal: {
          ondismiss: function () {
            setLoading(false);
            toast.error("Razorpay checkout was cancelled.");
          }
        }
      };

      // 4. Open Razorpay Official Standard Checkout UI
      const rzp = new window.Razorpay(options);

      rzp.on("payment.failed", function (response) {
        setLoading(false);
        toast.error(response.error?.description || "Payment failed. Please try again.");
      });

      rzp.open();
    } catch (err) {
      setLoading(false);
      toast.error(
        err.response?.data?.message || err.message || "Unable to create Razorpay payment order.",
        { id: toastId }
      );
    }
  };

  return (
    <div className="modal-backdrop">
      <div className="payment-modal-card glass-card" style={{ maxWidth: "500px", margin: "auto" }}>
        {/* MODAL HEADER */}
        <div className="payment-modal-header">
          <div className="header-title-box">
            <FaShieldAlt className="secure-icon" />
            <div>
              <h3>Razorpay Standard Checkout</h3>
              <p>Official 256-Bit SSL Encrypted Payment Portal</p>
            </div>
          </div>
          <button className="close-modal-btn" onClick={onClose} disabled={loading}>
            <FaTimes />
          </button>
        </div>

        {/* SUCCESS RECEIPT SCREEN */}
        {paymentSuccess ? (
          <div className="payment-success-screen" style={{ textAlign: "center", padding: "1.5rem" }}>
            <FaCheckCircle className="success-check-icon" style={{ fontSize: "3rem", color: "#16a34a", marginBottom: "1rem" }} />
            <h2>Payment Verified & Captured!</h2>
            <p className="amount-paid" style={{ fontSize: "1.5rem", fontWeight: "700", color: "#0284c7", margin: "0.5rem 0" }}>₹ {amount.toFixed(2)} Paid</p>
            <div className="txn-details-box" style={{ background: "#f8fafc", padding: "1rem", borderRadius: "8px", border: "1px solid #e2e8f0", textAlign: "left", fontSize: "0.9rem", margin: "1rem 0" }}>
              <div><span>Payment ID:</span> <strong>{paymentSuccess.razorpayPaymentId || paymentSuccess.transactionId}</strong></div>
              <div><span>Order ID:</span> <strong>{paymentSuccess.razorpayOrderId || "N/A"}</strong></div>
              <div><span>Bill Reference:</span> <strong>{billNo}</strong></div>
              <div><span>Status:</span> <strong style={{ color: "#16a34a" }}>CAPTURED / PAID</strong></div>
            </div>
            <p className="redirect-note" style={{ fontSize: "0.85rem", color: "#64748b" }}>Receipt delivered to your email. Refreshing dashboard...</p>
          </div>
        ) : (
          <div className="payment-modal-body" style={{ padding: "1.5rem" }}>
            {/* BILL SUMMARY BOX */}
            <div style={{ background: "#f8fafc", padding: "1.25rem", borderRadius: "12px", border: "1px solid #e2e8f0", marginBottom: "1.5rem" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.75rem", borderBottom: "1px dashed #cbd5e1", paddingBottom: "0.5rem" }}>
                <span style={{ fontSize: "0.9rem", color: "#64748b" }}>Invoice Number</span>
                <strong style={{ fontSize: "1rem", color: "#0f172a" }}>{billNo}</strong>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem", fontSize: "0.85rem", marginBottom: "0.75rem" }}>
                <div>
                  <span style={{ color: "#64748b" }}>Meter No:</span>
                  <div style={{ fontWeight: "600", color: "#1e293b" }}>{bill.meterNumber || "ASSIGNED METER"}</div>
                </div>
                <div>
                  <span style={{ color: "#64748b" }}>Consumption:</span>
                  <div style={{ fontWeight: "600", color: "#1e293b" }}>{bill.unitsConsumed || bill.meteredUnits || 0} kL</div>
                </div>
                <div>
                  <span style={{ color: "#64748b" }}>Bill Date:</span>
                  <div style={{ fontWeight: "600", color: "#1e293b" }}>{bill.billDate || bill.issueDate || "Current Cycle"}</div>
                </div>
                <div>
                  <span style={{ color: "#64748b" }}>Due Date:</span>
                  <div style={{ fontWeight: "600", color: "#1e293b" }}>{bill.dueDate || "N/A"}</div>
                </div>
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: "rgba(2, 132, 199, 0.08)", padding: "0.85rem 1rem", borderRadius: "8px", border: "1px solid rgba(2, 132, 199, 0.2)" }}>
                <span style={{ fontWeight: "600", color: "#0369a1" }}>Total Amount Due</span>
                <span style={{ fontSize: "1.3rem", fontWeight: "700", color: "#0284c7" }}>₹ {amount.toFixed(2)}</span>
              </div>
            </div>

            <div style={{ marginBottom: "1.5rem", fontSize: "0.85rem", color: "#64748b", display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <FaLock style={{ color: "#16a34a" }} />
              <span>Clicking Pay Now launches Official Razorpay SSL Encrypted Payment Portal (Test Mode).</span>
            </div>

            <button
              className="btn btn-primary"
              style={{
                width: "100%",
                padding: "0.85rem",
                fontSize: "1rem",
                fontWeight: "600",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "0.5rem",
                background: "linear-gradient(135deg, #0284c7 0%, #0369a1 100%)",
                border: "none",
                borderRadius: "8px",
                color: "#ffffff",
                cursor: loading ? "not-allowed" : "pointer"
              }}
              onClick={handlePayNow}
              disabled={loading}
            >
              <FaCreditCard /> {loading ? "Opening Razorpay..." : `Pay ₹ ${amount.toFixed(2)} with Razorpay`}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default PaymentGatewayModal;
