export function formatBytes(bytes) {
  if (bytes === 0 || bytes === null || bytes === undefined) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return `${(bytes / Math.pow(1024, i)).toFixed(i === 0 ? 0 : 1)} ${units[i]}`;
}

export function formatDate(dateString) {
  if (!dateString) return '—';
  const date = new Date(dateString);
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function getFileIcon(fileType) {
  if (fileType?.includes('pdf')) return '📄';
  if (fileType?.includes('image')) return '🖼️';
  if (fileType?.includes('word') || fileType?.includes('document')) return '📝';
  if (fileType?.includes('sheet') || fileType?.includes('excel')) return '📊';
  return '📁';
}

export function getExtensionLabel(fileType) {
  if (fileType?.includes('pdf')) return 'PDF';
  if (fileType === 'image/jpeg') return 'JPG';
  if (fileType === 'image/png') return 'PNG';
  if (fileType?.includes('wordprocessingml')) return 'DOCX';
  if (fileType?.includes('spreadsheetml')) return 'XLSX';
  return 'FILE';
}

export function extractErrorMessage(err, fallback = 'Something went wrong. Please try again.') {
  return err?.response?.data?.message || fallback;
}
