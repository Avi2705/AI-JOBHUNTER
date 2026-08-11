import React from "react";
import TextEditorBase from "./TextEditor.jsx";

export interface TextEditorProps {
  [key: string]: any;
}

export default function TextEditor(props: TextEditorProps) {
  return <TextEditorBase {...props} />;
}
