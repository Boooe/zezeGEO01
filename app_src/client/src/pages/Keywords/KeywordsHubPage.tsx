import React from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Plus } from 'lucide-react';
import {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
} from '@client/src/components/ui/tabs';
import { Button } from '@client/src/components/ui/button';
import KeywordPoolPage from '@client/src/pages/Keywords/KeywordPoolPage';
import KeywordsPage from '@client/src/pages/Keywords/Keywords';
import KeywordInspirationPage from '@client/src/pages/Keywords/KeywordInspirationPage';
import LongtailComboPage from '@client/src/pages/Keywords/LongtailComboPage';
import KeywordTasksPage from '@client/src/pages/Keywords/KeywordTasksPage';
import KeywordReports from '@client/src/pages/Keywords/components/KeywordReports';
import { PageShell } from '@client/src/components/layout/PageShell';

const TABS = [
  { value: 'pool', label: '词池' },
  { value: 'library', label: '词库' },
  { value: 'monitor', label: '检测任务' },
  { value: 'report', label: '报表' },
] as const;

const HIDDEN_TABS = ['inspiration', 'longtail'];

const KeywordsHubPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const rawTab = searchParams.get('tab') as string;

  React.useEffect(() => {
    if (rawTab && HIDDEN_TABS.includes(rawTab)) {
      setSearchParams({ tab: TABS[0].value }, { replace: true });
    }
  }, [rawTab, setSearchParams]);

  const activeTab = rawTab && !HIDDEN_TABS.includes(rawTab) ? rawTab : TABS[0].value;

  const handleTabChange = (value: string) => {
    navigate(`?tab=${value}`, { replace: true });
  };

  return (
    <PageShell
      title="关键词管理"
      subtitle="词库管理、关键词监测、排名报表"
      actions={
        <Button size="sm" onClick={() => handleTabChange('pool')}>
          <Plus className="mr-2 h-4 w-4" />
          添加关键词
        </Button>
      }
      maxWidth={null}
    >
      <Tabs value={activeTab} onValueChange={handleTabChange}>
        <div className="overflow-x-auto border-b border-[color:var(--border)]">
          <TabsList className="h-10 w-full flex-nowrap justify-start gap-6 bg-transparent p-0">
            {TABS.map((tab) => (
              <TabsTrigger
                key={tab.value}
                value={tab.value}
                className="relative h-10 flex-shrink-0 rounded-none border-b-2 border-transparent bg-transparent px-1 text-[13px] font-medium text-[var(--text-secondary)] transition-colors data-[state=active]:border-b-2 data-[state=active]:border-[var(--primary)] data-[state=active]:bg-transparent data-[state=active]:font-semibold data-[state=active]:text-[var(--primary)] data-[state=active]:shadow-none"
              >
                {tab.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>

        <div className="pt-6">
          <TabsContent value="pool">
            <div className="hub-content-inner">
              <KeywordPoolPage />
            </div>
          </TabsContent>
          <TabsContent value="library">
            <div className="hub-content-inner">
              <KeywordsPage />
            </div>
          </TabsContent>
          <TabsContent value="monitor">
            <div className="hub-content-inner">
              <KeywordTasksPage />
            </div>
          </TabsContent>
          <TabsContent value="report">
            <div className="hub-content-inner">
              <KeywordReports />
            </div>
          </TabsContent>
        </div>
      </Tabs>

      <div className="text-right text-[11px] text-[var(--text-weak)]">
        数据截至 {new Date().toLocaleString('zh-CN')} · 来源：geo_keywords / geo_keyword_results
      </div>
    </PageShell>
  );
};

export default KeywordsHubPage;
