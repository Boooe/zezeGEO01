import * as React from 'react';
import { PageShell } from '../PageShell';
import { SectionCard } from '../SectionCard';

export interface ConfigPageTemplateProps {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  /** 主区：表单、配置分组，占 8 栏 */
  children: React.ReactNode;
  /** 右辅区：说明、预览、就绪度，占 4 栏 */
  side?: React.ReactNode;
  /** 右辅区标题，传了才包 SectionCard */
  sideTitle?: React.ReactNode;
  /** 页面底部说明小字 */
  hint?: React.ReactNode;
  dense?: boolean;
  className?: string;
}

/**
 * 配置页模板：左主右辅 8:4。
 * 品牌资料、告警设置、大屏主题、模型渠道这类「填表单 + 看说明」的页面用它。
 */
export const ConfigPageTemplate: React.FC<ConfigPageTemplateProps> = ({
  title,
  subtitle,
  actions,
  children,
  side,
  sideTitle,
  hint,
  dense = false,
  className,
}) => {
  return (
    <PageShell title={title} subtitle={subtitle} actions={actions} dense={dense} className={className}>
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="flex flex-col gap-4 xl:col-span-2">{children}</div>
        {side && (
          <div className="flex flex-col gap-4">
            {sideTitle ? <SectionCard title={sideTitle}>{side}</SectionCard> : side}
          </div>
        )}
      </div>

      {hint && (
        <div className="text-right text-[11px] text-[var(--text-weak)]">{hint}</div>
      )}
    </PageShell>
  );
};
