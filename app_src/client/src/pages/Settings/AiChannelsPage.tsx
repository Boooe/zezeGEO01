import React, { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Building2, KeyRound, ShieldCheck, Wallet } from 'lucide-react';
import { PageHeader } from '@client/src/components/layout/PageHeader';
import { SectionCard } from '@client/src/components/layout/SectionCard';
import {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
} from '@client/src/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@client/src/components/ui/select';
import AiKeysPage from '@client/src/pages/Settings/AiKeysPage';
import { useBrandSelector } from '@client/src/hooks/useBrandSelector';

type ChannelKey = 'official' | 'own';

const CHANNEL_TABS: Array<{ value: ChannelKey; label: string }> = [
  { value: 'official', label: '官方渠道' },
  { value: 'own', label: '客户自有 Key' },
];

const AiChannelsPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { brands, selectedBrandId, setSelectedBrandId, isLoading: isBrandLoading } = useBrandSelector();

  const activeTab: ChannelKey = useMemo(() => {
    const raw = searchParams.get('channel');
    return raw === 'own' ? 'own' : 'official';
  }, [searchParams]);

  const handleTabChange = (value: string) => {
    const next = new URLSearchParams(searchParams);
    next.set('channel', value);
    setSearchParams(next, { replace: true });
  };

  return (
    <div className="min-h-screen bg-[#F7F9FC]">
      <div className="mx-auto w-full max-w-[1440px] px-7 pb-8 pt-1">
        <PageHeader
          title="AI 模型渠道配置"
          subtitle="两条通道并存：平台统一采购的官方渠道，以及客户自备 Key 的自有通道"
        />

        {/* 两条通道的差异说明 */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="rounded-[12px] border border-[#E6EAF2] bg-white p-5 shadow-[0_1px_2px_rgba(15_23_42_.04),0_8px_24px_-12px_rgba(15_23_42_.10)]">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-[8px] bg-[#EAF2FF]">
                <Building2 className="h-4 w-4 text-[#2E7DFF]" />
              </span>
              <div>
                <div className="text-[14px] font-semibold text-[#0F172A]">官方渠道</div>
                <div className="text-[12px] text-[#94A3B8]">平台统一采购，客户即开即用</div>
              </div>
            </div>
            <ul className="mt-3 space-y-1.5 text-[12px] text-[#5B6B85]">
              <li className="flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-[#10B981]" />
                Key 由平台维护，客户不可见、不可改
              </li>
              <li className="flex items-center gap-1.5">
                <Wallet className="h-3.5 w-3.5 text-[#2E7DFF]" />
                调用按算力计费，从客户算力账户扣减
              </li>
              <li className="flex items-center gap-1.5">
                <KeyRound className="h-3.5 w-3.5 text-[#94A3B8]" />
                适合绝大多数客户，无需自备账号
              </li>
            </ul>
          </div>

          <div className="rounded-[12px] border border-[#E6EAF2] bg-white p-5 shadow-[0_1px_2px_rgba(15_23_42_.04),0_8px_24px_-12px_rgba(15_23_42_.10)]">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-[8px] bg-[#F5F3FF]">
                <KeyRound className="h-4 w-4 text-[#7C3AED]" />
              </span>
              <div>
                <div className="text-[14px] font-semibold text-[#0F172A]">客户自有 Key</div>
                <div className="text-[12px] text-[#94A3B8]">客户自备厂商账号，走自己的额度</div>
              </div>
            </div>
            <ul className="mt-3 space-y-1.5 text-[12px] text-[#5B6B85]">
              <li className="flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-[#7C3AED]" />
                按品牌独立配置，互不影响
              </li>
              <li className="flex items-center gap-1.5">
                <Wallet className="h-3.5 w-3.5 text-[#94A3B8]" />
                消耗客户自有的厂商额度，不扣平台算力
              </li>
              <li className="flex items-center gap-1.5">
                <KeyRound className="h-3.5 w-3.5 text-[#10B981]" />
                未配置时自动回退到官方渠道
              </li>
            </ul>
          </div>
        </div>

        {/* 通道切换 */}
        <div className="mt-5">
          <Tabs value={activeTab} onValueChange={handleTabChange}>
            <div className="overflow-x-auto border-b" style={{ borderColor: '#E6EAF2' }}>
              <TabsList className="h-10 w-full flex-nowrap justify-start gap-6 bg-transparent p-0">
                {CHANNEL_TABS.map((tab) => (
                  <TabsTrigger
                    key={tab.value}
                    value={tab.value}
                    className="relative h-10 flex-shrink-0 rounded-none border-b-2 border-transparent bg-transparent px-1 text-[13px] font-medium text-[#64748b] transition-colors data-[state=active]:border-b-2 data-[state=active]:border-[#2E7DFF] data-[state=active]:bg-transparent data-[state=active]:font-semibold data-[state=active]:text-[#2E7DFF] data-[state=active]:shadow-none"
                  >
                    {tab.label}
                  </TabsTrigger>
                ))}
              </TabsList>
            </div>

            <div className="mt-5">
              <TabsContent value="official">
                <AiKeysPage
                  initialScope="platform"
                  hideHeader
                  hideScopeSwitcher
                />
              </TabsContent>

              <TabsContent value="own">
                <div className="space-y-4">
                  <SectionCard
                    title="选择客户"
                    subtitle="自有 Key 按品牌配置，切换品牌即切换配置"
                    actions={
                      <Select
                        value={selectedBrandId || undefined}
                        onValueChange={setSelectedBrandId}
                        disabled={isBrandLoading}
                      >
                        <SelectTrigger className="w-[220px]">
                          <SelectValue placeholder="请选择客户品牌" />
                        </SelectTrigger>
                        <SelectContent>
                          {brands.map((b) => (
                            <SelectItem key={b.id} value={b.id}>
                              {b.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    }
                  >
                    <div className="text-[12px] text-[#5B6B85]">
                      {selectedBrandId
                        ? '当前已选择品牌，下方为该品牌的自有 Key 配置；未配置的厂商会自动继承官方渠道。'
                        : '请先在右上角选择一个客户品牌，再配置该客户的自有 Key。'}
                    </div>
                  </SectionCard>

                  {selectedBrandId ? (
                    <AiKeysPage
                      initialScope="brand"
                      hideHeader
                      hideScopeSwitcher
                      forcedBrandId={selectedBrandId}
                    />
                  ) : (
                    <div className="rounded-[12px] border border-dashed border-[#E6EAF2] bg-white py-14 text-center text-[12px] text-[#94A3B8]">
                      未选择客户，暂无可配置的自有 Key
                    </div>
                  )}
                </div>
              </TabsContent>
            </div>
          </Tabs>
        </div>

        <div className="mt-4 text-right text-[11px] text-[#94A3B8]">
          数据来源：geo_ai_keys（平台级）/ geo_ai_key_brands（品牌级覆盖）· 自有 Key 优先级高于官方渠道
        </div>
      </div>
    </div>
  );
};

export default AiChannelsPage;
