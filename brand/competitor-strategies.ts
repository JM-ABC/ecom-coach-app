import { BRAND } from './config';

export const PLATFORM_MD_BRIEF: Record<string, { items: string; concept: string; insight: string }> = {
  coupang:     { items: '가전·패션·식품·생활', concept: '로켓와우 멤버십 메가딜', insight: `${BRAND.name} 독점 유아 브랜드로 쿠팡 미취급 카테고리 선점` },
  gmarket:     { items: '가전·패션·생활·뷰티', concept: '빅스마일 라이브커머스·셀러 직참', insight: `라이브 기간 ${BRAND.name} 단독 기획전 동시 운영으로 트래픽 방어` },
  '11st':      { items: 'T멤버십 전 카테고리', concept: '구매 횟수 무제한 멤버십 할인', insight: `${BRAND.name} 전용 쿠폰으로 비멤버십 고객 즉시 혜택 제공` },
  naver:       { items: '전 카테고리', concept: '네이버페이 포인트 적립 빅세일', insight: `포인트 미적립 고객에게 ${BRAND.name} 전용 혜택 차별화` },
  kakao:       { items: '선물하기·생활·뷰티', concept: '카카오톡 선물하기 할인', insight: '유아용품 기프트 패키지 기획으로 선물 수요 흡수' },
  wemakeprice: { items: '생활·식품·패션', concept: '타임딜 즉시 특가', insight: `${BRAND.name} 타임딜 병행으로 즉시 구매 전환율 제고` },
};

export const COUNTER_STRATEGIES: Record<string, string> = {
  coupang:     `쿠팡 행사 기간 → ${BRAND.name} 단독 쿠폰·번들로 유아 특화 가격 경쟁력 확보. 쿠팡 미취급 독점 브랜드 전면 배치.`,
  naver:       `네이버 행사 기간 → ${BRAND.name} 회원 전용 적립 이벤트로 충성 고객 Lock-in. 네이버 미노출 독점 번들 기획.`,
  '11st':      `11번가 행사 기간 → ${BRAND.name} 포인트 2배 이벤트로 락인 강화. 11번가 미취급 유아 특화 브랜드 집중 노출.`,
  gmarket:     `G마켓 행사 기간 → ${BRAND.name} 전용 선물 포장·기프트카드 기획으로 차별화.`,
  kakao:       `카카오 행사 기간 → ${BRAND.name} 개인화 추천 캠페인 연동으로 전환율 제고.`,
  wemakeprice: `위메프 행사 기간 → ${BRAND.name} 타임딜 운영으로 즉각적 가격 메리트 제공.`,
};
