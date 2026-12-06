export type RiskType = 'privacy' | 'claim' | 'copyright' | 'compliance' | 'brand';

export type RiskSource = 'ai' | 'employee';

export type RiskStatus = 'open' | 'deleted' | 'authorized' | 'false_positive';

export type RiskDecision = 'deleted' | 'authorized' | 'false_positive';

export interface TranscriptCue {
  id: string;
  speaker: string;
  text: string;
  startSec: number;
  endSec: number;
}

export interface RiskMark {
  id: string;
  riskType: RiskType;
  source: RiskSource;
  status: RiskStatus;
  cueId: string;
  startOffset: number;
  endOffset: number;
  startSec: number;
  endSec: number;
  quote: string;
  createdBy?: string;
  authorizationId?: string;
  decisionNote?: string;
}

export interface AuthorizationDoc {
  id: string;
  title: string;
  signedAt: string;
  scope: string;
}

export interface EpisodeReview {
  episodeId: string;
  title: string;
  series: string;
  guest: string;
  recordedAt: string;
  durationSec: number;
  cues: TranscriptCue[];
  risks: RiskMark[];
  authorizationDocs: AuthorizationDoc[];
}

export interface RiskDecisionInput {
  riskId: string;
  decision: RiskDecision;
  authorizationId?: string;
  note?: string;
}

export interface SubmitReviewInput {
  episodeId: string;
  openCount: number;
  decisions: Array<{ riskId: string; decision: RiskStatus }>;
}

export interface SubmitReviewResult {
  ok: boolean;
  ticket: string;
  submittedAt: string;
  nextStep: string;
}
