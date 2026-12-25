export function formatDateTime(value) {
  if (!value) return 'Not available';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Invalid date';
  return date.toLocaleString('en-PK', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatDate(value) {
  if (!value) return 'Not available';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Invalid date';
  return date.toLocaleDateString('en-PK', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function formatCurrencyPKR(amount) {
  if (amount === null || amount === undefined || Number.isNaN(Number(amount))) {
    return 'Not set';
  }
  return `PKR ${Number(amount).toLocaleString('en-PK')}`;
}

export function getDisplayName(user) {
  if (!user) return 'User';
  return user.fullName || user.full_name || user.name || user.email || 'User';
}

export function getInitials(name) {
  const cleaned = String(name || '').trim();
  if (!cleaned) return 'U';
  const parts = cleaned.split(/\s+/).slice(0, 2);
  return parts.map((p) => p[0].toUpperCase()).join('');
}
