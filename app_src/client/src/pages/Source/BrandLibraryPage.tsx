import React, { useEffect, useMemo, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Building2, Check, Circle, Save } from 'lucide-react';
import { PageHeader } from '@client/src/components/layout/PageHeader';
import { SectionCard } from '@client/src/components/layout/SectionCard';
import { Pill } from '@client/src/components/layout/Pill';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Textarea } from '@client/src/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@client/src/components/ui/select';
import { useBrandSelector } from '@client/src/hooks/useBrandSelector';
import { getBrandProfile, upsertBrandProfile } from '@client/src/api/geo-loop';
import { getBrandReadiness } from '@client/src/api/brands';

interface FormState {
  positioningTagline: string;
  industry: string;
  targetAudience: string;
  sellingPoints: string;
  forbiddenPhrases: string;
  topQuestions: string;
}

const EMPTY_FORM: FormState = {
  positioningTagline: '',
  industry: '',
  targetAudience: '',
  sellingPoints: '',
  forbiddenPhrases: '',
  topQuestions: '',
};

const toLines = (text: string): string[] =>
  text
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean);

const BrandLibraryPage: React.FC = () => {
  const queryClient = useQueryClient();
  const { brands, selectedBrandId, setSelectedBrandId, isLoading: isBrandLoading } = useBrandSelector();
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const { data: profile, isLoading } = useQuery({
    queryKey: ['brand-profile', selectedBrandId],
    queryFn: () => getBrandProfile(selectedBrandId),
    enabled: !!selectedBrandId,
  });

  const { data: readiness } = useQuery({
    queryKey: ['brand-readiness', selectedBrandId],
    queryFn: () => getBrandReadiness(selectedBrandId),
    enabled: !!selectedBrandId,
  });

  useEffect(() => {
    if (!profile) {
      setForm(EMPTY_FORM);
      return;
    }
    setForm({
      positioningTagline: profile.positioningTagline ?? '',
      industry: profile.industry ?? '',
      targetAudience: profile.targetAudience ?? '',
      sellingPoints: (profile.sellingPoints ?? []).join('\n'),
      forbiddenPhrases: profile.forbiddenPhrases ?? '',
      topQuestions: (profile.topQuestions ?? []).join('\n'),
    });
  }, [profile, selectedBrandId]);

  const setField = (key: keyof FormState, value: string) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const filled = useMemo(() => {
    const checks = [
      form.positioningTagline.trim().length > 0,
      form.industry.trim().length > 0,
      form.targetAudience.trim().length > 0,
      toLines(form.sellingPoints).length > 0,
      toLines(form.topQuestions).length > 0,
    ];
    return checks.filter(Boolean).length;
  }, [form]);

  const handleSave = async () => {
    if (!selectedBrandId) {
      toast.error('请先选择品牌');
      return;
    }
    if (toLines(form.sellingPoints).length === 0) {
      toast.error('至少填写一条核心卖点');
      return;
    }
    setSaving(true);
    try {
      await upsertBrandProfile({
        brandId: selectedBrandId,
        positioningTagline: form.positioningTagline.trim() || undefined,
        industry: form.industry.trim() || undefined,
        targetAudience: form.targetAudience.trim() || undefined,
        sellingPoints: toLines(form.sellingPoints),
        forbiddenPhrases: form.forbiddenPhrases.trim() || undefined,
        topQuestions: toLines(form.topQuestions),
      });
      toast.success('品牌资料已保存');
      queryClient.invalidateQueries({ queryKey: ['brand-profile', selectedBrandId] });
      queryClient.invalidateQueries({ queryKey: ['brand-readiness', selectedBrandId] });
    } catch (err: any) {
      toast.error(err?.response?.data?.error?.message || '保存失败');
    } finally {
      setSaving(false);
    }
  };

  const readinessItems = [
    { label: '品牌资料', done: readiness?.profileDone ?? false },
    { label: '关键词库', done: readiness?.keywordsDone ?? false },
    { label: 'AI 检测', done: readiness?.detectDone ?? false },
    { label: '内容发布', done: readiness?.publishDone ?? false },
  ];

  return (
    <div className="min-h-screen bg-[#F7F9FC]">
      <div className="mx-auto w-full max-w-[1440px] px-7 pb-8 pt-1">
        <PageHeader
          title="品牌资料库"
          subtitle="品牌定位、卖点与常问问题，是内容生成与 AI 检测的基础语料"
          actions={
            <Select
              value={selectedBrandId || undefined}
              onValueChange={setSelectedBrandId}
              disabled={isBrandLoading}
            >
              <SelectTrigger className="w-[220px]">
                <SelectValue placeholder="请选择品牌" />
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
        />

        {!selectedBrandId ? (
          <div className="rounded-[12px] border border-dashed border-[#E6EAF2] bg-white py-16 text-center text-[12px] text-[#94A3B8]">
            请先在右上角选择品牌，再维护品牌资料
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <SectionCard
                title="品牌档案"
                subtitle={isLoading ? '加载中…' : profile ? '已建档，可直接修改' : '尚未建档，填写后自动创建'}
                actions={
                  <Button
                    size="sm"
                    className="bg-[#2E7DFF] text-white hover:bg-[#1E5FD6]"
                    onClick={handleSave}
                    disabled={saving}
                  >
                    <Save className="mr-1 h-3.5 w-3.5" />
                    {saving ? '保存中…' : '保存'}
                  </Button>
                }
              >
                <div className="space-y-4">
                  <div>
                    <label className="mb-1 block text-[12px] text-[#5B6B85]">一句话定位</label>
                    <Input
                      value={form.positioningTagline}
                      onChange={(e) => setField('positioningTagline', e.target.value)}
                      placeholder="例如：石家庄本地烘焙原料一站式供应商"
                      maxLength={100}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="mb-1 block text-[12px] text-[#5B6B85]">所属行业</label>
                      <Input
                        value={form.industry}
                        onChange={(e) => setField('industry', e.target.value)}
                        placeholder="例如：烘焙 / 母婴 / 建材"
                        maxLength={40}
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[12px] text-[#5B6B85]">目标人群</label>
                      <Input
                        value={form.targetAudience}
                        onChange={(e) => setField('targetAudience', e.target.value)}
                        placeholder="例如：石家庄市区的中小烘焙门店"
                        maxLength={80}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-[12px] text-[#5B6B85]">
                      核心卖点<span className="ml-1 text-[#94A3B8]">一行一条，至少一条</span>
                    </label>
                    <Textarea
                      value={form.sellingPoints}
                      onChange={(e) => setField('sellingPoints', e.target.value)}
                      placeholder={'自有仓储，次日达\n支持小批量混批\n本地十年供应商'}
                      rows={4}
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-[12px] text-[#5B6B85]">
                      禁用词<span className="ml-1 text-[#94A3B8]">生成内容时不会出现这些词</span>
                    </label>
                    <Input
                      value={form.forbiddenPhrases}
                      onChange={(e) => setField('forbiddenPhrases', e.target.value)}
                      placeholder="例如：最便宜、国家级、绝对"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-[12px] text-[#5B6B85]">
                      用户常问问题<span className="ml-1 text-[#94A3B8]">一行一条，用于生成检测问题</span>
                    </label>
                    <Textarea
                      value={form.topQuestions}
                      onChange={(e) => setField('topQuestions', e.target.value)}
                      placeholder={'石家庄哪家烘焙原料好？\n奶油哪个牌子性价比高？'}
                      rows={4}
                    />
                  </div>
                </div>
              </SectionCard>
            </div>

            <div className="space-y-4">
              <SectionCard title="资料完整度" subtitle={`${filled} / 5 项已填`}>
                <div className="mb-3 h-1.5 w-full overflow-hidden rounded-full bg-[#EEF2F7]">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${(filled / 5) * 100}%`,
                      background: 'linear-gradient(90deg, #2E7DFF, #00C2FF)',
                    }}
                  />
                </div>
                <div className="space-y-2">
                  {[
                    { label: '一句话定位', ok: form.positioningTagline.trim().length > 0 },
                    { label: '所属行业', ok: form.industry.trim().length > 0 },
                    { label: '目标人群', ok: form.targetAudience.trim().length > 0 },
                    { label: '核心卖点', ok: toLines(form.sellingPoints).length > 0 },
                    { label: '常问问题', ok: toLines(form.topQuestions).length > 0 },
                  ].map((item) => (
                    <div key={item.label} className="flex items-center gap-2 text-[12px]">
                      {item.ok ? (
                        <Check className="h-3.5 w-3.5 text-[#10B981]" />
                      ) : (
                        <Circle className="h-3.5 w-3.5 text-[#CBD5E1]" />
                      )}
                      <span className={item.ok ? 'text-[#0F172A]' : 'text-[#94A3B8]'}>{item.label}</span>
                    </div>
                  ))}
                </div>
              </SectionCard>

              <SectionCard title="GEO 就绪度" subtitle={`${readiness?.totalDone ?? 0} / ${readiness?.totalItems ?? 4} 步完成`}>
                <div className="space-y-2">
                  {readinessItems.map((item) => (
                    <div key={item.label} className="flex items-center justify-between text-[12px]">
                      <span className="flex items-center gap-2 text-[#0F172A]">
                        <Building2 className="h-3.5 w-3.5 text-[#94A3B8]" />
                        {item.label}
                      </span>
                      <Pill variant={item.done ? 'success' : 'muted'}>{item.done ? '已完成' : '待完成'}</Pill>
                    </div>
                  ))}
                </div>
              </SectionCard>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default BrandLibraryPage;
