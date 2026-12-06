import React, { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Plus, Swords } from 'lucide-react';
import { PageHeader } from '@client/src/components/layout/PageHeader';
import { SectionCard } from '@client/src/components/layout/SectionCard';
import { DataTable } from '@client/src/components/layout/DataTable';
import type { DataTableColumn } from '@client/src/components/layout/DataTable';
import { Pill } from '@client/src/components/layout/Pill';
import { getDiagnosisTasks } from '@client/src/api/diagnosis';
import type { DiagnosisTask } from '@shared/api.interface';

interface BrandCompetitorRow {
  key: string;
  brandName: string;
  competitors: string[];
  lastAt: string;
  taskId: string;
}

const CompetitorConfigPage: React.FC = () => {
  const { data, isLoading } = useQuery({
    queryKey: ['diagnosis-tasks', 'competitor-config'],
    queryFn: () => getDiagnosisTasks({ page: 1, pageSize: 100 }),
    refetchOnWindowFocus: false,
  });

  const rows: BrandCompetitorRow[] = useMemo(() => {
    const tasks: DiagnosisTask[] = data?.items ?? [];
    const map = new Map<string, BrandCompetitorRow>();
    // 接口按时间倒序返回，每个品牌只保留最近一条有竞品的任务
    for (const task of tasks) {
      const key = task.brandId ?? task.brandName;
      if (map.has(key)) continue;
      if (!task.competitors || task.competitors.length === 0) continue;
      map.set(key, {
        key,
        brandName: task.brandName,
        competitors: task.competitors,
        lastAt: task.createdAt,
        taskId: task.id,
      });
    }
    return [...map.values()];
  }, [data]);

  const columns: DataTableColumn[] = [
    {
      key: 'brandName',
      title: '品牌',
      width: '22%',
      render: (row: BrandCompetitorRow) => (
        <span className="font-medium text-[#0F172A]">{row.brandName}</span>
      ),
    },
    {
      key: 'competitors',
      title: '已配置竞品',
      width: '46%',
      render: (row: BrandCompetitorRow) => (
        <div className="flex flex-wrap items-center gap-1">
          {row.competitors.slice(0, 5).map((c) => (
            <span
              key={c}
              className="inline-flex h-[22px] items-center rounded-[6px] border border-[#E6EAF2] bg-[#F8FAFC] px-2 text-[12px] text-[#5B6B85]"
            >
              {c}
            </span>
          ))}
          {row.competitors.length > 5 && (
            <span className="text-[11px] text-[#94A3B8]">+{row.competitors.length - 5}</span>
          )}
        </div>
      ),
    },
    {
      key: 'count',
      title: '竞品数',
      width: '10%',
      align: 'right',
      render: (row: BrandCompetitorRow) => `${row.competitors.length} 个`,
    },
    {
      key: 'lastAt',
      title: '最近诊断',
      width: '12%',
      render: (row: BrandCompetitorRow) => (
        <span className="text-[#5B6B85]">{new Date(row.lastAt).toLocaleDateString('zh-CN')}</span>
      ),
    },
    {
      key: 'action',
      title: '操作',
      width: '10%',
      align: 'right',
      render: () => (
        <Link
          to="/compete/board"
          className="inline-flex items-center gap-0.5 text-[12px] text-[#2E7DFF] hover:text-[#1E5FD6]"
        >
          对比
          <ArrowUpRight className="h-3 w-3" />
        </Link>
      ),
    },
  ];

  return (
    <div className="min-h-screen bg-[#F7F9FC]">
      <div className="mx-auto w-full max-w-[1440px] px-7 pb-8 pt-1">
        <PageHeader
          title="竞品配置"
          subtitle="竞品名单随品牌诊断任务维护，新增或调整请到诊断创建页填写"
          actions={
            <Link
              to="/diagnosis/new/create"
              className="inline-flex h-8 items-center gap-1 rounded-[8px] bg-[#2E7DFF] px-3 text-[12px] font-medium text-white transition hover:bg-[#1E5FD6]"
            >
              <Plus className="h-3.5 w-3.5" />
              新建诊断（含竞品）
            </Link>
          }
        />

        <div className="mb-4 flex items-start gap-3 rounded-[12px] border border-[#BFDBFE] bg-[#EAF2FF] p-4">
          <Swords className="mt-0.5 h-4 w-4 flex-shrink-0 text-[#2E7DFF]" />
          <div className="text-[12px] leading-relaxed text-[#1E5FD6]">
            竞品名单不是独立维护的表，而是每次品牌诊断时填写的对比对象。这里汇总每个品牌最近一次诊断使用的竞品，
            确认无误后可直接跳到「竞品对比看板」查看差距；需要增减竞品时，重新发起一次诊断即可。
          </div>
        </div>

        <SectionCard
          title="各品牌竞品名单"
          count={rows.length}
          subtitle={isLoading ? '加载中…' : '按最近一次诊断汇总'}
        >
          <DataTable
            columns={columns}
            data={rows}
            rowKey="key"
            emptyText={isLoading ? '加载中…' : '还没有品牌配置过竞品，先发起一次品牌诊断'}
            emptyAction={
              !isLoading ? (
                <Link to="/diagnosis/new/create" className="text-[13px] text-[#2E7DFF] hover:underline">
                  去新建诊断
                </Link>
              ) : null
            }
          />
        </SectionCard>

        <div className="mt-3 text-right text-[11px] text-[#94A3B8]">
          数据来源：geo_diagnosis_tasks.competitors
        </div>
      </div>
    </div>
  );
};

export default CompetitorConfigPage;
