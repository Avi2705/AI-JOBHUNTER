import React from "react";
import { Navigate } from "react-router-dom";
import { useAppSelector } from "../store/hooks";

interface Props { children: React.ReactNode; }

export default function AdminRoutes({ children }: Props) {
  const { userData, isLoading } = useAppSelector((s) => s.auth);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-screen" data-theme="jobhunter">
        <span className="loading loading-spinner loading-lg text-primary" />
      </div>
    );
  }
  if (!userData)               return <Navigate to="/login"  replace />;
  if (userData.role !== "admin") return <Navigate to="/"    replace />;
  return <>{children}</>;
}
