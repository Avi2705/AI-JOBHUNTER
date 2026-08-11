import React from "react";
import DynamicInputFormBase from "./DynamicInputForm.jsx";

export interface DynamicInputFormProps {
  [key: string]: any;
}

export default function DynamicInputForm(props: DynamicInputFormProps) {
  return <DynamicInputFormBase {...props} />;
}
