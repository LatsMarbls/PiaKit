import * as React from "react";
import type { LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type ButtonProps = React.ComponentProps<typeof Button>;

type IconButtonProps = Omit<ButtonProps, "children"> & {
  icon: LucideIcon;
  label: string;
  badge?: boolean;
  iconClassName?: string;
};

export function IconButton({
  icon: Icon,
  label,
  badge,
  variant = "ghost",
  size = "icon",
  className,
  iconClassName,
  ...props
}: IconButtonProps) {
  return (
    <Button
      aria-label={label}
      title={label}
      variant={variant}
      size={size}
      className={cn("relative", className)}
      {...props}
    >
      <Icon className={cn("size-4", iconClassName)} />
      {badge ? (
        <span className="absolute top-1 right-1 size-1.5 rounded-full bg-destructive ring-2 ring-background" />
      ) : null}
    </Button>
  );
}
