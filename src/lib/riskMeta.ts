import type { RiskDecision, RiskSource, RiskStatus, RiskType } from '../api/types';

export interface RiskTypeMeta {
  label: string;
  short: string;
  description: string;
  bg: string;
  accent: string;
  softBg: string;
}

/** risk_type 与底色的唯一映射：转写稿高亮、图例、列表标签共用。 */
export const RISK_META: Record<RiskType, RiskTypeMeta> = {
  privacy: {
    label: '隐私信息',
    short: '隐私',
    description: '联系方式、证件号、客户名单等个人信息',
    bg: '#ffe9e6',
    accent: '#c9353f',
    softBg: '#fff5f4',
  },
  claim: {
    label: '绝对化用语',
    short: '用语',
    description: '唯一、保证、第一等无法证实的表述',
    bg: '#fff6d6',
    accent: '#8f6400',
    softBg: '#fffbea',
  },
  copyright: {
    label: '版权素材',
    short: '版权',
    description: '音乐、图片、字体等第三方素材授权',
    bg: '#e6f0ff',
    accent: '#1d4ed8',
    softBg: '#f2f7ff',
  },
  compliance: {
    label: '合规表述',
    short: '合规',
    description: '涉及政府关系、承诺收益等不当表述',
    bg: '#f1e9ff',
    accent: '#6941c6',
    softBg: '#f8f3ff',
  },
  brand: {
    label: '品牌口径',
    short: '口径',
    description: '会员费、价格与官方口径不一致',
    bg: '#e2f6ee',
    accent: '#0f7a5a',
    softBg: '#f1fbf7',
  },
};

export const RISK_TYPE_ORDER: RiskType[] = ['privacy', 'claim', 'copyright', 'compliance', 'brand'];

export const SOURCE_LABEL: Record<RiskSource, string> = {
  ai: 'AI 草稿',
  employee: '员工',
};

export const STATUS_LABEL: Record<RiskStatus, string> = {
  open: '待处理',
  deleted: '已在剪辑中删除',
  authorized: '已补授权',
  false_positive: '误报',
};

export const DECISION_OPTIONS: Array<{
  value: RiskDecision;
  label: string;
  hint: string;
}> = [
  { value: 'deleted', label: '已在剪辑中删除', hint: '剪辑稿已移除该片段' },
  { value: 'authorized', label: '已补授权', hint: '必须选择一份授权书' },
  { value: 'false_positive', label: '误报', hint: '必须填写说明' },
];

export function riskMeta(type: RiskType): RiskTypeMeta {
  return RISK_META[type];
}
