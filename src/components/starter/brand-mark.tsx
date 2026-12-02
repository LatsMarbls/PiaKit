import { cn } from "@/lib/utils";

export function BrandMark({
  size = 28,
  className,
}: {
  size?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      aria-label="LatsMarbls"
      className={cn("shrink-0", className)}
    >
      <rect width="64" height="64" rx="13" fill="#080A09" />
      <g transform="translate(13.00 15.33) scale(0.1667)">
        <path
          fill="#F2F0EA"
          fillRule="evenodd"
          clipRule="evenodd"
          d="M4 0H49.2851V157.529H62.4429V0H107.728V2.47824L109.697 4.72678L118.245 14.1732L135.342 33.0661L142.748 41.2503L149.02 34.5093L167.004 15.1805L175.996 5.51614L178.715 2.35488V0H224V200H178.715V65.6093L146.004 98.7138L141.693 103.818L107.728 67.7988V157.529H166.36V200L107.728 200H62.4429H4V157.529V0Z"
        />
      </g>
    </svg>
  );
}
