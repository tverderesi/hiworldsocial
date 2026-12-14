import { classes } from "./classes";
import type { Block } from "./types";

function MessageHeader({ className, ...props }: Block) {
  return <div className={classes("header", className)} {...props} />;
}

function MessageRoot({ positive, className, ...props }: Block & { positive?: boolean }) {
  return <div className={classes("ui", !!positive && "positive", "message", className)} role="status" {...props} />;
}

export const Message = Object.assign(MessageRoot, { Header: MessageHeader });
