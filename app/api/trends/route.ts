import { NextResponse } from 'next/server';
import { TREND_KEYWORD_GROUPS, type TrendKeywordGroup } from '@/brand/trend-keywords';

const NAVER_URL = 'https://openapi.naver.com/v1/datalab/search';

// 실제 검색어 기반 키워드 그룹 (한 요청당 최대 5개, 그룹당 최대 5개 키워드)
// 같은 요청 내 숫자는 상호 비교 가능 (100 = 해당 요청 내 최고 검색량)
// 그룹 데이터 자체는 brand/trend-keywords.ts 공유 소스에서 가져오고, 배치 분할(5/5/3)만 여기서 유지
export const BATCH_KEYS: string[][] = [
  ['b_diaper', 'b_wipe', 'b_toy', 'b_fashion', 'b_formula'],
  ['l_laundry', 'l_clean', 'l_hair', 'l_health', 'l_electric'],
  ['l_air', 'l_body', 'l_tissue'],
];

const KEYWORD_GROUPS: TrendKeywordGroup[][] = BATCH_KEYS.map(keys =>
  keys.map(key => TREND_KEYWORD_GROUPS.find(g => g.ourKey === key)!)
);

export interface TrendDataPoint {
  period: string;
  ratio: number;
}

export interface CategoryTrend {
  title: string;
  ourKey: string;
  keywords: string[];
  data: TrendDataPoint[];
  latestRatio: number;
  changeVsPrevWeek: number;
}

function toDateStr(d: Date): string {
  return d.toISOString().slice(0, 10);
}

export async function GET() {
  const clientId = process.env.NAVER_CLIENT_ID;
  const clientSecret = process.env.NAVER_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    return NextResponse.json({ trends: [], status: 'no-api-key' });
  }

  try {
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - 35); // 5주치 — 마지막 주는 미완성이므로 여유분 확보

    const headers = {
      'Content-Type': 'application/json',
      'X-Naver-Client-Id': clientId,
      'X-Naver-Client-Secret': clientSecret,
    };

    const batchResults = await Promise.all(
      KEYWORD_GROUPS.map(batch =>
        fetch(NAVER_URL, {
          method: 'POST',
          headers,
          body: JSON.stringify({
            startDate: toDateStr(startDate),
            endDate: toDateStr(endDate),
            timeUnit: 'week',
            keywordGroups: batch.map(g => ({ groupName: g.groupName, keywords: g.keywords })),
            device: '',
            ages: [],
            gender: '',
          }),
          next: { revalidate: 86400 },
        }).then(r => {
          if (!r.ok) return r.text().then(t => { throw new Error(`Naver API HTTP ${r.status}: ${t}`); });
          return r.json();
        })
      )
    );

    const trends: CategoryTrend[] = batchResults.flatMap((json, batchIdx) =>
      (json.results ?? []).map(
        (result: { title: string; data: TrendDataPoint[] }, i: number) => {
          const meta = KEYWORD_GROUPS[batchIdx][i];
          const data: TrendDataPoint[] = result.data ?? [];
          // data[-1]은 현재 진행 중인 주(미완성) → 직전 완성 주 2개를 비교
          const latest = data[data.length - 2]?.ratio ?? data[data.length - 1]?.ratio ?? 0;
          const prev = data[data.length - 3]?.ratio ?? latest;
          const changeVsPrevWeek = prev > 0 ? Math.round(((latest - prev) / prev) * 100) : 0;
          return {
            title: result.title,
            ourKey: meta?.ourKey ?? result.title,
            keywords: meta?.keywords ?? [],
            data,
            latestRatio: latest,
            changeVsPrevWeek,
          };
        }
      )
    );

    return NextResponse.json({ trends, status: 'ok', updatedAt: new Date().toISOString() });
  } catch (err) {
    console.error('[trends/route] Error:', err);
    return NextResponse.json({ trends: [], status: 'error', message: String(err) });
  }
}
