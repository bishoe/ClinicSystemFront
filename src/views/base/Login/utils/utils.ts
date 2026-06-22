// utils/auth.ts أو فوق الكومبوننت مباشرة
interface TokenPayload {
  sub: string;
  branchId: string;
  roleId: string;
  [key: string]: any;
}

function getCookie(name: string): string | null {
  const match = document.cookie.match(new RegExp(`(^| )${name}=([^;]+)`));
  return match ? decodeURIComponent(match[2]) : null;
}

function decodeToken(): TokenPayload | null {
  const token = getCookie("token"); // ⚠️ غيّر "token" لاسم الكوكي الفعلي عندك
  if (!token) return null;
  try {
    const payload = token.split(".")[1];
    return JSON.parse(atob(payload));
  } catch {
    return null;
  }
}

// branchId فـ التوكين ممكن يكون "" أو "0" أو رقم — هنا بنطبّعه
export function getUserBranchId(): number {
  const payload = decodeToken();
  if (!payload || !payload.branchId) return 0; // لو فاضي، اعتبره admin
  const n = parseInt(payload.branchId, 10);
  return isNaN(n) ? 0 : n;
}

export function isAdminUser(): boolean {
  return getUserBranchId() === 0;
}