export const getInteractionColor = (lastInteractionDate, status) => {
  if (status === 'Descartada') return 'var(--text-muted)';
  if (!lastInteractionDate) return 'var(--text-muted)';

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const interactionDate = new Date(lastInteractionDate);
  // adjust to local timezone if needed, or assume it's YYYY-MM-DD
  interactionDate.setHours(0, 0, 0, 0);
  // account for timezone offset if dealing with UTC, but new Date('YYYY-MM-DD') creates UTC midnight
  // To avoid off-by-one day bugs with new Date('YYYY-MM-DD')
  const interactionDateLocal = new Date(interactionDate.getTime() + interactionDate.getTimezoneOffset() * 60000);

  const diffTime = today - interactionDateLocal;
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays <= 3) return 'var(--status-offer)'; // green
  if (diffDays <= 6) return 'var(--status-tech)'; // yellow
  return 'var(--status-discarded)'; // red
};

export const formatDate = (dateString) => {
  if (!dateString) return 'N/A';
  const parts = dateString.split('-');
  if (parts.length === 3) {
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  }
  return dateString;
};
