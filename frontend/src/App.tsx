import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import Navbar from "./components/Navbar";
import AllRoutes from "./Routes/AllRoutes";
import useUpdateUserData from "./hooks/useUpdateUserData";
import { useAppSelector } from "./store/hooks";

const HIDE_NAVBAR_ROUTES = ["/login", "/signup"];
const HIDE_NAVBAR_PREFIXES = ["/dashboard"];

function App() {
  const location = useLocation();
  const updateUser = useUpdateUserData();
  const { isLoading } = useAppSelector((s) => s.auth);

  useEffect(() => {
    updateUser();
  }, [updateUser]);

  const hideNavbar =
    HIDE_NAVBAR_PREFIXES.some((p) => location.pathname.startsWith(p)) ||
    HIDE_NAVBAR_ROUTES.includes(location.pathname);

  if (isLoading) {
    return (
      <div
        data-theme="jobhunter"
        className="min-h-screen bg-base-200 flex items-center justify-center"
      >
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center">
            <i className="fa-solid fa-briefcase text-white text-xl" />
          </div>
          <span className="loading loading-dots loading-md text-primary" />
        </div>
      </div>
    );
  }

  return (
    <div data-theme="jobhunter" className="font-sans antialiased min-h-screen bg-base-200">
      {!hideNavbar && <Navbar />}
      <AllRoutes />
    </div>
  );
}

export default App;
