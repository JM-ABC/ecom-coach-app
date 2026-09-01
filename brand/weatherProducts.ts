// 날씨 트리거 이벤트의 브랜드(유아/가정용품) 특화 추천 제품
// app/api/weather/route.ts 의 generateWeatherEvents()에서 사용 — 다른 버티컬로 클론 시 이 파일만 교체
import type { Product } from '@/lib/types';

export const VERTICAL_WEATHER_PRODUCTS: Partial<Record<'cold' | 'rain' | 'snow', Product[]>> = {
  cold: [
    { name: '유아 경량 패딩·방한복', reason: '외출 필수 방한 아이템', urgency: 'high', category: 'b_fashion' },
    { name: '수면 조끼·내복', reason: '취침 저온 대응 수요', urgency: 'mid', category: 'b_bedding' },
  ],
  rain: [
    { name: '휴대용 우산·우비', reason: '강수 당일 즉시 구매', urgency: 'high', category: 'b_safety' },
  ],
  snow: [
    { name: '발열 내의·방한 장갑', reason: '적설 시 외출 준비 수요', urgency: 'high', category: 'b_fashion' },
    { name: '유아 방수 장화·방한화', reason: '어린이 등원 대비 필수', urgency: 'high', category: 'b_safety' },
  ],
};
