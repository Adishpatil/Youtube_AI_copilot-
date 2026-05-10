/**
 * Dashboard / Home page — pipeline overview.
 */
export default function Dashboard() {
  return (
    <div>
      <div className="page-header">
        <h2>🚀 StoryPilot AI Dashboard</h2>
        <p>Your AI-powered content co-pilot for cinematic short-form storytelling.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 'var(--space-lg)' }}>
        {/* Pipeline Status */}
        <div className="card">
          <div className="card-title">
            <span className="card-icon">📊</span>
            Pipeline Status
          </div>
          <div style={{ marginTop: 'var(--space-md)', display: 'flex', flexDirection: 'column', gap: 'var(--space-sm)' }}>
            {[
              { module: 'M1 · Channel Config', status: '✅', label: 'Active' },
              { module: 'M2 · Topic Engine', status: '🔜', label: 'Coming' },
              { module: 'M3 · Backstory Research', status: '🔜', label: 'Coming' },
              { module: 'M4 · Script Generator', status: '🔜', label: 'Coming' },
              { module: 'M5 · Asset Finder', status: '🔜', label: 'Coming' },
              { module: 'M6 · Caption Generator', status: '🔜', label: 'Coming' },
              { module: 'M7 · Assembler', status: '🔜', label: 'Coming' },
              { module: 'M8 · Publishing Pack', status: '🔜', label: 'Coming' },
              { module: 'M9 · Voiceover', status: '⏸️', label: 'Manual' },
              { module: 'M10 · Learning Engine', status: '🔜', label: 'Coming' },
            ].map((m) => (
              <div
                key={m.module}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: 'var(--space-sm) var(--space-md)',
                  background: 'var(--bg-tertiary)',
                  borderRadius: 'var(--radius-md)',
                  fontSize: '0.85rem',
                }}
              >
                <span>{m.module}</span>
                <span style={{ fontSize: '0.75rem', color: m.status === '✅' ? 'var(--success)' : 'var(--text-tertiary)' }}>
                  {m.status} {m.label}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Start */}
        <div className="card">
          <div className="card-title">
            <span className="card-icon">⚡</span>
            Quick Start
          </div>
          <div style={{ marginTop: 'var(--space-md)', color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.7 }}>
            <p style={{ marginBottom: 'var(--space-md)' }}>
              <strong>Step 1:</strong> Set up your Channel Config (M1) — this tells every module about your channel's style and preferences.
            </p>
            <p style={{ marginBottom: 'var(--space-md)' }}>
              <strong>Step 2:</strong> Generate topics, research backstories, and create scripts — all AI-powered, all reviewed by you.
            </p>
            <p>
              <strong>Step 3:</strong> Find assets, generate captions, assemble your rough cut — the Learning Engine remembers what works.
            </p>
          </div>
        </div>

        {/* Estimated Savings */}
        <div className="card">
          <div className="card-title">
            <span className="card-icon">⏱️</span>
            Time Savings
          </div>
          <div style={{ marginTop: 'var(--space-md)', textAlign: 'center' }}>
            <div style={{ fontSize: '2.5rem', fontWeight: 800, background: 'var(--accent-gradient)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              ~75%
            </div>
            <div style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginTop: 'var(--space-sm)' }}>
              Estimated time saved per video
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-around', marginTop: 'var(--space-lg)', fontSize: '0.8rem', color: 'var(--text-tertiary)' }}>
              <div>
                <div style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--error)' }}>4-6h</div>
                Without
              </div>
              <div>
                <div style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--success)' }}>45-60m</div>
                With StoryPilot
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
