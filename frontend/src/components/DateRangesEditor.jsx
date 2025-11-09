import { useState } from 'react';

export default function DateRangesEditor({ value = [], onChange }) {
  const [draft, setDraft] = useState({ start: '', end: '' });

  function addRange() {
    if (!draft.start || !draft.end) return;
    const start = new Date(draft.start);
    const end = new Date(draft.end);
    if (isNaN(start) || isNaN(end) || start > end) return;
    const next = [...value, { start: draft.start, end: draft.end }];
    onChange(next);
    setDraft({ start: '', end: '' });
  }

  function removeRange(idx) {
    const next = value.filter((_, i) => i !== idx);
    onChange(next);
  }

  return (
    <div style={{ display: 'grid', gap: 8 }}>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
        <input type="date" aria-label="Availability start" value={draft.start} onChange={(e) => setDraft({ ...draft, start: e.target.value })} />
        <input type="date" aria-label="Availability end" value={draft.end} onChange={(e) => setDraft({ ...draft, end: e.target.value })} />
        <button type="button" onClick={addRange}>Add range</button>
      </div>
      <ul>
        {value.map((r, i) => (
          <li key={`${r.start}-${r.end}-${i}`} style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <span>{r.start} → {r.end}</span>
            <button type="button" onClick={() => removeRange(i)} aria-label={`Remove range ${i}`}>Remove</button>
          </li>
        ))}
      </ul>
    </div>
  );
}






