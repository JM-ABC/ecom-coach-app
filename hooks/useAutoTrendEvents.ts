'use client';

import { useMemo } from 'react';
import { useTrendData } from './useTrendData';
import type { MarketingEvent } from '@/lib/types';
import { BRAND } from '@/brand/config';
import { CAT_CONFIGS } from '@/brand/trendCatConfigs';

export type AutoTrendStatus = 'loading' | 'ok' | 'no-api-key' | 'error';

export interface AutoTrendState {
  events: MarketingEvent[];
  status: AutoTrendStatus;
  updatedAt: string | null;
}

const SURGE_THRESHOLD = 20;

function toISODate(d: Date): string {
  return d.toISOString().slice(0, 10);
}

function getMondayOfWeek(d: Date): Date {
  const day = d.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  const monday = new Date(d);
  monday.setDate(d.getDate() + diff);
  return monday;
}

function trendScoreFromChange(change: number): number {
  if (change >= 100) return 10;
  if (change >= 50) return 8;
  if (change >= 30) return 7;
  return 5;
}

export function useAutoTrendEvents(): AutoTrendState {
  const trendState = useTrendData();

  const events = useMemo<MarketingEvent[]>(() => {
    if (trendState.status !== 'ok' || trendState.trends.length === 0) return [];

    const today = new Date();
    const monday = getMondayOfWeek(today);
    const sunday = new Date(monday);
    sunday.setDate(monday.getDate() + 6);
    const weekOf = toISODate(monday);
    const endOf = toISODate(sunday);

    return trendState.trends
      .filter(t => t.changeVsPrevWeek >= SURGE_THRESHOLD)
      .flatMap((t): MarketingEvent[] => {
        const cfg = CAT_CONFIGS[t.ourKey];
        if (!cfg) return [];
        const sign = t.changeVsPrevWeek > 0 ? '+' : '';
        return [{
          id: `auto-trend-${t.ourKey}-${weekOf}`,
          title: `${cfg.label} 검색 급등 ${sign}${t.changeVsPrevWeek}%`,
          type: 'trend',
          start: weekOf,
          end: endOf,
          categories: [t.ourKey],
          platforms: [BRAND.id, 'coupang', 'naver'],
          summary: `네이버 검색량 전주 대비 ${sign}${t.changeVsPrevWeek}% 급등. 재고 점검 및 프로모션 즉시 검토 필요.`,
          trendScore: trendScoreFromChange(t.changeVsPrevWeek),
          search: `전주比 ${sign}${t.changeVsPrevWeek}% (네이버 DataLab)`,
          gmv: '트렌드 연동 산출',
          products: cfg.products.map(p => ({ ...p })),
          checklist: cfg.checklist.map(c => ({ ...c })),
          pro: cfg.pro,
          source: 'naver-trend',
        }];
      });
  }, [trendState.trends, trendState.status]);

  return {
    events,
    status: trendState.status,
    updatedAt: trendState.updatedAt,
  };
}
