import { cn } from "@/lib/utils";

interface LumenMascotProps {
  size?: "sm" | "md" | "lg";
  mood?: "idle" | "thinking" | "happy" | "surprised";
  className?: string;
}

const sizes = { sm: 64, md: 120, lg: 180 };

export function LumenMascot({
  size = "md",
  mood = "idle",
  className,
}: LumenMascotProps) {
  const s = sizes[size];

  return (
    <div
      className={cn(
        "relative inline-flex items-center justify-center",
        mood === "idle" && "animate-float",
        className
      )}
      aria-hidden="true"
    >
      <svg
        width={s}
        height={s}
        viewBox="0 0 120 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={cn(
          "drop-shadow-lg",
          mood === "thinking" && "animate-pulse-glow"
        )}
      >
        <defs>
          <radialGradient id="lumenGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="var(--color-accent)" stopOpacity="0.8" />
            <stop offset="70%" stopColor="var(--color-accent2)" stopOpacity="0.3" />
            <stop offset="100%" stopColor="var(--color-accent2)" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="crystalGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="var(--color-accent)" />
            <stop offset="50%" stopColor="var(--color-accent2)" />
            <stop offset="100%" stopColor="var(--color-accent)" />
          </linearGradient>
        </defs>

        <circle cx="60" cy="60" r="55" fill="url(#lumenGlow)" opacity="0.4" />

        <polygon
          points="60,15 90,45 75,95 45,95 30,45"
          fill="url(#crystalGrad)"
          opacity="0.9"
          stroke="var(--color-accent)"
          strokeWidth="1.5"
        />

        <polygon
          points="60,25 80,48 68,85 52,85 40,48"
          fill="var(--color-bg)"
          opacity="0.3"
        />

        {mood === "happy" && (
          <>
            <path
              d="M 48 55 Q 60 68 72 55"
              stroke="var(--color-bg)"
              strokeWidth="3"
              fill="none"
              strokeLinecap="round"
            />
          </>
        )}
        {mood === "surprised" && (
          <circle cx="60" cy="58" r="6" fill="var(--color-bg)" opacity="0.6" />
        )}
        {(mood === "idle" || mood === "thinking") && (
          <>
            <ellipse cx="50" cy="52" rx="5" ry="7" fill="var(--color-bg)" opacity="0.7" />
            <ellipse cx="70" cy="52" rx="5" ry="7" fill="var(--color-bg)" opacity="0.7" />
            <ellipse
              cx="50"
              cy="50"
              rx="2"
              ry="3"
              fill="var(--color-accent)"
              className={mood === "thinking" ? "animate-pulse" : ""}
            />
            <ellipse
              cx="70"
              cy="50"
              rx="2"
              ry="3"
              fill="var(--color-accent)"
              className={mood === "thinking" ? "animate-pulse" : ""}
            />
          </>
        )}

        <circle
          cx="60"
          cy="60"
          r="3"
          fill="var(--color-accent)"
          className="animate-pulse"
        />
      </svg>
    </div>
  );
}

export function ArcanumLogo({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center gap-3", className)}>
      <LumenMascot size="sm" />
      <div>
        <span className="font-display text-2xl font-bold tracking-tight text-arcanum-text">
          Arcanum
        </span>
        <p className="text-xs text-arcanum-muted">The Mind Oracle</p>
      </div>
    </div>
  );
}
