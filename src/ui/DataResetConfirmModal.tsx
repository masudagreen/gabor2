import { useEffect, useId, useRef, type ReactNode } from 'react';
import { Button } from './Button';
import { AlertTriangleIcon } from './icons';
import './DataResetConfirmModal.css';

export type DataResetConfirmModalProps = {
  open: boolean;
  /** Bullet items rendered as the dynamic deletion list. */
  items: ReadonlyArray<ReactNode>;
  /** Inline error shown above the actions when storage.clear() fails. */
  errorMessage?: string | null;
  onCancel: () => void;
  onConfirm: () => void;
};

/**
 * Sprint 13 DataResetConfirmModal — screens.md §6 / components.md §9.4
 * (ConfirmModal の `danger` バリアント拡張).
 *
 * - 構造：⚠ アイコン + danger 色のタイトル「すべての記録をリセットしますか？」
 *   / 本文「以下のデータがすべて削除されます：」/ 動的な削除リスト
 *   / 強調「この操作は取り消せません。」/ アクション 2 ボタン横並び。
 * - 初期フォーカスは「キャンセル」（左）に置き、誤押しで破壊的操作が
 *   走らないようにする（components.md §ConfirmModal 既存規約）。
 * - Esc / モーダル外タップでキャンセル。
 *
 * 既存 ConfirmModal を流用しなかった理由：danger バリアントでは
 *   (a) タイトル左にアイコン
 *   (b) 削除リスト（動的）の <ul> が必要
 *   (c) 強調文「この操作は取り消せません。」を本文末尾に danger 色で配置
 * という構造差があるため、専用コンポーネントとして実装する。
 */
export function DataResetConfirmModal({
  open,
  items,
  errorMessage = null,
  onCancel,
  onConfirm,
}: DataResetConfirmModalProps) {
  const cancelRef = useRef<HTMLButtonElement | null>(null);
  const titleId = useId();
  const descId = useId();

  useEffect(() => {
    if (!open) return;
    // Initial focus on Cancel (the left, non-destructive button).
    const t = window.setTimeout(() => cancelRef.current?.focus(), 0);
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onCancel();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener('keydown', handleKey);
    };
  }, [open, onCancel]);

  if (!open) return null;
  return (
    <div className="gq-modal" role="presentation">
      <div className="gq-modal__scrim" onClick={onCancel} aria-hidden="true" />
      <div
        className="gq-modal__card gq-rs-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descId}
      >
        <h2 id={titleId} className="gq-modal__title gq-rs-title">
          <span className="gq-rs-title__icon" aria-hidden="true">
            <AlertTriangleIcon width={20} height={20} />
          </span>
          すべての記録をリセットしますか？
        </h2>
        <p id={descId} className="gq-rs-intro">
          以下のデータがすべて削除されます：
        </p>
        <ul className="gq-rs-list">
          {items.map((item, i) => (
            <li key={i} className="gq-rs-list__item">
              {item}
            </li>
          ))}
        </ul>
        <p className="gq-rs-warning">この操作は取り消せません。</p>
        {errorMessage ? (
          <p className="gq-rs-error" role="alert">
            {errorMessage}
          </p>
        ) : null}
        <div className="gq-modal__actions">
          <Button ref={cancelRef} variant="secondary" size="md" onClick={onCancel}>
            キャンセル
          </Button>
          <Button
            variant="danger"
            size="md"
            onClick={onConfirm}
            aria-label="すべての記録をリセットして、初期状態に戻す"
          >
            {errorMessage ? 'もう一度試す' : 'リセットする'}
          </Button>
        </div>
      </div>
    </div>
  );
}
