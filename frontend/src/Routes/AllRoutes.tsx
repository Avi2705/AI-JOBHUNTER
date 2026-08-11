import React, { lazy, Suspense } from "react";
import { Routes, Route } from "react-router-dom";
import PrivateRoutes from "./PrivateRoutes";
import AdminRoutes   from "./AdminRoutes";

const Home              = lazy(() => import("../Pages/Home"));
const Login             = lazy(() => import("../components/LoginSignup/Login"));
const Signup            = lazy(() => import("../components/LoginSignup/Signup"));
const JobListing        = lazy(() => import("../Pages/JobListing"));
const JobDetails        = lazy(() => import("../Pages/JobDetails"));
const CompaniesPage     = lazy(() => import("../Pages/CompaniesPage"));
const CompanyDashboard  = lazy(() => import("../Pages/CompanyDashboard"));
const UserProfile       = lazy(() => import("../Pages/UserProfile"));
const JobPosting        = lazy(() => import("../Pages/JobPosting"));
const ApplicantInfo     = lazy(() => import("../Pages/ApplicantInformation"));
const UserOnboarding    = lazy(() => import("../components/LoginSignup/UserOnboaring"));
const CompanyOnboarding = lazy(() => import("../components/LoginSignup/CompanyOnboarding"));
const NotFound          = lazy(() => import("../components/NotFound"));
const SavedJobs         = lazy(() => import("../Pages/SavedJobs"));
const UserPublicProfile = lazy(() => import("../Pages/UserPublicProfile"));
const AdminDashboard    = lazy(() => import("../Pages/AdminDashboard"));
const ResetPassword     = lazy(() => import("../Pages/ResetPassword"));
const ForgotPassword    = lazy(() => import("../Pages/ForgotPassword"));

const Loader = () => (
  <div className="flex justify-center items-center h-screen" data-theme="jobhunter">
    <span className="loading loading-spinner loading-lg text-primary" />
  </div>
);

export default function AllRoutes() {
  return (
    <Suspense fallback={<Loader />}>
      <Routes>
        {/* Public routes */}
        <Route path="/"               element={<Home />} />
        <Route path="/login"          element={<Login />} />
        <Route path="/signup"         element={<Signup />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/jobs"           element={<JobListing />} />
        <Route path="/job/:id"        element={<JobDetails />} />
        <Route path="/companies"      element={<CompaniesPage />} />
        <Route path="/user/:id"       element={<UserPublicProfile />} />

        {/* Onboarding — auth required, no role restriction */}
        <Route path="/user-onboarding"    element={
          <PrivateRoutes role="jobSeeker"><UserOnboarding /></PrivateRoutes>
        } />
        <Route path="/company-onboarding" element={
          <PrivateRoutes role="employer"><CompanyOnboarding /></PrivateRoutes>
        } />

        {/* Employer-only routes */}
        <Route path="/dashboard/*" element={
          <PrivateRoutes role="employer"><CompanyDashboard /></PrivateRoutes>
        } />
        <Route path="/post-new-job" element={
          <PrivateRoutes role="employer"><JobPosting /></PrivateRoutes>
        } />

        {/* Job seeker-only routes */}
        <Route path="/profile" element={
          <PrivateRoutes role="jobSeeker"><UserProfile /></PrivateRoutes>
        } />
        <Route path="/saved-jobs" element={
          <PrivateRoutes role="jobSeeker"><SavedJobs /></PrivateRoutes>
        } />

        {/* Any authenticated user */}
        <Route path="/applicant" element={
          <PrivateRoutes><ApplicantInfo /></PrivateRoutes>
        } />

        {/* Admin only */}
        <Route path="/admin" element={
          <AdminRoutes><AdminDashboard /></AdminRoutes>
        } />

        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  );
}
