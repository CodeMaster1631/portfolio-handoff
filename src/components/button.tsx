import Link from "next/link";
import type { ComponentProps } from "react";

type ButtonVariant = "primary" | "secondary";
type VariantProp = { variant?: ButtonVariant };

export function Button({ variant = "primary", ...props }: Omit<ComponentProps<"button">, "className"> & VariantProp) {
  return <button className={`button ${variant}`} {...props} />;
}

export function ButtonLink({ variant = "primary", ...props }: Omit<ComponentProps<typeof Link>, "className"> & VariantProp) {
  return <Link className={`button ${variant}`} {...props} />;
}
