import { Construction } from 'lucide-react';
import { useLocation, Link } from 'react-router-dom';
import { PageHeader } from '@client/src/components/layout/PageHeader';
import { SectionCard } from '@client/src/components/layout/SectionCard';
import { EmptyState } from '@client/src/components/layout/EmptyState';

const LEGACY_MAP: Record<string, { label: string; to: string }> = {
  '/source/brand': { label: '品牌资料库', to: '/geo-loop?tab=diagnosis' },
  '/source/track': { label: '收录跟踪', to: '/keywords?tab=report' },
  '/compete/config': { label: '竞品配置', to: '/geo-loop?tab=competitors' },
  '/client/account': { label: '子账号管理', to: '/billing?tab=billing' },
  '/client/log': { label: '操作日志', to: '/billing?tab=billing' },
  '/setting/alert': { label: '告警设置', to: '/setting/platform' },
  '/setting/screen': { label: '大屏主题设置', to: '/setting/platform' },
};

const ComingSoon = () => {
  const { pathname } = useLocation();
  const meta = LEGACY_MAP[pathname];

  return (
    <div className="min-h-screen bg-[#F7F9FC]">
      <div className="w-full max-w-full px-6 pt-5 pb-8">
        <PageHeader
          title={meta?.label ?? '页面建设中'}
          subtitle="B 路线 P2 阶段迁移，当前请使用旧入口"
        />
        <SectionCard title="迁移状态">
          <EmptyState
            icon={<Construction />}
            description={`${meta?.label ?? '该页面'}还没有迁移到新信息架构，P2 阶段补齐。`}
            action={
              meta ? (
                <Link
                  to={meta.to}
                  className="text-[13px] text-[#2E7DFF] hover:underline"
                >
                  先去现有页面 {meta.to}
                </Link>
              ) : null
            }
          />
        </SectionCard>
      </div>
    </div>
  );
};

export default ComingSoon;
