/**
 * Topic Engine Page — Module 2
 *
 * Two modes:
 * 1. Trending — pulls from Google Trends, filtered by channel config
 * 2. Specific — user types a seed keyword, LLM expands into angles
 *
 * User checkpoint: pick one topic to proceed to Module 3.
 */
import { useState, useEffect } from 'react';
import useTopicStore from '../stores/topicStore';
import useConfigStore from '../stores/configStore';
import { showToast } from '../components/Toast';

const EMOTION_COLORS = {
  dark: { bg: 'rgba(139, 92, 246, 0.12)', border: 'rgba(139, 92, 246, 0.3)', color: '#c4b5fd' },
  mysterious: { bg: 'rgba(99, 102, 241, 0.12)', border: 'rgba(99, 102, 241, 0.3)', color: '#a5b4fc' },
  tragic: { bg: 'rgba(239, 68, 68, 0.12)', border: 'rgba(239, 68, 68, 0.3)', color: '#fca5a5' },
  triumphant: { bg: 'rgba(16, 185, 129, 0.12)', border: 'rgba(16, 185, 129, 0.3)', color: '#6ee7b7' },
  shocking: { bg: 'rgba(245, 158, 11, 0.12)', border: 'rgba(245, 158, 11, 0.3)', color: '#fcd34d' },
  inspiring: { bg: 'rgba(6, 182, 212, 0.12)', border: 'rgba(6, 182, 212, 0.3)', color: '#67e8f9' },
  tense: { bg: 'rgba(236, 72, 153, 0.12)', border: 'rgba(236, 72, 153, 0.3)', color: '#f9a8d4' },
};

const RECOGNITION_BADGE = {
  High: { bg: 'rgba(16, 185, 129, 0.15)', color: '#6ee7b7', label: '🔥 High' },
  Medium: { bg: 'rgba(245, 158, 11, 0.15)', color: '#fcd34d', label: '⚡ Medium' },
  Low: { bg: 'rgba(139, 92, 246, 0.15)', color: '#c4b5fd', label: '💎 Low' },
};

export default function TopicEngine() {
  const { activeConfig, fetchConfigs } = useConfigStore();
  const {
    topics, trendsUsed, mode, selectedTopic, isLoading, error,
    generateTrending, generateSpecific, selectTopic, clearTopics, clearError,
  } = useTopicStore();

  const [inputMode, setInputMode] = useState('specific'); // 'trending' | 'specific'
  const [seed, setSeed] = useState('');
  const [count, setCount] = useState(8);
  const [hoveredIdx, setHoveredIdx] = useState(null);

  useEffect(() => {
    fetchConfigs();
  }, []);

  useEffect(() => {
    if (error) {
      showToast(error, 'error');
      clearError();
    }
  }, [error]);

  const handleGenerate = async () => {
    if (!activeConfig) {
      showToast('Please create and activate a Channel Config first (Module 1)', 'error');
      return;
    }

    try {
      if (inputMode === 'trending') {
        await generateTrending(activeConfig.id, activeConfig.config.region || 'IN', count);
        showToast('Trending topics generated!', 'success');
      } else {
        if (!seed.trim()) {
          showToast('Enter a seed keyword or topic', 'error');
          return;
        }
        await generateSpecific(activeConfig.id, seed.trim(), count);
        showToast('Topic angles generated!', 'success');
      }
    } catch {
      // error handled by store
    }
  };

  const handleSelect = async (topic) => {
    if (!activeConfig) return;
    try {
      const result = await selectTopic(activeConfig.id, topic);
      showToast(`Topic locked! Project created: ${result.project_id.slice(0, 8)}...`, 'success');
    } catch {
      // error handled by store
    }
  };

  const handleRegenerate = () => {
    clearTopics();
  };

  return (
    <div>
      <div className="page-header">
        <div className="breadcrumb">
          Module 2 → <span>Topic Engine</span>
        </div>
        <h2>💡 Topic Engine</h2>
        <p>
          Generate emotionally strong video topic ideas from trending data or your own seed keyword.
        </p>
      </div>

      {/* No active config warning */}
      {!activeConfig && (
        <div className="card" style={{ borderColor: 'rgba(245, 158, 11, 0.3)', marginBottom: 'var(--space-lg)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)', color: 'var(--warning)' }}>
            <span style={{ fontSize: '1.3rem' }}>⚠️</span>
            <div>
              <strong>No active channel config</strong>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                Go to Module 1 → Channel Config and create + activate a config first.
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Selected topic banner */}
      {selectedTopic && (
        <div className="card" style={{
          borderColor: 'rgba(16, 185, 129, 0.4)',
          background: 'rgba(16, 185, 129, 0.06)',
          marginBottom: 'var(--space-lg)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--success)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '4px' }}>
                ✅ Topic Locked
              </div>
              <div style={{ fontSize: '1.1rem', fontWeight: 600 }}>{selectedTopic.title}</div>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '4px', fontStyle: 'italic' }}>
                "{selectedTopic.hook_preview}"
              </div>
            </div>
            <button className="btn btn-secondary btn-sm" onClick={handleRegenerate}>
              ↻ Pick Different
            </button>
          </div>
        </div>
      )}

      {/* Input section — only show if no topics generated yet */}
      {topics.length === 0 && !selectedTopic && (
        <div className="card" style={{ marginBottom: 'var(--space-lg)' }}>
          <div className="card-title" style={{ marginBottom: 'var(--space-lg)' }}>
            <span className="card-icon">🎯</span>
            Generate Topics
          </div>

          {/* Mode toggle */}
          <div style={{ display: 'flex', gap: 'var(--space-sm)', marginBottom: 'var(--space-lg)' }}>
            <button
              className={`btn ${inputMode === 'specific' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setInputMode('specific')}
              type="button"
            >
              🎯 Specific Seed
            </button>
            <button
              className={`btn ${inputMode === 'trending' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setInputMode('trending')}
              type="button"
            >
              📈 Trending Mode
            </button>
          </div>

          {/* Specific mode input */}
          {inputMode === 'specific' && (
            <div className="form-group">
              <label className="form-label">
                Seed Keyword / Topic <span className="required">*</span>
              </label>
              <input
                id="topic-seed-input"
                className="form-input"
                type="text"
                value={seed}
                onChange={(e) => setSeed(e.target.value)}
                placeholder="e.g., Ben Johnson, Rasputin, Olympic scandals, Pablo Escobar..."
                onKeyDown={(e) => { if (e.key === 'Enter') handleGenerate(); }}
                disabled={isLoading}
              />
              <div className="form-hint">
                Enter a person, event, or keyword — the AI will expand it into multiple unique angles.
              </div>
            </div>
          )}

          {/* Trending mode info */}
          {inputMode === 'trending' && (
            <div style={{
              padding: 'var(--space-md)',
              background: 'var(--bg-tertiary)',
              borderRadius: 'var(--radius-md)',
              marginBottom: 'var(--space-md)',
              fontSize: '0.85rem',
              color: 'var(--text-secondary)',
            }}>
              <strong style={{ color: 'var(--text-primary)' }}>📈 Trending Mode</strong>
              <p style={{ marginTop: 'var(--space-xs)' }}>
                Pulls current trending topics from Google Trends ({activeConfig?.config?.region || 'IN'} region),
                then filters and adapts them to fit your channel's style and categories.
              </p>
            </div>
          )}

          {/* Count slider */}
          <div className="form-group" style={{ marginBottom: 'var(--space-lg)' }}>
            <label className="form-label">Number of Topics: {count}</label>
            <input
              type="range"
              min="3"
              max="15"
              value={count}
              onChange={(e) => setCount(parseInt(e.target.value))}
              style={{
                width: '100%',
                accentColor: 'var(--accent-primary)',
              }}
            />
          </div>

          {/* Generate button */}
          <button
            id="generate-topics-btn"
            className="btn btn-primary btn-lg"
            onClick={handleGenerate}
            disabled={isLoading || !activeConfig}
            style={{ width: '100%' }}
          >
            {isLoading ? (
              <><span className="spinner"></span> Generating topics with AI...</>
            ) : inputMode === 'trending' ? (
              '📈 Generate from Trending'
            ) : (
              '🚀 Generate Topic Angles'
            )}
          </button>
        </div>
      )}

      {/* Loading skeleton */}
      {isLoading && topics.length === 0 && (
        <div style={{ display: 'grid', gap: 'var(--space-md)' }}>
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="skeleton" style={{ height: '120px', opacity: 1 - i * 0.15 }}></div>
          ))}
        </div>
      )}

      {/* Trends used */}
      {mode === 'trending' && trendsUsed.length > 0 && (
        <div style={{
          marginBottom: 'var(--space-lg)',
          padding: 'var(--space-md)',
          background: 'var(--bg-card)',
          borderRadius: 'var(--radius-md)',
          border: '1px solid var(--border-primary)',
        }}>
          <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-tertiary)', textTransform: 'uppercase', marginBottom: 'var(--space-sm)' }}>
            Trends Used
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
            {trendsUsed.map((t, i) => (
              <span key={i} className="tag">{t}</span>
            ))}
          </div>
        </div>
      )}

      {/* Topic results grid */}
      {topics.length > 0 && !selectedTopic && (
        <>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 'var(--space-lg)',
          }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 600 }}>
              {topics.length} Topics Generated
            </h3>
            <div style={{ display: 'flex', gap: 'var(--space-sm)' }}>
              <button className="btn btn-secondary btn-sm" onClick={handleRegenerate}>
                ↻ Regenerate
              </button>
            </div>
          </div>

          <div style={{ display: 'grid', gap: 'var(--space-md)' }}>
            {topics.map((topic, idx) => {
              const emotion = EMOTION_COLORS[topic.emotional_category] || EMOTION_COLORS.dark;
              const recognition = RECOGNITION_BADGE[topic.audience_recognition] || RECOGNITION_BADGE.Medium;
              const isHovered = hoveredIdx === idx;

              return (
                <div
                  key={idx}
                  className="card"
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onMouseLeave={() => setHoveredIdx(null)}
                  style={{
                    cursor: 'pointer',
                    borderColor: isHovered ? emotion.border : 'var(--border-primary)',
                    transform: isHovered ? 'translateY(-2px)' : 'none',
                    boxShadow: isHovered ? `0 8px 30px ${emotion.bg}` : 'none',
                    transition: 'all 250ms cubic-bezier(0.4, 0, 0.2, 1)',
                  }}
                  onClick={() => handleSelect(topic)}
                >
                  {/* Top row — number + badges */}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 'var(--space-sm)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
                      <span style={{
                        width: '28px', height: '28px',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        borderRadius: 'var(--radius-full)',
                        background: emotion.bg,
                        color: emotion.color,
                        fontSize: '0.75rem', fontWeight: 700,
                        border: `1px solid ${emotion.border}`,
                      }}>
                        {idx + 1}
                      </span>
                      <span style={{
                        fontSize: '0.7rem', fontWeight: 600,
                        padding: '2px 10px',
                        borderRadius: 'var(--radius-full)',
                        background: emotion.bg,
                        border: `1px solid ${emotion.border}`,
                        color: emotion.color,
                        textTransform: 'capitalize',
                      }}>
                        {topic.emotional_category}
                      </span>
                    </div>
                    <span style={{
                      fontSize: '0.7rem', fontWeight: 600,
                      padding: '2px 10px',
                      borderRadius: 'var(--radius-full)',
                      background: recognition.bg,
                      color: recognition.color,
                    }}>
                      {recognition.label}
                    </span>
                  </div>

                  {/* Title */}
                  <h4 style={{ fontSize: '1.05rem', fontWeight: 600, marginBottom: '6px', lineHeight: 1.4 }}>
                    {topic.title}
                  </h4>

                  {/* Hook preview */}
                  <div style={{
                    fontSize: '0.88rem',
                    color: emotion.color,
                    fontStyle: 'italic',
                    marginBottom: 'var(--space-sm)',
                    paddingLeft: 'var(--space-md)',
                    borderLeft: `2px solid ${emotion.border}`,
                    lineHeight: 1.5,
                  }}>
                    "{topic.hook_preview}"
                  </div>

                  {/* Channel fit */}
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-tertiary)', lineHeight: 1.5 }}>
                    {topic.channel_fit}
                  </div>

                  {/* Select hint */}
                  <div style={{
                    marginTop: 'var(--space-md)',
                    fontSize: '0.75rem',
                    color: isHovered ? 'var(--accent-primary)' : 'transparent',
                    transition: 'color 200ms ease',
                    fontWeight: 600,
                    textAlign: 'center',
                  }}>
                    Click to select this topic →
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
