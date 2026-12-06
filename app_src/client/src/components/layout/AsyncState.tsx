import * as React from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';
import { cn } from '@/lib/utils';
import { EmptyState } from './EmptyState';
import { Button } from '@/components/ui/button';

export type AsyncStatus = 'ready' | 'loading' | 'error' | 'empty';

export interface AsyncStateProps {
  status: AsyncStatus;
  children: React.ReactNode;
  /** 加载态骨架行数 */
  skeletonRows?: number;
  errorText?: string;
  onRetry?: () => void;
  emptyText?: string;
  emptyIcon?: React.ReactNode;
  emptyAction?: React.ReactNode;
  className?: string;
}

/**
 * 三态容器：加载 / 错误 / 空 / 正常。
 * 所有列表页、详情页的内容区都应该包一层，避免每个页面各写一套「暂无数据」。
 */
export const AsyncState: React.FC<AsyncStateProps> = ({
  status,
  children,
  skeletonRows = 6,
  errorText = '数据加载失败，请稍后重试',
  onRetry,
  emptyText = '暂无数据',
  emptyIcon,
  emptyAction,
  className,
}) => {
  if (status === 'loading') {
    return (
      <div className={cn('flex flex-col gap-3 p-5', className)}>
        {Array.from({ length: skeletonRows }).map((_, index) => (
          <div
            key={index}
            className="h-10 animate-pulse rounded-[8px] bg-[#F1F5F9]"
            style={{ opacity: 1 - index * 0.08 }}
          />
        ))}
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div className={cn('flex flex-col items-center justify-center gap-3 py-12', className)}>
        <AlertCircle className="size-8 text-[var(--danger)]" />
        <div className="text-[13px] text-[var(--text-secondary)]">{errorText}</div>
        {onRetry && (
          <Button variant="outline" size="sm" onClick={onRetry}>
            <RefreshCw className="mr-1 size-3.5" />
            重新加载
          </Button>
        )}
      </div>
    );
  }

  if (status === 'empty') {
    return (
      <EmptyState description={emptyText} icon={emptyIcon} action={emptyAction} className={className} />
    );
  }

  return <>{children}</>;
};
