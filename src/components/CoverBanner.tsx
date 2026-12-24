import React from "react";

export const THEME_STYLES: Record<
  string,
  {
    label: string;
    bg: string;
    shapePrimary: string;
    shapeSecondary: string;
    swatch: string;
  }
> = {
  emerald: {
    label: "Botanical Emerald",
    bg: "from-[#ecfdf5] via-[#d1fae5] to-[#a7f3d0]",
    shapePrimary: "#059669",
    shapeSecondary: "#047857",
    swatch: "#059669",
  },
  sage: {
    label: "Soft Sage",
    bg: "from-[#f0fdf4] via-[#dcfce7] to-[#bbf7d0]",
    shapePrimary: "#16a34a",
    shapeSecondary: "#15803d",
    swatch: "#16a34a",
  },
  pine: {
    label: "Deep Pine",
    bg: "from-[#064e3b] via-[#065f46] to-[#047857]",
    shapePrimary: "#6ee7b7",
    shapeSecondary: "#a7f3d0",
    swatch: "#065f46",
  },
  mint: {
    label: "Morning Mint",
    bg: "from-[#f0fdfa] via-[#ccfbf1] to-[#99f6e4]",
    shapePrimary: "#0d9488",
    shapeSecondary: "#0f766e",
    swatch: "#0d9488",
  },
  teal: {
    label: "Forest Teal",
    bg: "from-[#0f3d3e] via-[#115e59] to-[#0d9488]",
    shapePrimary: "#5eead4",
    shapeSecondary: "#99f6e4",
    swatch: "#0f766e",
  },
};

export function CoverBanner({
  theme,
  className = "",
  compact = false,
}: {
  theme: string;
  className?: string;
  compact?: boolean;
}) {
  const palette = THEME_STYLES[theme] ?? THEME_STYLES.emerald;
  const isDark = theme === "pine" || theme === "teal";

  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-br ${palette.bg} ${className}`}
      aria-hidden="true"
    >
      <svg
        className="absolute inset-0 h-full w-full"
        viewBox="0 0 480 240"
        preserveAspectRatio="xMidYMid slice"
      >
        <circle
          cx="390"
          cy="55"
          r={compact ? 64 : 88}
          fill={palette.shapePrimary}
          fillOpacity={isDark ? 0.22 : 0.14}
        />
        <circle
          cx="85"
          cy="205"
          r={compact ? 70 : 102}
          fill={palette.shapeSecondary}
          fillOpacity={isDark ? 0.18 : 0.12}
        />
        {/* Stylized floating editorial card motif */}
        <rect
          x="130"
          y="46"
          width="220"
          height="148"
          rx="16"
          fill={isDark ? "rgba(255,255,255,0.12)" : "rgba(255,255,255,0.78)"}
          stroke={isDark ? "rgba(255,255,255,0.2)" : "rgba(5,150,105,0.18)"}
          strokeWidth="1.5"
        />
        <rect
          x="152"
          y="68"
          width="74"
          height="12"
          rx="6"
          fill={palette.shapePrimary}
          fillOpacity={isDark ? 0.7 : 0.85}
        />
        <rect
          x="152"
          y="94"
          width="176"
          height="10"
          rx="5"
          fill={isDark ? "rgba(255,255,255,0.35)" : "rgba(15,31,23,0.18)"}
        />
        <rect
          x="152"
          y="112"
          width="148"
          height="10"
          rx="5"
          fill={isDark ? "rgba(255,255,255,0.25)" : "rgba(15,31,23,0.12)"}
        />
        <rect
          x="152"
          y="138"
          width="176"
          height="34"
          rx="8"
          fill={palette.shapePrimary}
          fillOpacity={isDark ? 0.2 : 0.1}
        />
        <circle
          cx="172"
          cy="155"
          r="8"
          fill={palette.shapePrimary}
          fillOpacity={isDark ? 0.75 : 0.85}
        />
        <rect
          x="188"
          y="151"
          width="88"
          height="8"
          rx="4"
          fill={isDark ? "rgba(255,255,255,0.4)" : "rgba(15,31,23,0.2)"}
        />
      </svg>
    </div>
  );
}

export function HeroIllustration() {
  return (
    <div className="relative mx-auto w-full max-w-lg">
      <div className="rounded-3xl border border-[#cce4d5] bg-gradient-to-br from-[#ecfdf5] via-[#f4fbf7] to-[#d1fae5] p-6 shadow-sm sm:p-8">
        <div className="relative rounded-2xl border border-[#d6eadf] bg-white p-5 shadow-md">
          {/* Top window bar */}
          <div className="mb-4 flex items-center justify-between border-b border-emerald-50 pb-3">
            <div className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-200" />
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-300" />
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
            </div>
            <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 font-mono text-[11px] font-medium text-emerald-700">
              inkwell.studio
            </span>
          </div>

          {/* Stylized article card */}
          <div className="mb-4 flex h-28 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-700 p-4 text-white">
            <div className="flex w-full items-center justify-between">
              <div className="space-y-2">
                <span className="inline-block rounded-full bg-white/20 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider">
                  Featured Essay
                </span>
                <div className="h-2.5 w-40 rounded-full bg-white/90" />
                <div className="h-2.5 w-28 rounded-full bg-white/60" />
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/15 backdrop-blur-xs">
                <div className="h-6 w-6 rounded-full border-2 border-white/80" />
              </div>
            </div>
          </div>

          {/* Body preview lines */}
          <div className="space-y-2">
            <div className="h-2.5 w-full rounded-full bg-slate-100" />
            <div className="h-2.5 w-5/6 rounded-full bg-slate-100" />
            <div className="h-2.5 w-2/3 rounded-full bg-slate-100" />
          </div>

          {/* Comment thread preview */}
          <div className="mt-5 flex items-center justify-between rounded-xl border border-emerald-100 bg-emerald-50/60 p-3">
            <div className="flex items-center gap-2.5">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#059669] text-[11px] font-bold text-white">
                EV
              </span>
              <div className="space-y-1">
                <div className="h-2 w-24 rounded-full bg-emerald-900/20" />
                <div className="h-2 w-36 rounded-full bg-emerald-900/10" />
              </div>
            </div>
            <span className="rounded-lg bg-white px-2.5 py-1 text-[11px] font-semibold text-[#047857] shadow-2xs">
              + Reply
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export function AuthorAvatar({
  name,
  color,
  size = "md",
}: {
  name: string;
  color?: string;
  size?: "sm" | "md" | "lg";
}) {
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");

  const sizeClass =
    size === "sm"
      ? "h-7 w-7 text-xs"
      : size === "lg"
      ? "h-12 w-12 text-base"
      : "h-9 w-9 text-sm";

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-full font-semibold text-white shadow-xs ${sizeClass}`}
      style={{ backgroundColor: color || "#047857" }}
    >
      {initials || "U"}
    </span>
  );
}

export function formatDisplayDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}
