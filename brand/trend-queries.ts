// 버티컬(품목) 특화 소비 트렌드 뉴스 검색 쿼리
// app/api/news-events/route.ts 에서 사용 — 새 브랜드로 복제 시 이 배열만 교체
export interface TrendQuery {
  query: string;
  tag: string;
  tagColor: string;
}

export const VERTICAL_TREND_QUERIES: TrendQuery[] = [
  { query: '유아용품 소비 트렌드', tag: '육아', tagColor: 'blue' },
  { query: '기저귀 분유 시장 동향', tag: '육아용품', tagColor: 'blue' },
  { query: '맘카페 육아 소비 트렌드', tag: '육아커뮤니티', tagColor: 'blue' },
  { query: '유아동복 완구 시장 트렌드', tag: '유아패션', tagColor: 'blue' },
  { query: '생활용품 세탁세제 소비 트렌드', tag: '생활용품', tagColor: 'orange' },
];
