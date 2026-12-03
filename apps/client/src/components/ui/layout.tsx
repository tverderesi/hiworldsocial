import type { ComponentPropsWithoutRef } from "react";

export function classes(...names: Array<string | false | undefined>) {
  return names.filter(Boolean).join(" ");
}

type Block = ComponentPropsWithoutRef<"div">;

export function Container({ className, ...props }: Block) {
  return <div className={classes("ui container", className)} {...props} />;
}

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

function CardRoot({ fluid, centered, raised, className, ...props }: Block & {
  fluid?: boolean;
  centered?: boolean;
  raised?: boolean;
}) {
  return <div className={classes("ui", !!fluid && "fluid", !!centered && "centered", !!raised && "raised", "card", className)} {...props} />;
}

function CardContent({ extra, textAlign, className, ...props }: Block & {
  extra?: boolean;
  textAlign?: "right";
}) {
  return <div className={classes(!!extra && "extra", !!textAlign && `${textAlign} aligned`, "content", className)} {...props} />;
}

function CardHeader({ className, ...props }: Block) {
  return <div className={classes("header", className)} {...props} />;
}

function CardMeta({ className, ...props }: Block) {
  return <div className={classes("meta", className)} {...props} />;
}

function CardDescription({ className, ...props }: Block) {
  return <div className={classes("description", className)} {...props} />;
}

export const Card = Object.assign(CardRoot, { Content: CardContent, Header: CardHeader, Meta: CardMeta, Description: CardDescription });

export function Image({ alt = "", avatar, centered, circular, floated, inline, rounded, size, className, ...props }: ComponentPropsWithoutRef<"img"> & {
  avatar?: boolean;
  centered?: boolean;
  circular?: boolean;
  floated?: "right";
  inline?: boolean;
  rounded?: boolean;
  size?: "mini" | "small";
}) {
  return <img alt={alt} className={classes("ui", size, !!avatar && "avatar", !!centered && "centered",
    !!circular && "circular", !!floated && `${floated} floated`, !!inline && "inline",
    !!rounded && "rounded", "image", className)} {...props} />;
}

export function Loader() {
  return <div className="ui active loader" role="status" />;
}

function MessageRoot({ positive, className, ...props }: Block & { positive?: boolean }) {
  return <div className={classes("ui", !!positive && "positive", "message", className)} role="status" {...props} />;
}

export const Message = Object.assign(MessageRoot, { Header: CardHeader });
