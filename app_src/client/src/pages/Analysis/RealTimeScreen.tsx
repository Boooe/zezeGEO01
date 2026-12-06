import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import ReactECharts from 'echarts-for-react';
import type { EChartsOption } from 'echarts';
import { Activity, Maximize2, Minimize2, Pause, Play, RefreshCw } from 'lucide-react';
import { DIAGNOSIS_PLATFORM_LABELS } from '@shared/api.interface';
import { useBrand } from '@client/src/hooks/useBrandContext';
import { PREFS_EVENT, loadAlertPrefs, loadScreenPrefs, type ScreenPrefs } from '@client/src/lib/prefs';
import {
  getAiPlatformCoverage,
  getHitRateTrend,
  getPlatformDist,
  getTopKeywordRanking,
  getWorkbenchStats,
} from '@client/src/api/dashboard';

const withAlpha = (hex: string, alpha: number): string => {
  const raw = hex.replace('#', '');
  const full = raw.length === 3 ? raw.split('').map((c) => c + c).join('') : raw;
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  if ([r, g, b].some((n) => Number.isNaN(n))) return `rgba(46,125,255,${alpha})`;
  return `rgba(${r},${g},${b},${alpha})`;
};

const C = {
  primary: '#2E7DFF',
  deep: '#1E5FD6',
  cyan: '#00C2FF',
  ink: '#0F172A',
  sub: '#5B6B85',
  weak: '#94A3B8',
  line: '#E6EAF2',
  bg: '#F7F9FC',
};

const PLATFORM_LABELS = DIAGNOSIS_PLATFORM_LABELS as unknown as Record<string, string>;

const platformLabel = (key: string): string => PLATFORM_LABELS[key] || key;

/* ---------------- 飞线图 ---------------- */

interface FlyNode {
  name: string;
  rate: number;
  count: number;
}

const buildFlyOption = (
  nodes: FlyNode[],
  centerName: string,
  primary: string,
  showEffect: boolean
): EChartsOption => {
  const cx = 50;
  const cy = 50;
  const radius = 36;
  const list = nodes.slice(0, 6);

  const outer = list.map((n, i) => {
    const angle = (Math.PI * 2 * i) / Math.max(list.length, 1) - Math.PI / 2;
    return {
      ...n,
      x: Number((cx + radius * Math.cos(angle)).toFixed(2)),
      y: Number((cy + radius * Math.sin(angle) * 0.86).toFixed(2)),
    };
  });

  const option = {
    animationDuration: 600,
    grid: { left: 0, right: 0, top: 0, bottom: 0 },
    xAxis: { type: 'value', min: 0, max: 100, show: false },
    yAxis: { type: 'value', min: 0, max: 100, show: false },
    series: [
      {
        type: 'lines',
        coordinateSystem: 'cartesian2d',
        zlevel: 2,
        silent: true,
        effect: {
          show: showEffect,
          period: 3.2,
          trailLength: 0.32,
          symbol: 'circle',
          symbolSize: 3.5,
          color: primary,
        },
        lineStyle: {
          color: withAlpha(primary, 0.38),
          width: 1.4,
          curveness: 0.22,
        },
        data: outer.map((n) => ({
          coords: [
            [cx, cy],
            [n.x, n.y],
          ],
        })),
      },
      {
        type: 'effectScatter',
        coordinateSystem: 'cartesian2d',
        zlevel: 4,
        symbolSize: 26,
        rippleEffect: { period: 3, scale: 3.4, brushType: 'stroke' },
        itemStyle: {
          color: primary,
          borderColor: '#FFFFFF',
          borderWidth: 3,
          shadowBlur: 18,
          shadowColor: withAlpha(primary, 0.45),
        },
        label: {
          show: true,
          position: 'bottom',
          distance: 10,
          color: C.ink,
          fontSize: 12,
          fontWeight: 600,
          formatter: centerName,
        },
        data: [[cx, cy]],
      },
      {
        type: 'effectScatter',
        coordinateSystem: 'cartesian2d',
        zlevel: 3,
        symbolSize: 12,
        rippleEffect: { period: 4, scale: 2.6, brushType: 'fill' },
        itemStyle: {
          color: '#FFFFFF',
          borderColor: C.cyan,
          borderWidth: 2,
          shadowBlur: 12,
          shadowColor: 'rgba(0,194,255,0.4)',
        },
        label: {
          show: true,
          position: 'top',
          distance: 8,
          color: C.sub,
          fontSize: 11,
          lineHeight: 15,
          formatter: (p: { dataIndex: number; name: string }) => {
            const item = outer[p.dataIndex];
            return item ? `${p.name}\n${item.rate.toFixed(0)}%` : p.name;
          },
        },
        data: outer.map((n) => [n.x, n.y]),
      },
    ],
  };

  return option as unknown as EChartsOption;
};

/* ---------------- 小部件 ---------------- */

const GlassCard: React.FC<{
  label: string;
  value: string;
  unit?: string;
  hint?: string;
  accent?: string;
  valueColor?: string;
}> = ({ label, value, unit, hint, accent = C.primary, valueColor }) => (
  <div className="rounded-[12px] border border-[#E6EAF2] bg-white/78 p-4 backdrop-blur-sm">
    <div className="flex items-center gap-1.5">
      <span className="h-1.5 w-1.5 rounded-full" style={{ background: accent }} />
      <span className="text-[12px] text-[#94A3B8]">{label}</span>
    </div>
    <div className="mt-1.5 flex items-baseline gap-1">
      <span
        className="text-[24px] font-semibold tabular-nums"
        style={{ color: valueColor || '#0F172A' }}
      >
        {value}
      </span>
      {unit && <span className="text-[12px] text-[#5B6B85]">{unit}</span>}
    </div>
    {hint && <div className="mt-0.5 text-[11px] text-[#94A3B8]">{hint}</div>}
  </div>
);

const BarRow: React.FC<{
  name: string;
  hitRate: number;
  hit: number;
  total: number;
  color?: string;
}> = ({
  name,
  hitRate,
  hit,
  total,
  color = C.primary,
}) => (
  <div className="py-2">
    <div className="flex items-center justify-between text-[12px]">
      <span className="text-[#0F172A]">{name}</span>
      <span className="tabular-nums text-[#5B6B85]">{hitRate.toFixed(0)}%</span>
    </div>
    <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#EEF2F7]">
      <div
        className="h-full rounded-full"
        style={{
          width: `${Math.max(2, Math.min(100, hitRate))}%`,
          background: `linear-gradient(90deg, ${color}, ${C.cyan})`,
        }}
      />
    </div>
    <div className="mt-1 text-[11px] text-[#94A3B8]">
      命中 {hit} / 检测 {total}
    </div>
  </div>
);

/* ---------------- 主页面 ---------------- */

const RealTimeScreen: React.FC = () => {
  const { selectedBrandId, selectedBrand } = useBrand();
  const [prefs, setPrefs] = useState<ScreenPrefs>(() => loadScreenPrefs());
  const [alertPrefs] = useState(() => loadAlertPrefs());
  const [polling, setPolling] = useState(true);
  const [now, setNow] = useState(() => new Date());
  const [fullscreen, setFullscreen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const t = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(t);
  }, []);

  useEffect(() => {
    const handler = () => setPrefs(loadScreenPrefs());
    window.addEventListener(PREFS_EVENT, handler);
    return () => window.removeEventListener(PREFS_EVENT, handler);
  }, []);

  const pollMs = Math.max(5, prefs.refreshSec) * 1000;
  const refetchInterval = polling ? pollMs : false;

  const { data: stats, isFetching, dataUpdatedAt, refetch } = useQuery({
    queryKey: ['screen', 'stats', selectedBrandId],
    queryFn: () => getWorkbenchStats({ range: 'today', brandId: selectedBrandId ?? undefined }),
    refetchInterval,
    refetchOnWindowFocus: false,
  });

  const { data: platformDist = [] } = useQuery({
    queryKey: ['screen', 'platform', selectedBrandId],
    queryFn: () => getPlatformDist('today'),
    refetchInterval,
    refetchOnWindowFocus: false,
  });

  const { data: coverage = [] } = useQuery({
    queryKey: ['screen', 'coverage'],
    queryFn: () => getAiPlatformCoverage(),
    refetchInterval,
    refetchOnWindowFocus: false,
  });

  const { data: topKeywords = [] } = useQuery({
    queryKey: ['screen', 'hot-keywords'],
    queryFn: () => getTopKeywordRanking(12),
    refetchInterval,
    refetchOnWindowFocus: false,
  });

  const { data: trend = [] } = useQuery({
    queryKey: ['screen', 'trend', selectedBrandId],
    queryFn: () => getHitRateTrend(selectedBrandId ?? undefined),
    refetchOnWindowFocus: false,
  });

  const flyNodes: FlyNode[] = useMemo(() => {
    const rows = coverage.length
      ? coverage.map((c) => ({
          name: c.platformLabel || c.platform,
          rate: c.avgMentionRate ?? 0,
          count: c.keywordCount ?? 0,
        }))
      : platformDist.map((p) => ({
          name: platformLabel(p.platform),
          rate: p.total > 0 ? (p.hit / p.total) * 100 : 0,
          count: p.total,
        }));
    return rows.slice(0, 6);
  }, [coverage, platformDist]);

  const trendOption = useMemo(() => {
    const option = {
      grid: { left: 8, right: 12, top: 16, bottom: 4, containLabel: true },
      tooltip: { trigger: 'axis' },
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
          lineStyle: { width: 2, color: prefs.primary },
          itemStyle: { color: prefs.primary, borderColor: '#fff', borderWidth: 2 },
          areaStyle: {
            color: {
              type: 'linear',
              x: 0,
              y: 0,
              x2: 0,
              y2: 1,
              colorStops: [
                { offset: 0, color: withAlpha(prefs.primary, 0.22) },
                { offset: 1, color: withAlpha(prefs.primary, 0.01) },
              ],
            },
          },
        },
      ],
    };
    return option as unknown as EChartsOption;
  }, [trend, prefs.primary]);

  const toggleFullscreen = async () => {
    const el = wrapRef.current;
    if (!el) return;
    if (!document.fullscreenElement) {
      await el.requestFullscreen?.();
      setFullscreen(true);
    } else {
      await document.exitFullscreen?.();
      setFullscreen(false);
    }
  };

  const lastUpdated = dataUpdatedAt ? new Date(dataUpdatedAt).toLocaleTimeString('zh-CN') : '—';
  const brandLabel = selectedBrand?.name || '全部品牌';
  const flyOption = useMemo(
    () => buildFlyOption(flyNodes, brandLabel, prefs.primary, prefs.showFlylines),
    [flyNodes, brandLabel, prefs.primary, prefs.showFlylines]
  );

  return (
    <div
      ref={wrapRef}
      className="min-h-screen w-full"
      style={{
        background: 'linear-gradient(180deg, #F7F9FC 0%, #F2F7FF 55%, #EAF2FF 100%)',
      }}
    >
      <div className="mx-auto w-full max-w-[1440px] px-7 py-5">
        {/* 顶部 */}
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2">
              <Activity className="h-5 w-5" style={{ color: prefs.primary }} />
              <h1 className="text-[20px] font-semibold text-[#0F172A]">实时态势大屏</h1>
              <span className="inline-flex items-center gap-1 rounded-[6px] border border-[#BFDBFE] bg-[#EAF2FF] px-2 py-[3px] text-[11px] font-medium text-[#1E5FD6]">
                <span className="relative flex h-1.5 w-1.5">
                  <span
                    className="absolute inline-flex h-full w-full animate-ping rounded-full opacity-70"
                    style={{ background: prefs.primary }}
                  />
                  <span
                    className="relative inline-flex h-1.5 w-1.5 rounded-full"
                    style={{ background: prefs.primary }}
                  />
                </span>
                LIVE
              </span>
            </div>
            <p className="mt-1 text-[12px] text-[#5B6B85]">
              {brandLabel} · 今日实时命中态势 · 每{' '}
              {prefs.refreshSec >= 300 ? '5 分钟' : `${prefs.refreshSec} 秒`}自动刷新
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="text-right">
              <div className="text-[20px] font-semibold tabular-nums text-[#0F172A]">
                {now.toLocaleTimeString('zh-CN', { hour12: false })}
              </div>
              <div className="text-[11px] text-[#94A3B8]">
                {now.toLocaleDateString('zh-CN')} · 更新于 {lastUpdated}
              </div>
            </div>
            <button
              onClick={() => refetch()}
              className="flex h-8 w-8 items-center justify-center rounded-[8px] border border-[#E6EAF2] bg-white text-[#5B6B85] transition hover:border-[#BFDBFE] hover:text-[#2E7DFF]"
              title="立即刷新"
            >
              <RefreshCw className={`h-4 w-4 ${isFetching ? 'animate-spin' : ''}`} />
            </button>
            <button
              onClick={() => setPolling((v) => !v)}
              className="flex h-8 items-center gap-1 rounded-[8px] border border-[#E6EAF2] bg-white px-2.5 text-[12px] text-[#5B6B85] transition hover:border-[#BFDBFE] hover:text-[#2E7DFF]"
            >
              {polling ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              {polling ? '暂停' : '继续'}
            </button>
            <button
              onClick={toggleFullscreen}
              className="flex h-8 w-8 items-center justify-center rounded-[8px] border border-[#E6EAF2] bg-white text-[#5B6B85] transition hover:border-[#BFDBFE] hover:text-[#2E7DFF]"
              title="全屏"
            >
              {fullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* KPI */}
        <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <GlassCard
            label="今日命中率"
            value={stats ? `${(stats.aiHitRate ?? 0).toFixed(1)}` : '—'}
            unit="%"
            hint={
              alertPrefs.enabled && stats && (stats.aiHitRate ?? 0) < alertPrefs.hitRateThreshold
                ? `低于告警阈值 ${alertPrefs.hitRateThreshold}% · 样本 ${stats.aiSampleCount ?? 0} 条`
                : `样本 ${stats?.aiSampleCount ?? 0} 条`
            }
            accent={prefs.primary}
            valueColor={
              alertPrefs.enabled && stats && (stats.aiHitRate ?? 0) < alertPrefs.hitRateThreshold
                ? '#EF4444'
                : undefined
            }
          />
          <GlassCard
            label="AI 提及次数"
            value={(stats?.aiMentionCount ?? 0).toLocaleString('en-US')}
            unit="次"
            hint="今日全平台累计"
            accent={C.cyan}
          />
          <GlassCard
            label="今日生成内容"
            value={(stats?.articleCount ?? 0).toLocaleString('en-US')}
            unit="篇"
            hint={`已发布 ${stats?.publicationCount ?? 0} 篇`}
            accent="#7A9BFF"
          />
          <GlassCard
            label="媒体投放"
            value={(stats?.mediaOrderCount ?? 0).toLocaleString('en-US')}
            unit="单"
            hint={`收入 ¥${((stats?.mediaRevenueCents ?? 0) / 100).toLocaleString('en-US')}`}
            accent="#5FD3E8"
          />
        </div>

        {/* 主体 */}
        <div className="mt-3 grid grid-cols-12 gap-3">
          {/* 左：平台命中 */}
          <div className="col-span-12 rounded-[12px] border border-[#E6EAF2] bg-white/78 p-4 backdrop-blur-sm lg:col-span-3">
            <div className="flex items-center justify-between">
              <span className="text-[14px] font-semibold text-[#0F172A]">平台命中分布</span>
              <span className="text-[11px] text-[#94A3B8]">今日</span>
            </div>
            <div className="mt-2 divide-y divide-[#EEF2F7]">
              {platformDist.length === 0 && (
                <div className="py-10 text-center text-[12px] text-[#94A3B8]">今日暂无检测数据</div>
              )}
              {platformDist.slice(0, 6).map((p) => (
                <BarRow
                  key={p.platform}
                  name={platformLabel(p.platform)}
                  hitRate={p.total > 0 ? (p.hit / p.total) * 100 : 0}
                  hit={p.hit}
                  total={p.total}
                  color={prefs.primary}
                />
              ))}
            </div>
          </div>

          {/* 中：飞线 */}
          <div className="relative col-span-12 overflow-hidden rounded-[12px] border border-[#E6EAF2] bg-white/78 p-4 backdrop-blur-sm lg:col-span-6">
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'radial-gradient(60% 60% at 50% 50%, rgba(0,194,255,0.10) 0%, rgba(46,125,255,0.05) 42%, rgba(255,255,255,0) 72%)',
              }}
            />
            <div className="relative flex items-center justify-between">
              <span className="text-[14px] font-semibold text-[#0F172A]">AI 平台辐射态势</span>
              <span className="text-[11px] text-[#94A3B8]">中心为品牌，射线为平台命中</span>
            </div>
            <ReactECharts
              option={flyOption}
              style={{ height: prefs.compact ? 260 : 360, width: '100%' }}
              opts={{ renderer: 'canvas' }}
              notMerge
            />
          </div>

          {/* 右：实时命中流 / 热词 */}
          <div className="col-span-12 rounded-[12px] border border-[#E6EAF2] bg-white/78 p-4 backdrop-blur-sm lg:col-span-3">
            <div className="flex items-center justify-between">
              <span className="text-[14px] font-semibold text-[#0F172A]">热门命中关键词</span>
              <span className="text-[11px] text-[#94A3B8]">Top {topKeywords.length}</span>
            </div>
            <div className="mt-2 space-y-1.5">
              {topKeywords.length === 0 && (
                <div className="py-10 text-center text-[12px] text-[#94A3B8]">暂无命中记录</div>
              )}
              {topKeywords.map((k, i) => (
                <div
                  key={`${k.keyword}-${k.platform}-${i}`}
                  className="flex items-center gap-2 rounded-[8px] px-2 py-1.5 transition hover:bg-[#F5F9FF]"
                >
                  <span
                    className={`flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-[6px] text-[11px] font-semibold ${
                      i < 3 ? 'bg-[#EAF2FF] text-[#1E5FD6]' : 'bg-[#F8FAFC] text-[#94A3B8]'
                    }`}
                  >
                    {i + 1}
                  </span>
                  <span className="flex-1 truncate text-[12px] text-[#0F172A]" title={k.keyword}>
                    {k.keyword}
                  </span>
                  <span className="flex-shrink-0 text-[11px] text-[#94A3B8]">
                    {k.platformLabel || k.platform}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 趋势 */}
        <div className="mt-3 rounded-[12px] border border-[#E6EAF2] bg-white/78 p-4 backdrop-blur-sm">
          <div className="flex items-center justify-between">
            <span className="text-[14px] font-semibold text-[#0F172A]">命中率趋势</span>
            <span className="text-[11px] text-[#94A3B8]">近 6 个月</span>
          </div>
          <ReactECharts
            option={trendOption}
            style={{ height: prefs.compact ? 140 : 180, width: '100%' }}
            notMerge
          />
        </div>

        <div className="mt-3 text-right text-[11px] text-[#94A3B8]">
          数据来源：geo_keyword_results / geo_keyword_tasks / geo_media_orders · 大屏仅展示聚合结果
        </div>
      </div>
    </div>
  );
};

export default RealTimeScreen;
