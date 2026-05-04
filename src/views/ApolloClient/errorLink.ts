import { onError } from "@apollo/client/link/error";

export const errorLink = onError(({ graphQLErrors, networkError }) => {
  if (graphQLErrors) {
    for (let err of graphQLErrors) {
      // طبع كل error عشان نشوف إيه اللي بيجي
      console.error("GraphQL Error:", err.extensions?.code, err.message);
      alert(`GraphQL Error: ${err.message} (code: ${err.extensions?.code})`);
      // بس امسح لو UNAUTHENTICATED فعلاً
      if (err.extensions?.code === "UNAUTHENTICATED") {
        console.warn("Session expired… redirecting to login");
        sessionStorage.clear();
        document.cookie = "access_token=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/";
        window.location.href = "/#/login";
      }
      
      // لو FORBIDDEN متعملش redirect — بس اطبع
      if (err.extensions?.code === "FORBIDDEN") {
        console.warn("Access denied:", err.message);
        // متعملش حاجة — الـ AppRoute هيتعامل معاه
      }
    }
  }

  if (networkError) {
    console.error("Network error:", networkError);
  }
});