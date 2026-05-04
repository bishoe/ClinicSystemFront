import { Cookies } from "react-cookie";
import { usePermissionStore } from "../permissions/stores/permissionStore";


export const logout = () => {
  const cookies = new Cookies();

  // 🧹 امسح التوكن
  localStorage.removeItem("token");
  localStorage.removeItem("role");

  // 🧹 امسح الكوكي بتاعة اليوزر
  cookies.remove("user_data", { path: "/" });

  // 🧹 امسح الصلاحيات من Zustand فورًا
  usePermissionStore.getState().clearPermissions();

  // 🔄 رجّع المستخدم لصفحة الدخول
  window.location.href = "/#/login";
};
