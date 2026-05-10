/**
 * PillSelect component — multi-select using clickable pills.
 */
export default function PillSelect({ options = [], selected = [], onChange, label }) {
  const toggle = (option) => {
    if (selected.includes(option)) {
      onChange(selected.filter((o) => o !== option));
    } else {
      onChange([...selected, option]);
    }
  };

  return (
    <div className="form-group">
      {label && <label className="form-label">{label}</label>}
      <div className="checkbox-group">
        {options.map((option) => (
          <label
            key={option}
            className={`checkbox-pill ${selected.includes(option) ? 'selected' : ''}`}
          >
            <input
              type="checkbox"
              checked={selected.includes(option)}
              onChange={() => toggle(option)}
            />
            {option}
          </label>
        ))}
      </div>
    </div>
  );
}
