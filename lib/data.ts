import type { Category, CategoryGroup, MarketingEvent, PlatformMeta, PlatformInsight, EventType, LifecycleReco } from './types';

export { CATEGORIES, CATEGORY_GROUPS } from '../brand/categories';

export const EVENT_TYPES: Record<string, { label: string; cls: string }> = {
  holiday: { label: '공휴일·기념일', cls: 'holiday' },
  season: { label: '시즌', cls: 'season' },
  platform: { label: '플랫폼 행사', cls: 'platform' },
  promo: { label: '프로모션', cls: 'promo' },
  trend: { label: '사회 이슈', cls: 'trend' },
  weather: { label: '날씨', cls: 'weather' },
};

export const PLATFORMS: Record<string, string> = {
  coupang: '쿠팡', naver: '네이버', '11st': '11번가',
  kakao: '카카오', gmarket: 'G마켓', wemakeprice: '위메프',
};

export const TODAY = new Date();

export const PLATFORM_META: Record<string, PlatformMeta> = {
  coupang:  { label: '쿠팡',   color: 'oklch(0.62 0.18 25)',  bg: 'oklch(0.97 0.025 25)' },
  naver:    { label: '네이버', color: 'oklch(0.58 0.14 150)', bg: 'oklch(0.97 0.025 150)' },
  '11st':   { label: '11번가', color: 'oklch(0.62 0.18 15)',  bg: 'oklch(0.97 0.025 15)' },
  gmarket:  { label: 'G마켓',  color: 'oklch(0.58 0.14 155)', bg: 'oklch(0.97 0.025 155)' },
  kakao:    { label: '카카오', color: 'oklch(0.65 0.13 90)',  bg: 'oklch(0.97 0.03 90)' },
  wemakeprice: { label: '위메프', color: 'oklch(0.60 0.16 310)', bg: 'oklch(0.97 0.025 310)' },
  momq:     { label: '맘큐',   color: 'oklch(0.68 0.15 20)',  bg: 'oklch(0.97 0.028 20)', note: '하기스 중심 유아동 자사몰' },
};

// Types that always display on the calendar regardless of MD selection
export const AUTO_DISPLAY_TYPES: EventType[] = ['weather', 'season', 'holiday'];

const PLATFORM_TIPS: Record<string, Partial<Record<EventType, PlatformInsight>>> = {
  coupang: {
    holiday: { tip: '로켓배송 당일 도착 강조가 전환 1순위. 공휴일 전일까지 재고 2배 확보.', action: '로켓 재고 확보', metric: '로켓 점유율 +15%' },
    season: { tip: '카테고리 TOP 20에 알고리즘이 트래픽을 몰아줍니다. 시즌 시작 2주 전부터 광고 공격적으로.', action: '시즌 키워드 광고 입찰 +30%', metric: '노출수 +40%' },
    platform: { tip: '메가위크·와우 행사는 "재고 품절 → 순위 급락" 리스크. 평소 2.5배 재고 준비 + 매일 점검.', action: '대표이미지 쿠팡 가이드 재검토', metric: 'GMV +100%' },
    weather: { tip: '날씨 이슈 발표 당일 광고 상향 안 하면 기회 소멸. 자동 입찰 규칙 설정 권장.', action: '당일 광고 +50% 상향', metric: '전환율 +28%' },
  },
  naver: {
    holiday: { tip: '스마트스토어 기획전 배너 노출이 핵심. 공휴일 14일 전 MD 기획전 신청.', action: '기획전 페이지 오픈', metric: '기획전 유입 +50%' },
    season: { tip: '블로그·쇼핑인사이트 검색 트렌드를 1~2주 먼저 반영. 숏폼·블로그 리뷰 동시 진행.', action: '쇼핑검색광고·파워링크 세팅', metric: '리뷰 전환 +18%' },
    platform: { tip: '네이버 도착보장 + N페이 적립이 전환 훅. 라이브쇼핑 편성 시 GMV 3배.', action: '도착보장 라벨 부착', metric: 'N페이 결제 +40%' },
    weather: { tip: '모바일 검색 비중이 높은 만큼 "오늘 받는" 배송 훅이 효과적입니다.', action: '빠른배송 배지 활성화', metric: '모바일 CTR +25%' },
  },
  '11st': {
    holiday: { tip: 'SK페이·T우주 회원 대상 타깃 쿠폰이 강력. 행사 3일 전 타깃팅 설정.', action: 'T우주 전용 쿠폰 세팅', metric: '회원 GMV +35%' },
    season: { tip: '11번가 "쇼킹딜" 편성 기회. MD 제안은 시즌 4주 전.', action: '쇼킹딜 입점 제안', metric: '노출 +80%' },
    platform: { tip: '십일절·슈퍼특가 등 대형 행사 중심. 단일 행사 집중 투자가 유리합니다.', action: '대형 행사 선택 집중', metric: 'GMV +70%' },
  },
  gmarket: {
    platform: { tip: '스마일클럽 멤버십 타깃 광고 효율 최고. 빅스마일데이 1달 전 입점 신청.', action: '스마일클럽 쿠폰 세팅', metric: '노출 +28%' },
    season: { tip: '40~50대 구매층이 두텁습니다. "가성비·대용량" 프레임이 유리.', action: '대용량 패키지 구성', metric: '객단가 +15%' },
  },
  kakao: {
    holiday: { tip: '카카오톡 선물하기 연계가 폭발적. 공휴일 2주 전 선물세트 등록.', action: '선물하기 MD 제안', metric: '선물하기 GMV +120%' },
    season: { tip: '카카오톡 채널 메시지 발송이 가장 효율적인 타깃 광고입니다.', action: '채널 친구 메시지 발송', metric: '오픈율 +45%' },
  },
  momq: {
    holiday: { tip: '자사몰 CRM이 핵심 레버. 공휴일 10일 전 구매 이력 기반 세그먼트별 맞춤 쿠폰을 발송해 재구매를 유도하세요.', action: '세그먼트 타깃 쿠폰 발송', metric: '재구매 전환 유도' },
    season: { tip: '월령별(0~6 / 7~12 / 13~24개월) 상품 추천 배너로 교체. 육아 단계별 니즈가 다르므로 세분화된 기획전이 전환 훅입니다.', action: '월령 맞춤 기획전 오픈', metric: '방문자 체류 개선' },
    platform: { tip: '대형 플랫폼 행사 기간은 맘큐 신규 기능·서비스 런칭 타이밍. 번들 기획전·회원 전용 혜택 페이지를 새로 오픈해 자사몰 차별화를 강화하세요.', action: '신규 기획전 / 기능 런칭', metric: '자사몰 차별화' },
    weather: { tip: '기저귀·물티슈는 날씨 민감도가 낮습니다. 환절기에는 스킨케어·유아용품 크로스셀 배너 교체와 커뮤니티 포스팅을 연계하면 자연 유입이 증가합니다.', action: '환절기 케어 배너 + 커뮤니티 연계', metric: '객단가 및 유입 향상' },
  },
};

// 맘큐 유아 카테고리 집합
const MOMQ_BABY_CATS = new Set(['b_diaper', 'b_wipe', 'b_toy', 'b_fashion', 'b_formula', 'b_bedding', 'b_safety']);

// 이벤트 카테고리가 생활/가전(l_*) 계열일 때 맘큐 대체 인사이트
const MOMQ_HOUSEHOLD_TIPS: Partial<Record<EventType, PlatformInsight>> = {
  season: {
    tip: '봄 대청소·환절기 시즌, 맘큐에선 "성분 걱정 없는" 유아 안심 세정제·물티슈 기획전이 기회입니다. 영유아 가구의 청결 니즈와 직결됩니다.',
    action: '유아 안심 세정용품 기획전',
    metric: '신규 카테고리 유입',
  },
  holiday: {
    tip: '명절·공휴일 시즌, 유아 청결·위생용품 선물세트 기획으로 맘큐만의 차별화 포인트를 만드세요.',
    action: '유아 위생 선물세트 기획',
    metric: '객단가 향상',
  },
  platform: {
    tip: '대형 플랫폼 행사 기간, 유아 안심 세정·위생용품 번들로 자사몰 단독 기획전을 런칭하세요.',
    action: '유아 안심 번들 기획전',
    metric: '자사몰 차별화',
  },
  weather: {
    tip: '날씨 변화 시즌, 유아 피부에 안전한 세정·보습 제품 기획전이 영유아 부모의 니즈와 직결됩니다.',
    action: '유아 피부 케어 기획전',
    metric: '시즌 신규 유입',
  },
};

export function getPlatformInsight(event: MarketingEvent, platform: string): PlatformInsight | null {
  // 이벤트별 맞춤 팁 우선
  if (event.platformTips?.[platform]) return event.platformTips[platform];

  const tips = PLATFORM_TIPS[platform];
  if (!tips) return null;

  // 맘큐: 이벤트 카테고리가 유아 계열이 아니면 카테고리 맥락에 맞는 대체 인사이트 사용
  if (platform === 'momq' && event.categories.length > 0) {
    const hasBabyCat = event.categories.some(c => MOMQ_BABY_CATS.has(c));
    if (!hasBabyCat) {
      return MOMQ_HOUSEHOLD_TIPS[event.type as EventType] ?? tips[event.type as EventType] ?? null;
    }
  }

  return tips[event.type as EventType] ?? null;
}

export function fmtDate(iso: string): string {
  const d = new Date(iso);
  return `${d.getMonth() + 1}/${d.getDate()}`;
}

export function fmtDateFull(iso: string): string {
  const d = new Date(iso);
  const days = ['일','월','화','수','목','금','토'];
  return `${d.getMonth() + 1}월 ${d.getDate()}일 (${days[d.getDay()]})`;
}

export function daysUntil(iso: string): number {
  const t = new Date(iso);
  const todayMid = new Date(TODAY.getFullYear(), TODAY.getMonth(), TODAY.getDate());
  const targetMid = new Date(t.getFullYear(), t.getMonth(), t.getDate());
  return Math.round((targetMid.getTime() - todayMid.getTime()) / (1000 * 60 * 60 * 24));
}

export function isActive(ev: MarketingEvent): boolean {
  const start = new Date(ev.start);
  const end = new Date(ev.end);
  return start <= TODAY && end >= TODAY;
}

export function isUpcoming(ev: MarketingEvent, days = 30): boolean {
  const diff = daysUntil(ev.start);
  return diff > 0 && diff <= days;
}

export const catColor = (type: string): string => {
  const map: Record<string, string> = {
    holiday: 'var(--cat-holiday)',
    season: 'var(--cat-season)',
    platform: 'var(--cat-platform)',
    promo: 'var(--cat-promo)',
    trend: 'var(--cat-trend)',
    weather: 'var(--cat-weather)',
  };
  return map[type] || 'var(--accent)';
};

export const typeLabel = (type: string): string => EVENT_TYPES[type]?.label || type;
export const typeChip = (type: string): string => EVENT_TYPES[type]?.cls || '';

export { EVENTS, LIFECYCLE_RECOS } from '../brand/events';
