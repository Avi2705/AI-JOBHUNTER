import React, { useEffect } from "react";
import { Navigate } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import { setLoading } from "../store/authSlice";

interface Props {
  children: React.ReactNode;
  /** If set, only users with this role can access. Others are redirected. */
  role?: "jobSeeker" | "employer" | "admin";
  /** Where to redirect unauthorized role (default: "/") */
  fallback?: string;
}

export default function PrivateRoutes({ children, role, fallback = "/" }: Props) {
  const { userData, isLoading } = useAppSelector((s) => s.auth);
  const dispatch = useAppDispatch();

  useEffect(() => {
    const id = setTimeout(() => { if (isLoading) dispatch(setLoading(false)); }, 500);
    return () => clearTimeout(id);
  }, [isLoading, dispatch]);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-screen" data-theme="jobhunter">
        <span className="loading loading-spinner loading-lg text-primary" />
      </div>
    );
  }

  // Not logged in → go to login
  if (!userData) return <Navigate to="/login" replace />;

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
