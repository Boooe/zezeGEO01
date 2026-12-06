/**
 * 大屏主题与告警阈值的本地偏好。
 * 现网暂无对应后端表，先存 localStorage 让配置真正生效；
 * 后续接入 geo_settings 时只需替换本文件的读写实现。
 */

export interface ScreenPrefs {
  /** 主色，用于飞线、节点与渐变 */
  primary: string;
  /** 自动刷新间隔（秒） */
  refreshSec: number;
  /** 是否显示飞线流光 */
  showFlylines: boolean;
  /** 紧凑模式：缩小图表高度 */
  compact: boolean;
}

export interface AlertPrefs {
  enabled: boolean;
  /** 命中率低于该值视为异常 */
  hitRateThreshold: number;
  /** 距离到期多少天内视为临期 */
  expiringDays: number;
}

export const DEFAULT_SCREEN_PREFS: ScreenPrefs = {
  primary: '#2E7DFF',
  refreshSec: 30,
  showFlylines: true,
  compact: false,
};

export const DEFAULT_ALERT_PREFS: AlertPrefs = {
  enabled: true,
  hitRateThreshold: 40,
  expiringDays: 7,
};

const SCREEN_KEY = 'geo_screen_prefs_v1';
const ALERT_KEY = 'geo_alert_prefs_v1';

/** 配置变化时广播，同页其它组件监听后即时刷新 */
export const PREFS_EVENT = 'geo:prefs-changed';

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<T>;
    return { ...fallback, ...parsed };
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    window.dispatchEvent(new CustomEvent(PREFS_EVENT, { detail: { key } }));
  } catch {
    /* 存储不可用时静默降级为默认值 */
  }
}

export function loadScreenPrefs(): ScreenPrefs {
  return readJson<ScreenPrefs>(SCREEN_KEY, DEFAULT_SCREEN_PREFS);
}

export function saveScreenPrefs(patch: Partial<ScreenPrefs>): ScreenPrefs {
  const next = { ...loadScreenPrefs(), ...patch };
  writeJson(SCREEN_KEY, next);
  return next;
}

export function loadAlertPrefs(): AlertPrefs {
  return readJson<AlertPrefs>(ALERT_KEY, DEFAULT_ALERT_PREFS);
}

export function saveAlertPrefs(patch: Partial<AlertPrefs>): AlertPrefs {
  const next = { ...loadAlertPrefs(), ...patch };
  writeJson(ALERT_KEY, next);
  return next;
}
