import React, { useState, useEffect, useRef } from "react";
import { useMutation } from "@apollo/client";
import { CHANGE_PASSWORD } from "./utils/CHANGEPASSWORDQueries";
import { parseJwt } from "./utils/jwt";
 
const ChangePassword: React.FC = () => {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
 
  // دالة تسجيل الخروج
  const logout = () => {
    // 🧹 امسح التوكن
    localStorage.removeItem("token");
    localStorage.removeItem("role");

    // 🧹 امسح الكوكي بتاعة اليوزر
    const cookies = document.cookie.split(";");
    for (let i = 0; i < cookies.length; i++) {
      const cookie = cookies[i];
      const eqPos = cookie.indexOf("=");
      const name = eqPos > -1 ? cookie.substr(0, eqPos).trim() : cookie.trim();
      document.cookie = name + "=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/";
    }

    // 🧹 امسح الصلاحيات من Zustand فورًا
 
    // 🔄 رجّع المستخدم لصفحة الدخول
    window.location.href = "/#/login";
  };

  // تنظيف الـ timeout عند إلغاء المكون
  
  function getCookie(name: string): string | null {
    const match = document.cookie.match(new RegExp(`(^| )${name}=([^;]+)`));
    return match ? decodeURIComponent(match[2]) : null;
  }

  const token = getCookie("access_token") || localStorage.getItem("token");
  if (!token) {
    console.error("🚨 No access token found");
    return null;
  }

  const cleanToken = token.startsWith("Bearer ") ? token.replace("Bearer ", "") : token;
  const decodedToken = parseJwt(cleanToken);
  const branchId = decodedToken?.branchId ? parseInt(decodedToken.branchId) : null;

  const userId: number | null = decodedToken?.userId
    ? Number(decodedToken.userId)
    : null;

  if (!userId) {
    throw new Error("Invalid token: userId not found");
  }

  const [changePassword, { loading }] = useMutation(CHANGE_PASSWORD);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (newPassword !== confirmPassword) {
      setError("كلمتا المرور غير متطابقتين");
      return;
    }

    try {
      await changePassword({
        variables: {
          userId,
          currentPassword,
          newPassword,
        },
      });

      setSuccess("تم تغيير كلمة المرور بنجاح. سيتم تسجيل خروجك تلقائيًا خلال 3 ثوانٍ...");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");

  

    } catch (err: any) {
      setError(err.message || "حدث خطأ");
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <div style={styles.header}>
          <h2 style={styles.title}>تغيير كلمة المرور</h2>
          <p style={styles.subtitle}>قم بتحديث كلمة المرور الخاصة بحسابك</p>
        </div>

        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.inputGroup}>
            <label style={styles.label}>كلمة المرور الحالية</label>
            <div style={styles.inputWrapper}>
              <input
                type="password"
                placeholder="أدخل كلمة المرور الحالية"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                style={styles.input}
                required
              />
              <span style={styles.icon}>🔒</span>
            </div>
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.label}>كلمة المرور الجديدة</label>
            <div style={styles.inputWrapper}>
              <input
                type="password"
                placeholder="أدخل كلمة المرور الجديدة"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                style={styles.input}
                required
              />
              <span style={styles.icon}>🔐</span>
            </div>
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.label}>تأكيد كلمة المرور الجديدة</label>
            <div style={styles.inputWrapper}>
              <input
                type="password"
                placeholder="أعد إدخال كلمة المرور الجديدة"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                style={styles.input}
                required
              />
              <span style={styles.icon}>✅</span>
            </div>
          </div>

          {error && (
            <div style={styles.alertError}>
              <span style={styles.alertIcon}>⚠️</span>
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div style={styles.alertSuccess}>
              <span style={styles.alertIcon}>⏳</span>
              <span>{success}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            style={{
              ...styles.submitButton,
              ...(loading ? styles.buttonDisabled : {})
            }}
          >
            {loading ? (
              <>
                <span style={styles.spinner}></span>
                جارٍ التحديث...
              </>
            ) : (
              "تغيير كلمة المرور"
            )}
          </button>
        </form>

        <div style={styles.footer}>
          <p style={styles.footerText}>
            تأكد من استخدام كلمة مرور قوية تحتوي على أحرف وأرقام ورموز
          </p>
          <p style={styles.footerNote}>
            ملاحظة: سيتم تسجيل خروجك تلقائيًا بعد تغيير كلمة المرور
          </p>
        </div>
      </div>
    </div>
  );
};

const styles = {
  container: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: '100vh',
    backgroundColor: '#f5f7fa',
    padding: '20px',
    fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
    direction: 'rtl' as const,
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: '16px',
    boxShadow: '0 8px 30px rgba(0, 0, 0, 0.08)',
    padding: '40px',
    width: '100%',
    maxWidth: '480px',
    border: '1px solid #eef2f7',
  },
  header: {
    textAlign: 'center' as const,
    marginBottom: '32px',
  },
  title: {
    color: '#2d3748',
    fontSize: '28px',
    fontWeight: '700',
    marginBottom: '8px',
    marginTop: '0',
  },
  subtitle: {
    color: '#718096',
    fontSize: '16px',
    margin: '0',
  },
  form: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '24px',
  },
  inputGroup: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '8px',
  },
  label: {
    color: '#4a5568',
    fontSize: '14px',
    fontWeight: '600',
    marginBottom: '4px',
  },
  inputWrapper: {
    position: 'relative' as const,
  },
  input: {
    width: '100%',
    padding: '14px 45px 14px 14px',
    borderRadius: '10px',
    border: '2px solid #e2e8f0',
    fontSize: '16px',
    transition: 'all 0.3s ease',
    boxSizing: 'border-box' as const,
    outline: 'none',
    backgroundColor: '#f8fafc',
    ':focus': {
      borderColor: '#4299e1',
      backgroundColor: '#ffffff',
      boxShadow: '0 0 0 3px rgba(66, 153, 225, 0.15)',
    },
  },
  icon: {
    position: 'absolute' as const,
    left: '15px',
    top: '50%',
    transform: 'translateY(-50%)',
    fontSize: '18px',
    color: '#a0aec0',
  },
  alertError: {
    backgroundColor: '#fff5f5',
    border: '1px solid #fed7d7',
    color: '#c53030',
    padding: '14px',
    borderRadius: '10px',
    fontSize: '14px',
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
  },
  alertSuccess: {
    backgroundColor: '#e6fffa',
    border: '1px solid #81e6d9',
    color: '#234e52',
    padding: '14px',
    borderRadius: '10px',
    fontSize: '14px',
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
  },
  alertIcon: {
    fontSize: '18px',
  },
  submitButton: {
    backgroundColor: '#4299e1',
    color: 'white',
    border: 'none',
    padding: '16px',
    borderRadius: '10px',
    fontSize: '16px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    gap: '10px',
    marginTop: '10px',
    ':hover:not(:disabled)': {
      backgroundColor: '#3182ce',
      transform: 'translateY(-2px)',
      boxShadow: '0 4px 12px rgba(66, 153, 225, 0.3)',
    },
  },
  buttonDisabled: {
    backgroundColor: '#a0aec0',
    cursor: 'not-allowed',
    ':hover': {
      transform: 'none',
      boxShadow: 'none',
    },
  },
  spinner: {
    width: '18px',
    height: '18px',
    border: '3px solid rgba(255, 255, 255, 0.3)',
    borderTopColor: 'white',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite',
  },
  footer: {
    marginTop: '32px',
    paddingTop: '20px',
    borderTop: '1px solid #e2e8f0',
    textAlign: 'center' as const,
  },
  footerText: {
    color: '#718096',
    fontSize: '14px',
    margin: '0 0 8px 0',
    lineHeight: '1.6',
  },
  footerNote: {
    color: '#dd6b20',
    fontSize: '13px',
    fontWeight: '600',
    margin: '0',
    lineHeight: '1.6',
    backgroundColor: '#fffaf0',
    padding: '8px 12px',
    borderRadius: '6px',
    border: '1px solid #feebc8',
  },
};

// Add CSS animation for spinner
const styleSheet = document.createElement("style");
styleSheet.innerHTML = `
  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
`;
document.head.appendChild(styleSheet);

export default ChangePassword;
