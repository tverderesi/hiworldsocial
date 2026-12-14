import type { ReactNode } from "react";
import { classes } from "./semantic-layout/classes";

export type ButtonColor = "red" | "blue" | "purple";
export type ButtonGlyph = "heart" | "comment alternate" | "times" | "trash" | "close" | "edit";

export function buttonClass({ color, basic, primary, circular, size, icon, labelPosition, className }: {
  color?: ButtonColor; basic?: boolean; primary?: boolean; circular?: boolean; size?: "mini" | "big";
  icon?: ButtonGlyph; labelPosition?: "left"; className?: string;
}) {
  return classes("ui", color, !!basic && "basic", !!primary && "primary", !!circular && "circular",
    size, !!labelPosition && "labeled", !!icon && "icon", "button", className);
}

export function ButtonIcon({ name }: { name: ButtonGlyph }) {
  return <i aria-hidden="true" className={`${name} icon`} />;
}

export function CountedButton({ children, color, count }: {
  children: ReactNode; color?: ButtonColor; count: number;
}) {
  return (
    <div className="ui right labeled button">
      {children}
      <span className={classes("ui", color, "basic left pointing label")}>{count}</span>
    </div>
  );
}
