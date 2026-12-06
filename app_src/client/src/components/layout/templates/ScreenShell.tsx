import * as React from 'react';
import { cn } from '@/lib/utils';
import { uiSpec } from '../uiSpec';

export interface ScreenShellProps {
  title: string;
  subtitle?: string;
  /** 右上角：刷新时间、全屏、退出 */
  actions?: React.ReactNode;
  /** 左栏：渠道分布、排名 */
  left?: React.ReactNode;
  /** 中栏：主视觉（地图飞线、趋势） */
  children: React.ReactNode;
  /** 右栏：预警、实时事件 */
  right?: React.ReactNode;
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
  actions,
  left,
  children,
  right,
  footer,
  className,
}) => {
  return (
    <div
      className={cn('flex min-h-screen w-full flex-col bg-[var(--page-bg,#F7F9FC)]', className)}
      style={{ padding: 20, gap: 16 }}
    >
      <div className="flex items-start justify-between">
        <div>
          <div className="text-[22px] font-semibold tracking-[-0.01em] text-[var(--text-primary)]">
            {title}
          </div>
          {subtitle && (
            <div className="mt-1 text-[13px] text-[var(--text-secondary)]">{subtitle}</div>
          )}
        </div>
        {actions && <div className="flex items-center gap-2">{actions}</div>}
      </div>

      <div
        className="grid flex-1 gap-4"
        style={{ gridTemplateColumns: uiSpec.screenColumns }}
      >
        {left && <div className="flex flex-col gap-4">{left}</div>}
        <div className="flex flex-col gap-4">{children}</div>
        {right && <div className="flex flex-col gap-4">{right}</div>}
      </div>

      {footer && <div className="text-[12px] text-[var(--text-weak)]">{footer}</div>}
    </div>
  );
};
