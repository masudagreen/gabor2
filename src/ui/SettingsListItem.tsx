import { useId, type KeyboardEvent, type MouseEvent, type ReactNode } from 'react';
import { ChevronRightIcon } from './icons';
import './SettingsListItem.css';

export type SettingsListItemBaseProps = {
  /** Visible label (e.g. "効果音"). */
  label: string;
  /** Optional sub-text below the label (e.g. "システムに従う"). */
  subText?: string;
  /** Optional left-side icon (used by the danger variant for icon-trash). */
  leadingIcon?: ReactNode;
  /** Sub-pill tag rendered between the label and the right control (used by
   *  disabled-coming Toggles to render「準備中」). */
  trailingTag?: string;
};

/**
 * Sprint 13 SettingsListItem — components.md §9.1.
 *
 * 4 つのバリアント：
 *   - **toggle** / **value** / **read-only**：押下対象でない静的レイアウト。
 *     右側の Control は children として受け取る（Toggle / 値テキスト等）。
 *   - **navigation** / **danger**：ルートが <button>。右端に chevron。
 *     onActivate を必ず受け取る（danger ではラベル文字色が --danger）。
 *   - **segmented**：ラベル上 / Control 下の縦並びレイアウト。Control は
 *     children に渡す（SegmentedControl 等）。押下対象でない（中の
 *     SegmentedControl が SR を担当）。
 */
type Common = SettingsListItemBaseProps & {
  /** Pass true for the disabled-coming visual treatment (opacity + 「準備中」
   *  pill if `trailingTag` 未指定でも自動）。Toggle ボタンが disabled-coming
   *  の場合は Toggle 側に直接 prop を渡す。 */
  disabledComing?: boolean;
};

export type SettingsListItemToggleProps = Common & {
  variant: 'toggle';
  /** Slot for the Toggle component. */
  children: ReactNode;
};

export type SettingsListItemValueProps = Common & {
  variant: 'value';
  /** Right-aligned read-only value text (e.g. "v0.13.0"). */
  value: string;
};

export type SettingsListItemSegmentedProps = Common & {
  variant: 'segmented';
  /** Slot for the SegmentedControl. */
  children: ReactNode;
};

export type SettingsListItemNavigationProps = Common & {
  variant: 'navigation' | 'danger';
  onActivate: () => void;
  /** Override the auto-derived aria-label. */
  ariaLabelOverride?: string;
};

/**
 * Sprint 14 — `time-picker` バリアント。
 * Toggle 行 + 時刻表示 + chevron-right の 2 段構造（同一 li 内）。
 * `aria-disabled` を真の唯一のスイッチとし、permission 別の追加 CSS は
 * 持たない（Evaluator Minor #1）。
 *
 * children には Toggle コンポーネントを渡す（他の toggle variant と同じ）。
 * `timeDisplay` は表示用 "H:mm" 文字列、`onEditTime` は時刻ボタン押下ハンドラ、
 * `pickerDisabled` は時刻ボタンの操作可否を `aria-disabled` で制御する。
 */
export type SettingsListItemTimePickerProps = Common & {
  variant: 'time-picker';
  /** Slot for the Toggle component. */
  children: ReactNode;
  /** Display string, e.g. "8:00". */
  timeDisplay: string;
  /** Called when the time row is activated. Implementations open a
   *  native `<input type="time">` picker via showPicker() / click(). */
  onEditTime: () => void;
  /** When true, the time row is `aria-disabled` and pointer events are
   *  blocked. This is the only switch — there is no separate visual
   *  CSS rule. */
  pickerDisabled: boolean;
  /** Full natural-language aria-label for the time button, e.g.
   *  "朝のリマインダーの時刻：8:00、変更するには押してください". */
  timeAriaLabel: string;
};

export type SettingsListItemProps =
  | SettingsListItemToggleProps
  | SettingsListItemValueProps
  | SettingsListItemSegmentedProps
  | SettingsListItemNavigationProps
  | SettingsListItemTimePickerProps;

export function SettingsListItem(props: SettingsListItemProps) {
  const labelId = useId();
  const subId = useId();
  const tagId = useId();
  const { label, subText, leadingIcon, trailingTag, disabledComing = false } = props;

  if (props.variant === 'navigation' || props.variant === 'danger') {
    const isDanger = props.variant === 'danger';
    const handleClick = (e: MouseEvent<HTMLLIElement>) => {
      if (disabledComing) {
        e.preventDefault();
        return;
      }
      props.onActivate();
    };
    const handleKey = (e: KeyboardEvent<HTMLLIElement>) => {
      if (disabledComing) return;
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') {
        e.preventDefault();
        props.onActivate();
      }
    };
    const cls = [
      'gq-sli',
      'gq-sli--button',
      isDanger ? 'gq-sli--danger' : '',
      disabledComing ? 'gq-sli--coming' : '',
    ]
      .filter(Boolean)
      .join(' ');
    return (
      <li
        className={cls}
        role="button"
        tabIndex={0}
        aria-label={props.ariaLabelOverride ?? label}
        aria-disabled={disabledComing || undefined}
        onClick={handleClick}
        onKeyDown={handleKey}
      >
        {leadingIcon ? (
          <span className="gq-sli__lead" aria-hidden="true">
            {leadingIcon}
          </span>
        ) : null}
        <span className="gq-sli__main">
          <span id={labelId} className="gq-sli__label">
            {label}
          </span>
          {subText ? (
            <span id={subId} className="gq-sli__sub">
              {subText}
            </span>
          ) : null}
        </span>
        {trailingTag ? (
          <span id={tagId} className="gq-sli__tag">
            {trailingTag}
          </span>
        ) : null}
        <span className="gq-sli__chev" aria-hidden="true">
          <ChevronRightIcon width={20} height={20} />
        </span>
      </li>
    );
  }

  if (props.variant === 'value') {
    const cls = ['gq-sli', disabledComing ? 'gq-sli--coming' : ''].filter(Boolean).join(' ');
    return (
      <li className={cls}>
        {leadingIcon ? (
          <span className="gq-sli__lead" aria-hidden="true">
            {leadingIcon}
          </span>
        ) : null}
        <span className="gq-sli__main">
          <span id={labelId} className="gq-sli__label">
            {label}
          </span>
          {subText ? (
            <span id={subId} className="gq-sli__sub">
              {subText}
            </span>
          ) : null}
        </span>
        <span className="gq-sli__value">{props.value}</span>
      </li>
    );
  }

  if (props.variant === 'segmented') {
    // 縦並びレイアウト：ラベル上 / Control 下。
    const cls = ['gq-sli', 'gq-sli--seg', disabledComing ? 'gq-sli--coming' : '']
      .filter(Boolean)
      .join(' ');
    return (
      <li className={cls}>
        <span id={labelId} className="gq-sli__label">
          {label}
        </span>
        {subText ? (
          <span id={subId} className="gq-sli__sub">
            {subText}
          </span>
        ) : null}
        <div className="gq-sli__seg-slot">{props.children}</div>
      </li>
    );
  }

  if (props.variant === 'time-picker') {
    // Sprint 14: 2 段構造（Toggle 行 + 時刻ボタン）。同一 <li>。区切り線なし。
    const tpProps = props;
    const cls = ['gq-sli', 'gq-sli--tp', disabledComing ? 'gq-sli--coming' : '']
      .filter(Boolean)
      .join(' ');
    const handleTimeClick = (e: MouseEvent<HTMLButtonElement>) => {
      if (tpProps.pickerDisabled) {
        e.preventDefault();
        return;
      }
      tpProps.onEditTime();
    };
    return (
      <li className={cls}>
        <div className="gq-sli__tp-toggle-row">
          {leadingIcon ? (
            <span className="gq-sli__lead" aria-hidden="true">
              {leadingIcon}
            </span>
          ) : null}
          <span className="gq-sli__main">
            <span id={labelId} className="gq-sli__label">
              {label}
            </span>
            {subText ? (
              <span id={subId} className="gq-sli__sub">
                {subText}
              </span>
            ) : null}
          </span>
          {trailingTag ? (
            <span id={tagId} className="gq-sli__tag">
              {trailingTag}
            </span>
          ) : null}
          <span className="gq-sli__control">{tpProps.children}</span>
        </div>
        <button
          type="button"
          className="gq-sli__tp-time-row"
          aria-label={tpProps.timeAriaLabel}
          aria-disabled={tpProps.pickerDisabled || undefined}
          tabIndex={0}
          onClick={handleTimeClick}
        >
          <span className="gq-sli__tp-time">{tpProps.timeDisplay}</span>
          <span className="gq-sli__tp-chev" aria-hidden="true">
            <ChevronRightIcon width={20} height={20} />
          </span>
        </button>
      </li>
    );
  }

  // toggle variant — children は Toggle コンポーネント
  const toggleProps = props as SettingsListItemToggleProps;
  const cls = ['gq-sli', disabledComing ? 'gq-sli--coming' : ''].filter(Boolean).join(' ');
  return (
    <li className={cls}>
      {leadingIcon ? (
        <span className="gq-sli__lead" aria-hidden="true">
          {leadingIcon}
        </span>
      ) : null}
      <span className="gq-sli__main">
        <span id={labelId} className="gq-sli__label">
          {label}
        </span>
        {subText ? (
          <span id={subId} className="gq-sli__sub">
            {subText}
          </span>
        ) : null}
      </span>
      {trailingTag ? (
        <span id={tagId} className="gq-sli__tag">
          {trailingTag}
        </span>
      ) : null}
      <span className="gq-sli__control">{toggleProps.children}</span>
    </li>
  );
}
