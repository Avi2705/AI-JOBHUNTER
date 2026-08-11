import React from "react";
import CompanyLogoBase from "./CompanyLogo.jsx";

export interface CompanyLogoProps {
  [key: string]: any;
}

export default function CompanyLogo(props: CompanyLogoProps) {
  return <CompanyLogoBase {...props} />;
}
