import { classes } from "./classes";
import type { Block } from "./types";

const widths = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten",
  "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen"];

function GridRoot({ columns, stackable, centered, relaxed, className, ...props }: Block & {
  columns?: number;
  stackable?: boolean;
  centered?: boolean;
  relaxed?: boolean;
}) {
  return <div className={classes("ui", !!columns && widths[columns], !!columns && "column",
    !!stackable && "stackable", !!centered && "centered", !!relaxed && "relaxed", "grid", className)} {...props} />;
}

export function GridColumn({ width, mobile, tablet, computer, className, ...props }: Block & {
  width?: number;
  mobile?: number;
  tablet?: number;
  computer?: number;
}) {
  return <div className={classes(
    !!width && `${widths[width]} wide`, !!computer && `${widths[computer]} wide computer`,
    !!tablet && `${widths[tablet]} wide tablet`, !!mobile && `${widths[mobile]} wide mobile`,
    "column", className,
  )} {...props} />;
}

function GridRow({ className, ...props }: Block) {
  return <div className={classes("row", className)} {...props} />;
}

export const Grid = Object.assign(GridRoot, { Row: GridRow, Column: GridColumn });
