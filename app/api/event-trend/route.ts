import { NextResponse } from 'next/server';
import { TREND_KEYWORD_GROUPS } from '@/brand/trend-keywords';

const NAVER_URL = 'https://openapi.naver.com/v1/datalab/search';

// 카테고리 그룹 데이터는 brand/trend-keywords.ts 공유 소스에서 가져온다.
// 단, l_air/l_body/l_tissue 3개는 리팩터 이전부터 trends/route.ts와 값이 미세하게
// 달랐던 카테고리라 (키워드 순서/구성 차이), 동작 변경 방지를 위해 이 파일의
// 원래 값 그대로 override 한다.
const CATEGORY_KEYWORDS: Record<string, { groupName: string; keywords: string[] }> = {
  ...Object.fromEntries(
    TREND_KEYWORD_GROUPS.map(g => [g.ourKey, { groupName: g.groupName, keywords: g.keywords }])
  ),
  l_air:    { groupName: '제습/습기제거', keywords: ['습기제거제', '제습제', '제습기', '방습제'] },
  l_body:   { groupName: '쿨링용품',    keywords: ['아이스팩', '쿨링매트', '쿨링패드', '냉감'] },
  l_tissue: { groupName: '화장지/티슈', keywords: ['화장지', '두루마리', '미용티슈', '물티슈'] },
};

function toDateStr(d: Date): string {
  return d.toISOString().slice(0, 10);
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const categoryKeys = (searchParams.get('categories') ?? '').split(',').filter(Boolean);
  const eventStart = searchParams.get('start');

  const clientId = process.env.NAVER_CLIENT_ID;
  const clientSecret = process.env.NAVER_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    return NextResponse.json({ change: null, status: 'no-api-key' });
  }

  // 매핑된 첫 번째 카테고리 사용
  const categoryKey = categoryKeys.find(k => CATEGORY_KEYWORDS[k]);
  const category = categoryKey ? CATEGORY_KEYWORDS[categoryKey] : null;
  if (!category) {
    return NextResponse.json({ change: null, status: 'no-category' });
  }

  const eventDate = eventStart ? new Date(eventStart) : new Date();
  const eventMonth = eventDate.getMonth();   // 0-indexed
  const eventYear = eventDate.getFullYear();

  // 전년 동월 ~ 이벤트 월 (13개월, monthly)
  const queryStart = new Date(eventYear - 1, eventMonth, 1);
  const queryEnd   = new Date(eventYear, eventMonth + 1, 0); // 이벤트 월 말일
  const now = new Date();
  const safeEnd = queryEnd > now ? now : queryEnd;

  try {
    const res = await fetch(NAVER_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Naver-Client-Id': clientId,
        'X-Naver-Client-Secret': clientSecret,
      },
      body: JSON.stringify({
        startDate: toDateStr(queryStart),
        endDate: toDateStr(safeEnd),
        timeUnit: 'month',
        keywordGroups: [{ groupName: category.groupName, keywords: category.keywords }],
        device: '', ages: [], gender: '',
      }),
      next: { revalidate: 86400 },
    });

    if (!res.ok) throw new Error(`Naver API HTTP ${res.status}`);
    const json = await res.json();
    const data: { period: string; ratio: number }[] = json.results?.[0]?.data ?? [];

    if (data.length < 2) {
      return NextResponse.json({ change: null, status: 'insufficient-data' });
    }

    const thisYearPrefix  = `${eventYear}-${String(eventMonth + 1).padStart(2, '0')}`;
    const lastYearPrefix  = `${eventYear - 1}-${String(eventMonth + 1).padStart(2, '0')}`;

    const thisYearPoint = data.find(d => d.period.startsWith(thisYearPrefix));
    const lastYearPoint = data.find(d => d.period.startsWith(lastYearPrefix));

    if (thisYearPoint && lastYearPoint && lastYearPoint.ratio > 0) {
      const pct = Math.round(((thisYearPoint.ratio - lastYearPoint.ratio) / lastYearPoint.ratio) * 100);
      return NextResponse.json({
        change: pct >= 0 ? `+${pct}%` : `${pct}%`,
        basis: '전년 동월 대비',
        status: 'ok',
      });
    }

    // 이벤트 월 데이터 없을 때 → 최근 데이터로 근사
    const latest = data[data.length - 1].ratio;
    const baseline = data[0].ratio;
    if (baseline > 0) {
      const pct = Math.round(((latest - baseline) / baseline) * 100);
      return NextResponse.json({
        change: pct >= 0 ? `+${pct}%` : `${pct}%`,
        basis: '최근 추이 기반',
        status: 'ok-approx',
      });
    }

    return NextResponse.json({ change: null, status: 'no-data' });
  } catch (err) {
    console.error('[event-trend] Error:', err);
    return NextResponse.json({ change: null, status: 'error', message: String(err) });
  }
}
