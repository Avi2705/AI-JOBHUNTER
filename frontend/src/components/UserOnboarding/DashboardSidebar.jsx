import {
  HomeIcon,
  UserPlusIcon,
  ShieldCheckIcon,
  ChatBubbleBottomCenterIcon,
} from "@heroicons/react/24/outline";

import { NavLink, Link, useNavigate } from "react-router-dom";
import logo from "../assets/media/JobHunter.png";
import { useDispatch, useSelector } from "react-redux";
import { userService } from "../../services/userService";
import { logout } from "../../store/authSlice";
// ✅ Removed: useUpdateUserData — auth is already fetched once in App.tsx
// ✅ Removed: useEffect calling updateUser() — caused duplicate API call on every dashboard navigation

const sidebarLinks = [
  { name: "Dashboard",    href: "/dashboard/home",         icon: HomeIcon                   },
  { name: "Applications", href: "/dashboard/applications",  icon: UserPlusIcon               },
  { name: "Shortlisted",  href: "/dashboard/shortedlisted", icon: ShieldCheckIcon            },
  { name: "Messages",     href: "/dashboard/messages",      icon: ChatBubbleBottomCenterIcon },
];

function DashboardSidebar() {
  // Read from Redux — already populated by App.tsx on mount
  const { userData } = useSelector((store) => store.auth);
  const dispatch     = useDispatch();
  const navigate     = useNavigate();

  const handleLogout = async () => {
    try {
      await userService.logout();
    } catch {
      // logout endpoint failed — clear local state anyway
    }
    dispatch(logout());
    navigate("/");
  };

  return (
    <div className="sticky top-0 flex h-screen w-full flex-col justify-between border-r border-gray-200 bg-white px-1 py-5 xl:py-12 xl:px-2">

      {/* Logo */}
      <div className="px-3 py-0 text-center xl:text-left">
        <Link to="/" className="flex items-center font-semibold text-xl text-gray-800">
          <img src={logo} className="w-10 rounded-lg mr-3" alt="JobHunter Logo" />
          <span className="hidden xl:block text-gray-700">/ jobhunter</span>
        </Link>
      </div>

      {/* Nav links */}
      <div className="mt-8 h-full">
        <div className="flex flex-col items-center gap-3 p-1 xl:items-stretch xl:px-3">
          {sidebarLinks.map((item) => (
            <NavLink to={item.href} key={item.name} className="group">
              {({ isActive }) => (
                <span
                  className={`flex items-center gap-3 rounded-md px-3 py-2 transition-all ${
                    isActive ? "bg-gray-100" : "group-hover:bg-gray-50"
                  }`}
                >
                  <item.icon
                    className={`h-5 stroke-2 ${
                      isActive
                        ? "stroke-blue-700"
                        : "stroke-gray-500 group-hover:stroke-blue-700"
                    }`}
                  />
                  <span
                    className={`hidden text-base font-semibold xl:block ${
                      isActive
                        ? "text-gray-900"
                        : "text-gray-500 group-hover:text-gray-900"
                    }`}
                  >
                    {item.name}
                  </span>
                </span>
              )}
            </NavLink>
          ))}
        </div>
      </div>

      {/* User info + logout — desktop */}
      <div className="hidden items-center gap-3 px-3 xl:flex">
        <div className="h-10 w-10 rounded-full overflow-hidden border shrink-0">
          <img
            src={userData?.userProfile?.companyLogo}
            alt={userData?.userProfile?.companyName ?? "Company"}
          />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex justify-between items-center gap-2">
            <span className="text-sm font-semibold text-gray-700 truncate">
              {userData?.userProfile?.companyName}
            </span>
            <button
              onClick={handleLogout}
              className="text-xs font-medium text-gray-500 hover:text-red-600 bg-gray-100 hover:bg-red-50 px-2 py-1 rounded-full transition shrink-0"
            >
              Logout
            </button>
          </div>
          <span className="mt-0.5 block text-xs text-gray-400 truncate">
            {userData?.username}
          </span>
        </div>
      </div>

      {/* Mobile logout icon */}
      <div className="xl:hidden flex justify-center p-1">
        <button
          onClick={handleLogout}
          className="flex items-center justify-center w-10 h-10 rounded-full hover:bg-red-50 transition"
          aria-label="Logout"
        >
          <i className="fa-solid fa-right-from-bracket text-gray-500 hover:text-red-500" />
        </button>
      </div>

    </div>
  );
}

export default DashboardSidebar;
