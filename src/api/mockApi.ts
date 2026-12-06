import type {
  EpisodeReview,
  RiskDecisionInput,
  SubmitReviewInput,
  SubmitReviewResult,
} from './types';
import { buildEpisodeReview } from '../mock/episode';

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/**
 * 接口桩：本页只依赖这三个方法，真实后端接入时替换本文件即可。
 * 数据为虚构测试数据，存在内存中，刷新后回到初始状态。
 */
export const mockApi = {
  async fetchEpisodeReview(episodeId: string): Promise<EpisodeReview> {
    await wait(90);
    return buildEpisodeReview(episodeId);
  },

  async saveRiskDecision(input: RiskDecisionInput): Promise<{ ok: true; riskId: string; decidedAt: string }> {
    await wait(70);
    return { ok: true, riskId: input.riskId, decidedAt: new Date().toISOString() };
  },

  async submitReview(input: SubmitReviewInput): Promise<SubmitReviewResult> {
    await wait(120);
    return {
      ok: true,
      ticket: 'RV-' + input.episodeId + '-01',
      submittedAt: new Date().toISOString(),
      nextStep: '剪辑执行单',
    };
  },
};

export type ReviewApi = typeof mockApi;
