import * as React from "react";
import { ChevronDown, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { StatusBadge, type StatusTone } from "@/components/ui/status-badge";

type BtnProps = React.ComponentProps<"button"> & {
  variant?: "primary" | "outline" | "ghost" | "danger";
  height?: 26 | 28 | 30 | 32 | 34 | 42;
  radius?: 6 | 7 | 8;
  block?: boolean;
};

export function Btn({
  variant = "outline",
  height = 30,
  radius = 7,
  block,
  className,
  children,
  ...props
}: BtnProps) {
  return (
    <button
      type="button"
      className={cn(
        "inline-flex shrink-0 items-center justify-center gap-1.5 px-3 text-[13px] font-medium whitespace-nowrap transition-colors focus-visible:ring-2 focus-visible:ring-ring/30 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50",
        variant === "primary" &&
          "bg-primary text-primary-foreground hover:bg-primary/90",
        variant === "outline" &&
          "border border-border bg-card text-foreground hover:bg-muted",
        variant === "ghost" && "text-foreground hover:bg-muted",
        variant === "danger" &&
          "border border-destructive-border bg-card text-destructive hover:bg-destructive-soft",
        block && "w-full",
        className
      )}
      style={{ height, borderRadius: radius }}
      {...props}
    >
      {children}
    </button>
  );
}

export function IconBtn({
  label,
  icon: Icon,
  size = 22,
  radius = 6,
  className,
  onClick,
}: {
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  size?: number;
  radius?: number;
  className?: string;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className={cn(
        "inline-flex items-center justify-center text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
        className
      )}
      style={{ width: size, height: size, borderRadius: radius }}
    >
      <Icon className="size-3" />
    </button>
  );
}

export function StarterAvatar({
  initials,
  size = 28,
  className,
  image,
}: {
  initials: string;
  size?: number;
  className?: string;
  image?: string | null;
}) {
  const fontSize =
    size >= 64
      ? "text-[26px]"
      : size >= 40
        ? "text-[16px]"
        : size >= 30
          ? "text-[12px]"
          : size >= 24
            ? "text-[11px]"
            : "text-[9px]";

  return (
    <Avatar className={cn("shrink-0", className)} style={{ width: size, height: size }}>
      {image ? <AvatarImage src={image} alt="" className="object-cover" /> : null}
      <AvatarFallback
        className={cn(
          "bg-neutral-100 font-medium text-neutral-600 dark:bg-neutral-800 dark:text-neutral-200",
          fontSize
        )}
      >
        {initials}
      </AvatarFallback>
    </Avatar>
  );
}

export function Pill({
  tone,
  children,
  size = 16,
  className,
}: {
  tone?: StatusTone;
  children: React.ReactNode;
  size?: number;
  className?: string;
}) {
  return (
    <StatusBadge
      tone={tone}
      className={cn("px-1.5 text-[10px]", className)}
      style={{ height: size }}
    >
      {children}
    </StatusBadge>
  );
}

export function Panel({
  className,
  children,
  radius = 12,
}: {
  className?: string;
  children: React.ReactNode;
  radius?: number;
}) {
  return (
    <section
      className={cn("border border-border bg-card", className)}
      style={{ borderRadius: radius }}
    >
      {children}
    </section>
  );
}

export function PageTitle({
  title,
  subtitle,
  size = 22,
  actions,
  className,
}: {
  title: React.ReactNode;
  subtitle?: string;
  size?: 17 | 20 | 22;
  actions?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex items-start justify-between gap-4", className)}>
      <div className={cn("min-w-0", size === 17 ? "space-y-0.5" : "space-y-1")}>
        <h1
          className={cn(
            "truncate font-medium text-foreground",
            size === 22 && "text-[22px] leading-7",
            size === 20 && "text-[20px] leading-6",
            size === 17 && "text-[17px] leading-5"
          )}
        >
          {title}
        </h1>
        {subtitle ? (
          <p
            className={cn(
              "max-w-3xl text-muted-foreground",
              size === 17 ? "text-[11px] leading-4" : "text-[12px] leading-4"
            )}
          >
            {subtitle}
          </p>
        ) : null}
      </div>
      {actions ? <div className="flex shrink-0 items-center gap-2">{actions}</div> : null}
    </div>
  );
}

export type StarterTab = {
  value: string;
  label: string;
  icon?: React.ComponentType<{ className?: string }>;
  count?: number;
};

export function StarterTabs({
  items,
  value,
  onChange,
  size = 30,
  className,
}: {
  items: StarterTab[];
  value: string;
  onChange: (value: string) => void;
  size?: 28 | 30;
  className?: string;
}) {
  return (
    <div
      role="tablist"
      className={cn("no-scrollbar flex items-center gap-5 overflow-x-auto border-b border-border", className)}
    >
      {items.map((item) => {
        const active = item.value === value;
        const Icon = item.icon;
        return (
          <button
            key={item.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(item.value)}
            style={{ height: size }}
            className={cn(
              "relative -mb-px inline-flex shrink-0 items-center gap-1.5 text-[13px] font-medium transition-colors",
              active
                ? "font-semibold text-foreground"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            {Icon ? <Icon className={cn("size-3", active && "text-foreground")} /> : null}
            {item.label}
            {typeof item.count === "number" ? (
              <span className="text-[10px] text-muted-foreground">{item.count}</span>
            ) : null}
            <span
              className={cn(
                "absolute inset-x-0 -bottom-px rounded-full transition-all",
                active
                  ? "h-[2.5px] bg-foreground shadow-[0_0_0_1px_rgba(23,23,23,0.06)]"
                  : "h-0.5 bg-transparent"
              )}
            />
          </button>
        );
      })}
    </div>
  );
}

export function SearchBox({
  placeholder,
  shortcut,
  width = 200,
  height = 32,
  className,
}: {
  placeholder: string;
  shortcut?: string;
  width?: number;
  height?: number;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex items-center gap-2 rounded-md bg-muted px-2.5 text-[12px] text-muted-foreground",
        className
      )}
      style={{ width, height }}
    >
      <Search className="size-3 shrink-0" />
      <span className="flex-1 truncate">{placeholder}</span>
      {shortcut ? <MiniKbd>{shortcut}</MiniKbd> : null}
    </div>
  );
}

export function SearchInput({
  value,
  onChange,
  placeholder,
  width = 240,
  height = 30,
  className,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  width?: number;
  height?: number;
  className?: string;
}) {
  return (
    <div className={cn("relative", className)} style={{ width }}>
      <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3 -translate-y-1/2 text-muted-foreground" />
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        style={{ height }}
        className="w-full rounded-[7px] border border-border bg-card pr-2.5 pl-8 text-[12px] outline-none focus:border-ring"
      />
    </div>
  );
}

export function PhoneInput({
  value,
  onChange,
  placeholder = "+63 9999999999",
  name,
  className,
  "aria-label": ariaLabel,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  name?: string;
  className?: string;
  "aria-label"?: string;
}) {
  return (
    <input
      type="tel"
      inputMode="tel"
      name={name}
      aria-label={ariaLabel}
      value={value}
      onChange={(event) => onChange(formatPhone(event.target.value))}
      placeholder={placeholder}
      className={cn(
        "h-8 w-full rounded-[7px] border border-border bg-card px-2.5 text-[12px] outline-none focus:border-ring",
        className
      )}
    />
  );
}

export function formatPhone(value: string) {
  const digits = value.replace(/\D/g, "");
  if (!digits) return "";
  const local = digits.startsWith("63")
    ? digits.slice(2)
    : digits.startsWith("0")
      ? digits.slice(1)
      : digits;
  return `+63 ${local}`.trim();
}

export function MiniKbd({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-sm border border-border bg-card px-1 font-mono text-[9px] leading-4 text-muted-foreground">
      {children}
    </span>
  );
}

export function SelectPill({
  value,
  width,
  className,
}: {
  value: string;
  width?: number;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex h-8 items-center justify-between gap-2 rounded-[7px] border border-border bg-card px-2.5 text-[12px]",
        className
      )}
      style={{ width }}
    >
      <span className="truncate">{value}</span>
      <ChevronDown className="size-3 text-muted-foreground" />
    </div>
  );
}

export function Notice({
  icon: Icon,
  children,
  tone = "muted",
  className,
}: {
  icon?: React.ComponentType<{ className?: string }>;
  children: React.ReactNode;
  tone?: "muted" | "success";
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex items-start gap-2 rounded-lg px-2.5 py-2.5 text-[11px] leading-4",
        tone === "muted" && "bg-muted text-neutral-600 dark:text-neutral-300",
        tone === "success" && "bg-success-soft text-success",
        className
      )}
    >
      {Icon ? <Icon className="mt-px size-3.5 shrink-0" /> : null}
      <span>{children}</span>
    </div>
  );
}

export function LabelRow({
  label,
  required,
  aside,
}: {
  label: string;
  required?: boolean;
  aside?: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-2">
      <span className="flex items-center gap-1 text-[12px] font-medium text-neutral-700">
        {label}
        {required ? <span className="text-destructive">*</span> : null}
      </span>
      {aside}
    </div>
  );
}
