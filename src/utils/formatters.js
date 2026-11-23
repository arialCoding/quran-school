export function formatPercentage(value) {
  const numeric = Number(value);
  if (Number.isNaN(numeric)) return '0%';
  return `${Math.round(numeric)}%`;
}

export function formatCount(value) {
  const numeric = Number(value);
  if (Number.isNaN(numeric)) return '0';
  return numeric.toLocaleString('en-US');
}

export function getInitials(name = '') {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'م';
  if (parts.length === 1) return parts[0].slice(0, 2);
  return `${parts[0][0]}.${parts[parts.length - 1][0]}`;
}
