import { AlertTriangleIcon, CheckIcon, CircleIcon, ClockIcon } from './icons';
import type { StoredAdResult } from '../storage';
import './AdResultStatusRow.css';

/**
 * Sprint 16 — AdResultStatusRow.
 *
 * Read-only single-row card surfacing `state.adLastResult` in
 * SettingsScreen Section G. sprint-16 screens.md §8.5 / §7.3.
 *
 * Variants (3 way + null):
 *   - 'completed' : icon-check (--success), label "視聴完了"
 *   - 'failed'    : icon-alert-triangle (--warning), label "ロード失敗"
 *   - 'timeout'   : icon-clock (--warning), label "タイムアウト"
 *   - 'none'      : icon-circle (--fg-secondary), label "まだなし",
 *                   no timestamp.
 *
 * Color is never the only signal: each variant uses a distinct icon
 * shape AND a unique label, so monochrome accessibility holds.
 */

function formatOccurredAt(iso: string | null): string {
  if (iso === null) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const month = d.getMonth() + 1;
  const day = d.getDate();
  const hh = d.getHours();
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${month}月${day}日 ${hh}:${mm}`;
}

export type AdResultStatusRowProps = {
  result: StoredAdResult;
};

type Variant = 'completed' | 'failed' | 'timeout' | 'none';

function variantOf(result: StoredAdResult): Variant {
  if (result.result === 'completed') return 'completed';
  if (result.result === 'failed') return 'failed';
  if (result.result === 'timeout') return 'timeout';
  return 'none';
}

function labelOf(variant: Variant): string {
  switch (variant) {
    case 'completed':
      return '視聴完了';
    case 'failed':
      return 'ロード失敗';
    case 'timeout':
      return 'タイムアウト';
    case 'none':
      return 'まだなし';
  }
}

function IconFor({ variant }: { variant: Variant }) {
  switch (variant) {
    case 'completed':
      return <CheckIcon width={20} height={20} />;
    case 'failed':
      return <AlertTriangleIcon width={20} height={20} />;
    case 'timeout':
      return <ClockIcon width={20} height={20} />;
    case 'none':
      return <CircleIcon width={20} height={20} />;
  }
}

export function AdResultStatusRow({ result }: AdResultStatusRowProps) {
  const variant = variantOf(result);
  const label = labelOf(variant);
  const time = formatOccurredAt(result.occurredAt);
  return (
    <div className={`gq-ad-result-row gq-ad-result-row--${variant}`}>
      <span className="gq-ad-result-row__lead">
        <span className="gq-ad-result-row__icon" aria-hidden="true">
          <IconFor variant={variant} />
        </span>
        <span className="gq-ad-result-row__label">{label}</span>
      </span>
      {time && <span className="gq-ad-result-row__time">{time}</span>}
    </div>
  );
}
