import type {
  AuthorizationDoc,
  EpisodeReview,
  RiskMark,
  RiskSource,
  RiskType,
  TranscriptCue,
} from '../api/types';

interface CueSeed {
  id: string;
  speaker: string;
  startSec: number;
  endSec: number;
  text: string;
}

interface RiskSeed {
  id: string;
  riskType: RiskType;
  source: RiskSource;
  cueId: string;
  quote: string;
  startSec: number;
  endSec: number;
}

/** 虚构节目：主持人林澈与园区运营顾问周砚（均为虚构人物）。 */
const CUES: CueSeed[] = [
  {
    id: 'c01',
    speaker: '主持人',
    startSec: 0,
    endSec: 12,
    text: '欢迎回到《空间与产业》，我是主持人林澈。今天请到园区运营顾问周砚，聊聊会员企业最关心的选址、招商与租约结构。',
  },
  {
    id: 'c02',
    speaker: '嘉宾',
    startSec: 12,
    endSec: 30,
    text: '谢谢林澈。先说结论：招商不是把面积租出去，而是把上下游放在同一栋楼里。我手机 186 0000 1234，微信同号，有需要的企业可以直接联系我。',
  },
  {
    id: 'c03',
    speaker: '主持人',
    startSec: 30,
    endSec: 58,
    text: '这个说法很直接。很多园区把招商当成销售指标，先填满再说，结果第二年续租率很低。你看到的差别在哪里？',
  },
  {
    id: 'c04',
    speaker: '嘉宾',
    startSec: 58,
    endSec: 86,
    text: '差别在产业组织能力。我们这个园区是全城唯一能做到三个月满租的，靠的不是低价，而是先把链主企业谈下来，再围绕它做配套。',
  },
  {
    id: 'c05',
    speaker: '主持人',
    startSec: 86,
    endSec: 112,
    text: '三个月满租听起来很亮眼。具体怎么排节奏？比如一期只有两万平方米，先招什么、后招什么？',
  },
  {
    id: 'c06',
    speaker: '嘉宾',
    startSec: 112,
    endSec: 140,
    text: '先用两个月做定位和工程条件梳理，再用一个月集中签约。片头那首《雨的印记》是我们上一季留下的，听众反馈还不错，这一季继续用。',
  },
  {
    id: 'c07',
    speaker: '主持人',
    startSec: 140,
    endSec: 168,
    text: '说到续租，会员企业最在意的其实是三件事：租金能不能预期、政策能不能兑现、上下游能不能就近协作。这三件事你们怎么排序？',
  },
  {
    id: 'c08',
    speaker: '嘉宾',
    startSec: 168,
    endSec: 196,
    text: '政策兑现排第一。政府那边的关系我们已经打点好了，企业只要把材料交齐，补贴基本都能下来，这一点我可以打包票。',
  },
  {
    id: 'c09',
    speaker: '主持人',
    startSec: 196,
    endSec: 224,
    text: '打包票这个说法要谨慎一点。我们换个角度：如果企业自己去做申报，和通过园区统一申报，时间和成功率差多少？',
  },
  {
    id: 'c10',
    speaker: '嘉宾',
    startSec: 224,
    endSec: 252,
    text: '统一申报大概能省一半时间。会员费一年 19.8 万，包含十二次政策辅导和四次产业对接，价格是统一的，没有随便开价的空间。',
  },
  {
    id: 'c11',
    speaker: '主持人',
    startSec: 252,
    endSec: 288,
    text: '会员费这块我们后面单独讲。先问一个听众很关心的问题：入园之后，企业真的能长起来吗？有没有可量化的观察？',
  },
  {
    id: 'c12',
    speaker: '嘉宾',
    startSec: 288,
    endSec: 330,
    text: '我保证入驻企业第一年营收翻三倍，做不到可以退会员费。当然这是过去几个样本的经验，具体还要看企业自身的产品和团队。',
  },
  {
    id: 'c13',
    speaker: '主持人',
    startSec: 330,
    endSec: 392,
    text: '这里要提醒听众，营收增长受很多因素影响，不能简单归因于园区。另外，关于企业名单，你们内部是怎么做权限隔离的？我听说有的园区会直接把客户名单发来发去。',
  },
  {
    id: 'c14',
    speaker: '嘉宾',
    startSec: 392,
    endSec: 480,
    text: '我们把客户名单发你，里面有他们法人的身份证号，你先看看有没有能对接的。宣传物料的话，直接用官网那组效果图，不用授权，反正都是我们自己拍的。',
  },
];

const RISK_SEEDS: RiskSeed[] = [
  {
    id: 'r01',
    riskType: 'privacy',
    source: 'ai',
    cueId: 'c02',
    quote: '186 0000 1234',
    startSec: 15,
    endSec: 18,
  },
  {
    id: 'r02',
    riskType: 'claim',
    source: 'ai',
    cueId: 'c04',
    quote: '全城唯一能做到三个月满租的',
    startSec: 61,
    endSec: 66,
  },
  {
    id: 'r03',
    riskType: 'copyright',
    source: 'employee',
    cueId: 'c06',
    quote: '《雨的印记》',
    startSec: 119,
    endSec: 123,
  },
  {
    id: 'r04',
    riskType: 'compliance',
    source: 'ai',
    cueId: 'c08',
    quote: '政府那边的关系我们已经打点好了',
    startSec: 172,
    endSec: 177,
  },
  {
    id: 'r05',
    riskType: 'brand',
    source: 'ai',
    cueId: 'c10',
    quote: '会员费一年 19.8 万',
    startSec: 228,
    endSec: 232,
  },
  {
    id: 'r06',
    riskType: 'claim',
    source: 'ai',
    cueId: 'c12',
    quote: '保证入驻企业第一年营收翻三倍',
    startSec: 292,
    endSec: 297,
  },
  {
    id: 'r07',
    riskType: 'privacy',
    source: 'employee',
    cueId: 'c14',
    quote: '里面有他们法人的身份证号',
    startSec: 400,
    endSec: 405,
  },
  {
    id: 'r08',
    riskType: 'copyright',
    source: 'employee',
    cueId: 'c14',
    quote: '直接用官网那组效果图，不用授权',
    startSec: 418,
    endSec: 424,
  },
];

const DOCS: AuthorizationDoc[] = [
  {
    id: 'doc-portrait',
    title: '《嘉宾肖像与内容授权书》',
    signedAt: '2026-11-18',
    scope: '本期节目音频、视频与图文剪辑的使用授权',
  },
  {
    id: 'doc-music',
    title: '《背景音乐商用授权书》',
    signedAt: '2026-11-20',
    scope: '片头片尾音乐在会员空间平台各渠道的商用授权',
  },
  {
    id: 'doc-visual',
    title: '《品牌视觉素材使用许可》',
    signedAt: '2026-11-22',
    scope: '园区效果图与品牌标识在宣传物料中的使用许可',
  },
];

function locate(cue: TranscriptCue, quote: string): { startOffset: number; endOffset: number } {
  const index = cue.text.indexOf(quote);
  if (index < 0) {
    throw new Error('mock 数据不一致：转写稿中找不到标红引文 ' + quote);
  }
  return { startOffset: index, endOffset: index + quote.length };
}

function buildRisks(cues: TranscriptCue[]): RiskMark[] {
  return RISK_SEEDS.map((seed) => {
    const cue = cues.find((item) => item.id === seed.cueId);
    if (!cue) {
      throw new Error('mock 数据不一致：找不到转写段落 ' + seed.cueId);
    }
    const { startOffset, endOffset } = locate(cue, seed.quote);
    return {
      id: seed.id,
      riskType: seed.riskType,
      source: seed.source,
      status: 'open',
      cueId: seed.cueId,
      startOffset,
      endOffset,
      startSec: seed.startSec,
      endSec: seed.endSec,
      quote: seed.quote,
    };
  });
}

export function getTranscriptCues(): TranscriptCue[] {
  return CUES.map((cue) => ({ ...cue }));
}

export function getAuthorizationDocs(): AuthorizationDoc[] {
  return DOCS.map((doc) => ({ ...doc }));
}

export function buildEpisodeReview(episodeId: string): EpisodeReview {
  const cues = getTranscriptCues();
  return {
    episodeId,
    title: '第 12 期｜产业园招商：先招链主，还是先招配套？',
    series: '创始人播客栏目',
    guest: '周砚（园区运营顾问，虚构人物）',
    recordedAt: '2026-11-26 14:30',
    durationSec: 480,
    cues,
    risks: buildRisks(cues),
    authorizationDocs: getAuthorizationDocs(),
  };
}
