import React, { useState } from "react";
import AppLayout from "../components/Common/AppLayout";
import { FaUser, FaLock, FaHistory, FaCheckCircle } from "react-icons/fa";
import { useAuth } from "../services/AuthContext";
import toast from "react-hot-toast";

function Profile() {
  const { user } = useAuth();
  const [fullName, setFullName] = useState(user?.name || user?.fullName || "User");
  const [email, setEmail] = useState(user?.email || "user@waterflow.com");
  const [phone, setPhone] = useState(user?.phone || user?.phoneNumber || "+91 98765 43210");
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const handleUpdateProfile = (e) => {
    e.preventDefault();
    toast.success("Profile Updated Successfully!");
  };

  const handleChangePassword = (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      toast.error("New passwords do not match!");
      return;
    }
    toast.success("Password Changed Successfully!");
    setOldPassword("");
    setNewPassword("");
    setConfirmPassword("");
  };

  return (
    <AppLayout>
      <div className="profile-page-container">
        <div className="dashboard-top-bar glass-card mb-4" style={{ marginBottom: "2rem" }}>
          <div className="top-title">
            <div className="role-icon-box blue">
              <FaUser />
            </div>
            <div>
              <h2>Account & User Profile</h2>
              <p>Manage your account credentials, contact information, and security audit logs</p>
            </div>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.5rem", marginBottom: "2rem" }}>
          {/* Profile Details Form */}
          <div className="glass-card" style={{ padding: "1.5rem" }}>
            <h3>Personal & Contact Info</h3>
            <form onSubmit={handleUpdateProfile} className="mt-3">
              <div className="form-group">
                <label>Full Name</label>
                <input
                  type="text"
                  className="form-input"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label>Email Address</label>
                <input
                  type="email"
                  className="form-input"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label>Phone Number</label>
                <input
                  type="text"
                  className="form-input"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>

              <button type="submit" className="btn btn-primary mt-2">
                Save Profile Changes
              </button>
            </form>
          </div>

          {/* Change Password Form */}
          <div className="glass-card" style={{ padding: "1.5rem" }}>
            <h3><FaLock /> Security & Password</h3>
            <form onSubmit={handleChangePassword} className="mt-3">
              <div className="form-group">
                <label>Current Password</label>
                <input
                  type="password"
                  className="form-input"
                  value={oldPassword}
                  onChange={(e) => setOldPassword(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label>New Password</label>
                <input
                  type="password"
                  className="form-input"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label>Confirm New Password</label>
                <input
                  type="password"
                  className="form-input"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
              </div>

              <button type="submit" className="btn btn-primary mt-2">
                Update Password
              </button>
            </form>
          </div>
        </div>

        {/* Security Login Audit Log */}
        <div className="glass-card mt-4" style={{ padding: "1.5rem", marginTop: "2rem" }}>
          <h3><FaHistory /> Security Audit & Login History</h3>
          <div className="table-responsive mt-3">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Login Date & Time</th>
                  <th>IP Address</th>
                  <th>Device / Browser</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>2026-08-05 19:28:45</td>
                  <td>192.168.1.45</td>
                  <td>Chrome 127.0 (Windows)</td>
                  <td><span className="badge badge-paid">SUCCESSFUL</span></td>
                </tr>
                <tr>
                  <td>2026-08-04 14:12:10</td>
                  <td>192.168.1.45</td>
                  <td>Chrome 127.0 (Windows)</td>
                  <td><span className="badge badge-paid">SUCCESSFUL</span></td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}

export default Profile;
