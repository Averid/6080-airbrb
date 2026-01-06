export const theme = {
  color: {
    primary: '#4a90e2',
    danger: '#e74c3c',
    border: '#ddd',
    text: '#222',
    muted: '#888',
    bg: '#fff',
  },
  radius: 8,
  spacing: (n) => `${n * 8}px`,
  button: {
    base: {
      padding: '8px 12px',
      borderRadius: 6,
      border: '1px solid #ddd',
      background: '#fff',
      cursor: 'pointer',
    },
    primary: {
      background: '#4a90e2',
      color: '#fff',
      border: '1px solid #4a90e2',
    },
  },
};

export function btn(kind = 'base') {
  const base = theme.button.base;
  const variant = theme.button[kind] || {};
  return { ...base, ...variant };
}






