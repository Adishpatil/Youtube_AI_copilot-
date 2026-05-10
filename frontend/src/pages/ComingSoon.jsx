/**
 * Placeholder page for modules that haven't been built yet.
 */
export default function ComingSoon({ title, module }) {
  return (
    <div>
      <div className="page-header">
        <div className="breadcrumb">
          {module} → <span>{title}</span>
        </div>
        <h2>{title}</h2>
      </div>
      <div className="empty-state">
        <div className="empty-icon">🚧</div>
        <h3>Coming Soon</h3>
        <p>
          This module is part of the StoryPilot AI pipeline and will be built in an upcoming sprint.
          Complete the Channel Config first to prepare.
        </p>
      </div>
    </div>
  );
}
