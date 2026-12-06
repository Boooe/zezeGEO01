import type { ComponentType } from 'react';
import {
  LayoutDashboard,
  Tag,
  TrendingUp,
  FileText,
  Trophy,
  Users,
  Settings,
} from 'lucide-react';

export interface NavItem {
  /** 目标路径（B 路线的新路由） */
  to: string;
  label: string;
  icon: ComponentType<{ className?: string }>;
  /** P1 已可点击，false 表示页面待 P2 迁移，菜单暂不渲染 */
  ready: boolean;
  /** 用于高亮的路径前缀 */
  matchPrefixes?: string[];
  /** 用于区分同一 Hub 下不同 tab 的高亮，如 tab=pool */
  activeSearch?: string;
  /** 可见角色；缺省为全部角色 */
  roles?: string[];
  end?: boolean;
}

export interface NavGroup {
  key: string;
  label: string;
  icon: ComponentType<{ className?: string }>;
  items: NavItem[];
}

/**
 * B 路线（目标态）菜单：7 组。
 * 只包含 ready 为 true 的项会渲染，其余等待 P2 页面迁移完成后打开，
 * 避免点进空白页。
 */
export const navGroupsV2: NavGroup[] = [
  {
    key: 'workspace',
    label: '工作台',
    icon: LayoutDashboard,
    items: [
      {
        to: '/workspace',
        label: '工作台',
        icon: LayoutDashboard,
        ready: true,
        roles: ['admin', 'operator', 'client'],
      },
    ],
  },
  {
    key: 'keyword',
    label: '关键词监控',
    icon: Tag,
    items: [
      {
        to: '/keyword/list',
        label: '关键词管理',
        icon: Tag,
        ready: true,
        activeSearch: 'tab=pool',
        matchPrefixes: ['/keyword/list'],
        roles: ['admin', 'operator', 'client'],
      },
      {
        to: '/keyword/exposure',
        label: '曝光记录',
        icon: Tag,
        ready: true,
        activeSearch: 'tab=report',
        matchPrefixes: ['/keyword/exposure'],
        roles: ['admin', 'operator', 'client'],
      },
      {
        to: '/keyword/rank',
        label: '排名监控记录',
        icon: Tag,
        ready: true,
        activeSearch: 'tab=monitor',
        matchPrefixes: ['/keyword/rank'],
        roles: ['admin', 'operator', 'client'],
      },
      {
        to: '/keyword/task',
        label: '监控任务管理',
        icon: Tag,
        ready: true,
        matchPrefixes: ['/keyword/task'],
        roles: ['admin', 'operator', 'client'],
      },
    ],
  },
  {
    key: 'analysis',
    label: '数据分析',
    icon: TrendingUp,
    items: [
      {
        to: '/analysis/cockpit',
        label: '经营驾驶舱',
        icon: TrendingUp,
        ready: true,
        matchPrefixes: ['/analysis/cockpit'],
        roles: ['admin', 'operator'],
      },
      {
        to: '/analysis/screen',
        label: '实时态势大屏',
        icon: TrendingUp,
        ready: true,
        matchPrefixes: ['/analysis/screen'],
        roles: ['admin', 'operator', 'client'],
      },
      {
        to: '/analysis/diagnosis',
        label: '品牌诊断',
        icon: TrendingUp,
        ready: true,
        activeSearch: 'tab=diagnosis',
        matchPrefixes: ['/analysis/diagnosis'],
        roles: ['admin', 'operator', 'client'],
      },
      {
        to: '/analysis/report',
        label: '报表中心',
        icon: TrendingUp,
        ready: true,
        activeSearch: 'tab=reports',
        matchPrefixes: ['/analysis/report'],
        roles: ['admin', 'operator', 'client'],
      },
    ],
  },
  {
    key: 'source',
    label: '内容与信源',
    icon: FileText,
    items: [
      {
        to: '/source/brand',
        label: '品牌资料库',
        icon: FileText,
        ready: true,
        matchPrefixes: ['/source/brand'],
        roles: ['admin', 'operator', 'client'],
      },
      {
        to: '/source/material',
        label: '内容素材库',
        icon: FileText,
        ready: true,
        activeSearch: 'tab=assets',
        matchPrefixes: ['/source/material'],
        roles: ['admin', 'operator', 'client'],
      },
      {
        to: '/source/mall',
        label: '媒体商城',
        icon: FileText,
        ready: true,
        matchPrefixes: ['/source/mall'],
        roles: ['admin', 'operator', 'client'],
      },
      {
        to: '/source/publish',
        label: '信源发布管理',
        icon: FileText,
        ready: true,
        activeSearch: 'tab=records',
        matchPrefixes: ['/source/publish'],
        roles: ['admin', 'operator', 'client'],
      },
      {
        to: '/source/track',
        label: '收录跟踪',
        icon: FileText,
        ready: true,
        matchPrefixes: ['/source/track'],
        roles: ['admin', 'operator', 'client'],
      },
    ],
  },
  {
    key: 'compete',
    label: '竞争情报',
    icon: Trophy,
    items: [
      {
        to: '/compete/config',
        label: '竞品配置',
        icon: Trophy,
        ready: true,
        matchPrefixes: ['/compete/config'],
        roles: ['admin', 'operator'],
      },
      {
        to: '/compete/board',
        label: '竞品对比看板',
        icon: Trophy,
        ready: true,
        activeSearch: 'tab=competitors',
        matchPrefixes: ['/compete/board'],
        roles: ['admin', 'operator', 'client'],
      },
      {
        to: '/compete/gap',
        label: '机会缺口挖掘',
        icon: Trophy,
        ready: true,
        activeSearch: 'tab=gap',
        matchPrefixes: ['/compete/gap'],
        roles: ['admin', 'operator', 'client'],
      },
    ],
  },
  {
    key: 'client',
    label: '客户与权限',
    icon: Users,
    items: [
      {
        to: '/client/project',
        label: '客户项目管理',
        icon: Users,
        ready: true,
        activeSearch: 'tab=customers',
        matchPrefixes: ['/client/project'],
        roles: ['admin', 'operator'],
      },
      {
        to: '/client/account',
        label: '子账号管理',
        icon: Users,
        ready: true,
        matchPrefixes: ['/client/account'],
        roles: ['admin', 'operator'],
      },
      {
        to: '/client/quota',
        label: '套餐与额度',
        icon: Users,
        ready: true,
        activeSearch: 'tab=plans',
        matchPrefixes: ['/client/quota'],
        roles: ['admin', 'operator'],
      },
      {
        to: '/client/log',
        label: '操作日志',
        icon: Users,
        ready: true,
        matchPrefixes: ['/client/log'],
        roles: ['admin', 'operator'],
      },
    ],
  },
  {
    key: 'setting',
    label: '系统设置',
    icon: Settings,
    items: [
      {
        to: '/setting/platform',
        label: '平台配置',
        icon: Settings,
        ready: true,
        activeSearch: 'tab=billing',
        matchPrefixes: ['/setting/platform'],
        roles: ['admin', 'operator'],
      },
      {
        to: '/setting/model-channel',
        label: 'AI 模型渠道配置',
        icon: Settings,
        ready: true,
        matchPrefixes: ['/setting/model-channel'],
        roles: ['admin', 'operator'],
      },
      {
        to: '/setting/alert',
        label: '告警设置',
        icon: Settings,
        ready: true,
        matchPrefixes: ['/setting/alert'],
        roles: ['admin', 'operator'],
      },
      {
        to: '/setting/screen',
        label: '大屏主题设置',
        icon: Settings,
        ready: true,
        matchPrefixes: ['/setting/screen'],
        roles: ['admin', 'operator'],
      },
      {
        to: '/setting/profile',
        label: '个人中心',
        icon: Settings,
        ready: true,
        matchPrefixes: ['/setting/profile'],
        roles: ['admin', 'operator', 'client'],
      },
    ],
  },
];

/** 客户角色可见的菜单项（按 label 白名单，沿用现网逻辑） */
export const CLIENT_VISIBLE_LABELS = [
  '工作台',
  '关键词管理',
  '曝光记录',
  '排名监控记录',
  '监控任务管理',
  '品牌诊断',
  '实时态势大屏',
  '品牌资料库',
  '收录跟踪',
  '报表中心',
  '内容素材库',
  '媒体商城',
  '信源发布管理',
  '竞品对比看板',
  '机会缺口挖掘',
  '个人中心',
];
