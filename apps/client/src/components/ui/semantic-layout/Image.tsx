import type { ComponentPropsWithoutRef } from "react";
import { classes } from "./classes";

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
