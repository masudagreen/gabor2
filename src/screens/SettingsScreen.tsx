import { useCallback, useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react';
import { AdResultStatusRow } from '../ui/AdResultStatusRow';
import { AdTimerStatusCard } from '../ui/AdTimerStatusCard';
import { BackHeader } from '../ui/BackHeader';
import { Banner } from '../ui/Banner';
import { Button } from '../ui/Button';
import { ConfirmModal } from '../ui/ConfirmModal';
import { DifficultySelector } from '../ui/DifficultySelector';
import { SegmentedControl } from '../ui/SegmentedControl';
import { SettingsListItem } from '../ui/SettingsListItem';
import { Toggle } from '../ui/Toggle';
import { TrashIcon } from '../ui/icons';
import type { GameMode, PersistedState, StoredNotifications } from '../storage';
import type { DifficultyLevel, DifficultyMode } from '../session/difficulty';
import { formatHHMMShort } from '../session/reminderTime';
import { disableDevMode, isDevModeEnabled, persistDevMode } from '../session/devMode';
import type { NotificationPermissionState } from '../hooks/useNotificationPermission';
import { fireReminder } from '../hooks/useReminderScheduler';
import './SettingsScreen.css';

/**
 * Sprint 13 SettingsScreen — screens.md §2 / §3.
 *
 * 6 つの Section（通知 / トレーニング / フィードバック / 外観 / 使い方・情報
 * / データ）を BackHeader 配下に縦スクロールで並べる。
 *
 * - 「次セッションから反映」原則：保存は即時、効果はカラーテーマ以外は
 *   次セッションから（Section B のみ SectionFooter で明示）。
 * - データリセットは Section F（最下段）に配置し、誤タップを物理 + 視覚 +
 *   確認ダイアログで 3 重に防ぐ。
 * - すべての Control は親（SettingsScreenProps）経由で setState に橋渡し。
 *   この画面自体はローカルステートを持たない（永続化と表示の二重管理を回避）。
 */

const APP_VERSION = 'v0.13.0';

export type SettingsScreenProps = {
  state: PersistedState;
  onChangeSettings: (patch: Partial<PersistedState['settings']>) => void;
  onChangeDifficulty: (next: { mode: DifficultyMode; level: DifficultyLevel }) => void;
  onChangeSessionDuration: (sec: number) => void;
  onBack: () => void;
  onOpenOnboarding: () => void;
  onOpenDisclaimer: () => void;
  onOpenPolicy: () => void;
  onOpenResetConfirm: () => void;
  /** Optional banner (StorageError) rendered above the list. */
  banner?: ReactNode;
  /** Sprint 14 — notification permission flow. */
  notificationPermission: NotificationPermissionState;
  onRequestNotificationPrompt: () => void;
  onChangeNotifications: (next: StoredNotifications) => void;
  /** Sprint 15 — 開発者向け Section G のアクション（オプトイン時のみ DOM に存在）。
   *  これらは「破壊的でないテスト操作」のみ。本番ユーザーには見えない。 */
  onSetAdFlagForTest?: () => void;
  onResetAdTimerForTest?: () => void;
  onDevModeOffToast?: () => void;
  /** Sprint 16 — 広告ロードシミュレーションの設定（Section G 拡張）。
   *  押下で localStorage.gaborquest:adsim を更新し、次回 AdScreen 起動時の
   *  DummyAdProvider の挙動を切替える（sprint-16 screens.md §7.5）。 */
  onSetAdSimFail?: () => void;
  onSetAdSimTimeout?: () => void;
  onSetAdSimSlow?: () => void;
  onClearAdSim?: () => void;
};

export function SettingsScreen({
  state,
  onChangeSettings,
  onChangeDifficulty,
  onChangeSessionDuration,
  onBack,
  onOpenOnboarding,
  onOpenDisclaimer,
  onOpenPolicy,
  onOpenResetConfirm,
  banner,
  notificationPermission,
  onRequestNotificationPrompt,
  onChangeNotifications,
  onSetAdFlagForTest,
  onResetAdTimerForTest,
  onDevModeOffToast,
  onSetAdSimFail,
  onSetAdSimTimeout,
  onSetAdSimSlow,
  onClearAdSim,
}: SettingsScreenProps) {
  const currentMode: GameMode = state.modes.currentMode;
  const dur = state.modes.durationsSec[currentMode];

  const difficulty = state.difficulties[currentMode];
  const statusLine = useMemo(() => {
    return difficulty.mode === 'auto'
      ? `現在：Lv ${difficulty.level} 自動調整中`
      : `現在：Lv ${difficulty.level} 固定中`;
  }, [difficulty.mode, difficulty.level]);

  const handleSession = useCallback(
    (sec: number) => onChangeSessionDuration(sec),
    [onChangeSessionDuration],
  );
  const handleSound = useCallback(
    (next: boolean) => onChangeSettings({ sound: next }),
    [onChangeSettings],
  );
  const handleHaptics = useCallback(
    (next: boolean) => onChangeSettings({ haptics: next }),
    [onChangeSettings],
  );
  const handleColorScheme = useCallback(
    (next: 'system' | 'light' | 'dark') => onChangeSettings({ colorScheme: next }),
    [onChangeSettings],
  );

  const headingNotifId = useId();
  const headingTrainId = useId();
  const headingFeedbackId = useId();
  const headingApprId = useId();
  const headingInfoId = useId();
  const headingDataId = useId();
  const headingDevId = useId();

  /* ---- Sprint 15 — Section G「開発者向け表示」 ---- */
  // 起動時に opt-in 状態を初期化。?dev=1 が立っていれば localStorage に
  // 永続化し、以降は localStorage 単独でも表示され続ける（screens.md §6.2）。
  const [devVisible, setDevVisible] = useState<boolean>(() => isDevModeEnabled());
  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const u = new URL(window.location.href);
      if (u.searchParams.get('dev') === '1') {
        persistDevMode();
      }
    } catch {
      /* swallow */
    }
  }, []);

  // ConfirmModal 状態（Section G の Sprint 15 + Sprint 16 アクション用）。
  // - 'set-flag' / 'reset-acc' : Sprint 15 既存
  // - 'sim-fail' / 'sim-timeout' / 'sim-slow' : Sprint 16 新規
  // - 'sim-clear' : ConfirmModal なし（即時実行、sprint-16 §7.5.4）
  type ConfirmKind =
    | 'set-flag'
    | 'reset-acc'
    | 'sim-fail'
    | 'sim-timeout'
    | 'sim-slow'
    | null;
  const [confirmKind, setConfirmKind] = useState<ConfirmKind>(null);

  const handleConfirmCancel = useCallback(() => {
    setConfirmKind(null);
  }, []);

  const handleConfirm = useCallback(() => {
    if (confirmKind === 'set-flag') {
      onSetAdFlagForTest?.();
    } else if (confirmKind === 'reset-acc') {
      onResetAdTimerForTest?.();
    } else if (confirmKind === 'sim-fail') {
      onSetAdSimFail?.();
    } else if (confirmKind === 'sim-timeout') {
      onSetAdSimTimeout?.();
    } else if (confirmKind === 'sim-slow') {
      onSetAdSimSlow?.();
    }
    setConfirmKind(null);
  }, [
    confirmKind,
    onSetAdFlagForTest,
    onResetAdTimerForTest,
    onSetAdSimFail,
    onSetAdSimTimeout,
    onSetAdSimSlow,
  ]);

  const handleDevOff = useCallback(() => {
    disableDevMode();
    setDevVisible(false);
    onDevModeOffToast?.();
  }, [onDevModeOffToast]);

  return (
    <main className="gq-settings" role="main" aria-labelledby="gq-settings-h1">
      <BackHeader title="設定" onBack={onBack} />
      {banner ? <div className="gq-settings__banner">{banner}</div> : null}

      {/* visually hidden alias for the BackHeader h1, used as labelledby. */}
      <span id="gq-settings-h1" className="sr-only">
        設定
      </span>

      {/* ============== Section A: 通知（Sprint 14 で active 化）============== */}
      <NotificationsSection
        notifications={state.settings.notifications}
        permission={notificationPermission}
        onChangeNotifications={onChangeNotifications}
        onRequestNotificationPrompt={onRequestNotificationPrompt}
        headingId={headingNotifId}
      />

      {/* ============== Section B: トレーニング ============== */}
      <section className="gq-settings__sec" aria-labelledby={headingTrainId}>
        <h2 id={headingTrainId} className="gq-settings__h">
          トレーニング
        </h2>
        <ul className="gq-settings__list">
          <SettingsListItem variant="segmented" label="セッション時間">
            <SegmentedControl
              ariaLabel="セッション時間"
              options={[
                { value: 180, label: '3分', ariaLabel: '3分' },
                { value: 300, label: '5分', ariaLabel: '5分' },
                { value: 600, label: '10分', ariaLabel: '10分' },
              ]}
              value={dur}
              onChange={handleSession}
            />
          </SettingsListItem>
          <li className="gq-settings__diff-item">
            <DifficultySelector
              mode={difficulty.mode}
              level={difficulty.level}
              onChange={onChangeDifficulty}
            />
            <p className="gq-settings__status">{statusLine}</p>
          </li>
        </ul>
        <p className="gq-settings__foot">変更は次のセッションから反映されます。</p>
      </section>

      {/* ============== Section C: フィードバック ============== */}
      <section className="gq-settings__sec" aria-labelledby={headingFeedbackId}>
        <h2 id={headingFeedbackId} className="gq-settings__h">
          フィードバック
        </h2>
        <ul className="gq-settings__list">
          <SettingsListItem variant="toggle" label="効果音">
            <Toggle
              checked={state.settings.sound}
              onChange={handleSound}
              ariaLabel="効果音"
            />
          </SettingsListItem>
          <SettingsListItem variant="toggle" label="触覚フィードバック（バイブ）">
            <Toggle
              checked={state.settings.haptics}
              onChange={handleHaptics}
              ariaLabel="触覚フィードバック（バイブ）"
            />
          </SettingsListItem>
        </ul>
        <p className="gq-settings__foot">音はオフィス利用などに配慮し、既定でオフ。</p>
      </section>

      {/* ============== Section D: 外観 ============== */}
      <section className="gq-settings__sec" aria-labelledby={headingApprId}>
        <h2 id={headingApprId} className="gq-settings__h">
          外観
        </h2>
        <ul className="gq-settings__list">
          <SettingsListItem variant="segmented" label="カラーテーマ">
            <SegmentedControl
              ariaLabel="カラーテーマ"
              options={[
                { value: 'system', label: 'システム', ariaLabel: 'カラーテーマ：システム' },
                { value: 'light', label: 'ライト', ariaLabel: 'カラーテーマ：ライト' },
                { value: 'dark', label: 'ダーク', ariaLabel: 'カラーテーマ：ダーク' },
              ]}
              value={state.settings.colorScheme}
              onChange={handleColorScheme}
            />
          </SettingsListItem>
        </ul>
      </section>

      {/* ============== Section E: 使い方・情報 ============== */}
      <section className="gq-settings__sec" aria-labelledby={headingInfoId}>
        <h2 id={headingInfoId} className="gq-settings__h">
          使い方・情報
        </h2>
        <ul className="gq-settings__list">
          <SettingsListItem
            variant="navigation"
            label="使い方を見直す"
            onActivate={onOpenOnboarding}
            ariaLabelOverride="使い方ガイドを再表示する"
          />
          <SettingsListItem
            variant="navigation"
            label="医療免責"
            onActivate={onOpenDisclaimer}
            ariaLabelOverride="医療免責を表示する"
          />
          <SettingsListItem
            variant="navigation"
            label="プライバシーポリシー"
            onActivate={onOpenPolicy}
            ariaLabelOverride="プライバシーポリシーを表示する"
          />
          <SettingsListItem variant="value" label="バージョン" value={APP_VERSION} />
        </ul>
      </section>

      {/* ============== Section F: データ ============== */}
      <section className="gq-settings__sec" aria-labelledby={headingDataId}>
        <h2 id={headingDataId} className="gq-settings__h">
          データ
        </h2>
        <ul className="gq-settings__list">
          <SettingsListItem
            variant="danger"
            label="すべての記録をリセット"
            leadingIcon={<TrashIcon width={20} height={20} />}
            onActivate={onOpenResetConfirm}
            ariaLabelOverride="すべての記録をリセットする"
          />
        </ul>
        <p className="gq-settings__foot gq-settings__foot--danger">
          この操作は取り消せません。
        </p>
      </section>

      {/* ============== Sprint 15 — Section G: 開発者向け表示（opt-in） ============== */}
      {devVisible ? (
        <section
          className="gq-settings__sec gq-settings__sec--dev"
          aria-labelledby={headingDevId}
          data-dev="1"
        >
          <h2 id={headingDevId} className="gq-settings__h">
            開発者向け表示
          </h2>
          <ul className="gq-settings__list gq-settings__list--dev">
            <li className="gq-settings__dev-card">
              <span className="gq-settings__dev-card-h">広告タイマー</span>
              <AdTimerStatusCard
                accumulatedSec={state.adTimer.accumulatedSec}
                showAdOnNextLaunch={state.adTimer.showAdOnNextLaunch}
                lastResetAt={state.adTimer.lastResetAt}
              />
            </li>
            {/* Sprint 16 — Direct child <li> for the read-only result row.
                Wrapping it in <li> keeps the <ul> > <li> structure valid
                (Evaluator Minor #3) — the row itself is just a presentation
                card, no interactive child. */}
            <li className="gq-settings__dev-card">
              <span className="gq-settings__dev-card-h">直近の広告結果</span>
              <AdResultStatusRow result={state.adLastResult} />
            </li>
            <SettingsListItem
              variant="navigation"
              label="テスト用：今すぐフラグを立てる"
              onActivate={() => setConfirmKind('set-flag')}
              ariaLabelOverride="テスト用：次回広告フラグを今すぐ立てる"
            />
            <SettingsListItem
              variant="navigation"
              label="テスト用：累積をリセット"
              onActivate={() => setConfirmKind('reset-acc')}
              ariaLabelOverride="テスト用：広告タイマーの累積をリセット"
            />
            {/* Sprint 16 — adsim test actions (sprint-16 §7.5) */}
            <SettingsListItem
              variant="navigation"
              label="テスト用：次回ロードを失敗にする"
              onActivate={() => setConfirmKind('sim-fail')}
              ariaLabelOverride="テスト用：次回の広告ロードを失敗にする"
            />
            <SettingsListItem
              variant="navigation"
              label="テスト用：次回ロードをタイムアウトにする"
              onActivate={() => setConfirmKind('sim-timeout')}
              ariaLabelOverride="テスト用：次回の広告ロードをタイムアウトにする"
            />
            <SettingsListItem
              variant="navigation"
              label="テスト用：次回ロードを低速にする"
              onActivate={() => setConfirmKind('sim-slow')}
              ariaLabelOverride="テスト用：次回の広告ロードを低速にする"
            />
            <SettingsListItem
              variant="navigation"
              label="テスト用：シミュレーション設定をクリア"
              onActivate={() => onClearAdSim?.()}
              ariaLabelOverride="テスト用：広告ロードのシミュレーション設定をクリア"
            />
            <SettingsListItem
              variant="navigation"
              label="開発者モード OFF"
              onActivate={handleDevOff}
              ariaLabelOverride="開発者モードをオフにし、Section G を非表示にする"
            />
          </ul>
          <p className="gq-settings__foot">
            この Section は ?dev=1 で表示されます。
          </p>
        </section>
      ) : null}

      {/* Sprint 15 — Section G の Confirm Modal（info バリアント） */}
      <ConfirmModal
        open={confirmKind === 'set-flag'}
        title="次回広告フラグを立てますか？"
        body="次回起動時に広告 placeholder を表示するフラグを立てます。アプリを再起動して動作を確認できます。"
        cancelLabel="キャンセル"
        confirmLabel="実行する"
        confirmTone="primary"
        onCancel={handleConfirmCancel}
        onConfirm={handleConfirm}
      />
      <ConfirmModal
        open={confirmKind === 'reset-acc'}
        title="広告タイマーをリセットしますか？"
        body="累積秒を 0 に戻し、フラグもオフにします。"
        cancelLabel="キャンセル"
        confirmLabel="実行する"
        confirmTone="primary"
        onCancel={handleConfirmCancel}
        onConfirm={handleConfirm}
      />
      {/* Sprint 16 — adsim ConfirmModals (sprint-16 §7.5.1〜7.5.3) */}
      <ConfirmModal
        open={confirmKind === 'sim-fail'}
        title="次回の広告ロードを失敗に設定しますか？"
        body="次回 AdScreen が表示されたとき、ロードに失敗してホームに戻ります。フラグは維持されるので、再起動するとさらに再試行されます。"
        cancelLabel="キャンセル"
        confirmLabel="実行する"
        confirmTone="primary"
        onCancel={handleConfirmCancel}
        onConfirm={handleConfirm}
      />
      <ConfirmModal
        open={confirmKind === 'sim-timeout'}
        title="次回の広告ロードをタイムアウトに設定しますか？"
        body="次回 AdScreen が表示されたとき、10 秒のタイムアウトでホームに戻ります。"
        cancelLabel="キャンセル"
        confirmLabel="実行する"
        confirmTone="primary"
        onCancel={handleConfirmCancel}
        onConfirm={handleConfirm}
      />
      <ConfirmModal
        open={confirmKind === 'sim-slow'}
        title="次回の広告ロードを低速に設定しますか？"
        body="次回 AdScreen が表示されたとき、ロードに 7 秒かかり、5 秒経過した時点でスピナーが表示されます。"
        cancelLabel="キャンセル"
        confirmLabel="実行する"
        confirmTone="primary"
        onCancel={handleConfirmCancel}
        onConfirm={handleConfirm}
      />
    </main>
  );
}

/* ============== Sprint 14 — Section A 通知サブコンポーネント ============== */

type NotificationsSectionProps = {
  notifications: StoredNotifications;
  permission: NotificationPermissionState;
  onChangeNotifications: (next: StoredNotifications) => void;
  onRequestNotificationPrompt: () => void;
  headingId: string;
};

function NotificationsSection({
  notifications,
  permission,
  onChangeNotifications,
  onRequestNotificationPrompt,
  headingId,
}: NotificationsSectionProps) {
  // aria-live announcements for time-change confirmations.
  const [liveMsg, setLiveMsg] = useState('');
  // Allow the user to dismiss the warning Banner once per launch — but
  // re-show it when the user actively tries to ON a Toggle while denied.
  const [warningDismissed, setWarningDismissed] = useState(false);
  const morningRef = useRef<HTMLInputElement | null>(null);
  const eveningRef = useRef<HTMLInputElement | null>(null);

  // Reset the dismissed flag whenever the permission state itself changes
  // (e.g. user re-grants in OS settings while the tab is open).
  useEffect(() => {
    setWarningDismissed(false);
  }, [permission]);

  const isUnsupported = permission === 'unsupported';
  const isDenied = permission === 'denied';
  const isGranted = permission === 'granted';

  // 「Toggle ON にしようとした → permission flow に乗せる or Banner 再表示」
  const handleToggleAttempt = useCallback(
    (kind: 'morning' | 'evening' | 'streakReminder', nextEnabled: boolean) => {
      if (isUnsupported) return; // disabled-coming-style; should not be invoked
      // OFF → 即座に保存（permission 不要）
      if (!nextEnabled) {
        const next: StoredNotifications = { ...notifications };
        if (kind === 'morning') next.morning = { ...notifications.morning, enabled: false };
        else if (kind === 'evening') next.evening = { ...notifications.evening, enabled: false };
        else next.streakReminder = { ...notifications.streakReminder, enabled: false };
        onChangeNotifications(next);
        setLiveMsg(toggleAnnouncement(kind, false));
        return;
      }
      // ON 試行
      if (isDenied) {
        // 再度 Banner を出して案内（components.md §Banner Sprint 14 例外規約）
        setWarningDismissed(false);
        setLiveMsg(
          '通知が許可されていません。OS の設定で許可してください。',
        );
        return;
      }
      if (isGranted) {
        // 即座に ON
        const next: StoredNotifications = { ...notifications };
        if (kind === 'morning') next.morning = { ...notifications.morning, enabled: true };
        else if (kind === 'evening') next.evening = { ...notifications.evening, enabled: true };
        else next.streakReminder = { ...notifications.streakReminder, enabled: true };
        onChangeNotifications(next);
        setLiveMsg(toggleAnnouncement(kind, true));
        return;
      }
      // permission === 'default' → 親に prompt 表示を依頼
      // （親側で permission 取得後、granted のときに Toggle を ON する）
      onRequestNotificationPrompt();
    },
    [
      isUnsupported,
      isDenied,
      isGranted,
      notifications,
      onChangeNotifications,
      onRequestNotificationPrompt,
    ],
  );

  // 時刻変更（朝・夜）— `<input type="time">` の change から
  const handleTimeChange = useCallback(
    (kind: 'morning' | 'evening', nextHHMM: string) => {
      // Validate. mergeWithDefaults will also normalise on next load.
      const m = nextHHMM.match(/^(\d{1,2}):(\d{2})$/);
      if (!m) return;
      const padded = `${String(Number(m[1])).padStart(2, '0')}:${m[2]}`;
      const next: StoredNotifications = { ...notifications };
      if (kind === 'morning') next.morning = { ...notifications.morning, time: padded };
      else next.evening = { ...notifications.evening, time: padded };
      onChangeNotifications(next);
      setLiveMsg(
        `${kind === 'morning' ? '朝' : '夜'}のリマインダーを ${formatHHMMShort(padded)} に設定しました`,
      );
    },
    [notifications, onChangeNotifications],
  );

  // 「テスト通知を送る」ボタン
  const handleTest = useCallback(() => {
    if (!isGranted) return;
    fireReminder('morning'); // morning copy as a sample
    setLiveMsg('テスト通知を送信しました。');
  }, [isGranted]);

  const morningLabel = `朝のリマインダーの時刻：${formatHHMMShort(
    notifications.morning.time,
  )}、変更するには押してください`;
  const eveningLabel = `夜のリマインダーの時刻：${formatHHMMShort(
    notifications.evening.time,
  )}、変更するには押してください`;

  const showDeniedBanner = isDenied && !warningDismissed;
  const showUnsupportedBanner = isUnsupported;

  return (
    <section
      className="gq-settings__sec"
      aria-labelledby={headingId}
      data-perm={permission}
    >
      <h2 id={headingId} className="gq-settings__h">
        通知
      </h2>

      {showDeniedBanner ? (
        <div className="gq-settings__noti-banner">
          <Banner
            variant="warning"
            title="通知が許可されていません"
            onDismiss={() => setWarningDismissed(true)}
          >
            通知をオンにするには、お使いのブラウザのサイト設定で「通知」を許可してください。
          </Banner>
        </div>
      ) : null}
      {showUnsupportedBanner ? (
        <div className="gq-settings__noti-banner">
          <Banner variant="info" title="お使いのブラウザは通知に対応していません">
            ホーム画面に追加すると使えることがあります（PWA）。
          </Banner>
        </div>
      ) : null}

      <ul className="gq-settings__list">
        {/* 朝のリマインダー */}
        <SettingsListItem
          variant="time-picker"
          label="朝のリマインダー"
          subText={
            notifications.morning.enabled ? undefined : '設定した時刻にお知らせ'
          }
          disabledComing={isUnsupported}
          timeDisplay={formatHHMMShort(notifications.morning.time)}
          pickerDisabled={
            !isGranted || !notifications.morning.enabled
          }
          timeAriaLabel={morningLabel}
          onEditTime={() => {
            const el = morningRef.current;
            if (!el) return;
            type ElWithShowPicker = HTMLInputElement & { showPicker?: () => void };
            const withSP = el as ElWithShowPicker;
            if (typeof withSP.showPicker === 'function') {
              try {
                withSP.showPicker();
                return;
              } catch {
                // fall through to .click() fallback
              }
            }
            el.click();
          }}
        >
          <Toggle
            checked={isGranted && notifications.morning.enabled}
            disabledComing={isUnsupported}
            onChange={(next) => handleToggleAttempt('morning', next)}
            ariaLabel={`朝のリマインダー、${isGranted && notifications.morning.enabled ? 'オン' : 'オフ'}`}
          />
          <input
            ref={morningRef}
            type="time"
            className="gq-settings__time-input"
            value={notifications.morning.time}
            step={900}
            onChange={(e) => handleTimeChange('morning', e.target.value)}
            aria-hidden="true"
            tabIndex={-1}
          />
        </SettingsListItem>

        {/* 夜のリマインダー */}
        <SettingsListItem
          variant="time-picker"
          label="夜のリマインダー"
          subText={
            notifications.evening.enabled ? undefined : '設定した時刻にお知らせ'
          }
          disabledComing={isUnsupported}
          timeDisplay={formatHHMMShort(notifications.evening.time)}
          pickerDisabled={
            !isGranted || !notifications.evening.enabled
          }
          timeAriaLabel={eveningLabel}
          onEditTime={() => {
            const el = eveningRef.current;
            if (!el) return;
            type ElWithShowPicker = HTMLInputElement & { showPicker?: () => void };
            const withSP = el as ElWithShowPicker;
            if (typeof withSP.showPicker === 'function') {
              try {
                withSP.showPicker();
                return;
              } catch {
                // fall through to .click() fallback
              }
            }
            el.click();
          }}
        >
          <Toggle
            checked={isGranted && notifications.evening.enabled}
            disabledComing={isUnsupported}
            onChange={(next) => handleToggleAttempt('evening', next)}
            ariaLabel={`夜のリマインダー、${isGranted && notifications.evening.enabled ? 'オン' : 'オフ'}`}
          />
          <input
            ref={eveningRef}
            type="time"
            className="gq-settings__time-input"
            value={notifications.evening.time}
            step={900}
            onChange={(e) => handleTimeChange('evening', e.target.value)}
            aria-hidden="true"
            tabIndex={-1}
          />
        </SettingsListItem>

        {/* ストリーク途切れ警告（時刻固定 22:00、time-picker 不要） */}
        <SettingsListItem
          variant="toggle"
          label="ストリーク途切れ警告"
          subText="22:00 に通知（時刻固定）"
          disabledComing={isUnsupported}
        >
          <Toggle
            checked={isGranted && notifications.streakReminder.enabled}
            disabledComing={isUnsupported}
            onChange={(next) => handleToggleAttempt('streakReminder', next)}
            ariaLabel={`ストリーク途切れ警告、${isGranted && notifications.streakReminder.enabled ? 'オン' : 'オフ'}`}
          />
        </SettingsListItem>
      </ul>

      {/* テスト通知ボタン（granted 時のみ active） */}
      {!isUnsupported ? (
        <div className="gq-settings__noti-test">
          <Button
            variant="secondary"
            size="md"
            onClick={handleTest}
            disabled={!isGranted}
            aria-label="テスト通知を送る。設定が正しいか確認できます。"
          >
            テスト通知を送る
          </Button>
        </div>
      ) : null}

      <p
        className={
          isDenied
            ? 'gq-settings__foot gq-settings__foot--danger'
            : 'gq-settings__foot'
        }
      >
        {footerCopy(permission)}
      </p>

      <span className="sr-only" role="status" aria-live="polite">
        {liveMsg}
      </span>
    </section>
  );
}

function toggleAnnouncement(
  kind: 'morning' | 'evening' | 'streakReminder',
  on: boolean,
): string {
  const name =
    kind === 'morning'
      ? '朝のリマインダー'
      : kind === 'evening'
        ? '夜のリマインダー'
        : 'ストリーク途切れ警告';
  return on ? `${name}をオンにしました` : `${name}をオフにしました`;
}

function footerCopy(p: NotificationPermissionState): string {
  switch (p) {
    case 'granted':
      return '通知は設定した時刻に表示されます。端末を起動中またはアプリを開いている時に届きます。';
    case 'denied':
      return '通知が許可されていません。OS の通知設定で許可してください。';
    case 'unsupported':
      return 'お使いのブラウザは通知に対応していません。ホーム画面に追加すると使えることがあります（PWA）。';
    case 'default':
    default:
      return '通知をオンにすると、設定した時刻にトレーニングをお知らせします。';
  }
}
