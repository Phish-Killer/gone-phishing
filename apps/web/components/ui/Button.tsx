// Pill button styles from the design system. `buttonClass` is exported so the
// same look works on a <button> and on a next/link <Link>.
import type { ButtonHTMLAttributes } from "react";

export type ButtonVariant = "primary" | "secondary" | "dark";
export type ButtonSize = "sm" | "md" | "lg";

const VARIANTS: Record<ButtonVariant, string> = {
  primary: "bg-brand text-black border-transparent",
  secondary: "bg-white text-black border-black",
  dark: "bg-black text-white border-transparent",
};

const SIZES: Record<ButtonSize, string> = {
  sm: "h-9 px-4 text-sm",
  md: "h-11 px-[22px] text-[15px]",
  lg: "h-14 px-7 text-[17px]",
};

export function buttonClass({
  variant = "primary",
  size = "md",
  fullWidth = false,
}: { variant?: ButtonVariant; size?: ButtonSize; fullWidth?: boolean } = {}): string {
  return [
    "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full border font-medium no-underline",
    "transition-transform duration-[120ms] ease-out-soft active:scale-[0.97]",
    "disabled:cursor-not-allowed disabled:opacity-40 disabled:active:scale-100",
    VARIANTS[variant],
    SIZES[size],
    fullWidth ? "w-full" : "",
  ]
    .filter(Boolean)
    .join(" ");
}

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
};

export default function Button({ variant, size, fullWidth, className, type = "button", ...rest }: Props) {
  return <button type={type} className={`${buttonClass({ variant, size, fullWidth })} ${className ?? ""}`} {...rest} />;
}
