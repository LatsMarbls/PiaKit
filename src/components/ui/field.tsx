import * as React from "react";
import { cn } from "@/lib/utils";
import { Label } from "@/components/ui/label";

type FieldProps = {
  label?: React.ReactNode;
  htmlFor?: string;
  required?: boolean;
  hint?: React.ReactNode;
  error?: React.ReactNode;
  orientation?: "vertical" | "horizontal";
  className?: string;
  children: React.ReactNode;
  labelClassName?: string;
};

export function Field({
  label,
  htmlFor,
  required,
  hint,
  error,
  orientation = "vertical",
  className,
  children,
  labelClassName,
}: FieldProps) {
  return (
    <div
      data-slot="field"
      data-invalid={error ? "true" : undefined}
      className={cn(
        "group/field flex gap-1.5",
        orientation === "vertical" ? "flex-col" : "flex-row items-center gap-3",
        className
      )}
    >
      {label ? (
        <div className="flex items-center gap-1">
          <Label
            htmlFor={htmlFor}
            className={cn(
              "text-xs leading-none font-medium text-foreground",
              error && "text-destructive",
              labelClassName
            )}
          >
            {label}
          </Label>
          {required ? (
            <span aria-hidden className="text-xs leading-none text-destructive">
              *
            </span>
          ) : null}
        </div>
      ) : null}
      {children}
      {error ? (
        <p data-slot="field-error" className="text-[11px] leading-4 text-destructive">
          {error}
        </p>
      ) : hint ? (
        <p data-slot="field-hint" className="text-[11px] leading-4 text-muted-foreground">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
