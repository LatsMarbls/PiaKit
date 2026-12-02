"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Circle,
  Copy,
  Eye,
  EyeOff,
  History,
  Lock,
  ShieldCheck,
  Smartphone,
} from "lucide-react";
import { cn } from "@/lib/utils";

type BrandBlock =
  | { type: "features"; items: string[] }
  | { type: "steps"; items: { title: string; body: string }[] }
  | { type: "invited"; name: string; meta: string };

type AuthShellProps = {
  headline: string;
  body: string;
  headlineSize?: 34 | 30 | 28;
  brandBlock?: BrandBlock;
  brandFoot: React.ReactNode;
  children: React.ReactNode;
};

export function AuthShell({
  headline,
  body,
  headlineSize = 34,
  brandBlock,
  brandFoot,
  children,
}: AuthShellProps) {
  return (
    <div className="min-h-dvh bg-background lg:grid lg:grid-cols-[600px_minmax(0,1fr)]">
      <aside className="hidden bg-[#0A0A0A] text-[#FAFAFA] lg:flex lg:flex-col lg:px-14 lg:py-14">
        <Link href="/login" className="flex w-fit items-center gap-2.5">
          <span className="flex size-7 items-center justify-center rounded-lg bg-[#FAFAFA] text-[#0A0A0A]">
            <span className="size-4 rounded border border-current" />
          </span>
          <span className="text-[14px] font-medium">LatsMarbls</span>
        </Link>

        <div className="flex flex-1 items-center">
          <div className="w-[440px] space-y-[18px]">
            <h1
              className={cn(
                "font-medium text-[#FAFAFA]",
                headlineSize === 34 && "text-[34px] leading-[41px]",
                headlineSize === 30 && "text-[30px] leading-[37px]",
                headlineSize === 28 && "text-[28px] leading-[34px]"
              )}
            >
              {headline}
            </h1>
            <p className="max-w-[420px] text-[13px] leading-[21px] text-[#A3A3A3]">{body}</p>

            {brandBlock?.type === "features" ? (
              <ul className="space-y-2.5 pt-1.5">
                {brandBlock.items.map((item, index) => {
                  const FeatureIcon = [ShieldCheck, History, Smartphone][index] ?? CheckCircle2;
                  return (
                    <li key={item} className="flex h-[22px] items-center gap-2.5">
                      <span className="flex size-[22px] items-center justify-center rounded-md bg-[#1A1A1A] text-[#D4D4D4]">
                        <FeatureIcon className="size-3" />
                      </span>
                      <span className="text-[12px] text-[#D4D4D4]">{item}</span>
                    </li>
                  );
                })}
              </ul>
            ) : null}

            {brandBlock?.type === "steps" ? (
              <ol className="space-y-2.5 pt-1">
                {brandBlock.items.map((step, index) => (
                  <li
                    key={step.title}
                    className="flex items-start gap-3 rounded-lg bg-white/[0.03] p-3"
                  >
                    <span className="flex size-[22px] shrink-0 items-center justify-center rounded-full bg-[#1A1A1A] text-[10px] font-medium text-[#D4D4D4]">
                      {index + 1}
                    </span>
                    <span className="space-y-0.5">
                      <span className="block text-[12px] font-medium text-[#FAFAFA]">
                        {step.title}
                      </span>
                      <span className="block text-[11px] leading-4 text-[#8E8E8E]">
                        {step.body}
                      </span>
                    </span>
                  </li>
                ))}
              </ol>
            ) : null}

            {brandBlock?.type === "invited" ? (
              <div className="flex w-[182px] items-center gap-2.5 rounded-lg bg-white/[0.04] p-3">
                <span className="flex size-7 items-center justify-center rounded-full bg-[#262626] text-[10px] font-medium text-[#FAFAFA]">
                  JL
                </span>
                <span className="min-w-0 leading-tight">
                  <span className="block truncate text-[11px] font-medium text-[#FAFAFA]">
                    {brandBlock.name}
                  </span>
                  <span className="block truncate text-[10px] text-[#8E8E8E]">
                    {brandBlock.meta}
                  </span>
                </span>
              </div>
            ) : null}
          </div>
        </div>

        <div className="flex items-center gap-2 text-[11px] text-[#737373]">{brandFoot}</div>
      </aside>

      <main className="flex min-h-dvh items-center justify-center px-6 py-12 lg:px-14">
        <div className="w-full max-w-[376px]">{children}</div>
      </main>
    </div>
  );
}

export function BrandFootText({ children }: { children: React.ReactNode }) {
  return <span>{children}</span>;
}

export function BrandFootLinks() {
  return (
    <span className="flex items-center gap-3.5">
      <span>© 2024 LatsMarbls</span>
      <span className="flex gap-3.5">
        <span>Privacy</span>
        <span>Terms</span>
        <span>Status</span>
      </span>
    </span>
  );
}

export function BrandFootShield({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ShieldCheck className="size-3" />
      <span>{children}</span>
    </>
  );
}

export function FormHead({
  title,
  subtitle,
  size = 26,
}: {
  title: string;
  subtitle: string;
  size?: 26 | 24;
}) {
  return (
    <div className="space-y-[7px]">
      <h1
        className={cn(
          "font-medium text-foreground",
          size === 26 ? "text-[26px] leading-8" : "text-[24px] leading-7"
        )}
      >
        {title}
      </h1>
      <p className="text-[13px] leading-5 text-muted-foreground">{subtitle}</p>
    </div>
  );
}

export function BackLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="inline-flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground hover:text-foreground"
    >
      <ArrowLeft className="size-3" />
      {children}
    </Link>
  );
}

export function AuthField({
  label,
  required,
  hint,
  aside,
  children,
}: {
  label: string;
  required?: boolean;
  hint?: string;
  aside?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-[7px]">
      <div className="flex items-center justify-between gap-2">
        <span className="flex items-center gap-1 text-[12px] font-medium text-neutral-700">
          {label}
          {required ? <span className="text-destructive">*</span> : null}
        </span>
        {aside}
      </div>
      {children}
      {hint ? <p className="text-[11px] leading-4 text-muted-foreground">{hint}</p> : null}
    </div>
  );
}

export function AuthInput({
  icon: Icon,
  trailing,
  className,
  ...props
}: React.ComponentProps<"input"> & {
  icon?: React.ComponentType<{ className?: string }>;
  trailing?: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "flex h-[42px] items-center gap-2.5 rounded-lg border border-border bg-card px-3 transition-colors focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/15",
        className
      )}
    >
      {Icon ? <Icon className="size-3.5 shrink-0 text-muted-foreground" /> : null}
      <input
        className="h-full min-w-0 flex-1 bg-transparent text-[13px] text-foreground outline-none placeholder:text-muted-foreground"
        {...props}
      />
      {trailing}
    </div>
  );
}

export function PasswordInput({
  defaultValue,
  icon = "lock",
  value,
  onChange,
  autoComplete,
  name,
}: {
  defaultValue?: string;
  icon?: "lock" | "none";
  value?: string;
  onChange?: React.ChangeEventHandler<HTMLInputElement>;
  autoComplete?: string;
  name?: string;
}) {
  const [visible, setVisible] = React.useState(false);
  return (
    <div className="flex h-[42px] items-center gap-2.5 rounded-lg border border-border bg-card px-3 focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/15">
      {icon === "lock" ? <Lock className="size-3.5 text-muted-foreground" /> : null}
      <input
        type={visible ? "text" : "password"}
        {...(value !== undefined
          ? { value, onChange }
          : { defaultValue: defaultValue ?? "password1234" })}
        autoComplete={autoComplete}
        name={name}
        className="h-full min-w-0 flex-1 bg-transparent text-[13px] outline-none"
      />
      <button
        type="button"
        aria-label={visible ? "Hide password" : "Show password"}
        onClick={() => setVisible((value) => !value)}
        className="text-muted-foreground hover:text-foreground"
      >
        {visible ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
      </button>
    </div>
  );
}

export function AuthButton({
  children,
  icon = true,
  onClick,
}: {
  children: React.ReactNode;
  icon?: boolean;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex h-[42px] w-full items-center justify-center gap-1.5 rounded-lg bg-neutral-900 text-[13px] font-medium text-white transition-colors hover:bg-neutral-800 dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-neutral-200"
    >
      {children}
      {icon ? <ArrowRight className="size-3.5" /> : null}
    </button>
  );
}

export function AuthLinkButton({
  href,
  children,
  icon = true,
}: {
  href: string;
  children: React.ReactNode;
  icon?: boolean;
}) {
  return (
    <Link
      href={href}
      className="flex h-[42px] w-full items-center justify-center gap-1.5 rounded-lg bg-neutral-900 text-[13px] font-medium text-white transition-colors hover:bg-neutral-800 dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-neutral-200"
    >
      {children}
      {icon ? <ArrowRight className="size-3.5" /> : null}
    </Link>
  );
}

export function AuthNote({
  icon: Icon,
  children,
}: {
  icon: React.ComponentType<{ className?: string }>;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-start gap-2 rounded-lg bg-muted px-2.5 py-2.5 text-[11px] leading-4 text-neutral-600 dark:text-neutral-300">
      <Icon className="mt-px size-3.5 shrink-0" />
      <span>{children}</span>
    </div>
  );
}

export function Stepper({
  steps,
  active,
}: {
  steps: string[];
  active: number;
}) {
  return (
    <div className="flex items-center">
      {steps.map((step, index) => (
        <div key={step} className="flex flex-1 items-center gap-[7px] last:flex-none">
          <span
            className={cn(
              "flex size-4 items-center justify-center rounded-full border",
              index < active
                ? "border-transparent bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900"
                : index === active
                  ? "border-neutral-900 bg-card dark:border-neutral-100"
                  : "border-border bg-card"
            )}
          >
            {index < active ? (
              <Check className="size-2.5" />
            ) : (
              <span
                className={cn(
                  "size-2 rounded-full",
                  index === active ? "bg-neutral-900 dark:bg-neutral-100" : "bg-border"
                )}
              />
            )}
          </span>
          <span
            className={cn(
              "whitespace-nowrap text-[11px]",
              index <= active ? "font-medium text-foreground" : "text-muted-foreground"
            )}
          >
            {step}
          </span>
          {index < steps.length - 1 ? (
            <span
              className={cn(
                "ml-1 h-px flex-1",
                index < active ? "bg-neutral-900 dark:bg-neutral-100" : "bg-border"
              )}
            />
          ) : null}
        </div>
      ))}
    </div>
  );
}

export function OtpInput({
  defaultValue = "",
  label,
  value,
  onChange,
}: {
  defaultValue?: string;
  label?: string;
  value?: string;
  onChange?: (value: string) => void;
}) {
  const [internal, setInternal] = React.useState(defaultValue.slice(0, 6));
  const current = value ?? internal;
  const digits = Array.from({ length: 6 }, (_, index) => current[index] ?? "");
  const refs = React.useRef<Array<HTMLInputElement | null>>([]);

  const update = (next: string) => {
    setInternal(next);
    onChange?.(next);
  };

  const setDigit = (index: number, input: string) => {
    const digit = input.replace(/\D/g, "").slice(-1);
    const chars = digits.slice();
    chars[index] = digit;
    update(chars.join("").replace(/\s/g, "").slice(0, 6));
    if (digit && index < 5) refs.current[index + 1]?.focus();
  };

  const paste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      update(text.replace(/\D/g, "").slice(0, 6));
    } catch {
      // Clipboard access can be denied; the user can still type the code.
    }
  };

  return (
    <div className="space-y-2.5">
      {label ? <p className="text-[12px] font-medium text-neutral-700">{label}</p> : null}
      <div className="flex gap-2.5">
        {digits.map((digit, index) => (
          <input
            key={index}
            ref={(node) => {
              refs.current[index] = node;
            }}
            value={digit}
            onChange={(event) => setDigit(index, event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Backspace" && !digit && index > 0) {
                refs.current[index - 1]?.focus();
              }
            }}
            inputMode="numeric"
            autoComplete={index === 0 ? "one-time-code" : "off"}
            aria-label={`Digit ${index + 1}`}
            className="h-[54px] w-[54px] rounded-lg border border-border bg-card text-center text-[19px] font-medium text-foreground outline-none focus:border-ring focus:ring-2 focus:ring-ring/15"
          />
        ))}
      </div>
      <div className="flex items-center justify-between text-[11px]">
        <span className="text-muted-foreground">Code expires in 09:42</span>
        <button
          type="button"
          onClick={() => void paste()}
          className="flex items-center gap-1 text-muted-foreground hover:text-foreground"
        >
          <Copy className="size-3" />
          Paste code
        </button>
      </div>
    </div>
  );
}

export function PasswordStrength({ filled = 4 }: { filled?: number }) {
  return (
    <div className="space-y-[7px]">
      <div className="flex gap-1">
        {Array.from({ length: 4 }).map((_, index) => (
          <span
            key={index}
            className={cn(
              "h-[3px] flex-1 rounded-full",
              index < filled ? "bg-success" : "bg-border"
            )}
          />
        ))}
      </div>
      <p className={cn("text-[11px] font-medium", filled >= 3 ? "text-success" : "text-muted-foreground")}>
        Strong · 12 characters
      </p>
    </div>
  );
}

export function Requirements({ checked = 3 }: { checked?: number }) {
  const items = [
    "At least 12 characters",
    "Upper and lower case letters",
    "A number and a symbol",
    "Not one of your last 3 passwords",
  ];
  return (
    <ul className="space-y-[7px]">
      {items.map((item, index) => (
        <li key={item} className="flex items-center gap-1.5 text-[11px]">
          {index < checked ? (
            <CheckCircle2 className="size-3 text-success" />
          ) : (
            <Circle className="size-3 text-neutral-400" />
          )}
          <span className={index < checked ? "text-neutral-700" : "text-muted-foreground"}>
            {item}
          </span>
        </li>
      ))}
    </ul>
  );
}

export function AuthCard({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-lg border border-border bg-card p-3 text-[11px] leading-4">
      {children}
    </div>
  );
}
