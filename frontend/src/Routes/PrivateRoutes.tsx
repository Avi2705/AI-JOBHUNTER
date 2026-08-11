import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAppSelector } from "../store/hooks";

interface Props {
  children: React.ReactNode;
  /** If set, only users with this role can access. Others are redirected. */
  role?: "jobSeeker" | "employer" | "admin";
  /** Where to redirect unauthorized role (default: "/") */
  fallback?: string;
}

export default function PrivateRoutes({ children, role, fallback = "/" }: Props) {
  const { userData, isLoading } = useAppSelector((s) => s.auth);
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-screen" data-theme="jobhunter">
        <span className="loading loading-spinner loading-lg text-primary" />
      </div>
    );
  }

  // Not logged in → go to login while preserving the original destination
  if (!userData) return <Navigate to="/login" replace state={{ from: location }} />;

  // Logged in but wrong role → redirect to fallback
  if (role && userData.role !== role) {
    // Give a helpful redirect: employer → dashboard, jobSeeker → jobs
    const redirect =
      fallback !== "/"
        ? fallback
        : userData.role === "employer"
        ? "/dashboard/home"
        : "/jobs";
    return <Navigate to={redirect} replace />;
  }

  return <>{children}</>;
}
