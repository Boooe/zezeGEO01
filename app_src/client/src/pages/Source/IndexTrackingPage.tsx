import React, { useMemo, useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { PageHeader } from '@client/src/components/layout/PageHeader';
import { SectionCard } from '@client/src/components/layout/SectionCard';
import { StatCard } from '@client/src/components/layout/StatCard';
import { DataTable } from '@client/src/components/layout/DataTable';
import type { DataTableColumn } from '@client/src/components/layout/DataTable';
import { Pill } from '@client/src/components/layout/Pill';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@client/src/components/ui/select';
import { useBrandSelector } from '@client/src/hooks/useBrandSelector';
import { usePlacementRecords, usePlacementStats } from '@client/src/api/placement-records';
import {
  PLACEMENT_INDEX_STATUS_LABELS,
  type PlacementIndexStatus,
  type PlacementRecord,
} from '@shared/api.interface';

const STATUS_FILTERS: Array<{ value: PlacementIndexStatus | 'all'; label: string }> = [
  { value: 'all', label: '全部' },
  { value: 'indexed', label: '已收录' },
  { value: 'pending', label: '待收录' },
  { value: 'failed', label: '收录失败' },
];

const STATUS_VARIANT: Record<PlacementIndexStatus, 'success' | 'warning' | 'danger'> = {
  indexed: 'success',
  pending: 'warning',
  failed: 'danger',
};

const PAGE_SIZE = 20;

const IndexTrackingPage: React.FC = () => {
  const { brands, selectedBrandId, setSelectedBrandId } = useBrandSelector();
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(PAGE_SIZE);
  const [status, setStatus] = useState<PlacementIndexStatus | 'all'>('all');

  const brandId = selectedBrandId || undefined;

  const { data: stats } = usePlacementStats(brandId);
  const { data, isLoading } = usePlacementRecords({
    page,
    pageSize: size,
    brandId,
    indexStatus: status === 'all' ? undefined : status,
  });

  const rows = data?.items ?? [];
  const total = data?.total ?? 0;

  const columns: DataTableColumn[] = useMemo(
    () => [
      {
        key: 'articleTitle',
        title: '文章 / 订单',
        width: '30%',
        render: (row: PlacementRecord) => (
          <div className="min-w-0">
            <div className="truncate text-[13px] text-[#0F172A]" title={row.articleTitle}>
              {row.articleTitle || '—'}
            </div>
            <div className="truncate text-[11px] text-[#94A3B8]">{row.orderNo}</div>
          </div>
        ),
      },
      {
        key: 'mediaName',
        title: '投放媒体',
        width: '18%',
        render: (row: PlacementRecord) => (
          <span className="text-[#5B6B85]">
            {row.mediaName || '—'}
            {row.region ? <span className="ml-1 text-[#94A3B8]">· {row.region}</span> : null}
          </span>
        ),
      },
      {
        key: 'publishedAt',
        title: '发布时间',
        width: '14%',
        render: (row: PlacementRecord) =>
          row.publishedAt ? new Date(row.publishedAt).toLocaleDateString('zh-CN') : '—',
      },
      {
        key: 'amountCents',
        title: '金额',
        width: '10%',
        align: 'right',
        render: (row: PlacementRecord) => `¥${(row.amountCents / 100).toLocaleString('zh-CN')}`,
      },
      {
        key: 'indexStatus',
        title: '收录状态',
        width: '12%',
        render: (row: PlacementRecord) => (
          <Pill variant={STATUS_VARIANT[row.indexStatus]}>
            {PLACEMENT_INDEX_STATUS_LABELS[row.indexStatus]}
          </Pill>
        ),
      },
      {
        key: 'action',
        title: '原文',
        width: '10%',
        align: 'right',
        render: (row: PlacementRecord) =>
          row.publishedUrl ? (
            <a
              href={row.publishedUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-0.5 text-[12px] text-[#2E7DFF] hover:text-[#1E5FD6]"
            >
              打开
              <ExternalLink className="h-3 w-3" />
            </a>
          ) : (
            <span className="text-[#94A3B8]">—</span>
          ),
      },
    ],
    []
  );

  return (
    <div className="min-h-screen bg-[#F7F9FC]">
      <div className="mx-auto w-full max-w-[1440px] px-7 pb-8 pt-1">
        <PageHeader
          title="收录跟踪"
          subtitle="媒体投放后的收录状态跟踪，已收录 = 搜索引擎可检索到原文"
          actions={
            <Select
              value={selectedBrandId || 'all'}
              onValueChange={(v) => {
                setSelectedBrandId(v === 'all' ? '' : v);
                setPage(1);
              }}
            >
              <SelectTrigger className="w-[200px]">
                <SelectValue placeholder="全部品牌" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部品牌</SelectItem>
                {brands.map((b) => (
                  <SelectItem key={b.id} value={b.id}>
                    {b.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          }
        />

        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatCard label="累计投放" value={stats?.total ?? 0} unit="条" trend="全部媒体订单" />
          <StatCard
            label="已收录"
            value={stats?.indexed ?? 0}
            unit="条"
            trend={`收录率 ${stats && stats.total > 0 ? ((stats.indexed / stats.total) * 100).toFixed(1) : 0}%`}
            trendUp
          />
          <StatCard label="待收录" value={stats?.pending ?? 0} unit="条" trend="等待搜索引擎抓取" />
          <StatCard label="本月新增" value={stats?.thisMonth ?? 0} unit="条" trend="按发布时间统计" />
        </div>

        <div className="mt-4">
          <SectionCard
            title="收录明细"
            count={total}
            subtitle={isLoading ? '加载中…' : undefined}
            actions={
              <div className="inline-flex items-center gap-1 rounded-[8px] border border-[#E6EAF2] bg-white p-1">
                {STATUS_FILTERS.map((f) => (
                  <button
                    key={f.value}
                    onClick={() => {
                      setStatus(f.value);
                      setPage(1);
                    }}
                    className={`h-7 rounded-[6px] px-2.5 text-[12px] transition ${
                      status === f.value
                        ? 'bg-[#EAF2FF] font-medium text-[#1E5FD6]'
                        : 'text-[#5B6B85] hover:bg-[#F8FAFC]'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            }
          >
            <DataTable
              columns={columns}
              data={rows}
              rowKey="id"
              emptyText={isLoading ? '加载中…' : '暂无收录记录'}
              pagination={{
                total,
                page,
                pageSize: size,
                onPageChange: setPage,
                onPageSizeChange: (s) => {
                  setSize(s);
                  setPage(1);
                },
              }}
            />
          </SectionCard>
        </div>

        <div className="mt-3 text-right text-[11px] text-[#94A3B8]">
          数据来源：geo_placement_records · 收录状态由媒体回传
        </div>
      </div>
    </div>
  );
};

export default IndexTrackingPage;
