import { useState, useEffect, useCallback } from 'react';
import { API_BASE_URL } from '../config';
import { useAuth } from '../context/AuthContext';
import BannerSlot from '../components/BannerSlot';
import LeadsPage from './LeadsPage';
import type { Banner } from '../types';

type Page = 'banners' | 'leads';

export default function DashboardPage() {
  const { logout } = useAuth();
  const [page, setPage] = useState<Page>('banners');
  const [banners, setBanners] = useState<Banner[]>([]);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const fetchBanners = useCallback(async () => {
    setFetchError(null);
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/banners`);
      if (!res.ok) throw new Error('Failed to load banners');
      const data: Banner[] = await res.json();
      setBanners(data);
    } catch {
      setFetchError('Could not load banner data. Is the API server running?');
    }
  }, []);

  useEffect(() => {
    if (page === 'banners') fetchBanners();
  }, [fetchBanners, refreshKey, page]);

  const handleUpdate = () => setRefreshKey(k => k + 1);

  const getBanner = (slot: 1 | 2 | 3) =>
    banners.find(b => b.slot === slot) ?? null;

  return (
    <div className="dashboard">
      {/* ── Sidebar ─────────────────────────────────────────── */}
      <aside className="sidebar">
        <div className="sidebar__logo">
          <div className="sidebar__logo-mark">N</div>
          <span className="sidebar__logo-name">Neuraa</span>
        </div>

        <nav className="sidebar__nav">
          <button
            className={`sidebar__link ${page === 'banners' ? 'sidebar__link--active' : ''}`}
            onClick={() => setPage('banners')}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="3" width="18" height="18" rx="2" />
              <circle cx="8.5" cy="8.5" r="1.5" />
              <polyline points="21 15 16 10 5 21" />
            </svg>
            Banners
          </button>

          <button
            className={`sidebar__link ${page === 'leads' ? 'sidebar__link--active' : ''}`}
            onClick={() => setPage('leads')}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
            Leads
          </button>
        </nav>

        <div className="sidebar__footer">
          <div className="sidebar__user">
            <div className="sidebar__avatar">NA</div>
            <div className="sidebar__user-info">
              <span className="sidebar__username">NeuraaAdmin</span>
              <span className="sidebar__role">Administrator</span>
            </div>
          </div>
          <button className="sidebar__logout" onClick={logout} title="Logout">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <polyline points="16 17 21 12 16 7" />
              <line x1="21" y1="12" x2="9" y2="12" />
            </svg>
          </button>
        </div>
      </aside>

      {/* ── Main Content ──────────────────────────────────── */}
      <main className="dashboard__main">
        {page === 'leads' ? (
          <LeadsPage />
        ) : (
          <>
            {/* Banner Header */}
            <header className="dashboard__header">
              <div>
                <h1 className="dashboard__title">Banner Management</h1>
                <p className="dashboard__subtitle">
                  Upload, replace, or remove banner images shown on the Neuraa public site.
                </p>
              </div>
              <button className="btn btn--ghost" onClick={handleUpdate}>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                  <polyline points="23 4 23 10 17 10" />
                  <polyline points="1 20 1 14 7 14" />
                  <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
                </svg>
                Refresh
              </button>
            </header>

            {/* Info bar */}
            <div className="dashboard__info-bar">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
              <span>
                Each slot corresponds to a banner slide on the public website. Images are stored in the database and displayed immediately after upload.
              </span>
            </div>

            {/* Error */}
            {fetchError && (
              <div className="dashboard__fetch-error" role="alert">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" y1="8" x2="12" y2="12" />
                  <line x1="12" y1="16" x2="12.01" y2="16" />
                </svg>
                {fetchError}
              </div>
            )}

            {/* Banner slots grid */}
            <section id="banners" className="banner-grid">
              <BannerSlot slot={1} banner={getBanner(1)} onUpdate={handleUpdate} />
              <BannerSlot slot={2} banner={getBanner(2)} onUpdate={handleUpdate} />
              <BannerSlot slot={3} banner={getBanner(3)} onUpdate={handleUpdate} />
            </section>
          </>
        )}
      </main>
    </div>
  );
}
