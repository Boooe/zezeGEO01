import * as React from 'react';
import { cn } from '@/lib/utils';
import { PageShell } from '../PageShell';
import { cardShellClass, uiSpec } from '../uiSpec';

export type DashboardKpiColumns = 2 | 3 | 4 | 6;

export interface DashboardPageTemplateProps {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  /** KPI 行，默认 4 列；驾驶舱这类 6 个指标的页传 6 */
  kpis?: React.ReactNode;
  kpiColumns?: DashboardKpiColumns;
  /** 主图：趋势、分布 */
  primaryChart?: React.ReactNode;
  primaryChartTitle?: React.ReactNode;
  primaryChartSubtitle?: React.ReactNode;
  /** 次图：排行、占比 */
  secondaryChart?: React.ReactNode;
  secondaryChartTitle?: React.ReactNode;
  secondaryChartSubtitle?: React.ReactNode;
  /** 两图宽度比，默认 2:1（主图宽）；两张同等重要时传 '1:1' */
  chartRatio?: '2:1' | '1:1';
  /** 图区高度，默认 280 */
  chartHeight?: number;
  /** 图表下方：明细表、待办列表 */
  children?: React.ReactNode;
  dense?: boolean;
  className?: string;
}

const KPI_COL_CLASS: Record<DashboardKpiColumns, string> = {
  2: 'xl:grid-cols-2',
  3: 'xl:grid-cols-3',
  4: 'xl:grid-cols-4',
  6: 'xl:grid-cols-6',
};

const ChartHeader: React.FC<{
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
}> = ({ title, subtitle }) => {
  if (!title && !subtitle) return null;
  return (
    <div className="mb-3 flex items-center justify-between">
      {title && <div className="card-title text-[var(--text-primary)]">{title}</div>}
      {subtitle && (
        <span className="text-[11px] text-[var(--text-weak)]">{subtitle}</span>
      )}
    </div>
  );
};

/**
 * 看板页模板：KPI → 主图 / 次图 → 明细。
 * 驾驶舱、工作台、概览类页面用它；图表高度固定，避免内容把图撑变形。
 */
export const DashboardPageTemplate: React.FC<DashboardPageTemplateProps> = ({
  title,
  subtitle,
  actions,
  kpis,
  kpiColumns = 4,
  primaryChart,
  primaryChartTitle,
  primaryChartSubtitle,
  secondaryChart,
  secondaryChartTitle,
  secondaryChartSubtitle,
  chartRatio = '2:1',
  chartHeight = uiSpec.chartHeight,
  children,
  dense = false,
  className,
}) => {
  const hasChart = Boolean(primaryChart || secondaryChart);
  const ratioClass = chartRatio === '1:1' ? 'xl:grid-cols-2' : 'xl:grid-cols-3';

  return (
    <PageShell title={title} subtitle={subtitle} actions={actions} dense={dense} className={className}>
      {kpis && (
        <div className={cn('grid grid-cols-1 gap-4 sm:grid-cols-2', KPI_COL_CLASS[kpiColumns])}>
          {kpis}
        </div>
      )}

      {hasChart && (
        <div className={cn('grid grid-cols-1 gap-5', ratioClass)}>
          {primaryChart && (
            <div
              className={cn(
                cardShellClass,
                'p-5',
                chartRatio === '1:1' ? undefined : 'xl:col-span-2'
              )}
            >
              <ChartHeader title={primaryChartTitle} subtitle={primaryChartSubtitle} />
              <div style={{ height: chartHeight }}>{primaryChart}</div>
            </div>
          )}
          {secondaryChart && (
            <div className={cn(cardShellClass, 'p-5')}>
              <ChartHeader title={secondaryChartTitle} subtitle={secondaryChartSubtitle} />
              <div style={{ height: chartHeight }}>{secondaryChart}</div>
            </div>
          )}
        </div>
      )}

      {children}
    </PageShell>
  );
};
