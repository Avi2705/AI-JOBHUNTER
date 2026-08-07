import React from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { useAppSelector } from "../store/hooks";
import DashboardSidebar from "../components/UserOnboarding/DashboardSidebar";
import Dashboard        from "../components/CompanyDashboard/Dashboard";
import Applications     from "../components/CompanyDashboard/Applications";
import Shortlisted      from "../components/CompanyDashboard/Shortlisted";
import JobPosting       from "./JobPosting";

export default function CompanyDashboard() {
  const { userData } = useAppSelector((s) => s.auth);
  if (userData?.role !== "employer") return <Navigate to="/" replace />;

  return (
    <div className="flex min-h-screen">
      <aside className="max-w-[64px] xl:w-full xl:max-w-[280px]">
        <DashboardSidebar />
      </aside>
      <div className="flex-1 overflow-auto">
        <Routes>
          <Route path="/home"          element={<Dashboard />} />
          <Route path="/applications"  element={<Applications />} />
          <Route path="/shortedlisted" element={<Shortlisted />} />
          <Route path="/post-job"      element={<JobPosting />} />
          <Route path="/messages"      element={
            <div className="flex flex-col items-center justify-center h-full py-20 text-gray-400">
              <i className="fa-regular fa-comment-dots text-5xl mb-4" />
              <p className="text-lg font-medium">Messages coming soon</p>
            </div>
          } />
        </Routes>
      </div>
    </div>
  );
}
