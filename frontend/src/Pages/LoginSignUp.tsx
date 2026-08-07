import React from "react";
import Login from "../components/LoginSignup/Login";

// Simple redirect wrapper — AllRoutes now routes /login and /signup directly
export default function LoginSignUp() {
  return <Login />;
}
