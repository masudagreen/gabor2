/**
 * Sprint 12 — ModeTabBar.
 *
 * 3-tab horizontal bar for switching between game modes (A / B / C). Used
 * by RecordsScreen to scope the displayed records to one mode at a time.
 *
 * Behaviour:
 *   - Click / Enter / Space on a tab: activate it.
 *   - Arrow Left / Right: move focus + activate (WAI-ARIA "automatic
 *     activation" tabs pattern, screens.md §7.2 Sprint 12 Minor-5).
 *   - Active tab keeps focus on activate (does not auto-focus the panel).
 *
 * Accessibility:
 *   - role="tablist" on the container.
 *   - role="tab" + aria-selected + tabindex on each tab.
 *   - Active is reflected via color + bottom border + aria-selected (color-
 *     only fallback avoided per system.md §a11y).
 */

import { useCallback, useRef } from 'react';
import { MODE_ORDER, modeMeta } from '../modes';
import type { GameMode } from '../storage/schema';
import './ModeTabBar.css';

export type ModeTabBarProps = {
  current: GameMode;
  onChange: (mode: GameMode) => void;
  /** Optional aria-label override for the tablist root. */
  ariaLabel?: string;
};

export function ModeTabBar({ current, onChange, ariaLabel = 'ゲームモード' }: ModeTabBarProps) {
  const tabsRef = useRef<Array<HTMLButtonElement | null>>([]);

  const focusTab = useCallback((mode: GameMode) => {
    const idx = MODE_ORDER.indexOf(mode);
    const el = tabsRef.current[idx];
    if (el) el.focus();
  }, []);

  const handleKey = useCallback(
    (e: React.KeyboardEvent<HTMLButtonElement>, mode: GameMode) => {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault();
        const idx = MODE_ORDER.indexOf(mode);
        const dir = e.key === 'ArrowRight' ? 1 : -1;
        const nextIdx = (idx + dir + MODE_ORDER.length) % MODE_ORDER.length;
        const nextMode = MODE_ORDER[nextIdx]!;
        onChange(nextMode);
        // Focus follows activation (automatic activation pattern).
        // useEffect would race; defer with rAF.
        requestAnimationFrame(() => focusTab(nextMode));
      } else if (e.key === 'Home') {
        e.preventDefault();
        const first = MODE_ORDER[0]!;
        onChange(first);
        requestAnimationFrame(() => focusTab(first));
      } else if (e.key === 'End') {
        e.preventDefault();
        const last = MODE_ORDER[MODE_ORDER.length - 1]!;
        onChange(last);
        requestAnimationFrame(() => focusTab(last));
      }
    },
    [onChange, focusTab],
  );

  return (
    <div role="tablist" aria-label={ariaLabel} className="gq-mode-tabs">
      {MODE_ORDER.map((m, i) => {
        const meta = modeMeta(m);
        const selected = m === current;
        return (
          <button
            key={m}
            ref={(el) => { tabsRef.current[i] = el; }}
            role="tab"
            type="button"
            id={`gq-mode-tab-${m}`}
            aria-selected={selected}
            aria-controls={`gq-mode-tabpanel-${m}`}
            tabIndex={selected ? 0 : -1}
            className={`gq-mode-tab${selected ? ' gq-mode-tab--active' : ''}`}
            aria-label={`モード ${m}、${meta.name}`}
            onClick={() => onChange(m)}
            onKeyDown={(e) => handleKey(e, m)}
          >
            <span className="gq-mode-tab__letter" aria-hidden="true">{meta.letter}</span>
            <span className="gq-mode-tab__sub" aria-hidden="true">{meta.name}</span>
          </button>
        );
      })}
    </div>
  );
}
