import { classes } from "./classes";
import type { Block } from "./types";

export function Container({ className, ...props }: Block) {
  return <div className={classes("ui container", className)} {...props} />;
}
