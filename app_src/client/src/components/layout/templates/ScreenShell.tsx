import * as React from 'react';
import { cn } from '@/lib/utils';
import { uiSpec } from '../uiSpec';

export interface ScreenShellProps {
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  /** 标题左侧图标 */
  titleIcon?: React.ReactNode;
  /** 标题右侧徽标，例如 LIVE */
  titleBadge?: React.ReactNode;
  /** 右上角：时钟、刷新、全屏、退出 */
  actions?: React.ReactNode;
  /** 标题下通栏 KPI，固定 4 列 */
  kpis?: React.ReactNode;
  /** 左栏：渠道分布、排名 */
  left?: React.ReactNode;
  /** 中栏：主视觉（地图飞线、趋势） */
  children: React.ReactNode;
  /** 右栏：预警、实时事件 */
  right?: React.ReactNode;
  /** 三栏下方通栏内容，例如趋势图 */
  bottom?: React.ReactNode;
  footer?: React.ReactNode;
  className?: string;
}

/**
 * 大屏外壳：全屏、无侧栏、三栏 26:48:26，字号整体比后台放大一级。
 * 只在 /analysis/screen 这类大屏使用，不与后台页面混用。
 */
export const ScreenShell: React.FC<ScreenShellProps> = ({
  title,
  subtitle,
  titleIcon,
  titleBadge,
  actions,
  kpis,
  left,
  children,
  right,
  bottom,
  footer,
  className,
}) => {
  return (
    <div
      className={cn('flex min-h-screen w-full flex-col bg-[var(--page-bg,#F7F9FC)]', className)}
      style={{ padding: 20, gap: 16 }}
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            {titleIcon}
            <div className="text-[22px] font-semibold tracking-[-0.01em] text-[var(--text-primary)]">
              {title}
            </div>
            {titleBadge}
          </div>
          {subtitle && (
            <div className="mt-1 text-[13px] text-[var(--text-secondary)]">{subtitle}</div>
          )}
        </div>
        {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
      </div>

      {kpis && <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">{kpis}</div>}

      <div
        className="grid flex-1 gap-4"
        style={{ gridTemplateColumns: uiSpec.screenColumns }}
      >
        {left && <div className="flex flex-col gap-4">{left}</div>}
        <div className="flex flex-col gap-4">{children}</div>
        {right && <div className="flex flex-col gap-4">{right}</div>}
      </div>

      {bottom}

      {footer && <div className="text-[12px] text-[var(--text-weak)]">{footer}</div>}
    </div>
  );
};

export interface ScreenPanelProps {
  title?: React.ReactNode;
  /** 标题右侧说明，例如「今日」 */
  extra?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  bodyClassName?: string;
}

/** 大屏里的半透明卡片：标题行 + 内容，和 ScreenShell 配套使用 */
export const ScreenPanel: React.FC<ScreenPanelProps> = ({
  title,
  extra,
  children,
  className,
  bodyClassName,
}) => {
  return (
    <div
      className={cn(
        'flex min-h-0 flex-col rounded-[12px] border border-[color:var(--border)] bg-white/78 p-4 backdrop-blur-sm',
        className
      )}
    >
      {(title || extra) && (
        <div className="mb-2 flex items-center justify-between gap-2">
          {title && (
            <span className="text-[14px] font-semibold text-[var(--text-primary)]">{title}</span>
          )}
          {extra && <span className="text-[11px] text-[var(--text-weak)]">{extra}</span>}
        </div>
      )}
      <div className={cn('min-h-0 flex-1', bodyClassName)}>{children}</div>
    </div>
  );
};
