/**
 * RecordsScreen — sprint-9/screens.md §3.
 *
 * Best-records list. 5 RecordsTable cards (Lv 1 → Lv 5, ascending) +
 * BackHeader to return Home + a footer note. No interaction beyond
 * the back button. Renders successfully even when `bestScores` is
 * fully empty (the empty card stack itself communicates "your
 * records will live here").
 */

import { type ReactNode } from 'react';
import { BackHeader } from '../ui/BackHeader';
import { RecordsTable } from '../ui/RecordsTable';
import { ALL_DIFFICULTY_LEVELS, type StoredBestScores } from '../storage';
import './RecordsScreen.css';

export type RecordsScreenProps = {
  bestScores: StoredBestScores;
  onBackToHome: () => void;
  /** Optional: render a banner above the records list (StorageError). */
  banner?: ReactNode;
};

export function RecordsScreen({ bestScores, onBackToHome, banner }: RecordsScreenProps) {
  return (
    <main className="gq-records" role="main">
      <BackHeader title="ベスト記録" onBack={onBackToHome} />
      <div className="gq-records__body">
        {banner ? <div className="gq-records__banner">{banner}</div> : null}
        <div className="gq-records__stack">
          <h2 className="gq-records__heading">難易度ごとのベスト</h2>
          {ALL_DIFFICULTY_LEVELS.map((lvl) => (
            <RecordsTable key={lvl} level={lvl} records={bestScores[lvl]} />
          ))}
          <p className="gq-records__footer">記録は端末内に保存されます</p>
        </div>
      </div>
    </main>
  );
}
