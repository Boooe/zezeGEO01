import React, { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import ReactECharts from 'echarts-for-react';
import type { EChartsOption } from 'echarts';
import { AlertTriangle, ArrowUpRight, Clock3 } from 'lucide-react';
import { SectionCard } from '@client/src/components/layout/SectionCard';
import { StatCard } from '@client/src/components/layout/StatCard';
import { DataTable } from '@client/src/components/layout/DataTable';
import type { DataTableColumn } from '@client/src/components/layout/DataTable';
import { Pill } from '@client/src/components/layout/Pill';
import { DashboardPageTemplate } from '@client/src/components/layout/templates';
import { useBrand } from '@client/src/hooks/useBrandContext';
import {
  getDashboardStats,
  getHitRateTrend,
  getPlatformDist,
  getRiskRadar,
  getWorkbenchStats,
} from '@client/src/api/dashboard';
import { DIAGNOSIS_PLATFORM_LABELS } from '@shared/api.interface';
import type { ActiveCustomerRow } from '@shared/api.interface';

const C = {
  primary: '#2E7DFF',
  deep: '#1E5FD6',
  cyan: '#00C2FF',
  line: '#E6EAF2',
  weak: '#94A3B8',
  sub: '#5B6B85',
};

const PLATFORM_LABELS = DIAGNOSIS_PLATFORM_LABELS as unknown as Record<string, string>;
const platformLabel = (key: string): string => PLATFORM_LABELS[key] || key;

type RangeKey = 'today' | 'yesterday' | '7d' | '30d' | 'all';

const RANGE_OPTIONS: Array<{ value: RangeKey; label: string }> = [
  { value: 'today', label: '今日' },
  { value: 'yesterday', label: '昨日' },
  { value: '7d', label: '近 7 天' },
  { value: '30d', label: '近 30 天' },
  { value: 'all', label: '全部' },
];

const STATUS_MAP: Record<ActiveCustomerRow['status'], { text: string; variant: 'success' | 'warning' | 'danger' }> = {
  active: { text: '正常', variant: 'success' },
  expiring: { text: '即将到期', variant: 'warning' },
  expired: { text: '已到期', variant: 'danger' },
};

const CHART_HEIGHT = 240;

const CockpitPage: React.FC = () => {
  const { selectedBrandId, selectedBrand } = useBrand();
  const [range, setRange] = useState<RangeKey>('7d');
  const brandId = selectedBrandId ?? undefined;

  const { data: dashboard } = useQuery({
    queryKey: ['cockpit', 'dashboard', range, brandId],
    queryFn: () => getDashboardStats(range, brandId),
    refetchOnWindowFocus: false,
  });

  const { data: wb } = useQuery({
    queryKey: ['cockpit', 'workbench', range, brandId],
    queryFn: () => getWorkbenchStats({ range, brandId }),
    refetchOnWindowFocus: false,
  });

  const { data: trend = [] } = useQuery({
    queryKey: ['cockpit', 'trend', brandId],
    queryFn: () => getHitRateTrend(brandId),
    refetchOnWindowFocus: false,
  });

  const { data: platformDist = [] } = useQuery({
    queryKey: ['cockpit', 'platform', range],
    queryFn: () => getPlatformDist(range),
    refetchOnWindowFocus: false,
  });

  const { data: risks } = useQuery({
    queryKey: ['cockpit', 'risks'],
    queryFn: () => getRiskRadar(),
    refetchOnWindowFocus: false,
  });

  const trendOption = useMemo(() => {
    const option = {
      grid: { left: 4, right: 12, top: 24, bottom: 4, containLabel: true },
      tooltip: { trigger: 'axis', valueFormatter: (v: number) => `${v}%` },
      xAxis: {
        type: 'category',
        boundaryGap: false,
        data: trend.map((t) => t.month),
        axisLine: { lineStyle: { color: C.line } },
        axisTick: { show: false },
        axisLabel: { color: C.weak, fontSize: 11 },
      },
      yAxis: {
        type: 'value',
        max: 100,
        splitLine: { lineStyle: { color: '#EEF2F7' } },
        axisLabel: { color: C.weak, fontSize: 11, formatter: '{value}%' },
      },
      series: [
        {
          type: 'line',
          smooth: true,
          symbol: 'circle',
          symbolSize: 6,
          data: trend.map((t) => t.rate),
          lineStyle: { width: 2, color: C.primary },
          itemStyle: { color: C.primary, borderColor: '#fff', borderWidth: 2 },
          areaStyle: {
            color: {
              type: 'linear',
              x: 0,
              y: 0,
              x2: 0,
              y2: 1,
              colorStops: [
                { offset: 0, color: 'rgba(46,125,255,0.20)' },
                { offset: 1, color: 'rgba(46,125,255,0.01)' },
              ],
            },
          },
        },
      ],
    };
    return option as unknown as EChartsOption;
  }, [trend]);

  const platformOption = useMemo(() => {
    const rows = platformDist.slice(0, 8);
    const option = {
      grid: { left: 4, right: 16, top: 16, bottom: 4, containLabel: true },
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
      },
      xAxis: {
        type: 'category',
        data: rows.map((p) => platformLabel(p.platform)),
        axisLine: { lineStyle: { color: C.line } },
        axisTick: { show: false },
        axisLabel: { color: C.sub, fontSize: 11 },
      },
      yAxis: {
        type: 'value',
        splitLine: { lineStyle: { color: '#EEF2F7' } },
        axisLabel: { color: C.weak, fontSize: 11 },
      },
      series: [
        {
          name: '命中',
          type: 'bar',
          barWidth: 18,
          data: rows.map((p) => p.hit),
          itemStyle: {
            borderRadius: [4, 4, 0, 0],
            color: {
              type: 'linear',
              x: 0,
              y: 0,
              x2: 0,
              y2: 1,
              colorStops: [
                { offset: 0, color: C.primary },
                { offset: 1, color: '#9CC0FF' },
              ],
            },
          },
        },
        {
          name: '检测',
          type: 'bar',
          barWidth: 18,
          data: rows.map((p) => p.total),
          itemStyle: {
            borderRadius: [4, 4, 0, 0],
            color: '#E8EEF9',
          },
        },
      ],
    };
    return option as unknown as EChartsOption;
  }, [platformDist]);

  const customerColumns: DataTableColumn[] = [
    {
      key: 'brandName',
      title: '客户',
      width: '24%',
      render: (row: ActiveCustomerRow) => (
        <span className="font-medium text-[var(--text-primary)]">{row.brandName}</span>
      ),
    },
    {
      key: 'packageType',
      title: '套餐',
      width: '14%',
      render: (row: ActiveCustomerRow) => (
        <span className="text-[var(--text-secondary)]">{row.packageType || '—'}</span>
      ),
    },
    {
      key: 'monthPublications',
      title: '本月发布',
      width: '12%',
      align: 'right',
      render: (row: ActiveCustomerRow) => `${row.monthPublications} 篇`,
    },
    {
      key: 'kpiTarget',
      title: 'KPI 目标',
      width: '12%',
      align: 'right',
      render: (row: ActiveCustomerRow) => (row.kpiTarget ? `${row.kpiTarget}%` : '—'),
    },
    {
      key: 'kpiHitRate',
      title: 'KPI 命中率',
      width: '16%',
      align: 'right',
      render: (row: ActiveCustomerRow) => {
        if (row.kpiHitRate === null) return <span className="text-[var(--text-weak)]">—</span>;
        const ok = row.kpiTarget === null || row.kpiHitRate >= row.kpiTarget;
        return (
          <span
            className="tabular-nums"
            style={{ color: ok ? 'var(--success)' : 'var(--danger)' }}
          >
            {row.kpiHitRate.toFixed(1)}%
          </span>
        );
      },
    },
    {
      key: 'status',
      title: '状态',
      width: '12%',
      render: (row: ActiveCustomerRow) => {
        const s = STATUS_MAP[row.status];
        return <Pill variant={s.variant}>{s.text}</Pill>;
      },
    },
    {
      key: 'action',
      title: '',
      width: '10%',
      align: 'right',
      render: () => (
        <Link
          to="/client/project"
          className="inline-flex items-center gap-0.5 text-[12px] text-[var(--primary)] hover:text-[var(--color-primary-deep)]"
        >
          查看
          <ArrowUpRight className="h-3 w-3" />
        </Link>
      ),
    },
  ];

  const customerRows = dashboard?.activeCustomerList ?? [];
  const rangeText = RANGE_OPTIONS.find((r) => r.value === range)?.label ?? '';

  return (
    <DashboardPageTemplate
      title="经营驾驶舱"
      subtitle={`${selectedBrand?.name || '全部品牌'} · ${rangeText} · 客户健康、命中表现与风险一览`}
      actions={
        <div className="inline-flex items-center gap-1 rounded-[8px] border border-[color:var(--border)] bg-white p-1">
          {RANGE_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              onClick={() => setRange(opt.value)}
              className={`h-7 rounded-[6px] px-2.5 text-[12px] transition ${
                range === opt.value
                  ? 'bg-[var(--primary-light)] font-medium text-[var(--color-primary-deep)]'
                  : 'text-[var(--text-secondary)] hover:bg-[var(--background)]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      }
      kpiColumns={6}
      kpis={
        <>
          <StatCard
            label="活跃客户"
            value={dashboard?.activeCustomers ?? 0}
            unit="家"
            trend={`${rangeText} · 待跟进 ${dashboard?.pendingFollowups ?? 0}`}
          />
          <StatCard
            label="关键词命中率"
            value={`${(dashboard?.keywordHitRate ?? 0).toFixed(1)}%`}
            trend={`样本 ${wb?.aiSampleCount ?? 0} 条`}
            trendUp={(dashboard?.keywordHitRate ?? 0) >= 50}
          />
          <StatCard
            label="关键词总数"
            value={(dashboard?.keywordTotal ?? 0).toLocaleString('en-US')}
            unit="个"
            trend={`AI 提及 ${wb?.aiMentionCount ?? 0} 次`}
          />
          <StatCard
            label="内容生成"
            value={(wb?.articleCount ?? 0).toLocaleString('en-US')}
            unit="篇"
            trend={`发布 ${wb?.publicationCount ?? 0} 篇`}
          />
          <StatCard
            label="媒体投放"
            value={(wb?.mediaOrderCount ?? 0).toLocaleString('en-US')}
            unit="单"
            trend={`收入 ¥${((wb?.mediaRevenueCents ?? 0) / 100).toLocaleString('en-US')}`}
          />
          <StatCard
            label="30 天内到期"
            value={dashboard?.expiringIn30Days ?? 0}
            unit="家"
            trend={`逾期任务 ${dashboard?.overdueCount ?? 0} 项`}
            trendUp={false}
          />
        </>
      }
      chartRatio="1:1"
      chartHeight={CHART_HEIGHT}
      primaryChartTitle="命中率趋势"
      primaryChartSubtitle="近 6 个月"
      primaryChart={
        <ReactECharts option={trendOption} style={{ height: '100%', width: '100%' }} notMerge />
      }
      secondaryChartTitle="平台命中分布"
      secondaryChartSubtitle={rangeText}
      secondaryChart={
        platformDist.length === 0 ? (
          <div className="flex h-full items-center justify-center text-[12px] text-[var(--text-weak)]">
            所选区间暂无检测数据
          </div>
        ) : (
          <ReactECharts option={platformOption} style={{ height: '100%', width: '100%' }} notMerge />
        )
      }
    >
      <SectionCard
        title="客户健康度"
        count={customerRows.length}
        subtitle="发布量、KPI 达成与合同状态"
      >
        <DataTable
          columns={customerColumns}
          data={customerRows}
          rowKey="brandId"
          emptyText="暂无客户数据"
        />
      </SectionCard>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <SectionCard
          title="临期客户"
          count={risks?.expiringCustomers.length ?? 0}
          subtitle="30 天内到期，需提前续约"
        >
          <div className="divide-y divide-[color:var(--divider)]">
            {(risks?.expiringCustomers ?? []).length === 0 && (
              <div className="py-8 text-center text-[12px] text-[var(--text-weak)]">
                暂无临期客户
              </div>
            )}
            {(risks?.expiringCustomers ?? []).map((c) => (
              <div key={c.id} className="flex items-center justify-between py-2.5">
                <div className="flex items-center gap-2">
                  <Clock3 className="h-3.5 w-3.5 text-[var(--warning)]" />
                  <span className="text-[13px] text-[var(--text-primary)]">{c.name}</span>
                </div>
                <Pill variant={c.daysLeft <= 7 ? 'danger' : 'warning'}>{c.daysLeft} 天后到期</Pill>
              </div>
            ))}
          </div>
        </SectionCard>

        <SectionCard
          title="未命中核心词"
          count={risks?.missedKeywords.length ?? 0}
          subtitle="优先补内容或调整投放"
        >
          <div className="divide-y divide-[color:var(--divider)]">
            {(risks?.missedKeywords ?? []).length === 0 && (
              <div className="py-8 text-center text-[12px] text-[var(--text-weak)]">
                核心词全部命中
              </div>
            )}
            {(risks?.missedKeywords ?? []).map((k) => (
              <div key={k.id} className="flex items-center justify-between py-2.5">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="h-3.5 w-3.5 text-[var(--danger)]" />
                  <span className="text-[13px] text-[var(--text-primary)]">{k.keyword}</span>
                </div>
                <span className="text-[11px] text-[var(--text-weak)]">
                  {platformLabel(k.platform)}
                </span>
              </div>
            ))}
          </div>
        </SectionCard>
      </div>

      <div className="text-right text-[11px] text-[var(--text-weak)]">
        数据来源：geo_brands / geo_keywords / geo_keyword_results / geo_publications /
        geo_media_orders · 截至 {new Date().toLocaleString('zh-CN')}
      </div>
    </DashboardPageTemplate>
  );
};

export default CockpitPage;
