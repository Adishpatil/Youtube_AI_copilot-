/**
 * Channel Config Page — Module 1
 *
 * Full configuration form for setting up the channel identity,
 * creative style, and content guardrails.
 */
import { useState, useEffect } from 'react';
import useConfigStore from '../stores/configStore';
import TagInput from '../components/TagInput';
import PillSelect from '../components/PillSelect';
import { showToast } from '../components/Toast';

const HOOK_OPTIONS = ['contrast', 'survival', 'reversal', 'question', 'stat'];
const EMOTION_OPTIONS = ['dark', 'mysterious', 'tragic', 'triumphant', 'shocking', 'inspiring', 'tense'];
const FREQUENCY_OPTIONS = ['daily', 'every 2 days', '3 times a week', 'weekly'];

const DEFAULT_CONFIG = {
  channel_name: '',
  niche_description: '',
  content_categories: [],
  target_video_length: 25,
  script_word_count_target: 72,
  hook_style_preferences: ['contrast', 'reversal'],
  narrator_voice_description: 'Cold, cinematic, short punchy sentences',
  emotion_tones: ['dark', 'mysterious', 'shocking'],
  caption_style_rules: 'ALL-CAPS, bold emphasis on key words',
  upload_frequency: 'daily',
  content_guardrails: [
    'No unverified claims presented as fact',
    'No speculation without labeling it as such',
  ],
  region: 'IN',
};

export default function ChannelConfigPage() {
  const { configs, activeConfig, isLoading, fetchConfigs, createConfig, updateConfig, activateConfig, deleteConfig } =
    useConfigStore();

  const [configName, setConfigName] = useState('');
  const [form, setForm] = useState(DEFAULT_CONFIG);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    fetchConfigs();
  }, []);

  // When activeConfig loads, populate form if editing
  useEffect(() => {
    if (activeConfig && !editingId && !showForm) {
      // Show existing config
    }
  }, [activeConfig]);

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!configName.trim()) {
      showToast('Please enter a config name', 'error');
      return;
    }
    if (!form.channel_name.trim()) {
      showToast('Channel name is required', 'error');
      return;
    }

    try {
      if (editingId) {
        await updateConfig(editingId, configName, form);
        showToast('Config updated successfully!', 'success');
      } else {
        const created = await createConfig(configName, form);
        // Automatically activate the first config
        if (configs.length === 0) {
          await activateConfig(created.id);
        }
        showToast('Config created successfully!', 'success');
      }
      setShowForm(false);
      setEditingId(null);
      fetchConfigs();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleEdit = (config) => {
    setEditingId(config.id);
    setConfigName(config.name);
    setForm(config.config);
    setShowForm(true);
  };

  const handleNew = () => {
    setEditingId(null);
    setConfigName('');
    setForm(DEFAULT_CONFIG);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this config?')) {
      await deleteConfig(id);
      showToast('Config deleted', 'info');
      fetchConfigs();
    }
  };

  return (
    <div>
      <div className="page-header">
        <div className="breadcrumb">
          Module 1 → <span>Channel Config</span>
        </div>
        <h2>⚙️ Channel Configuration</h2>
        <p>
          Set up your channel identity once. Every other module reads from this config
          automatically.
        </p>
      </div>

      {/* Existing configs list */}
      {!showForm && (
        <>
          {configs.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)', marginBottom: 'var(--space-xl)' }}>
              {configs.map((cfg) => (
                <div key={cfg.id} className="card" style={{ cursor: 'pointer' }}>
                  <div className="card-header">
                    <div>
                      <div className="card-title">
                        {cfg.is_active && (
                          <span style={{ color: 'var(--success)', fontSize: '0.75rem', fontWeight: 700, padding: '2px 8px', background: 'rgba(16,185,129,0.12)', borderRadius: 'var(--radius-full)' }}>
                            ACTIVE
                          </span>
                        )}
                        {cfg.name}
                      </div>
                      <div className="card-description">
                        {cfg.config.channel_name} · {cfg.config.niche_description?.slice(0, 80)}
                        {cfg.config.niche_description?.length > 80 ? '...' : ''}
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: 'var(--space-sm)' }}>
                      {!cfg.is_active && (
                        <button className="btn btn-sm btn-secondary" onClick={() => activateConfig(cfg.id)}>
                          Activate
                        </button>
                      )}
                      <button className="btn btn-sm btn-ghost" onClick={() => handleEdit(cfg)}>
                        Edit
                      </button>
                      <button className="btn btn-sm btn-danger" onClick={() => handleDelete(cfg.id)}>
                        Delete
                      </button>
                    </div>
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-sm)' }}>
                    {cfg.config.content_categories?.map((cat) => (
                      <span key={cat} className="tag">{cat}</span>
                    ))}
                    {cfg.config.emotion_tones?.map((tone) => (
                      <span key={tone} className="tag" style={{ background: 'rgba(6,182,212,0.12)', borderColor: 'rgba(6,182,212,0.25)', color: '#67e8f9' }}>
                        {tone}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <div className="empty-icon">🎯</div>
              <h3>No channel configs yet</h3>
              <p>Create your first channel configuration to start the pipeline.</p>
            </div>
          )}
          <button className="btn btn-primary btn-lg" onClick={handleNew}>
            + Create New Config
          </button>
        </>
      )}

      {/* Config form */}
      {showForm && (
        <form onSubmit={handleSubmit}>
          {/* Config name */}
          <div className="card" style={{ marginBottom: 'var(--space-lg)' }}>
            <div className="card-title" style={{ marginBottom: 'var(--space-md)' }}>
              <span className="card-icon">📋</span>
              {editingId ? 'Edit Configuration' : 'New Configuration'}
            </div>
            <div className="form-group">
              <label className="form-label">
                Config Name <span className="required">*</span>
              </label>
              <input
                className="form-input"
                type="text"
                value={configName}
                onChange={(e) => setConfigName(e.target.value)}
                placeholder="e.g., StorycraftX Main Config"
              />
              <div className="form-hint">A friendly name to identify this config</div>
            </div>
          </div>

          {/* Channel Identity */}
          <div className="card" style={{ marginBottom: 'var(--space-lg)' }}>
            <div className="card-title" style={{ marginBottom: 'var(--space-md)' }}>
              <span className="card-icon">🏷️</span>
              Channel Identity
            </div>
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">
                  Channel Name <span className="required">*</span>
                </label>
                <input
                  className="form-input"
                  type="text"
                  value={form.channel_name}
                  onChange={(e) => updateField('channel_name', e.target.value)}
                  placeholder="e.g., StorycraftX"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Region</label>
                <select
                  className="form-select"
                  value={form.region}
                  onChange={(e) => updateField('region', e.target.value)}
                >
                  <option value="IN">India (IN)</option>
                  <option value="US">United States (US)</option>
                  <option value="GB">United Kingdom (GB)</option>
                  <option value="CA">Canada (CA)</option>
                  <option value="AU">Australia (AU)</option>
                </select>
              </div>
              <div className="form-group full-width">
                <label className="form-label">Niche Description</label>
                <textarea
                  className="form-textarea"
                  value={form.niche_description}
                  onChange={(e) => updateField('niche_description', e.target.value)}
                  placeholder="What is your channel about? e.g., Short-form cinematic storytelling about untold stories of athletes, criminals, and historical figures"
                />
              </div>
              <div className="form-group full-width">
                <label className="form-label">Content Categories</label>
                <TagInput
                  tags={form.content_categories}
                  onChange={(tags) => updateField('content_categories', tags)}
                  placeholder="e.g., athlete scandals, crime, historical figures — press Enter to add"
                />
              </div>
            </div>
          </div>

          {/* Video Settings */}
          <div className="card" style={{ marginBottom: 'var(--space-lg)' }}>
            <div className="card-title" style={{ marginBottom: 'var(--space-md)' }}>
              <span className="card-icon">🎥</span>
              Video Settings
            </div>
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">Target Video Length (seconds)</label>
                <input
                  className="form-input form-input-number"
                  type="number"
                  min={10}
                  max={60}
                  value={form.target_video_length}
                  onChange={(e) => updateField('target_video_length', parseInt(e.target.value) || 25)}
                />
                <div className="form-hint">10-60 seconds. Default is 25 for Shorts.</div>
              </div>
              <div className="form-group">
                <label className="form-label">Script Word Count Target</label>
                <input
                  className="form-input form-input-number"
                  type="number"
                  min={30}
                  max={200}
                  value={form.script_word_count_target}
                  onChange={(e) => updateField('script_word_count_target', parseInt(e.target.value) || 72)}
                />
                <div className="form-hint">Auto-calculated: ~2.8 words/second</div>
              </div>
              <div className="form-group">
                <label className="form-label">Upload Frequency</label>
                <select
                  className="form-select"
                  value={form.upload_frequency}
                  onChange={(e) => updateField('upload_frequency', e.target.value)}
                >
                  {FREQUENCY_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>{opt}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Creative Style */}
          <div className="card" style={{ marginBottom: 'var(--space-lg)' }}>
            <div className="card-title" style={{ marginBottom: 'var(--space-md)' }}>
              <span className="card-icon">🎨</span>
              Creative Style
            </div>

            <PillSelect
              label="Hook Style Preferences"
              options={HOOK_OPTIONS}
              selected={form.hook_style_preferences}
              onChange={(vals) => updateField('hook_style_preferences', vals)}
            />

            <PillSelect
              label="Emotion Tones"
              options={EMOTION_OPTIONS}
              selected={form.emotion_tones}
              onChange={(vals) => updateField('emotion_tones', vals)}
            />

            <div className="form-group">
              <label className="form-label">Narrator Voice Description</label>
              <textarea
                className="form-textarea"
                value={form.narrator_voice_description}
                onChange={(e) => updateField('narrator_voice_description', e.target.value)}
                placeholder="Describe the narrator's tone, e.g., Cold, cinematic, short punchy sentences"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Caption Style Rules</label>
              <input
                className="form-input"
                type="text"
                value={form.caption_style_rules}
                onChange={(e) => updateField('caption_style_rules', e.target.value)}
                placeholder="e.g., ALL-CAPS, bold emphasis on key words"
              />
            </div>
          </div>

          {/* Content Guardrails */}
          <div className="card" style={{ marginBottom: 'var(--space-lg)' }}>
            <div className="card-title" style={{ marginBottom: 'var(--space-md)' }}>
              <span className="card-icon">🛡️</span>
              Content Guardrails
            </div>
            <div className="form-group">
              <label className="form-label">
                Rules the AI must never break
              </label>
              <TagInput
                tags={form.content_guardrails}
                onChange={(tags) => updateField('content_guardrails', tags)}
                placeholder="e.g., No unverified claims — press Enter to add"
              />
              <div className="form-hint">
                These rules are injected into every LLM prompt as hard constraints.
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="btn-group">
            <button type="submit" className="btn btn-primary btn-lg" disabled={isLoading}>
              {isLoading ? (
                <><span className="spinner"></span> Saving...</>
              ) : editingId ? (
                '💾 Update Config'
              ) : (
                '🚀 Create Config'
              )}
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-lg"
              onClick={() => { setShowForm(false); setEditingId(null); }}
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
