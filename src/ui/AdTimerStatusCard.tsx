import { ProgressBar } from './ProgressBar';
import './AdTimerStatusCard.css';

/**
 * Sprint 15 — AdTimerStatusCard.
 *
 * 開発者向け表示（SettingsScreen Section G）で使う、広告タイマーの読み取り
 * 専用カード。screens.md §6.4.1 / §8.1。
 *
 * 表示項目：
 *   - 累積使用：M:SS / 15:00（--font-mono、桁ズレ防止）
 *   - ProgressBar：0..900 秒の達成度
 *   - 次回広告フラグ：○ オフ / ● オン（図形 + 文字 + 色の3重表現）
 *   - 最終リセット：M月D日 H:mm（null = まだなし）
 *
 * 色だけに頼らない（system.md §0 / accessibility）：
 *   - フラグ ON：● + 「オン」+ --accent / --accent-soft
 *   - フラグ OFF：○ + 「オフ」+ --fg-secondary / --bg-surface-2
 *   いずれも --danger は使わない（驚き最小化、screens.md §0）。
 */

export type AdTimerStatusCardProps = {
  /** Cumulative seconds since the last 15-minute reset. */
  accumulatedSec: number;
  /** True when the next launch will surface the AdPlaceholder. */
  showAdOnNextLaunch: boolean;
  /** ISO8601 of the last time the flag was set, or null when never. */
  lastResetAt: string | null;
};

const TARGET_SEC = 900; // 15 minutes — spec §機能13

function formatMSS(totalSec: number): string {
  const safe = Math.max(0, Math.floor(totalSec));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

function formatLastReset(iso: string | null): string {
  if (iso === null) return 'まだなし';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'まだなし';
  const month = d.getMonth() + 1;
  const day = d.getDate();
  const hh = d.getHours();
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${month}月${day}日 ${hh}:${mm}`;
}

export function AdTimerStatusCard({
  accumulatedSec,
  showAdOnNextLaunch,
  lastResetAt,
}: AdTimerStatusCardProps) {
  const safeAcc = Math.max(0, Math.floor(accumulatedSec));
  // ProgressBar のキャップは 900 — 累積が 900 を超えることは bumpAdTimer の
  // 設計上ないが、テスト用「フラグを立てる」が呼ばれた直後など、まれな
  // 過渡状態では正の値が残ることがあるため、表示は `Math.min` で抑える。
  const display = Math.min(safeAcc, TARGET_SEC);
  const flagLabel = showAdOnNextLaunch ? 'オン' : 'オフ';
  const flagShape = showAdOnNextLaunch ? '●' : '○'; // ● / ○

  return (
    <div className="gq-adts">
      <div className="gq-adts__row gq-adts__row--top">
        <span className="gq-adts__label">累積使用</span>
        <span className="gq-adts__value gq-adts__value--mono" aria-live="off">
          <span aria-hidden="true">
            {formatMSS(safeAcc)}
            <span className="gq-adts__divider">{' / '}</span>
            15:00
          </span>
          <span className="sr-only">
            {`${formatMSS(safeAcc)}、目標 15:00`}
          </span>
        </span>
      </div>
      <ProgressBar
        value={display}
        max={TARGET_SEC}
        ariaLabel="広告タイマーの累積秒数"
      />
      <div className="gq-adts__row">
        <span className="gq-adts__label">次回広告フラグ</span>
        <span
          className={
            showAdOnNextLaunch
              ? 'gq-adts__pill gq-adts__pill--on'
              : 'gq-adts__pill gq-adts__pill--off'
          }
        >
          <span className="gq-adts__pill-shape" aria-hidden="true">
            {flagShape}
          </span>
          <span className="gq-adts__pill-text">{flagLabel}</span>
        </span>
      </div>
      <div className="gq-adts__row">
        <span className="gq-adts__label">最終リセット</span>
        <span className="gq-adts__value">{formatLastReset(lastResetAt)}</span>
      </div>
    </div>
  );
}
