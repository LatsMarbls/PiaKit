import { LoaderCircle } from "lucide-react";
import { cn } from "@/lib/utils";

type SpinnerProps = {
  size?: "sm" | "default" | "lg";
  className?: string;
};

const sizeMap = {
  sm: "size-3",
  default: "size-4",
  lg: "size-5",
} as const;

export function Spinner({ size = "default", className }: SpinnerProps) {
  return (
    <LoaderCircle
      role="status"
      aria-label="Loading"
      className={cn("animate-spin text-muted-foreground", sizeMap[size], className)}
    />
  );
}
