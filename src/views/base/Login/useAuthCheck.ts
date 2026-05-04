 
 
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "./auth/AuthContext";

const getCookie = (name: string): string | null => {
  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  if (parts.length === 2) return parts.pop()?.split(";").shift() || null;
  return null;
};

const clearSession = () => {
  localStorage.clear();
  // امسح الكوكيز القابلة للمسح من الفرونت (مش HttpOnly)
  document.cookie = "user_data=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/";
  document.cookie = "access_token=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/";
};

export const useAuthCheck = () => {
  const navigate = useNavigate();
   const [authData, setAuthData] = useState<{ userID: number; branchId: number } | false>(false);

  useEffect(() => {
    // ✅ تحقق من التوكن الأساسي
    const accessToken = getCookie("access_token");
    if (!accessToken) {
      console.error("No access_token cookie found");
      clearSession();
       navigate("/login");
      return;
    }

    // ✅ جلب بيانات اليوزر من user_data cookie
    const userDataCookie = getCookie("user_data");
    if (!userDataCookie) {
      console.error("No user_data cookie found");
      clearSession();
       navigate("/login");
      return;
    }

    let userData;
    try {
      userData = JSON.parse(decodeURIComponent(userDataCookie));
    } catch (err) {
      console.error("Failed to parse user_data cookie:", err);
      clearSession();
       navigate("/login");
      return;
    }

    const branchId = userData.branchID ?? userData.BranchID ?? 0;
    const userID = userData.userID ?? userData.UserID;

    if (!userID) {
      console.error("No userID in user_data cookie");
      clearSession();
      navigate("/login");
      return;
    }

    console.log("✅ Auth Check Passed:", { userID, branchID: branchId });
    setAuthData({ userID, branchId });

  }, [navigate]);

  return authData;
};