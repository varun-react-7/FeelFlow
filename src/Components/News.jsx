import React, { useEffect, useState, useRef } from 'react';
import { fetchHealthNews, fetchWorkoutNews, fetchMentalHealthNews } from '../lib/news';

const Section = ({ title, subtitle, items, loading }) => {
  return (
    <div className="card rounded-5 mb-4">
      <div className="card-header text-center">
        <h5 className="card-title text-center mb-0">{title}</h5>
        {subtitle && <small className="text-white text-center">{subtitle}</small>}
      </div>
      <div className="card-body">
        {loading ? (
          <div className="text-center py-4">Loading...</div>
        ) : items.length === 0 ? (
          <div className="text-muted">No articles found right now. Try again later.</div>
        ) : (
          <div className="row">
            {items.map((n) => (
              <div key={n.id} className="col-md-6 col-lg-4 mb-3">
                <a className="text-decoration-none" href={n.link} target="_blank" rel="noreferrer">
                  <div className="news-card h-100 p-3 border rounded-4">
                    {n.thumbnail ? (
                      <img src={n.thumbnail} alt="thumb" className="img-fluid rounded-3 mb-2" />
                    ) : null}
                    <h6 className="mb-2">{n.title}</h6>
                    <div className="text-muted" style={{ fontSize: '0.85rem' }}>
                      {(n.author || n.source) && <span>{n.author || n.source}</span>}
                      {n.pubDate && <span> • {new Date(n.pubDate).toLocaleDateString()}</span>}
                    </div>
                    {n.categories?.length ? (
                      <div className="mt-2" style={{ fontSize: '0.8rem' }}>
                        {n.categories.slice(0, 3).map((c) => (
                          <span key={c} className="badge bg-light text-dark me-1">{c}</span>
                        ))}
                      </div>
                    ) : null}
                  </div>
                </a>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

function getDayKey() {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

const News = () => {
  const [health, setHealth] = useState([]);
  const [workout, setWorkout] = useState([]);
  const [mental, setMental] = useState([]);
  const [loading, setLoading] = useState({ health: true, workout: true, mental: true });
  const [lastUpdated, setLastUpdated] = useState(null);
  const refreshTimerRef = useRef(null);
  const dayKeyRef = useRef(getDayKey());

  const loadAll = async () => {
    setLoading({ health: true, workout: true, mental: true });
    const [h, w, m] = await Promise.all([
      fetchHealthNews(),
      fetchWorkoutNews(),
      fetchMentalHealthNews(),
    ]);
    setHealth(h);
    setWorkout(w);
    setMental(m);
    setLoading({ health: false, workout: false, mental: false });
    setLastUpdated(new Date());
    dayKeyRef.current = getDayKey();
  };

  const scheduleNextMidnightRefresh = () => {
    if (refreshTimerRef.current) {
      clearTimeout(refreshTimerRef.current);
      refreshTimerRef.current = null;
    }
    const now = new Date();
    const next = new Date(now);
    next.setHours(24, 0, 0, 0); // midnight next day
    const ms = next.getTime() - now.getTime();
    refreshTimerRef.current = setTimeout(async () => {
      await loadAll();
      scheduleNextMidnightRefresh();
    }, ms);
  };

  useEffect(() => {
    let cancelled = false;
    (async () => {
      await loadAll();
      if (!cancelled) scheduleNextMidnightRefresh();
    })();
    const onVisibility = async () => {
      if (document.visibilityState === 'visible') {
        const currentDayKey = getDayKey();
        if (currentDayKey !== dayKeyRef.current) {
          await loadAll();
          scheduleNextMidnightRefresh();
        }
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', onVisibility);
      if (refreshTimerRef.current) clearTimeout(refreshTimerRef.current);
    };
  }, []);

  return (
    <div className="container py-4 position-relative" style={{ zIndex: 2 }}>
      {/* Animated Background */}
      <div className="animated-background">
        <div className="gradient-overlay"></div>
        <div className="floating-shapes">
          <div className="shape shape-1"></div>
          <div className="shape shape-2"></div>
          <div className="shape shape-3"></div>
          <div className="shape shape-4"></div>
          <div className="shape shape-5"></div>
        </div>
      </div>

      <div className="d-flex align-items-center justify-content-between mb-3">
        <h2 className="mb-0">Latest Health & Wellness News</h2>
        <div className="text-muted" style={{ fontSize: '0.9rem' }}>
          {lastUpdated ? `Updated ${lastUpdated.toLocaleTimeString()}` : ''}
        </div>
      </div>
      <p className="text-muted mb-4">Curated from Google News. Click any card to read the full article.</p>

      <Section
        title="Health News & Disease Prevention"
        subtitle="What to know now and how to reduce risk"
        items={health}
        loading={loading.health}
      />

      <Section
        title="Workout Plans, Tips, and Expert Advice"
        subtitle="Training focus, recovery, and performance insights"
        items={workout}
        loading={loading.workout}
      />

      <Section
        title="Mood, Depression, and Mental Well-being"
        subtitle="Evidence-based insights for better mood and resilience"
        items={mental}
        loading={loading.mental}
      />
    </div>
  );
};

export default News;
