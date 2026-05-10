/**
 * TagInput component — allows adding/removing tags with keyboard support.
 */
import { useState } from 'react';

export default function TagInput({ tags = [], onChange, placeholder = 'Type and press Enter...' }) {
  const [input, setInput] = useState('');

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && input.trim()) {
      e.preventDefault();
      if (!tags.includes(input.trim())) {
        onChange([...tags, input.trim()]);
      }
      setInput('');
    } else if (e.key === 'Backspace' && !input && tags.length > 0) {
      onChange(tags.slice(0, -1));
    }
  };

  const removeTag = (index) => {
    onChange(tags.filter((_, i) => i !== index));
  };

  return (
    <div className="tag-input-container" onClick={(e) => e.currentTarget.querySelector('input')?.focus()}>
      {tags.map((tag, i) => (
        <span key={`${tag}-${i}`} className="tag">
          {tag}
          <button type="button" onClick={() => removeTag(i)} aria-label={`Remove ${tag}`}>
            ×
          </button>
        </span>
      ))}
      <input
        className="tag-input"
        type="text"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={tags.length === 0 ? placeholder : ''}
      />
    </div>
  );
}
