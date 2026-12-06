import * as React from 'react';
import { cn } from '@/lib/utils';
import { PageHeader } from './PageHeader';
import { uiSpec } from './uiSpec';

export interface PageShellProps {
  /** 页面标题，全站唯一的一级标题 */
  title: string;
  subtitle?: string;
  /** 右上角操作区，主按钮最多一个 */
  actions?: React.ReactNode;
  children: React.ReactNode;
  /** 内容最大宽度，传 null 表示铺满（大屏、宽表用） */
  maxWidth?: number | null;
  /** 紧凑模式：区块间距 12，卡片内边距 20 */
  dense?: boolean;
  className?: string;
  contentClassName?: string;
}

/**
 * 页面外壳：负责页面留白、最大宽度、标题区、区块垂直节奏。
 * 所有页面（列表 / 配置 / 看板）都从这里开始，保证页头与边距完全一致。
 */
export const PageShell: React.FC<PageShellProps> = ({
  title,
  subtitle,
  actions,
  children,
  maxWidth = uiSpec.pageMaxWidth,
  dense = false,
  className,
  contentClassName,
}) => {
  return (
    <div
      className={cn('mx-auto w-full', className)}
      style={{
        maxWidth: maxWidth ?? undefined,
        paddingLeft: uiSpec.pagePaddingX,
        paddingRight: uiSpec.pagePaddingX,
        paddingTop: uiSpec.pagePaddingY,
        paddingBottom: uiSpec.pagePaddingY,
      }}
    >
      <PageHeader title={title} subtitle={subtitle} actions={actions} className="pt-0 pb-4" />
      <div
        className={cn('flex flex-col', contentClassName)}
        style={{ gap: dense ? 12 : uiSpec.sectionGap }}
      >
        {children}
      </div>
    </div>
  );
};
