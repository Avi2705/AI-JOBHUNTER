import React from "react";
import BadgeBase from "./Badge.jsx";

export interface BadgeProps {
  [key: string]: any;
}

export function SkillBadge(props: BadgeProps) {
  return <BadgeBase {...props} />;
}

export default function Badge(props: BadgeProps) {
  return <BadgeBase {...props} />;
}
