import { NextResponse } from 'next/server';
import type { MarketingEvent } from '@/lib/types';
import { VERTICAL_TREND_QUERIES } from '@/brand/trend-queries';

const NAVER_NEWS_URL = 'https://openapi.naver.com/v1/search/news.json';

// 플랫폼별 검색 쿼리
// eventKeywords: 기사가 이 행사 이야기인지 판단하는 행사명. 플랫폼 이름만 나온 기사(예: 카카오프렌즈 포토존,
// 쿠팡 수사 기사)가 행사로 잡히지 않도록, 플랫폼 이름과 함께 이 중 하나가 기사에 있어야 한다.
const QUERIES = [
  { query: '쿠팡 메가위크 날짜', platform: 'coupang', title: '쿠팡 메가위크', eventKeywords: ['메가위크'] },
  { query: '쿠팡 로켓와우 행사', platform: 'coupang', title: '쿠팡 와우 행사', eventKeywords: ['와우'] },
  { query: 'G마켓 빅스마일데이', platform: 'gmarket', title: 'G마켓 빅스마일데이', eventKeywords: ['빅스마일'] },
  { query: '11번가 십일절 행사', platform: '11st', title: '11번가 십일절', eventKeywords: ['십일절'] },
  { query: '네이버 쇼핑 빅세일', platform: 'naver', title: '네이버 쇼핑 빅세일', eventKeywords: ['빅세일'] },
  { query: '카카오 선물하기 행사', platform: 'kakao', title: '카카오 선물하기 행사', eventKeywords: ['선물하기'] },
  { query: '위메프 특가데이', platform: 'wemakeprice', title: '위메프 특가', eventKeywords: ['특가'] },
];

// 이커머스 공통 소비 트렌드 쿼리 (브랜드/버티컬 무관 — 어떤 브랜드로 복제해도 유지)
const GENERIC_TREND_QUERIES = [
  { query: '이커머스 자사몰 D2C 트렌드', tag: '이커머스', tagColor: 'green' },
  { query: '온라인 쇼핑 소비 트렌드', tag: '소비트렌드', tagColor: 'green' },
];

// 소비 트렌드 쿼리 — 원본 순서 보존(버티컬 1~4, 제네릭 5~6, 버티컬 7).
// 현재 다운스트림에서 TREND_QUERIES 순서에 의존하는 로직은 없다(insights는 이후 pubDate로 재정렬됨).
// 그래도 이번 리팩터가 동작을 조금도 바꾸지 않았음을 자명하게 하기 위해 원래 배열 순서를 그대로 재구성한다.
const TREND_QUERIES = [
  VERTICAL_TREND_QUERIES[0],
  VERTICAL_TREND_QUERIES[1],
  VERTICAL_TREND_QUERIES[2],
  VERTICAL_TREND_QUERIES[3],
  GENERIC_TREND_QUERIES[0],
  GENERIC_TREND_QUERIES[1],
  VERTICAL_TREND_QUERIES[4],
];

interface NaverNewsItem {
  title: string;
  description: string;
  pubDate: string;
  link: string;
  originallink: string;
}

interface DetectedEvent {
  id: string;
  title: string;
  platform: string;
  start: string;
  end: string;
  confidence: 'high' | 'mid' | 'low';
  sourceTitle: string;
  sourceLink: string;
  pubDate: string;
  summary: string;
}

export interface DetectedInsight {
  id: string;
  tag: string;
  tagColor: string;
  title: string;
  summary: string;
  sourceLink: string;
  pubDate: string;
}

function stripHtml(s: string): string {
  return s.replace(/<[^>]+>/g, '').replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&#039;/g, "'");
}

// 뉴스 텍스트에서 날짜 추출
function extractDates(text: string, pubDateStr: string): { start: string; end: string; confidence: 'high' | 'mid' | 'low' } | null {
  const pub = new Date(pubDateStr);
  const year = pub.getFullYear();

  // YYYY.MM.DD ~ YYYY.MM.DD 또는 YYYY-MM-DD
  const fullRange = text.match(/(\d{4})[.\-/](\d{1,2})[.\-/](\d{1,2})\s*[~\-–]\s*(\d{4})[.\-/](\d{1,2})[.\-/](\d{1,2})/);
  if (fullRange) {
    return {
      start: `${fullRange[1]}-${fullRange[2].padStart(2,'0')}-${fullRange[3].padStart(2,'0')}`,
      end: `${fullRange[4]}-${fullRange[5].padStart(2,'0')}-${fullRange[6].padStart(2,'0')}`,
      confidence: 'high',
    };
  }

  // MM.DD~MM.DD 또는 M월 D일~D일
  const monthRange = text.match(/(\d{1,2})월\s*(\d{1,2})일\s*[~\-–]\s*(\d{1,2})월?\s*(\d{1,2})일/);
  if (monthRange) {
    const m1 = monthRange[1].padStart(2,'0'), d1 = monthRange[2].padStart(2,'0');
    const m2 = (monthRange[3] || monthRange[1]).padStart(2,'0'), d2 = monthRange[4].padStart(2,'0');
    return {
      start: `${year}-${m1}-${d1}`,
      end: `${year}-${m2}-${d2}`,
      confidence: 'high',
    };
  }

  // M/D~M/D 또는 M.D~M.D
  const slashRange = text.match(/(\d{1,2})[./](\d{1,2})\s*[~\-–]\s*(\d{1,2})[./](\d{1,2})/);
  if (slashRange) {
    return {
      start: `${year}-${slashRange[1].padStart(2,'0')}-${slashRange[2].padStart(2,'0')}`,
      end: `${year}-${slashRange[3].padStart(2,'0')}-${slashRange[4].padStart(2,'0')}`,
      confidence: 'high',
    };
  }

  // 단일 날짜 (M월 D일부터 / M월 D일 시작)
  const singleMonth = text.match(/(\d{1,2})월\s*(\d{1,2})일/);
  if (singleMonth) {
    const m = singleMonth[1].padStart(2,'0'), d = singleMonth[2].padStart(2,'0');
    const start = `${year}-${m}-${d}`;
    const endDate = new Date(`${start}`);
    endDate.setDate(endDate.getDate() + 7); // 행사 기간 7일 추정
    return {
      start,
      end: endDate.toISOString().slice(0, 10),
      confidence: 'mid',
    };
  }

  // 날짜 미감지 → 발행일 기준
  const startDate = new Date(pub);
  const endDate = new Date(pub);
  endDate.setDate(endDate.getDate() + 7);
  return {
    start: startDate.toISOString().slice(0, 10),
    end: endDate.toISOString().slice(0, 10),
    confidence: 'low',
  };
}

function toIsoDate(pubDate: string): string {
  return new Date(pubDate).toISOString().slice(0, 10);
}

export async function GET() {
  const clientId = process.env.NAVER_CLIENT_ID;
  const clientSecret = process.env.NAVER_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    return NextResponse.json({ events: [], status: 'no-api-key' });
  }

  try {
    const headers = {
      'X-Naver-Client-Id': clientId,
      'X-Naver-Client-Secret': clientSecret,
    };

    // 모든 쿼리 병렬 요청
    const results = await Promise.all(
      QUERIES.map(async q => {
        const params = new URLSearchParams({ query: q.query, display: '5', sort: 'date' });
        const res = await fetch(`${NAVER_NEWS_URL}?${params}`, {
          headers,
          next: { revalidate: 3600 }, // 1시간 캐시
        });
        if (!res.ok) return { query: q, items: [] as NaverNewsItem[] };
        const json = await res.json();
        return { query: q, items: (json.items ?? []) as NaverNewsItem[] };
      })
    );

    const detected: DetectedEvent[] = [];
    const seenTitles = new Set<string>();

    for (const { query: q, items } of results) {
      for (const item of items.slice(0, 3)) {
        const title = stripHtml(item.title);
        const desc = stripHtml(item.description);
        const fullText = `${title} ${desc}`;

        // 관련 없는 기사 필터링
        const platformKeywords: Record<string, string[]> = {
          coupang: ['쿠팡'],
          gmarket: ['G마켓', 'g마켓', '지마켓'],
          '11st': ['11번가'],
          naver: ['네이버'],
          kakao: ['카카오'],
          wemakeprice: ['위메프'],
        };
        const kws = platformKeywords[q.platform] ?? [];
        if (!kws.some(kw => fullText.includes(kw))) continue;
        // 행사명이 기사에 없으면 이 행사 기사가 아니다
        if (!q.eventKeywords.some(kw => fullText.includes(kw))) continue;

        const dateResult = extractDates(fullText, item.pubDate);
        if (!dateResult) continue;
        // 날짜를 못 찾은 기사(low)는 다른 소식 속에 행사가 지나가듯 언급된 경우가 많다.
        // 이럴 때는 제목에 행사명이 있어야 행사 기사로 본다.
        if (dateResult.confidence === 'low' && !q.eventKeywords.some(kw => title.includes(kw))) continue;

        const key = `${q.platform}-${dateResult.start}`;
        if (seenTitles.has(key)) continue;
        seenTitles.add(key);

        detected.push({
          id: `news-${q.platform}-${toIsoDate(item.pubDate)}-${Math.random().toString(36).slice(2, 6)}`,
          title: q.title,
          platform: q.platform,
          start: dateResult.start,
          end: dateResult.end,
          confidence: dateResult.confidence,
          sourceTitle: title,
          sourceLink: item.originallink || item.link,
          pubDate: toIsoDate(item.pubDate),
          summary: desc.slice(0, 100),
        });
      }
    }

    // 종료된 이벤트 제거 + 날짜 추정(low)은 90일 이내 발행 기사만 유지
    const todayStr = new Date().toISOString().slice(0, 10);
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - 90);
    const cutoffStr = cutoff.toISOString().slice(0, 10);

    const filtered = detected.filter(e => {
      if (e.end < todayStr) return false;
      if (e.confidence === 'low' && e.pubDate < cutoffStr) return false;
      return true;
    });

    // 최신 날짜 순 정렬 (start 날짜 내림차순, 동일 날짜면 신뢰도 우선)
    const confOrder = { high: 0, mid: 1, low: 2 };
    filtered.sort((a, b) => {
      const dateDiff = b.start.localeCompare(a.start);
      if (dateDiff !== 0) return dateDiff;
      return confOrder[a.confidence] - confOrder[b.confidence];
    });

    // 소비 트렌드 기사 병렬 수집
    const trendResults = await Promise.all(
      TREND_QUERIES.map(async q => {
        const params = new URLSearchParams({ query: q.query, display: '3', sort: 'date' });
        const res = await fetch(`${NAVER_NEWS_URL}?${params}`, {
          headers,
          next: { revalidate: 3600 },
        });
        if (!res.ok) return { q, items: [] as NaverNewsItem[] };
        const json = await res.json();
        return { q, items: (json.items ?? []) as NaverNewsItem[] };
      })
    );

    const insights: DetectedInsight[] = [];
    const seenInsightKeys = new Set<string>();

    for (const { q, items } of trendResults) {
      for (const item of items.slice(0, 2)) {
        const title = stripHtml(item.title);
        const desc = stripHtml(item.description);
        const key = `${q.tag}-${title.slice(0, 20)}`;
        if (seenInsightKeys.has(key)) continue;
        seenInsightKeys.add(key);
        insights.push({
          id: `insight-${q.tag}-${toIsoDate(item.pubDate)}-${Math.random().toString(36).slice(2, 6)}`,
          tag: q.tag,
          tagColor: q.tagColor,
          title,
          summary: desc.slice(0, 120),
          sourceLink: item.originallink || item.link,
          pubDate: toIsoDate(item.pubDate),
        });
      }
    }

    // 최신 기사 순 정렬
    insights.sort((a, b) => b.pubDate.localeCompare(a.pubDate));

    return NextResponse.json({ events: filtered, insights, status: 'ok', updatedAt: new Date().toISOString() });
  } catch (err) {
    console.error('[news-events] Error:', err);
    return NextResponse.json({ events: [], status: 'error', message: String(err) });
  }
}

// 감지된 이벤트 → MarketingEvent 변환 (확정 시 사용)
export function toMarketingEvent(detected: DetectedEvent): MarketingEvent {
  return {
    id: `custom-news-${detected.id}`,
    title: detected.title,
    type: 'platform',
    start: detected.start,
    end: detected.end,
    categories: ['l_laundry', 'l_clean', 'l_tissue', 'b_diaper', 'b_wipe'],
    platforms: [detected.platform],
    summary: detected.summary || `${detected.title} 행사. 뉴스 기반 자동 감지.`,
    trendScore: 80,
    search: '+40%',
    gmv: '+70%',
    products: [],
    checklist: [
      { d: -7, task: '행사 입점 신청 확인', done: false },
      { d: -3, task: '재고 2주치 확보', done: false },
      { d: 0, task: '광고 입찰가 +30% 상향', done: false },
    ],
    pro: `${detected.title} 행사입니다. 뉴스 기반으로 자동 감지된 일정이므로 공식 공지를 반드시 확인하세요.`,
    source: 'custom',
  };
}
