import { useEffect, useState } from 'react';
import Modal from './Modal';
import api from '../api/axios';
import { getFileIcon, getExtensionLabel, formatBytes, formatDate } from '../utils/formatters';

export default function PreviewModal({ open, onClose, file }) {
  const [blobUrl, setBlobUrl] = useState(null);
  const [loading, setLoading] = useState(false);

  const isImage = file?.file_type === 'image/jpeg' || file?.file_type === 'image/png';
  const isPdf = file?.file_type === 'application/pdf';

  useEffect(() => {
    if (!open || !file || !(isImage || isPdf)) {
      setBlobUrl(null);
      return;
    }
    setLoading(true);
    api
      .get(`/files/${file.id}/download`, { responseType: 'blob' })
      .then((res) => {
        const url = URL.createObjectURL(res.data);
        setBlobUrl(url);
      })
      .finally(() => setLoading(false));

    return () => {
      if (blobUrl) URL.revokeObjectURL(blobUrl);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, file]);

  const handleDownload = async () => {
    const res = await api.get(`/files/${file.id}/download`, { responseType: 'blob' });
    const url = URL.createObjectURL(res.data);
    const a = document.createElement('a');
    a.href = url;
    a.download = file.original_filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!file) return null;

  return (
    <Modal open={open} onClose={onClose} title={file.original_filename} maxWidth="max-w-2xl">
      <div className="flex flex-col gap-4">
        <div className="bg-gray-50 rounded-lg flex items-center justify-center min-h-[300px] overflow-hidden">
          {loading ? (
            <p className="text-sm text-gray-400">Loading preview...</p>
          ) : isImage && blobUrl ? (
            <img src={blobUrl} alt={file.original_filename} className="max-h-[400px] object-contain" />
          ) : isPdf && blobUrl ? (
            <iframe title={file.original_filename} src={blobUrl} className="w-full h-[400px]" />
          ) : (
            <div className="text-6xl">{getFileIcon(file.file_type)}</div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2 text-sm text-gray-600">
          <div>
            <span className="text-gray-400">Type: </span>
            {getExtensionLabel(file.file_type)}
          </div>
          <div>
            <span className="text-gray-400">Size: </span>
            {formatBytes(file.file_size)}
          </div>
          <div className="col-span-2">
            <span className="text-gray-400">Uploaded: </span>
            {formatDate(file.uploaded_at)}
          </div>
        </div>

        <button onClick={handleDownload} className="btn-primary text-center">
          ⬇ Download
        </button>
      </div>
    </Modal>
  );
}
