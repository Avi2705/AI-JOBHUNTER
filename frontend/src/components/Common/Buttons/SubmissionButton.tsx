import React from "react";
import SubmissionButtonBase from "./SubmissionButton.jsx";

export interface SubmissionButtonProps {
  [key: string]: any;
}

export default function SubmissionButton(props: SubmissionButtonProps) {
  return <SubmissionButtonBase {...props} />;
}
