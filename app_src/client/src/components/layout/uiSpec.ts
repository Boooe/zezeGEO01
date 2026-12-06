/**
 * 页面视觉规格常量。
 *
 * 所有数值来自《整体 UI 设计规范》：页面栅格、卡片、表格、图表、控件高度。
 * 页面里不要再写魔法数字，需要尺寸就从这里取，改一处全站生效。
 */
export const uiSpec = {
  /** 页面内容最大宽度 */
  pageMaxWidth: 1440,
  /** 页面左右留白 */
  pagePaddingX: 24,
  /** 页面上下留白 */
  pagePaddingY: 20,

  /** 相邻区块间距（卡片与卡片） */
  sectionGap: 16,
  /** 卡片内部区块间距 */
  blockGap: 20,
  /** 栅格列间距 */
  gridGap: 20,

  /** 卡片内边距（常规 / 紧凑） */
  cardPadding: 24,
  cardPaddingDense: 20,

  /** 圆角 */
  radiusCard: 12,
  radiusControl: 8,
  radiusPill: 6,

  /** 控件高度：常规 / 表格行内 */
  controlHeight: 36,
  controlHeightSm: 32,

  /** 表格：表头高、行高、单元格左右内边距 */
  tableHeadHeight: 44,
  tableRowHeight: 48,
  tableCellPaddingX: 16,

  /** 图表容器固定高度 */
  chartHeight: 280,
  chartHeightSm: 220,

  /** 大屏栅格比例 左:中:右 */
  screenColumns: '26fr 48fr 26fr',
} as const;

/** 卡片外壳类名：白底、12 圆角、1px 边框、统一阴影。 */
export const cardShellClass =
  'rounded-[12px] border border-[color:var(--border)] bg-[var(--card)] shadow-[var(--shadow-card)]';

/** 表格单元格类名：行高 48、左右 16、13px 正文。 */
export const tableCellClass = 'h-12 px-4 text-[13px] text-[var(--text-primary)]';

/** 表头类名：高 44、12px、辅助色、600。 */
export const tableHeadClass =
  'h-11 px-4 text-left text-[12px] font-semibold text-[var(--text-secondary)]';
