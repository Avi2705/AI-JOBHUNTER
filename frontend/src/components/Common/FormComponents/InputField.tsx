import React from "react";
import InputFieldBase from "./InputField.jsx";

export interface InputFieldProps {
  [key: string]: any;
}

export default function InputField(props: InputFieldProps) {
  return <InputFieldBase {...props} />;
}
