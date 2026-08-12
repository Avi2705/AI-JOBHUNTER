import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import Navbar from "./components/Navbar";
import AllRoutes from "./Routes/AllRoutes";
import useUpdateUserData from "./hooks/useUpdateUserData";
import { useAppSelector } from "./store/hooks";
import ThemeProvider from "./components/ui/ThemeProvider";

const HIDE_NAVBAR_ROUTES   = ["/login", "/signup"];
const HIDE_NAVBAR_PREFIXES = ["/dashboard"];

function App() {
  const location   = useLocation();
  const updateUser = useUpdateUserData();
  const { isLoading } = useAppSelector((s) => s.auth);

  useEffect(() => {
    updateUser(true);
  }, [updateUser]);

  const hideNavbar =
    HIDE_NAVBAR_PREFIXES.some((p) => location.pathname.startsWith(p)) ||
    HIDE_NAVBAR_ROUTES.includes(location.pathname);

  if (isLoading) {
    return (
      <div
        className="min-h-screen flex items-center justify-center bg-[#FFFFFF] text-[#0F172A]"
        style={{ background: "#FFFFFF" }}
      >
        <div className="flex flex-col items-center gap-5">
          <div className="relative">
            <div className="w-14 h-14 rounded-2xl bg-[#F59E0B] flex items-center justify-center shadow-lg">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <rect x="2" y="7" width="20" height="14" rx="2" ry="2"/>
                <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>
              </svg>
            </div>
            <div className="absolute -inset-1 rounded-2xl bg-[#F59E0B]/20 blur-md -z-10" />
          </div>
          <div className="flex gap-1.5">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="w-2 h-2 rounded-full bg-[#F59E0B]"
                style={{ animation: `pulse 1.2s ease-in-out ${i * 0.2}s infinite` }}
              />
            ))}
          </div>
        </div>
        <style>{`
          @keyframes pulse {
            0%, 100% { opacity: 0.3; transform: scale(0.85); }
            50%       { opacity: 1;   transform: scale(1.15); }
          }
        `}</style>
      </div>
    );
  }

  return (
    <ThemeProvider>
      <div className="font-sans antialiased min-h-screen bg-[#FFFFFF] text-[#0F172A]" style={{ background: "#FFFFFF" }}>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: "#1E293B",
              color: "#FFFFFF",
              border: "1px solid rgba(245,158,11,0.3)",
              borderRadius: "12px",
              fontSize: "0.875rem",
              fontWeight: "500",
              boxShadow: "0 8px 32px rgba(0,0,0,0.4)",
            },
            success: { iconTheme: { primary: "#F59E0B", secondary: "#0F172A" } },
            error:   { iconTheme: { primary: "#EF4444", secondary: "#0F172A" } },
          }}
        />
        {!hideNavbar && <Navbar />}
        <AllRoutes />
      </div>
    </ThemeProvider>
  );
}

export default App;
