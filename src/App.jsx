// OPTIMIZED VERSION - High-performance news aggregator
// Optimizations:
// 1. Promise.all parallel fetching (eliminates N+1 sequential waterfall)
// 2. @tanstack/react-virtual for list virtualization
// 3. Cherry-picked lodash: import sortBy from 'lodash/sortBy'
// 4. Reused Intl.DateTimeFormat instance (outside component)
// 5. React.memo on ArticleItem to prevent unnecessary re-renders
// 6. React.lazy + Suspense for code splitting (StatsPanel)
// 7. Optimized hero image: width, height, srcset, loading, data-testid

import React, { useState, useEffect, useCallback, useMemo, lazy, Suspense, useRef } from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';
import sortBy from 'lodash/sortBy'; // ✅ Cherry-picked import (not full lodash)
import './App.css';

// ✅ Optimization: Reuse Intl.DateTimeFormat instance outside component (not recreated on render)
const dateFormatter = new Intl.DateTimeFormat('en-US', {
  year: 'numeric',
  month: 'short',
  day: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});

const API_BASE = 'https://hacker-news.firebaseio.com/v0';
const STORY_LIMIT = 500;
const BATCH_SIZE = 50;

// ✅ Code splitting: StatsPanel is lazy-loaded only when needed
const StatsPanel = lazy(() => import('./StatsPanel.jsx'));

export default function App() {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingProgress, setLoadingProgress] = useState({ loaded: 0, total: STORY_LIMIT });
  const [filter, setFilter] = useState('');
  const [sorted, setSorted] = useState(false);
  const [showStats, setShowStats] = useState(false);
  const [error, setError] = useState(null);
  const parentRef = useRef(null);

  useEffect(() => {
    const fetchAllStories = async () => {
      try {
        const response = await fetch(`${API_BASE}/topstories.json`);
        const storyIds = await response.json();
        const top = storyIds.slice(0, STORY_LIMIT);

        setLoadingProgress({ loaded: 0, total: top.length });

        // ✅ Optimization: Batch parallel fetching with Promise.all
        // Batching avoids overwhelming the API while still being dramatically faster than sequential
        const allStories = [];
        for (let i = 0; i < top.length; i += BATCH_SIZE) {
          const batch = top.slice(i, i + BATCH_SIZE);
          const batchResults = await Promise.all(
            batch.map(id =>
              fetch(`${API_BASE}/item/${id}.json`).then(r => r.json())
            )
          );
          allStories.push(...batchResults.filter(Boolean));
          setLoadingProgress(prev => ({ ...prev, loaded: allStories.length }));
        }

        setArticles(allStories);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchAllStories();
  }, []);

  // ✅ Optimization: useMemo — filter + sort only recalculate when dependencies change
  const displayArticles = useMemo(() => {
    let result = articles;
    if (filter) {
      const lowerFilter = filter.toLowerCase();
      result = result.filter(a => a.title?.toLowerCase().includes(lowerFilter));
    }
    if (sorted) {
      result = sortBy(result, 'score').reverse();
    }
    return result;
  }, [articles, filter, sorted]);

  // ✅ Optimization: useCallback prevents unnecessary re-creation on every render
  const handleFilterChange = useCallback((e) => {
    setFilter(e.target.value);
  }, []);

  const handleSortToggle = useCallback(() => {
    setSorted(prev => !prev);
  }, []);

  // ✅ Optimization: @tanstack/react-virtual — only renders visible DOM nodes
  const rowVirtualizer = useVirtualizer({
    count: displayArticles.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 90,
    overscan: 5,
  });

  if (error) {
    return (
      <div className="error-state">
        <div className="error-card">
          <h2>⚠️ Could not load stories</h2>
          <p>{error}</p>
          <button onClick={() => window.location.reload()}>Retry</button>
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      {/* ✅ Optimized hero image — data-testid, width, height, srcset, loading */}
      <div className="hero-wrapper">
        <img
          data-testid="hero-image"
          src="/hero.webp"
          srcSet="/hero-400.webp 400w, /hero-800.webp 800w, /hero.webp 1200w"
          sizes="(max-width: 400px) 400px, (max-width: 800px) 800px, 1200px"
          width="1200"
          height="400"
          alt="Breaking news — HackerNews top stories"
          loading="eager"
          className="hero-image"
        />
        <div className="hero-overlay">
          <div className="hero-content">
            <div className="hero-badge">⚡ High Performance</div>
            <h1 className="hero-title">HackerNews Aggregator</h1>
            <p className="hero-subtitle">Top 500 stories — optimized for speed</p>
          </div>
        </div>
      </div>

      <main className="container">
        {loading ? (
          <div className="loading-state">
            <div className="loading-card">
              <div className="spinner-ring" />
              <h3>Fetching stories in parallel...</h3>
              <div className="progress-bar-track">
                <div
                  className="progress-bar-fill"
                  style={{
                    width: `${Math.round((loadingProgress.loaded / loadingProgress.total) * 100)}%`
                  }}
                />
              </div>
              <p className="progress-text">
                {loadingProgress.loaded} / {loadingProgress.total} stories
              </p>
            </div>
          </div>
        ) : (
          <>
            <div className="toolbar">
              <div className="search-wrapper">
                <svg className="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="11" cy="11" r="8" />
                  <path d="m21 21-4.35-4.35" />
                </svg>
                <input
                  id="filter-input"
                  type="text"
                  placeholder="Filter articles by title..."
                  value={filter}
                  onChange={handleFilterChange}
                  className="filter-input"
                  aria-label="Filter articles"
                />
              </div>
              <button
                id="sort-btn"
                onClick={handleSortToggle}
                className={`sort-btn ${sorted ? 'active' : ''}`}
                aria-pressed={sorted}
              >
                {sorted ? '▼ Score' : '▲ Sort by Score'}
              </button>
              <button
                id="stats-btn"
                onClick={() => setShowStats(s => !s)}
                className={`stats-btn ${showStats ? 'active' : ''}`}
              >
                📊 Stats
              </button>
            </div>

            {/* ✅ Code splitting: StatsPanel loaded lazily via React.lazy */}
            {showStats && (
              <Suspense fallback={<div className="stats-loading">Loading stats panel...</div>}>
                <StatsPanel articles={articles} />
              </Suspense>
            )}

            <div className="results-header">
              <span className="results-count">
                {displayArticles.length.toLocaleString()} article{displayArticles.length !== 1 ? 's' : ''}
                {filter && <span className="filter-badge"> matching &quot;{filter}&quot;</span>}
              </span>
              <span className="virtualization-badge" title="Only visible rows are rendered in the DOM">
                ⚡ Virtualized List
              </span>
            </div>

            {/* ✅ Virtualized list — data-testid="article-list" on container */}
            <div
              ref={parentRef}
              data-testid="article-list"
              className="article-list-scroll"
            >
              <div
                style={{
                  height: `${rowVirtualizer.getTotalSize()}px`,
                  width: '100%',
                  position: 'relative',
                }}
              >
                {rowVirtualizer.getVirtualItems().map((virtualItem) => {
                  const article = displayArticles[virtualItem.index];
                  if (!article) return null;
                  return (
                    <div
                      key={virtualItem.key}
                      data-index={virtualItem.index}
                      ref={rowVirtualizer.measureElement}
                      style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        width: '100%',
                        transform: `translateY(${virtualItem.start}px)`,
                      }}
                    >
                      {/* ✅ data-testid="article-item" on each article for automation testing */}
                      <ArticleItem
                        article={article}
                        index={virtualItem.index}
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
}

// ✅ Optimization: React.memo prevents re-renders when props haven't changed
const ArticleItem = React.memo(function ArticleItem({ article, index }) {
  // ✅ Optimization: Uses shared dateFormatter (no new instance per render)
  const formattedDate = article.time
    ? dateFormatter.format(new Date(article.time * 1000))
    : '—';

  const href = article.url || `https://news.ycombinator.com/item?id=${article.id}`;

  return (
    <div data-testid="article-item" className="article-item">
      <span className="article-rank">#{index + 1}</span>
      <div className="article-body">
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="article-title"
        >
          {article.title}
        </a>
        <div className="article-meta">
          <span className="meta-score">▲ {article.score}</span>
          <span className="meta-dot">·</span>
          <span className="meta-by">by {article.by}</span>
          <span className="meta-dot">·</span>
          <span className="meta-date">{formattedDate}</span>
          <span className="meta-dot">·</span>
          <span className="meta-comments">💬 {article.descendants ?? 0}</span>
        </div>
      </div>
    </div>
  );
});
