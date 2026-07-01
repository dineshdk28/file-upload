import { useEffect, useState } from 'react';
import Modal from './Modal';
import { listFolders } from '../api/folderApi';

export default function MoveFileModal({ open, onClose, onConfirm }) {
  const [folders, setFolders] = useState([]);
  const [selected, setSelected] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open) return;
    setLoading(true);
    // Lists root-level folders for simplicity; nested folders can be navigated into normally.
    listFolders({})
      .then((res) => setFolders(res.data.folders))
      .finally(() => setLoading(false));
  }, [open]);

  return (
    <Modal open={open} onClose={onClose} title="Move file">
      <div className="flex flex-col gap-4">
        <p className="text-sm text-gray-600">Select a destination folder:</p>
        {loading ? (
          <p className="text-sm text-gray-400">Loading folders...</p>
        ) : (
          <select
            className="input-field"
            value={selected}
            onChange={(e) => setSelected(e.target.value)}
          >
            <option value="">My Files (root)</option>
            {folders.map((f) => (
              <option key={f.id} value={f.id}>
                {f.name}
              </option>
            ))}
          </select>
        )}
        <div className="flex justify-end gap-2">
          <button className="btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button className="btn-primary" onClick={() => onConfirm(selected || null)}>
            Move
          </button>
        </div>
      </div>
    </Modal>
  );
}
