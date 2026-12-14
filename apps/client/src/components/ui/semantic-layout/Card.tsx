import { classes } from "./classes";
import type { Block } from "./types";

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
