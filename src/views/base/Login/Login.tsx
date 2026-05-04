 
import React, { useState } from "react";
import { useMutation } from "@apollo/client";
import { useNavigate } from "react-router-dom";
import { useAuth } from "./auth/AuthContext";
import { LOGIN_MUTATION } from "./Loginquery";
 
export const LoginPage: React.FC = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

const [doLogin, { loading, error }] = useMutation(LOGIN_MUTATION, {
onCompleted: (data) => {
  const { user } = data.login;
  // ← شيلنا permissions من هنا، هتتجيب أوتوماتيك من الـ AuthContext
  login({
    userID:     user.userId,
    username:   user.username,
    email:      user.email,
    fullName:   user.fullName,
    branchId:   user.branchId ?? null,
    employeeId: user.employeeId ?? null,
    roleId:     user.RoleId ?? null,
  });
  navigate("/dashboard");
}, 
  onError: (err) => {
    console.error("login error:", err);
  }
});


  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !password) return;
    doLogin({ variables: { username, password } });
  };

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center bg-light">
      <div className="card shadow-sm" style={{ width: "100%", maxWidth: 420 }}>
        <div className="card-body p-4">

          {/* Header */}
          <div className="text-center mb-4">
            <div className="mb-3">
              <i className="fas fa-clinic-medical fa-2x text-primary" />
            </div>
            <h4 className="fw-bold mb-1">نظام العيادة</h4>
            <p className="text-muted small">تسجيل الدخول إلى حسابك</p>
          </div>

          {/* Error */}
          {error && (
            <div className="alert alert-danger d-flex align-items-center gap-2 py-2 small">
              <i className="fas fa-exclamation-circle" />
              <span>اسم المستخدم أو كلمة المرور غير صحيحة</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label className="form-label fw-medium small">اسم المستخدم</label>
              <div className="input-group">
                <span className="input-group-text">
                  <i className="fas fa-user text-muted" />
                </span>
                <input
                  type="text"
                  className="form-control"
                  placeholder="أدخل اسم المستخدم"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  autoComplete="username"
                  disabled={loading}
                  dir="ltr"
                />
              </div>
            </div>

            <div className="mb-4">
              <label className="form-label fw-medium small">كلمة المرور</label>
              <div className="input-group">
                <span className="input-group-text">
                  <i className="fas fa-lock text-muted" />
                </span>
                <input
                  type={showPass ? "text" : "password"}
                  className="form-control"
                  placeholder="أدخل كلمة المرور"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  disabled={loading}
                  dir="ltr"
                />
                <button
                  type="button"
                  className="input-group-text btn btn-outline-secondary"
                  onClick={() => setShowPass(!showPass)}
                  tabIndex={-1}
                >
                  <i className={`fas fa-${showPass ? "eye-slash" : "eye"} text-muted`} />
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary w-100"
              disabled={loading || !username || !password}
            >
              {loading ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2" />
                  جاري تسجيل الدخول...
                </>
              ) : (
                <>
                  <i className="fas fa-sign-in-alt me-2" />
                  تسجيل الدخول
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};