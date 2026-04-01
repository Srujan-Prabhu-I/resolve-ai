// Shared in-memory complaint stats store
// This module is imported by both the chat API and the stats API

let complaintStats: Record<string, number> = {};

export function getComplaintStats(): Record<string, number> {
  return { ...complaintStats };
}

export function updateComplaintStats(category: string) {
  const normalized = category.trim();
  if (!normalized) return;
  complaintStats[normalized] = (complaintStats[normalized] || 0) + 1;
}

export function resetComplaintStats() {
  complaintStats = {};
}
