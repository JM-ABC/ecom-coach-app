'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';
import Sidebar from '@/components/Sidebar';
import ProductNameOptimizer from '@/components/tabs/ProductNameOptimizer';
import CopyGenerator from '@/components/tabs/CopyGenerator';
import DetailPageDesign from '@/components/tabs/DetailPageDesign';
import SeasonPromos from '@/components/tabs/SeasonPromos';
import CRMPromos from '@/components/tabs/CRMPromos';
import InsightsPanel from '@/components/tabs/InsightsPanel';
import TrendReportPanel from '@/components/tabs/TrendReportPanel';
import Icon from '@/components/Icon';
import type { TabId } from '@/lib/types';

const mobileTabs: { id: TabId; label: string; icon: string; disabled?: boolean }[] = [
  { id: 'calendar',     label: '캘린더',  icon: 'calendar' },
  { id: 'season-promos',label: '시즌',    icon: 'cloud' },
  { id: 'crm-promos',   label: 'CRM',    icon: 'users' },
  { id: 'insights',     label: '인사이트', icon: 'trending' },
  { id: 'trend-report', label: '리포트',  icon: 'layout' },
];

// 캘린더는 오늘 날짜(TODAY)로 그린다. 서버가 미리 만들어 두면 배포한 날 날짜로 굳어
// 브라우저 화면과 어긋나므로(React #418), 브라우저에서만 그린다.
const MarketingCalendar = dynamic(() => import('@/components/calendar/MarketingCalendar'), {
  ssr: false,
  loading: () => <div style={{ flex: 1 }} />,
});

export default function Home() {
  const [tab, setTab] = useState<TabId>('calendar');

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg)' }}>
      <Sidebar activeTab={tab} onTabChange={setTab} />
      <div className="main-content" style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
        {tab === 'calendar' && <MarketingCalendar />}
        {tab === 'season-promos' && <SeasonPromos />}
        {tab === 'crm-promos' && <CRMPromos />}
        {tab === 'insights' && <InsightsPanel />}
        {tab === 'trend-report' && <TrendReportPanel />}
        {tab === 'product-name' && <ProductNameOptimizer />}
        {tab === 'copy' && <CopyGenerator />}
        {tab === 'detail-page' && <DetailPageDesign />}
      </div>
      <nav className="mobile-nav">
        {mobileTabs.map(t => (
          <button
            key={t.id}
            className={`mobile-nav-item${tab === t.id ? ' active' : ''}`}
            onClick={() => !t.disabled && setTab(t.id)}
            style={t.disabled ? { opacity: 0.35, pointerEvents: 'none' } : undefined}
            disabled={t.disabled}
          >
            <Icon name={t.icon} size={18} />
            {t.label}
          </button>
        ))}
      </nav>
    </div>
  );
}
