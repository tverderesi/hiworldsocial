import { Button as SdkButton } from "@ui-sdk/react/button";
import { Input as SdkInput } from "@ui-sdk/react/input";
import { Textarea } from "@ui-sdk/react/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@ui-sdk/react/select";
import { Tooltip, TooltipArrow, TooltipContent, TooltipTrigger } from "@ui-sdk/react/tooltip";
import { Field as TessellateField } from "@tverderesi/tessellate/field";
import { type ComponentProps, type ComponentPropsWithoutRef, type ReactElement, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { classes } from "./semantic-layout";

import {
  ButtonIcon, buttonClass, CountedButton,
  type ButtonColor as Color, type ButtonGlyph as Icon,
} from "./semantic-button";

export { ButtonIcon, buttonClass };

type ButtonProps = Omit<ComponentProps<typeof SdkButton>, "className" | "children" | "color" | "render"> & {
  className?: string;
  color?: Color;
  primary?: boolean;
  basic?: boolean;
  circular?: boolean;
  size?: "mini" | "big";
  icon?: Icon;
  labelPosition?: "left";
  count?: number;
  children?: ReactNode;
  to?: string;
  tooltip?: string;
};

export function Button({
  basic, children, circular, className, color, count, icon, labelPosition, primary,
  size, to, tooltip, ...props
}: ButtonProps) {
  const body = (
    <SdkButton
      {...props}
      className={buttonClass({ basic, circular, className, color, icon, labelPosition, primary, size })}
      aria-label={props["aria-label"] ?? tooltip}
      render={to ? <Link to={to} /> : undefined}
    >
      {icon && <ButtonIcon name={icon} />}
      {children}
    </SdkButton>
  );
  const trigger = tooltip ? <Hint text={tooltip} trigger={body} /> : body;
  if (count === undefined) return trigger;
  return <CountedButton color={color} count={count}>{trigger}</CountedButton>;
}

export function Hint({ text, trigger }: { text: string; trigger: ReactElement }) {
  return (
    <Tooltip>
      <TooltipTrigger render={trigger} />
      <TooltipContent className="hiworld-tooltip" side="top">
        <TooltipArrow className="hiworld-tooltip-arrow" />
        {text}
      </TooltipContent>
    </Tooltip>
  );
}

type InputProps = ComponentProps<typeof SdkInput> & { label: string; error?: boolean };

function Input({ label, error, id, ...props }: InputProps) {
  return (
    <TessellateField label={label} controlId={id} invalid={error} className={fieldClass(error)}
      renderControl={(control) => (
        <div className="ui input"><SdkInput {...control} {...props} /></div>
      )}
    />
  );
}

function TextArea({ error, className, id, ...props }: Omit<ComponentProps<typeof Textarea>, "className"> & {
  error?: boolean;
  className?: string;
}) {
  return (
    <TessellateField controlId={id} invalid={error} className={fieldClass(error, className)}
      renderControl={(control) => <Textarea rows={3} {...control} {...props} />}
    />
  );
}

function fieldClass(error?: boolean, className?: string) {
  return classes("field", !!error && "error", className);
}

function FormRoot({ className, ...props }: ComponentPropsWithoutRef<"form">) {
  return <form className={classes("ui form", className)} {...props} />;
}

function FormGroup({ className, ...props }: ComponentPropsWithoutRef<"div">) {
  return <div className={fieldClass(false, className)} {...props} />;
}

export const Form = Object.assign(FormRoot, { Field: FormGroup, Input, TextArea });

export function LanguageSelect({ label, value, onChange, options, compact, name }: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: Array<{ value: string; text: string }>;
  compact?: boolean;
  name?: string;
}) {
  return (
    <Select value={value} onValueChange={(next) => { if (next !== null) onChange(next); }}
      items={options.map(({ value, text }) => ({ value, label: text }))} name={name}>
      <SelectTrigger aria-label={label} className={classes("ui selection dropdown hiworld-language-trigger", !!compact && "compact")}>
        <i className="dropdown icon" aria-hidden="true" />
        <SelectValue className="text" />
      </SelectTrigger>
      <SelectContent className="hiworld-language-options" align="start">
        {options.map(({ value, text }) => <SelectItem className="hiworld-language-option" key={value} value={value}>{text}</SelectItem>)}
      </SelectContent>
    </Select>
  );
}
