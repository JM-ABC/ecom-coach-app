'use client';

import { useMemo } from 'react';
import { useNewsEvents } from './useNewsEvents';
import type { DetectedNewsEvent } from './useNewsEvents';
import type { MarketingEvent } from '@/lib/types';
import { BRAND } from '../brand/config';
import { PLATFORM_MD_BRIEF, COUNTER_STRATEGIES } from '../brand/competitor-strategies';

// CLAUDE.md: 정기구독 모델 없음, 배송 관련 제안 금지
const BLOCK_KEYWORDS = ['배송', '구독', '정기구독', '당일배송', BRAND.rules.deliveryServiceName];

function isBlocked(ev: DetectedNewsEvent): boolean {
  const text = ev.title + ' ' + (ev.summary ?? '');
  return BLOCK_KEYWORDS.some(kw => text.includes(kw));
}

function toCalendarEvent(ev: DetectedNewsEvent): MarketingEvent {
  const isCompetitor = ev.platform !== BRAND.id;
  return {
    id: ev.id,
    title: ev.title,
    type: 'platform',
    start: ev.start,
    end: ev.end,
    categories: [],
    platforms: [ev.platform],
    summary: ev.summary || `${ev.title} (뉴스 감지 · ${ev.pubDate})`,
    trendScore: ev.confidence === 'high' ? 72 : ev.confidence === 'mid' ? 52 : 36,
    search: '+0%',
    gmv: '+0%',
    products: [],
    checklist: [],
    pro: `출처: ${ev.sourceTitle}`,
    source: 'news',
    sourceLink: ev.sourceLink,
    mdBrief: PLATFORM_MD_BRIEF[ev.platform],
    counterStrategy: isCompetitor
      ? (COUNTER_STRATEGIES[ev.platform] ?? `${ev.platform} 행사 기간 → ${BRAND.name} 단독 혜택으로 차별화 대응`)
      : undefined,
  };
}

export function useNewsAsCalendarEvents(): MarketingEvent[] {
  const { events, status } = useNewsEvents();
  return useMemo(() => {
    if (status !== 'ok') return [];
    return events.filter(ev => !isBlocked(ev)).map(toCalendarEvent);
  }, [events, status]);
}
