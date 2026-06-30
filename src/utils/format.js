// Time formatting + small helpers. All defensive against bad input.

export function clampSeconds(value) {
  const n = Number(value);
  if (!Number.isFinite(n) || n < 0) return 0;
  // Cap at 24 hours.
  return Math.min(Math.floor(n), 24 * 60 * 60);
}

// 90 -> "01:30", 3661 -> "1:01:01"
export function formatTime(totalSeconds) {
  const s = clampSeconds(totalSeconds);
  const hours = Math.floor(s / 3600);
  const minutes = Math.floor((s % 3600) / 60);
  const seconds = s % 60;
  const pad = (v) => String(v).padStart(2, '0');
  if (hours > 0) {
    return `${hours}:${pad(minutes)}:${pad(seconds)}`;
  }
  return `${pad(minutes)}:${pad(seconds)}`;
}

// Short human label, e.g. "3 min", "1 h 5 min", "45 sec"
export function formatDurationLabel(totalSeconds) {
  const s = clampSeconds(totalSeconds);
  if (s === 0) return '0 sec';
  const hours = Math.floor(s / 3600);
  const minutes = Math.floor((s % 3600) / 60);
  const seconds = s % 60;
  const parts = [];
  if (hours > 0) parts.push(`${hours} h`);
  if (minutes > 0) parts.push(`${minutes} min`);
  if (seconds > 0 && hours === 0) parts.push(`${seconds} sec`);
  return parts.join(' ');
}

// Friendly relative time for history, e.g. "Just now", "2h ago", "Jun 28"
export function formatWhen(isoString) {
  if (!isoString) return '';
  const then = new Date(isoString).getTime();
  if (!Number.isFinite(then)) return '';
  const diff = Date.now() - then;
  const min = Math.floor(diff / 60000);
  if (min < 1) return 'Just now';
  if (min < 60) return `${min}m ago`;
  const hrs = Math.floor(min / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const d = new Date(then);
  const months = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
  ];
  return `${months[d.getMonth()]} ${d.getDate()}`;
}

export function makeId(prefix = 'id') {
  return `${prefix}_${Date.now().toString(36)}_${Math.random()
    .toString(36)
    .slice(2, 8)}`;
}
