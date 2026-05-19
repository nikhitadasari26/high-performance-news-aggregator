// StatsPanel.jsx - Lazy-loaded component (demonstrates code splitting)
// This component is only loaded when the user clicks "Stats"
// It is split into a separate chunk via React.lazy + Suspense in App.jsx

import React, { useMemo } from 'react';
import './StatsPanel.css';

const StatsPanel = React.memo(function StatsPanel({ articles }) {
  const stats = useMemo(() => {
    if (!articles.length) return null;

    const scores = articles.map(a => a.score || 0).filter(s => s > 0);
    const avgScore = scores.reduce((a, b) => a + b, 0) / scores.length;
    const maxScore = Math.max(...scores);
    const minScore = Math.min(...scores);

    const topAuthors = articles.reduce((acc, a) => {
      if (a.by) acc[a.by] = (acc[a.by] || 0) + 1;
      return acc;
    }, {});
    const topAuthorsSorted = Object.entries(topAuthors)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);

    const totalComments = articles.reduce((a, b) => a + (b.descendants || 0), 0);
    const withUrls = articles.filter(a => a.url).length;

    return {
      total: articles.length,
      avgScore: Math.round(avgScore),
      maxScore,
      minScore,
      topAuthors: topAuthorsSorted,
      totalComments,
      withUrls,
    };
  }, [articles]);

  if (!stats) return null;

  return (
    <div className="stats-panel">
      <h3 className="stats-title">📊 Story Statistics</h3>
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-value">{stats.total.toLocaleString()}</div>
          <div className="stat-label">Total Stories</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{stats.avgScore.toLocaleString()}</div>
          <div className="stat-label">Avg Score</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{stats.maxScore.toLocaleString()}</div>
          <div className="stat-label">Top Score</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{stats.totalComments.toLocaleString()}</div>
          <div className="stat-label">Total Comments</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{stats.withUrls.toLocaleString()}</div>
          <div className="stat-label">With URLs</div>
        </div>
      </div>
      <div className="top-authors">
        <h4>Top Authors</h4>
        <ol>
          {stats.topAuthors.map(([author, count]) => (
            <li key={author}>
              <span className="author-name">{author}</span>
              <span className="author-count">{count} stories</span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
});

export default StatsPanel;
