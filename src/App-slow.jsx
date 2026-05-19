// SLOW VERSION - Intentional anti-patterns for performance baseline
// Anti-patterns: sequential fetch (N+1), no virtualization, full lodash import,
// expensive un-memoized date formatting, unoptimized hero image

import { useState, useEffect } from 'react';
import _ from 'lodash'; // Anti-pattern: full lodash import
import './App-slow.css';

const API_BASE = 'https://hacker-news.firebaseio.com/v0';

export default function AppSlow() {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [progress, setProgress] = useState(0);
  const [filter, setFilter] = useState('');
  const [sorted, setSorted] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchAllStories = async () => {
      try {
        // Fetch top story IDs
        const response = await fetch(`${API_BASE}/topstories.json`);
        const storyIds = await response.json();

        const stories = [];
        // Anti-pattern: sequential fetching in a loop (N+1 requests)
        for (const id of storyIds.slice(0, 500)) {
          const storyResp = await fetch(`${API_BASE}/item/${id}.json`);
          const storyData = await storyResp.json();
          if (storyData) stories.push(storyData);
          setProgress(stories.length);
        }
        setArticles(stories);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchAllStories();
  }, []);

  // Anti-pattern: sorting entire list on every render with full lodash
  const displayArticles = sorted
    ? _.sortBy(articles, 'score').reverse()
    : articles;

  const filteredArticles = filter
    ? displayArticles.filter(a => a.title?.toLowerCase().includes(filter.toLowerCase()))
    : displayArticles;

  if (error) return <div className="error">Error: {error}</div>;

  return (
    <div className="app-slow">
      {/* Anti-pattern: large unoptimized hero image without dimensions */}
      <img
        src="https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=2000&q=100"
        alt="News hero"
        className="hero-image"
        // No width, height, srcset, or loading attributes
      />

      <div className="container">
        <h1>HackerNews Aggregator</h1>
        <p className="subtitle">Top 500 Stories</p>

        {loading && (
          <div className="loading">
            <div className="spinner" />
            <p>Loading stories... {progress}/500 (sequential requests)</p>
          </div>
        )}

        {!loading && (
          <>
            <div className="controls">
              <input
                type="text"
                placeholder="Filter articles by title..."
                value={filter}
                onChange={e => setFilter(e.target.value)}
                className="filter-input"
              />
              <button
                onClick={() => setSorted(!sorted)}
                className="sort-btn"
              >
                {sorted ? 'Unsort' : 'Sort by Score'}
              </button>
            </div>

            <p className="count">{filteredArticles.length} articles</p>

            {/* Anti-pattern: rendering ALL articles without virtualization */}
            <div className="article-list">
              {filteredArticles.map((article, idx) => (
                <ArticleItemSlow key={article.id} article={article} index={idx} />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// Anti-pattern: expensive un-memoized date formatting in render
function ArticleItemSlow({ article, index }) {
  // Anti-pattern: new Date() on every render
  const formattedDate = article.time
    ? new Date(article.time * 1000).toLocaleString()
    : 'Unknown';

  return (
    <div className="article-item">
      <span className="article-rank">#{index + 1}</span>
      <div className="article-content">
        <a
          href={article.url || `https://news.ycombinator.com/item?id=${article.id}`}
          target="_blank"
          rel="noopener noreferrer"
          className="article-title"
        >
          {article.title}
        </a>
        <div className="article-meta">
          <span className="score">▲ {article.score}</span>
          <span className="author">by {article.by}</span>
          <span className="date">{formattedDate}</span>
          <span className="comments">💬 {article.descendants || 0}</span>
        </div>
      </div>
    </div>
  );
}
