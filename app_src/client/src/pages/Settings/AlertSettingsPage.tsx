import React, { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { toast } from 'sonner';
import { AlertTriangle, BellRing, CheckCircle2, Save } from 'lucide-react';
import { PageHeader } from '@client/src/components/layout/PageHeader';
import { SectionCard } from '@client/src/components/layout/SectionCard';
import { Pill } from '@client/src/components/layout/Pill';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { getDashboardStats } from '@client/src/api/dashboard';
import { useBrand } from '@client/src/hooks/useBrandContext';
import { loadAlertPrefs, saveAlertPrefs, type AlertPrefs } from '@client/src/lib/prefs';

const AlertSettingsPage: React.FC = () => {
  const { selectedBrand } = useBrand();
  const [prefs, setPrefs] = useState<AlertPrefs>(() => loadAlertPrefs());

  useEffect(() => {
    setPrefs(loadAlertPrefs());
  }, []);

  const { data: stats } = useQuery({
    queryKey: ['alert-settings', 'dashboard', selectedBrand?.id],
    queryFn: () => getDashboardStats('today', selectedBrand?.id),
    refetchOnWindowFocus: false,
  });

  const currentHitRate = stats?.keywordHitRate ?? null;
  const hitRateTriggered =
    prefs.enabled && currentHitRate !== null && currentHitRate < prefs.hitRateThreshold;
  const expiringTriggered =
    prefs.enabled && (stats?.expiringIn30Days ?? 0) > 0;

  const handleSave = () => {
    const saved = saveAlertPrefs({
      enabled: prefs.enabled,
      hitRateThreshold: Math.max(0, Math.min(100, Number(prefs.hitRateThreshold) || 0)),
      expiringDays: Math.max(1, Math.min(90, Number(prefs.expiringDays) || 1)),
    });
    setPrefs(saved);
    toast.success('告警规则已保存');
  };

  return (
    <div className="min-h-screen bg-[#F7F9FC]">
      <div className="mx-auto w-full max-w-[1440px] px-7 pb-8 pt-1">
        <PageHeader
          title="告警设置"
          subtitle="设定命中率与到期预警阈值，实时态势大屏和经营驾驶舱会按此高亮异常"
          actions={
            <Button
              size="sm"
              className="bg-[#2E7DFF] text-white hover:bg-[#1E5FD6]"
              onClick={handleSave}
            >
              <Save className="mr-1 h-3.5 w-3.5" />
              保存规则
            </Button>
          }
        />

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            <SectionCard title="告警开关">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-[13px] text-[#0F172A]">启用异常高亮</div>
                  <div className="mt-0.5 text-[12px] text-[#94A3B8]">
                    关闭后大屏与驾驶舱不再按阈值标红，仅展示原始数据
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setPrefs((p) => ({ ...p, enabled: !p.enabled }))}
                  className={`relative h-6 w-11 rounded-full transition ${
                    prefs.enabled ? 'bg-[#2E7DFF]' : 'bg-[#CBD5E1]'
                  }`}
                  aria-pressed={prefs.enabled}
                >
                  <span
                    className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${
                      prefs.enabled ? 'left-[22px]' : 'left-0.5'
                    }`}
                  />
                </button>
              </div>
            </SectionCard>

            <SectionCard title="命中率告警">
              <div className="space-y-3">
                <div className="text-[12px] text-[#5B6B85]">
                  当日命中率低于阈值时，大屏的命中率数字与驾驶舱 KPI 会标为异常色。
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-[12px] text-[#5B6B85]">低于</span>
                  <Input
                    type="number"
                    min={0}
                    max={100}
                    value={prefs.hitRateThreshold}
                    onChange={(e) =>
                      setPrefs((p) => ({ ...p, hitRateThreshold: Number(e.target.value) }))
                    }
                    className="w-[100px]"
                  />
                  <span className="text-[12px] text-[#5B6B85]">% 视为异常</span>
                </div>
              </div>
            </SectionCard>

            <SectionCard title="到期预警">
              <div className="space-y-3">
                <div className="text-[12px] text-[#5B6B85]">
                  客户合同或套餐在设定天数内到期时，驾驶舱「临期客户」会优先置顶提示。
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-[12px] text-[#5B6B85]">提前</span>
                  <Input
                    type="number"
                    min={1}
                    max={90}
                    value={prefs.expiringDays}
                    onChange={(e) => setPrefs((p) => ({ ...p, expiringDays: Number(e.target.value) }))}
                    className="w-[100px]"
                  />
                  <span className="text-[12px] text-[#5B6B85]">天提醒</span>
                </div>
              </div>
            </SectionCard>
          </div>

          <div className="space-y-4">
            <SectionCard title="当前是否触发">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-[12px] text-[#0F172A]">
                    <BellRing className="h-3.5 w-3.5 text-[#94A3B8]" />
                    今日命中率
                  </span>
                  <span className="flex items-center gap-2">
                    <span className="tabular-nums text-[13px] font-semibold text-[#0F172A]">
                      {currentHitRate === null ? '—' : `${currentHitRate.toFixed(1)}%`}
                    </span>
                    {hitRateTriggered ? (
                      <Pill variant="danger">低于阈值</Pill>
                    ) : (
                      <Pill variant="success">正常</Pill>
                    )}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-[12px] text-[#0F172A]">
                    <AlertTriangle className="h-3.5 w-3.5 text-[#94A3B8]" />
                    30 天内到期
                  </span>
                  <span className="flex items-center gap-2">
                    <span className="tabular-nums text-[13px] font-semibold text-[#0F172A]">
                      {stats?.expiringIn30Days ?? 0} 家
                    </span>
                    {expiringTriggered ? (
                      <Pill variant="warning">需跟进</Pill>
                    ) : (
                      <Pill variant="success">无</Pill>
                    )}
                  </span>
                </div>
              </div>
            </SectionCard>

            <SectionCard title="通知渠道">
              <div className="space-y-2 text-[12px] text-[#5B6B85]">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#10B981]" />
                  站内高亮：已生效
                </div>
                <div className="flex items-center gap-2 text-[#94A3B8]">
                  <AlertTriangle className="h-3.5 w-3.5" />
                  短信 / 企业微信推送：待接入
                </div>
                <div className="pt-1 text-[11px] text-[#94A3B8]">
                  规则目前保存在本机浏览器；接入后端后会自动同步到团队所有账号。
                </div>
              </div>
            </SectionCard>
          </div>
        </div>

        <div className="mt-3 text-right text-[11px] text-[#94A3B8]">
          阈值参考：geo_keyword_results 当日命中 / geo_contracts 到期时间
        </div>
      </div>
    </div>
  );
};

export default AlertSettingsPage;
