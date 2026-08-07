import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

export default function ApplicantInfoUi() {
  const navigate = useNavigate();

  useEffect(() => {
    // This page has no standalone context — redirect to the full applications view
    navigate("/dashboard/applications", { replace: true });
  }, []);

  return null;
}
