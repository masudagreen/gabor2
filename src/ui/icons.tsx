/**
 * Inline SVG icons. Sprint 1 only needs four: close, check, clock, target.
 * They follow the 1.8px stroke convention from system.md §7. Each icon is
 * `aria-hidden` by default — the surrounding control supplies the label.
 */

import type { SVGProps } from 'react';

const base = {
  viewBox: '0 0 24 24',
  fill: 'none' as const,
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
};

export function CloseIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} {...props}>
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}

export function CheckIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} strokeWidth={2.4} {...props}>
      <polyline points="5 12 10 17 19 7" />
    </svg>
  );
}

export function ClockIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} {...props}>
      <circle cx="12" cy="12" r="9" />
      <polyline points="12 7 12 12 15 14" />
    </svg>
  );
}

export function TargetIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} {...props}>
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="5" />
      <circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none" />
    </svg>
  );
}

/**
 * Sprint 5 additions. All follow the same 1.8 / 2.0 stroke convention and
 * inherit `currentColor`. They are decorative — the host control supplies
 * the accessible name.
 *
 * `FlameIcon` is intentionally drawn in `--accent` (青緑) per system.md §7
 * "炎モチーフだが色は --accent で塗る規約". Don't tint it red.
 */

export function FlameIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} strokeWidth={2} {...props}>
      <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z" />
    </svg>
  );
}

export function CircleIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} strokeWidth={2} {...props}>
      <circle cx="12" cy="12" r="9" />
    </svg>
  );
}

export function CheckCircleIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} strokeWidth={2} {...props}>
      <circle cx="12" cy="12" r="9" />
      <polyline points="8 12 11 15 16 9" />
    </svg>
  );
}

/** Used as the "best score" indicator. Star outline keeps the visual
 *  unobtrusive (no fill); on a 14px head it reads at a glance. */
export function StarIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} strokeWidth={2} {...props}>
      <polygon points="12 2 15 8.5 22 9.3 17 14 18.2 21 12 17.8 5.8 21 7 14 2 9.3 9 8.5 12 2" />
    </svg>
  );
}

export function GridIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} strokeWidth={2} {...props}>
      <rect x="3" y="3" width="7" height="7" />
      <rect x="14" y="3" width="7" height="7" />
      <rect x="3" y="14" width="7" height="7" />
      <rect x="14" y="14" width="7" height="7" />
    </svg>
  );
}

export function BarChartIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} strokeWidth={2} {...props}>
      <line x1="18" y1="20" x2="18" y2="10" />
      <line x1="12" y1="20" x2="12" y2="4" />
      <line x1="6" y1="20" x2="6" y2="14" />
    </svg>
  );
}

export function SettingsIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} strokeWidth={2} {...props}>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.6 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.6a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.36.16.66.43.86.77.2.34.3.74.29 1.14a2 2 0 0 1-.29 1.14c-.2.34-.5.61-.86.77z" />
    </svg>
  );
}

export function ChevronDownIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} strokeWidth={2} {...props}>
      <polyline points="6 9 12 15 18 9" />
    </svg>
  );
}

/**
 * Sprint 6 additions for onboarding navigation + disclaimer iconography.
 * Strokes follow the 1.8 / 2.0 convention and inherit `currentColor`.
 */

export function ArrowRightIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} strokeWidth={2} {...props}>
      <line x1="5" y1="12" x2="19" y2="12" />
      <polyline points="12 5 19 12 12 19" />
    </svg>
  );
}

export function ArrowLeftIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} strokeWidth={2} {...props}>
      <line x1="19" y1="12" x2="5" y2="12" />
      <polyline points="12 19 5 12 12 5" />
    </svg>
  );
}

/** Triangular alert icon. Used by the onboarding Step 4 hero (in --info
 *  colour, not --danger — see screens.md §3.4). */
export function AlertTriangleIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} {...props}>
      <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
      <line x1="12" y1="9" x2="12" y2="13" />
      <line x1="12" y1="17" x2="12.01" y2="17" />
    </svg>
  );
}

/** Round info icon. Used in DisclaimerCard's title row. */
export function AlertCircleIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} strokeWidth={2} {...props}>
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="8" x2="12" y2="12" />
      <line x1="12" y1="16" x2="12.01" y2="16" />
    </svg>
  );
}

/**
 * Sprint 7 additions: month nav chevrons for the CalendarView.
 * 2px stroke matches the IconButton default treatment (fg-secondary chip).
 */

export function ChevronLeftIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} strokeWidth={2} {...props}>
      <polyline points="15 18 9 12 15 6" />
    </svg>
  );
}

export function ChevronRightIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} strokeWidth={2} {...props}>
      <polyline points="9 18 15 12 9 6" />
    </svg>
  );
}

/**
 * Sprint 8 additions: streak iconography.
 *
 *  - SproutIcon: lucide-style sprout (双葉 / 芽吹き). Used as the leading
 *    glyph in StreakRestartCard at 20px / --info. Communicates "再スタート"
 *    without negativity, per screens.md sprint-8 §7.5 ("罪悪感を煽らない").
 *  - SparkleIcon: small two-spark glyph for the milestone bagde pill on
 *    StreakDisplay (14px / --accent). Replaces ad-hoc inline SVGs in the
 *    sprint-8 mockups.
 */

export function SproutIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} strokeWidth={2} {...props}>
      <path d="M7 20h10" />
      <path d="M12 20v-8" />
      <path d="M12 12c0-3 2-5 5-5 0 3-2 5-5 5z" />
      <path d="M12 12c0-3-2-5-5-5 0 3 2 5 5 5z" />
    </svg>
  );
}

export function SparkleIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...props}>
      <path d="M12 2.5l1.6 4.4 4.4 1.6-4.4 1.6L12 14.5l-1.6-4.4L6 8.5l4.4-1.6z" />
      <path d="M19 14l.7 1.8 1.8.7-1.8.7L19 19l-.7-1.8-1.8-.7 1.8-.7z" />
    </svg>
  );
}

/**
 * Sprint 9 additions: best-record iconography.
 *
 *  - BoltIcon: lightning-bolt for the maxCombo indicator.
 *  - FlagIcon: pennant flag for the fastestClear indicator (signals
 *    "reaching the finish line").
 *  - TrophyIcon: cup-on-base for the fullCleared StatTile achieved
 *    state. (Sprint 5 reserved this slot; Sprint 9 ships it.)
 *
 * All three are decorative — surrounding controls supply the accessible
 * name. Stroke widths match the system convention (system.md §7).
 */

export function BoltIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...props}>
      <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
    </svg>
  );
}

export function FlagIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} strokeWidth={2} {...props}>
      <path d="M4 22V4" />
      <path d="M4 4l11 4-11 4" />
    </svg>
  );
}

export function TrophyIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} strokeWidth={2} {...props}>
      <path d="M8 21h8" />
      <path d="M12 17v4" />
      <path d="M7 4h10v5a5 5 0 0 1-10 0V4z" />
      <path d="M7 6H4a2 2 0 0 0 2 2h1" />
      <path d="M17 6h3a2 2 0 0 1-2 2h-1" />
    </svg>
  );
}

/**
 * Sprint 10 additions — badges + HomeNavTile achievement icon.
 *
 * Stroke widths follow the 1.5px baseline used by other line icons
 * (system.md §7). Icons are decorative — surrounding controls supply the
 * accessible name. All inherit `currentColor`.
 */

/** Award / リボン付きメダル — HomeNavTile「実績」 */
export function AwardIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} strokeWidth={2} {...props}>
      <circle cx="12" cy="9" r="6" />
      <polyline points="8.21 13.89 7 22 12 19 17 22 15.79 13.88" />
    </svg>
  );
}

/** Footprint — first-step バッジ */
export function FootprintIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} strokeWidth={1.7} {...props}>
      {/* Foot outline (stylised single-foot footprint). */}
      <path d="M9.5 14.5c0-3 1-6 2.5-9 1.5 3 2.5 6 2.5 9 0 2.2-1.1 4-2.5 4S9.5 16.7 9.5 14.5z" />
      {/* Toes */}
      <circle cx="8.2" cy="9" r="0.8" />
      <circle cx="10.4" cy="7.4" r="0.8" />
      <circle cx="13.6" cy="7.4" r="0.8" />
      <circle cx="15.8" cy="9" r="0.8" />
      {/* Ground line */}
      <line x1="7" y1="20.5" x2="17" y2="20.5" />
    </svg>
  );
}

/** Mountain — level5-reached バッジ（最高峰のニュアンス） */
export function MountainIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} strokeWidth={2} {...props}>
      <path d="M3 20l5.5-9 4 6 2.5-4 6 7z" />
    </svg>
  );
}

/** Sunrise — early-bird バッジ */
export function SunriseIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} strokeWidth={2} {...props}>
      <path d="M17 18a5 5 0 0 0-10 0" />
      <line x1="12" y1="2" x2="12" y2="9" />
      <line x1="4.22" y1="10.22" x2="5.64" y2="11.64" />
      <line x1="1" y1="18" x2="3" y2="18" />
      <line x1="21" y1="18" x2="23" y2="18" />
      <line x1="18.36" y1="11.64" x2="19.78" y2="10.22" />
      <line x1="23" y1="22" x2="1" y2="22" />
      <polyline points="8 6 12 2 16 6" />
    </svg>
  );
}

/** Moon — night-owl バッジ */
export function MoonIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} strokeWidth={2} {...props}>
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
    </svg>
  );
}

/** Plus inside circle — used by the BadgeUnlockToast aggregated card
 *  (left icon for "+N more"). */
export function PlusIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} strokeWidth={2.4} {...props}>
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  );
}

/**
 * Sprint 11 additions — mini content category icons. All inherit
 * `currentColor`; surrounding cards apply --info / --accent / --accent-strong
 * based on category. Decorative — the host element supplies the
 * accessible name.
 */

/** Light bulb — knowledge / 雑学 のカテゴリピル */
export function LightbulbIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} strokeWidth={1.6} {...props}>
      <path d="M9 18h6" />
      <path d="M10 22h4" />
      <path d="M15.09 14a5 5 0 1 0 -6.18 0c.66.49 1.09 1.27 1.09 2.13V17h4v-.87c0-.86.43-1.64 1.09-2.13z" />
    </svg>
  );
}

/** Quote marks — quote / 名言 のカテゴリピル */
export function QuoteIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} strokeWidth={1.6} {...props}>
      <path d="M3 21c3 0 7-1 7-8V5c0-1.25-.75-2-2-2H4c-1.25 0-2 .75-2 2v6c0 1.25.75 2 2 2h2.5" />
      <path d="M14 21c3 0 7-1 7-8V5c0-1.25-.75-2-2-2h-4c-1.25 0-2 .75-2 2v6c0 1.25.75 2 2 2h2.5" />
    </svg>
  );
}

/** Open book — story / ストーリー のカテゴリピル */
export function BookIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} strokeWidth={1.6} {...props}>
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
      <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
    </svg>
  );
}

/**
 * Sprint 13 additions — settings icons.
 *
 * - TrashIcon (lucide Trash2 派生): データリセットの SettingsListItem 左
 *   + DataResetCompleteToast の左アイコン候補。20px / --danger 推奨。
 *
 * `AlertTriangleIcon` は既出（Sprint 6）を Sprint 13 で
 *   DataResetConfirmModal タイトル左にも再利用する。screens.md §10 通り。
 */
export function TrashIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} strokeWidth={1.8} {...props}>
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
      <path d="M10 11v6" />
      <path d="M14 11v6" />
      <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
    </svg>
  );
}

/**
 * Sprint 14 — bell icon for the NotificationPermissionPromptModal title
 * and the Home `from-reminder` chip. Drawn in `--accent` (青緑) per
 * system.md §0 — never tint with red. lucide `Bell` reproduction.
 */
export function BellIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} strokeWidth={1.8} {...props}>
      <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
      <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
    </svg>
  );
}

/**
 * Custom "顔と画面の距離" illustration for Step 3. Drawn in the same
 * 1.5 stroke style as other line icons. Uses a 200x120 viewBox so the
 * face/screen pair has horizontal breathing room.
 */
/**
 * Sprint 16 — Megaphone (拡声器). Used as the AdScreen pre-roll / loading
 * placeholder icon ("広告" の業界標準アイコン)。
 * Adapted from lucide `Megaphone` per sprint-16 screens.md §9.
 */
export function MegaphoneIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} {...props}>
      <path d="M3 11v2a2 2 0 0 0 2 2h2l8 4V5L7 9H5a2 2 0 0 0-2 2Z" />
      <path d="M19 8a4 4 0 0 1 0 8" />
    </svg>
  );
}

export function FaceScreenDistanceIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 200 120"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {/* 横顔（左） */}
      <path d="M30 60 q-4 -10 0 -20 q6 -14 18 -14 q14 0 18 14 v8 q4 0 4 4 t-4 4 v6 q0 6 -6 6 h-2 v8 q0 4 -4 4 h-12 q-4 0 -4 -4 v-12 q-6 0 -8 -6 z" />
      {/* 目 */}
      <circle cx="58" cy="50" r="1.5" fill="currentColor" stroke="none" />
      {/* 画面（右） */}
      <rect x="130" y="30" width="48" height="80" rx="6" />
      <line x1="138" y1="38" x2="170" y2="38" />
      <line x1="138" y1="46" x2="160" y2="46" />
      <circle cx="154" cy="78" r="6" />
      {/* 距離矢印 */}
      <line x1="74" y1="60" x2="124" y2="60" strokeDasharray="3 4" />
      <polyline points="80 56, 74 60, 80 64" />
      <polyline points="118 56, 124 60, 118 64" />
    </svg>
  );
}
