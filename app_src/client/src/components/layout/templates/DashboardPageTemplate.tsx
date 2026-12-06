import * as React from 'react';
import { cn } from '@/lib/utils';
import { PageShell } from '../PageShell';
import { cardShellClass, uiSpec } from '../uiSpec';

export interface DashboardPageTemplateProps {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  /** KPI 行，4 个 StatCard */
  kpis?: React.ReactNode;
  /** 主图：趋势、分布，占 8 栏 */
  primaryChart?: React.ReactNode;
  /** 次图：排行、占比，占 4 栏 */
  secondaryChart?: React.ReactNode;
  /** 图表下方：明细表、待办列表 */
  children?: React.ReactNode;
  dense?: boolean;
  className?: string;
}

/**
 * 看板页模板：KPI 四列 → 主图 8 : 次图 4 → 明细。
 * 驾驶舱、工作台、概览类页面用它；图表高度固定 280，避免内容把图撑变形。
 */
export const DashboardPageTemplate: React.FC<DashboardPageTemplateProps> = ({
  title,
  subtitle,
  actions,
  kpis,
  primaryChart,
  secondaryChart,
  children,
  dense = false,
  className,
}) => {
  return (
    <PageShell title={title} subtitle={subtitle} actions={actions} dense={dense} className={className}>
      {kpis && <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">{kpis}</div>}

      {(primaryChart || secondaryChart) && (
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
          {primaryChart && (
            <div className={cn(cardShellClass, 'p-5 xl:col-span-2')}>
              <div style={{ height: uiSpec.chartHeight }}>{primaryChart}</div>
            </div>
          )}
          {secondaryChart && (
            <div className={cn(cardShellClass, 'p-5')}>
              <div style={{ height: uiSpec.chartHeight }}>{secondaryChart}</div>
            </div>
          )}
        </div>
      )}

      {children}
    </PageShell>
  );
};
