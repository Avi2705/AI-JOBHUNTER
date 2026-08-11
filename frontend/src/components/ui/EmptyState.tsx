import React from "react";
import EmptyStateBase from "./EmptyState.jsx";

export interface EmptyStateProps {
  [key: string]: any;
}

export default function EmptyState(props: EmptyStateProps) {
  return <EmptyStateBase {...props} />;
}
