/**
 * Sprint 12 — ModePreviewIllustration.
 *
 * Lightweight, decorative SVG glyph that hints at each mode's gameplay
 * (Sprint 12 §2.3 / mockups). Per system.md §0 we keep these abstract —
 * no per-mode color tokens, no animation. All illustrations are
 * `aria-hidden` (the surrounding ModeCard description carries the
 * meaning).
 */

import type { GameMode } from '../storage/schema';
import './ModePreviewIllustration.css';

export type ModePreviewIllustrationProps = {
  mode: GameMode;
};

export function ModePreviewIllustration({ mode }: ModePreviewIllustrationProps) {
  return (
    <div className="gq-mode-prev" aria-hidden="true">
      {mode === 'A' ? <PreviewA /> : null}
      {mode === 'B' ? <PreviewB /> : null}
      {mode === 'C' ? <PreviewC /> : null}
    </div>
  );
}

function PreviewA() {
  // 4×3 grid of small Gabor-ish circles. One has a success-tone ring.
  const cells: { cx: number; cy: number; foundIdx?: boolean }[] = [];
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 4; c++) {
      cells.push({ cx: 24 + c * 36, cy: 14 + r * 26 });
    }
  }
  const FOUND = 5; // index of the "found" cell
  return (
    <svg viewBox="0 0 168 92" className="gq-mode-prev__svg gq-mode-prev__svg--a">
      <defs>
        <radialGradient id="gq-prevA-gabor" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#4a4a4a" />
          <stop offset="60%" stopColor="#888888" />
          <stop offset="100%" stopColor="#808080" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect x="0" y="0" width="168" height="92" rx="10" className="gq-mode-prev__field" />
      {cells.map((c, idx) => (
        <g key={idx}>
          <circle cx={c.cx} cy={c.cy} r="9" fill="url(#gq-prevA-gabor)" />
          <line
            x1={c.cx - 6}
            y1={c.cy}
            x2={c.cx + 6}
            y2={c.cy}
            className="gq-mode-prev__stroke-a"
          />
          {idx === FOUND ? (
            <circle cx={c.cx} cy={c.cy} r="11" fill="none" className="gq-mode-prev__success-ring" />
          ) : null}
        </g>
      ))}
    </svg>
  );
}

function PreviewB() {
  // 4×2 of card-back rectangles. Two centre cards face up + match-ring.
  const cards: { x: number; y: number; faceUp?: 'left' | 'right' }[] = [];
  const colXs = [27, 67, 107, 147];
  const rowYs = [16, 56];
  for (const y of rowYs) {
    for (const x of colXs) {
      cards.push({ x, y });
    }
  }
  cards[1] = { x: cards[1]!.x, y: cards[1]!.y, faceUp: 'left' }; // pos col 2 row 1
  cards[2] = { x: cards[2]!.x, y: cards[2]!.y, faceUp: 'right' }; // pos col 3 row 1
  return (
    <svg viewBox="0 0 168 92" className="gq-mode-prev__svg gq-mode-prev__svg--b">
      <defs>
        <radialGradient id="gq-prevB-gabor" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#4a4a4a" />
          <stop offset="60%" stopColor="#888888" />
          <stop offset="100%" stopColor="#808080" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect x="0" y="0" width="168" height="92" rx="10" className="gq-mode-prev__field" />
      {cards.map((c, idx) => (
        <g key={idx}>
          {c.faceUp ? (
            <>
              <rect
                x={c.x - 13}
                y={c.y - 16}
                width="26"
                height="32"
                rx="4"
                className="gq-mode-prev__card-up"
              />
              <circle cx={c.x} cy={c.y} r="9" fill="url(#gq-prevB-gabor)" />
              <line
                x1={c.x - 6}
                y1={c.y}
                x2={c.x + 6}
                y2={c.y}
                className="gq-mode-prev__stroke-b"
              />
            </>
          ) : (
            <rect
              x={c.x - 13}
              y={c.y - 16}
              width="26"
              height="32"
              rx="4"
              className="gq-mode-prev__card-down"
            />
          )}
        </g>
      ))}
      <rect
        x={cards[1]!.x - 15}
        y={cards[1]!.y - 18}
        width="64"
        height="36"
        rx="6"
        className="gq-mode-prev__pair-ring"
        fill="none"
      />
    </svg>
  );
}

function PreviewC() {
  // Horizontal row of 5 patches; one has a different orientation +
  // warning-tone outline ring.
  const cells = [16, 50, 84, 118, 152];
  const ODD = 2; // middle one
  return (
    <svg viewBox="0 0 168 92" className="gq-mode-prev__svg gq-mode-prev__svg--c">
      <defs>
        <radialGradient id="gq-prevC-gabor" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#4a4a4a" />
          <stop offset="60%" stopColor="#888888" />
          <stop offset="100%" stopColor="#808080" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect x="0" y="0" width="168" height="92" rx="10" className="gq-mode-prev__field" />
      {cells.map((cx, idx) => (
        <g key={idx}>
          <circle cx={cx} cy={46} r="13" fill="url(#gq-prevC-gabor)" />
          <line
            x1={idx === ODD ? cx - 8 : cx - 9}
            y1={idx === ODD ? 46 - 8 : 46}
            x2={idx === ODD ? cx + 8 : cx + 9}
            y2={idx === ODD ? 46 + 8 : 46}
            className="gq-mode-prev__stroke-c"
          />
          {idx === ODD ? (
            <circle cx={cx} cy={46} r="15" fill="none" className="gq-mode-prev__warning-ring" />
          ) : null}
        </g>
      ))}
    </svg>
  );
}
