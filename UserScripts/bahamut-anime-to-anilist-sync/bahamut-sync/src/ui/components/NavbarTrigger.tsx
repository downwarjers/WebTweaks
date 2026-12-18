import { useEffect } from 'preact/hooks';
import { CONSTANTS } from '../../config/constants';
import { decodeHTML } from '../../domain/sanitize';
import type { StatusCode } from '../../schemas/settings';
import { useApp } from '../../services/appContext';

const STATUS_MAP: Record<StatusCode, { icon: string; text: string }> = {
  [CONSTANTS.STATUS.TOKEN_ERROR]: { icon: '⚠️', text: '設定 Token' },
  [CONSTANTS.STATUS.UNBOUND]: { icon: '🔗', text: '連結 AniList' },
  [CONSTANTS.STATUS.BOUND]: { icon: '✅', text: '已連動' },
  [CONSTANTS.STATUS.STANDBY]: { icon: '⚪', text: 'AniList' },
  [CONSTANTS.STATUS.SYNCING]: { icon: '🔄', text: '同步中...' },
  [CONSTANTS.STATUS.DONE]: { icon: '✅', text: '同步完成' },
  [CONSTANTS.STATUS.ERROR]: { icon: '❌', text: '錯誤' },
  [CONSTANTS.STATUS.INFO]: { icon: 'ℹ️', text: '' },
  [CONSTANTS.STATUS.SKIPPED]: { icon: '⏭️', text: '已略過此集' },
};

const SHOW_TITLE_STATUSES: StatusCode[] = [
  CONSTANTS.STATUS.BOUND,
  CONSTANTS.STATUS.SYNCING,
  CONSTANTS.STATUS.DONE,
  CONSTANTS.STATUS.INFO,
  CONSTANTS.STATUS.ERROR,
  CONSTANTS.STATUS.SKIPPED,
];

export function NavbarTrigger() {
  const { session, settings, ui } = useApp();
  const navStatus = session.navStatus.value;
  const rule = session.activeRule.value;
  const userStatus = session.userStatus.value;
  const cachedMedia = session.cachedMediaInfo.value;

  useEffect(() => {
    if (navStatus.type === CONSTANTS.STATUS.DONE || navStatus.type === CONSTANTS.STATUS.INFO) {
      const timer = setTimeout(() => {
        session.navStatus.value = { type: CONSTANTS.STATUS.BOUND };
      }, 5000);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [navStatus.type, navStatus.message, session]);

  const showTitle = Boolean(rule && SHOW_TITLE_STATUSES.includes(navStatus.type));
  const decodedTitle = rule ? decodeHTML(rule.title) : '';

  let userStatusText = '';
  if (showTitle && userStatus) {
    const statusConfig = CONSTANTS.ANI_STATUS[userStatus.status];
    userStatusText = statusConfig ? statusConfig.label : '';
    if (userStatus.progress > 0) {
      const totalEp = cachedMedia?.episodes;
      if (
        typeof totalEp === 'number' &&
        Number.isInteger(totalEp) &&
        userStatus.status !== CONSTANTS.ANI_STATUS.COMPLETED.value
      ) {
        userStatusText += `【Ep.${userStatus.progress}/${totalEp}】`;
      } else {
        userStatusText += `【Ep.${userStatus.progress}】`;
      }
    }
  }

  const mapped = STATUS_MAP[navStatus.type] ?? STATUS_MAP[CONSTANTS.STATUS.UNBOUND];
  const displayText = navStatus.message || mapped.text;

  const handleOpen = (): void => {
    const isVideo =
      typeof location !== 'undefined' && location.href.includes(CONSTANTS.URLS.VIDEO_PAGE);
    const hasToken = Boolean(settings.token.value);
    ui.openModal(hasToken ? (isVideo ? 'home' : 'settings') : 'settings');
  };

  return (
    <a class="al-nav-link" id="al-trigger" onClick={handleOpen}>
      <span id="al-icon">{mapped.icon}</span>
      <span id="al-text">{displayText}</span>
      <span
        id="al-user-status"
        class="al-user-status"
        style={{ display: showTitle && userStatusText ? 'inline-block' : 'none' }}
      >
        {userStatusText}
      </span>
      <span
        id="al-title"
        class="al-nav-title"
        title={decodedTitle}
        style={{ display: showTitle ? 'inline-block' : 'none' }}
      >
        {decodedTitle}
      </span>
    </a>
  );
}
