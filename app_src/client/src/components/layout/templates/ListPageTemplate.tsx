import * as React from 'react';
import { cn } from '@/lib/utils';
import { PageShell } from '../PageShell';
import { AsyncState, type AsyncStatus } from '../AsyncState';
import { cardShellClass, uiSpec } from '../uiSpec';

export interface ListPageTemplateProps {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;

  /** 顶部指标行，通常是 4 个 StatCard */
  stats?: React.ReactNode;
  /** 卡片内的筛选工具条（搜索、下拉、日期） */
  toolbar?: React.ReactNode;
  /** 表格上方的整宽提示条（黄色告警、蓝色说明） */
  banner?: React.ReactNode;
  /** 主体内容：DataTable 或自定义表格 */
  children: React.ReactNode;
  /** 卡片底部：分页、批量操作 */
  footer?: React.ReactNode;
  /** 卡片下方的页面级说明小字 */
  hint?: React.ReactNode;
  /** 主体内容内边距，传空字符串可做通栏表格 */
  bodyClassName?: string;

  status?: AsyncStatus;
  errorText?: string;
  onRetry?: () => void;
  emptyText?: string;
  emptyIcon?: React.ReactNode;
  emptyAction?: React.ReactNode;
  dense?: boolean;
  className?: string;
}

/**
 * 列表页模板：页头 → 指标行 → 提示条 → 主卡片（筛选 + 表格 + 分页）。
 * 客户、关键词、收录、日志、账号这类「一屏一张表」的页面全部用它。
 */
export const ListPageTemplate: React.FC<ListPageTemplateProps> = ({
  title,
  subtitle,
  actions,
  stats,
  toolbar,
  banner,
  children,
  footer,
  hint,
  bodyClassName = 'p-5',
  status = 'ready',
  errorText,
  onRetry,
  emptyText,
  emptyIcon,
  emptyAction,
  dense = false,
  className,
}) => {
  const rowCount = React.Children.count(children);

  return (
    <PageShell title={title} subtitle={subtitle} actions={actions} dense={dense} className={className}>
      {stats && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">{stats}</div>
      )}

      {banner}

      <div className={cn(cardShellClass, 'overflow-hidden')}>
        {toolbar && (
          <div className="flex flex-wrap items-center gap-3 border-b border-[color:var(--divider)] px-5 py-3">
            {toolbar}
          </div>
        )}

        <AsyncState
          status={status}
          errorText={errorText}
          onRetry={onRetry}
          emptyText={emptyText}
          emptyIcon={emptyIcon}
          emptyAction={emptyAction}
          skeletonRows={6}
        >
          <div className={bodyClassName}>
            {rowCount > 0 ? children : <div style={{ height: uiSpec.tableRowHeight }} />}
          </div>
        </AsyncState>

        {footer && (
          <div className="flex items-center justify-end border-t border-[color:var(--divider)] px-5 py-3">
            {footer}
          </div>
        )}
      </div>

      {hint && (
        <div className="text-right text-[11px] text-[var(--text-weak)]">{hint}</div>
      )}
    </PageShell>
  );
};
