import React from "react";
import SelectInputBase from "./SelectInput.jsx";

export interface SelectInputProps {
  [key: string]: any;
}

export default function SelectInput(props: SelectInputProps) {
  return <SelectInputBase {...props} />;
}
