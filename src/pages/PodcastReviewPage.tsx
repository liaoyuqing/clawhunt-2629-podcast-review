import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Button } from 'tdesign-react';
import type {
  AuthorizationDoc,
  EpisodeReview,
  RiskDecision,
  RiskMark,
  RiskType,
  SubmitReviewResult,
} from '../api/types';
import { mockApi } from '../api/mockApi';
import { createMockAudioUrl } from '../lib/mockAudio';
import { offsetsToSeconds } from '../lib/time';
import { STATUS_LABEL } from '../lib/riskMeta';
import { useEpisodePlayer } from '../hooks/useEpisodePlayer';
import { readSelectionInTranscript, selectRangeInCue, type TranscriptSelection } from '../lib/selection';
import ReviewHeader from '../components/ReviewHeader';
import NoticeBanner from '../components/NoticeBanner';
import TranscriptPanel from '../components/TranscriptPanel';
import RiskListPanel from '../components/RiskListPanel';
import AudioPlayer from '../components/AudioPlayer';
import HandleRiskDialog, { type HandleDecisionPayload } from '../components/HandleRiskDialog';
import ManualRiskDialog, { type ManualRiskDraft } from '../components/ManualRiskDialog';

type SubmitState = 'idle' | 'submitting' | 'done';

interface DialogState {
  risk: RiskMark;
  initialDecision?: RiskDecision | null;
}

function readScene(): string {
  if (typeof window === 'undefined') return '';
  return new URLSearchParams(window.location.search).get('scene') ?? '';
}

export default function PodcastReviewPage() {
  const { id = 'ep-2026-1118' } = useParams();
  const [review, setReview] = useState<EpisodeReview | null>(null);
  const [risks, setRisks] = useState<RiskMark[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [activeRiskId, setActiveRiskId] = useState<string | null>(null);
  const [dialogState, setDialogState] = useState<DialogState | null>(null);
  const [savingDecision, setSavingDecision] = useState(false);
  const [manualDraft, setManualDraft] = useState<ManualRiskDraft | null>(null);
  const [submitState, setSubmitState] = useState<SubmitState>('idle');
  const [submitResult, setSubmitResult] = useState<SubmitReviewResult | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement>(null);
  const sceneRef = useRef(readScene());
  const sceneApplied = useRef(false);
  const manualSeq = useRef(0);

  const { state: playback, playRisk, handleTimeUpdate, pause, toggle } = useEpisodePlayer(audioRef);

  const loadReview = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const data = await mockApi.fetchEpisodeReview(id);
      setReview(data);
      setRisks(data.risks);
      setActiveRiskId(null);
      setDialogState(null);
      setManualDraft(null);
      setSubmitState('idle');
      setSubmitResult(null);
      setToast(null);
      manualSeq.current = 0;
      sceneApplied.current = false;
    } catch {
      setLoadError('mock 数据加载失败，请重试');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void loadReview();
  }, [loadReview]);

  const audioUrl = useMemo(() => {
    if (!review) return '';
    try {
      return createMockAudioUrl(review.durationSec, review.cues);
    } catch {
      return '';
    }
  }, [review]);

  useEffect(() => {
    return () => {
      if (audioUrl && typeof URL !== 'undefined' && typeof URL.revokeObjectURL === 'function') {
        URL.revokeObjectURL(audioUrl);
      }
    };
  }, [audioUrl]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const openCount = useMemo(() => risks.filter((risk) => risk.status === 'open').length, [risks]);

  const activeRisk = useMemo(() => risks.find((risk) => risk.id === activeRiskId) ?? null, [risks, activeRiskId]);

  const handleActivate = useCallback(
    (risk: RiskMark) => {
      setActiveRiskId(risk.id);
      playRisk(risk);
    },
    [playRisk],
  );

  const replaceRisk = useCallback((riskId: string, patch: Partial<RiskMark>) => {
    setRisks((prev) => prev.map((risk) => (risk.id === riskId ? { ...risk, ...patch } : risk)));
  }, []);

  const handleDecision = useCallback(
    async (payload: HandleDecisionPayload) => {
      if (!dialogState) return;
      const risk = dialogState.risk;
      setSavingDecision(true);
      try {
        await mockApi.saveRiskDecision({
          riskId: risk.id,
          decision: payload.decision,
          authorizationId: payload.authorizationId,
          note: payload.note,
        });
        const doc = payload.authorizationId
          ? review?.authorizationDocs.find((item) => item.id === payload.authorizationId)
          : undefined;
        replaceRisk(risk.id, {
          status: payload.decision,
          authorizationId: payload.authorizationId,
          decisionNote: payload.decision === 'authorized' ? doc?.title : payload.note,
        });
        setDialogState(null);
        setToast('已记录「' + STATUS_LABEL[payload.decision] + '」：' + risk.id);
      } finally {
        setSavingDecision(false);
      }
    },
    [dialogState, replaceRisk, review],
  );

  const handleSelectText = useCallback(
    (selection: TranscriptSelection) => {
      if (!review) return;
      const cue = review.cues.find((item) => item.id === selection.cueId);
      if (!cue) return;
      const { startSec, endSec } = offsetsToSeconds(cue, selection.startOffset, selection.endOffset);
      setManualDraft({ selection, cue, startSec, endSec });
    },
    [review],
  );

  const addEmployeeRisk = useCallback(
    (draft: ManualRiskDraft, riskType: RiskType): RiskMark => {
      manualSeq.current += 1;
      const risk: RiskMark = {
        id: 'emp-' + String(manualSeq.current).padStart(2, '0'),
        riskType,
        source: 'employee',
        status: 'open',
        cueId: draft.cue.id,
        startOffset: draft.selection.startOffset,
        endOffset: draft.selection.endOffset,
        startSec: draft.startSec,
        endSec: draft.endSec,
        quote: draft.selection.text,
        createdBy: '员工复核人 04',
      };
      setRisks((prev) => [...prev, risk]);
      setActiveRiskId(risk.id);
      return risk;
    },
    [],
  );

  const handleManualConfirm = useCallback(
    (riskType: RiskType) => {
      if (!manualDraft) return;
      const risk = addEmployeeRisk(manualDraft, riskType);
      setManualDraft(null);
      setToast('已新增员工标红 ' + risk.id + '，进入待处理队列');
    },
    [addEmployeeRisk, manualDraft],
  );

  const handleSubmit = useCallback(async () => {
    if (!review || openCount !== 0 || submitState === 'submitting') return;
    setSubmitState('submitting');
    const result = await mockApi.submitReview({
      episodeId: review.episodeId,
      openCount,
      decisions: risks.map((risk) => ({ riskId: risk.id, decision: risk.status })),
    });
    setSubmitResult(result);
    setSubmitState('done');
  }, [openCount, review, risks, submitState]);

  // 仅用于截图/录屏演示的场景钩子；生产构建不依赖 scene 参数。
  useEffect(() => {
    if (!review || !sceneRef.current || sceneApplied.current) return;
    const scene = sceneRef.current;
    const timer = window.setTimeout(() => {
      sceneApplied.current = true;
      if (scene === 'playing') {
        const target = review.risks.find((risk) => risk.id === 'r01');
        if (target) handleActivate(target);
        return;
      }
      if (scene === 'auth') {
        const target = review.risks.find((risk) => risk.id === 'r01');
        if (target) setDialogState({ risk: target, initialDecision: 'authorized' });
        return;
      }
      if (scene === 'done') {
        const docs = review.authorizationDocs;
        setRisks(
          review.risks.map((risk, index) => {
            if (index % 3 === 0) return { ...risk, status: 'deleted' as const };
            if (index % 3 === 1)
              return {
                ...risk,
                status: 'authorized' as const,
                authorizationId: docs[index % docs.length].id,
                decisionNote: docs[index % docs.length].title,
              };
            return {
              ...risk,
              status: 'false_positive' as const,
              decisionNote: '转述第三方观点，已与嘉宾确认无需处理',
            };
          }),
        );
        return;
      }
      if (scene === 'manual-created') {
        const cue = review.cues.find((item) => item.id === 'c07');
        if (!cue) return;
        const phrase = '政策能不能兑现';
        const startOffset = cue.text.indexOf(phrase);
        if (startOffset < 0) return;
        const selection: TranscriptSelection = {
          cueId: cue.id,
          startOffset,
          endOffset: startOffset + phrase.length,
          text: phrase,
        };
        const { startSec, endSec } = offsetsToSeconds(cue, selection.startOffset, selection.endOffset);
        addEmployeeRisk({ selection, cue, startSec, endSec }, 'compliance');
        setToast('已新增员工标红 emp-01，进入待处理队列');
        return;
      }
      if (scene === 'select') {
        const cue = review.cues.find((item) => item.id === 'c03');
        const node = document.querySelector('[data-cue-id="c03"] .cue__text');
        if (!cue || !node) return;
        const phrase = '先填满再说';
        const startOffset = cue.text.indexOf(phrase);
        if (startOffset < 0) return;
        const selection = selectRangeInCue(node, startOffset, startOffset + phrase.length);
        if (selection) {
          handleSelectText(selection);
        }
      }
    }, 320);
    return () => window.clearTimeout(timer);
  }, [review, handleActivate, addEmployeeRisk, handleSelectText]);

  // 供录屏脚本与测试断言「框选-新增」链路；也作为无鼠标环境的等价入口。
  useEffect(() => {
    if (!review) return;
    const globalWindow = window as unknown as { __reviewDemo?: unknown };
    globalWindow.__reviewDemo = {
      selectCueText: (cueId: string, phrase: string) => {
        const cue = review.cues.find((item) => item.id === cueId);
        const node = document.querySelector('[data-cue-id="' + cueId + '"] .cue__text');
        if (!cue || !node) return null;
        const startOffset = cue.text.indexOf(phrase);
        if (startOffset < 0) return null;
        const selection = selectRangeInCue(node, startOffset, startOffset + phrase.length);
        if (selection) handleSelectText(selection);
        return selection;
      },
      readSelection: () => readSelectionInTranscript(document.querySelector('[data-testid="transcript"]')),
      openCount: () => openCount,
      playerPosition: () => playback.positionSec,
      riskStatuses: () => risks.map((risk) => ({ id: risk.id, status: risk.status, source: risk.source, type: risk.riskType })),
    };
  }, [review, handleSelectText, openCount, playback.positionSec, risks]);

  if (loading) {
    return (
      <div className="app-shell">
        <div className="page">
          <div className="loading" data-testid="review-loading">
            正在加载复核数据（本地 mock）…
          </div>
        </div>
      </div>
    );
  }

  if (loadError || !review) {
    return (
      <div className="app-shell">
        <div className="page">
          <div className="loading">
            <div>
              {loadError ?? '数据为空'}
              <div style={{ marginTop: 12 }}>
                <Button onClick={() => void loadReview()}>重试</Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const docs: AuthorizationDoc[] = review.authorizationDocs;

  return (
    <div className="app-shell">
      <div className="page">
        <ReviewHeader
          episodeId={review.episodeId}
          title={review.title}
          guest={review.guest}
          recordedAt={review.recordedAt}
          durationSec={review.durationSec}
          openCount={openCount}
          submitState={submitState}
          submitResult={submitResult}
          onSubmit={() => void handleSubmit()}
          onReset={() => void loadReview()}
        />
        <NoticeBanner />
        {toast && (
          <div className="toast-inline" role="status" data-testid="toast">
            {toast}
          </div>
        )}
        <main className="review-grid">
          <div className="left-col">
            <AudioPlayer
              durationSec={review.durationSec}
              cues={review.cues}
              activeRisk={activeRisk}
              state={playback}
              audioRef={audioRef}
              audioUrl={audioUrl}
              onToggle={toggle}
              onPause={pause}
              onTimeUpdate={handleTimeUpdate}
            />
            <TranscriptPanel
              cues={review.cues}
              risks={risks}
              activeRiskId={activeRiskId}
              onActivateRisk={handleActivate}
              onSelectText={handleSelectText}
            />
          </div>
          <RiskListPanel
            risks={risks}
            activeRiskId={activeRiskId}
            onActivate={handleActivate}
            onHandle={(risk) => setDialogState({ risk })}
          />
        </main>
      </div>

      <HandleRiskDialog
        key={(dialogState?.risk.id ?? 'none') + '-' + String(dialogState?.initialDecision ?? '')}
        risk={dialogState?.risk ?? null}
        docs={docs}
        saving={savingDecision}
        initialDecision={dialogState?.initialDecision ?? null}
        onCancel={() => setDialogState(null)}
        onConfirm={(payload) => void handleDecision(payload)}
      />
      <ManualRiskDialog
        draft={manualDraft}
        risks={risks}
        onCancel={() => setManualDraft(null)}
        onConfirm={handleManualConfirm}
      />
    </div>
  );
}
