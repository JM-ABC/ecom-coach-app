import type { Category, CategoryGroup } from '../lib/types';

export const CATEGORIES: Category[] = [
  { id: 'all', label: '전체' },
  { id: 'l_hair', label: '헤어', parent: 'living' },
  { id: 'l_body', label: '바디/세안', parent: 'living' },
  { id: 'l_oral', label: '구강/면도', parent: 'living' },
  { id: 'l_tissue', label: '화장지/물티슈', parent: 'living' },
  { id: 'l_sanitary', label: '생리대/성인기저귀', parent: 'living' },
  { id: 'l_laundry', label: '세탁세제', parent: 'living' },
  { id: 'l_clean', label: '청소/주방세제', parent: 'living' },
  { id: 'l_air', label: '탈취/방향/살충', parent: 'living' },
  { id: 'l_health', label: '건강/의료용품', parent: 'living' },
  { id: 'l_bath', label: '욕실용품', parent: 'living' },
  { id: 'l_storage', label: '수납/정리', parent: 'living' },
  { id: 'l_electric', label: '생활전기용품', parent: 'living' },
  { id: 'b_fashion', label: '유아동패션', parent: 'baby' },
  { id: 'b_diaper', label: '기저귀', parent: 'baby' },
  { id: 'b_wipe', label: '물티슈', parent: 'baby' },
  { id: 'b_formula', label: '분유/어린이식품', parent: 'baby' },
  { id: 'b_suppl', label: '어린이 건강식품', parent: 'baby' },
  { id: 'b_feed', label: '수유용품', parent: 'baby' },
  { id: 'b_wean', label: '이유용품/유아식기', parent: 'baby' },
  { id: 'b_carry', label: '아기띠/외출용품', parent: 'baby' },
  { id: 'b_stroller', label: '유모차/웨건', parent: 'baby' },
  { id: 'b_carseat', label: '카시트', parent: 'baby' },
  { id: 'b_bath', label: '욕실/스킨케어', parent: 'baby' },
  { id: 'b_hygiene', label: '위생/건강/세제', parent: 'baby' },
  { id: 'b_furniture', label: '유아가구/인테리어', parent: 'baby' },
  { id: 'b_bedding', label: '유아동침구', parent: 'baby' },
  { id: 'b_safety', label: '매트/안전용품', parent: 'baby' },
  { id: 'b_toy', label: '완구/교구', parent: 'baby' },
];

export const CATEGORY_GROUPS: CategoryGroup[] = [
  { id: 'all', label: '전체', items: [] },
  { id: 'living', label: '생활용품', items: CATEGORIES.filter(c => c.parent === 'living') },
  { id: 'baby', label: '출산/유아동', items: CATEGORIES.filter(c => c.parent === 'baby') },
];
