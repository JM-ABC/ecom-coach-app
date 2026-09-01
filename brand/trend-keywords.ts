// 카테고리별 네이버 DataLab 검색어 그룹 매핑
// app/api/trends/route.ts, app/api/event-trend/route.ts 공유 (Task 14: 인라인 정의 이동)
export interface TrendKeywordGroup {
  groupName: string;
  keywords: string[];
  ourKey: string;
}

export const TREND_KEYWORD_GROUPS: TrendKeywordGroup[] = [
  // 유아용품 핵심
  { groupName: '기저귀', keywords: ['기저귀', '팸퍼스', '하기스', '일회용기저귀'], ourKey: 'b_diaper' },
  { groupName: '유아물티슈', keywords: ['아기물티슈', '유아물티슈', '물티슈캡형'], ourKey: 'b_wipe' },
  { groupName: '완구/장난감', keywords: ['장난감', '유아완구', '어린이날선물', '교구'], ourKey: 'b_toy' },
  { groupName: '유아동복', keywords: ['아기옷', '유아의류', '유아동복', '아동복'], ourKey: 'b_fashion' },
  { groupName: '분유', keywords: ['분유', '액상분유', '성장기분유', '어린이분유'], ourKey: 'b_formula' },
  // 유아용품 추가 (event-trend/route.ts 전용 — trends/route.ts 배치에는 없던 카테고리)
  { groupName: '유아침구', keywords: ['전기요', '온열매트', '유아침구', '아기이불'], ourKey: 'b_bedding' },
  { groupName: '유아안전', keywords: ['우비', '방수장화', '유아우비', '안전용품'], ourKey: 'b_safety' },
  // 생활용품 핵심
  { groupName: '세탁세제', keywords: ['세탁세제', '섬유유연제', '액체세제', '세탁볼'], ourKey: 'l_laundry' },
  { groupName: '청소세제', keywords: ['청소세제', '주방세제', '다목적세제', '욕실세정제'], ourKey: 'l_clean' },
  { groupName: '샴푸/헤어', keywords: ['샴푸', '린스', '헤어에센스', '두피케어'], ourKey: 'l_hair' },
  { groupName: '건강용품', keywords: ['안마기', '마사지건', '혈압계', '체온계'], ourKey: 'l_health' },
  { groupName: '냉방/제습가전', keywords: ['제습기', '선풍기', '이동식에어컨', '냉풍기'], ourKey: 'l_electric' },
  // 계절성 수요 (장마·여름)
  // 주의: 아래 3개(l_air/l_body/l_tissue)는 리팩터 이전 event-trend/route.ts의 값이
  // 여기(원래 trends/route.ts 값)와 미세하게 달랐다 (l_air: 키워드 순서, l_body/l_tissue: 키워드
  // 1개씩 상이 — '냉감침구'/'냉감', '두루마리화장지'/'두루마리'). 동작 변경 방지를 위해
  // event-trend/route.ts는 이 3개 키에 한해 자신의 원래 값으로 로컬 override 한다.
  { groupName: '제습/습기제거', keywords: ['습기제거제', '제습제', '방습제', '제습기'], ourKey: 'l_air' },
  { groupName: '쿨링용품', keywords: ['아이스팩', '쿨링매트', '쿨링패드', '냉감침구'], ourKey: 'l_body' },
  { groupName: '화장지/티슈', keywords: ['화장지', '두루마리화장지', '미용티슈', '물티슈'], ourKey: 'l_tissue' },
];
