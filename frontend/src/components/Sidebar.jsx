/**
 * Sidebar navigation component.
 */
import { NavLink } from 'react-router-dom';

const modules = [
  { path: '/config', label: 'Channel Config', icon: '⚙️', badge: 'active', status: 'M1' },
  { path: '/topics', label: 'Topic Engine', icon: '💡', badge: 'coming', status: 'M2' },
  { path: '/research', label: 'Backstory Research', icon: '🔍', badge: 'coming', status: 'M3' },
  { path: '/script', label: 'Script Generator', icon: '✍️', badge: 'coming', status: 'M4' },
  { path: '/assets', label: 'Asset Finder', icon: '🎬', badge: 'coming', status: 'M5' },
  { path: '/captions', label: 'Caption Generator', icon: '💬', badge: 'coming', status: 'M6' },
  { path: '/assembler', label: 'Assembler', icon: '🔧', badge: 'coming', status: 'M7' },
  { path: '/publishing', label: 'Publishing Pack', icon: '📦', badge: 'coming', status: 'M8' },
];

const systemModules = [
  { path: '/learning', label: 'Learning Engine', icon: '🧠', badge: 'coming', status: 'M10' },
];

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <div className="sidebar-logo">
          <span className="logo-icon">🚀</span>
          <h1>StoryPilot AI</h1>
        </div>
      </div>

      <nav className="sidebar-nav">
        <span className="sidebar-section-label">Pipeline Modules</span>
        {modules.map((mod) => (
          <NavLink
            key={mod.path}
            to={mod.path}
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
          >
            <span className="nav-icon">{mod.icon}</span>
            {mod.label}
            <span className={`nav-badge ${mod.badge}`}>
              {mod.status}
            </span>
          </NavLink>
        ))}

        <span className="sidebar-section-label">Intelligence</span>
        {systemModules.map((mod) => (
          <NavLink
            key={mod.path}
            to={mod.path}
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
          >
            <span className="nav-icon">{mod.icon}</span>
            {mod.label}
            <span className={`nav-badge ${mod.badge}`}>
              {mod.status}
            </span>
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
