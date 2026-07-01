import { useState, useEffect } from 'react';
import Modal from './Modal';

export default function RenameModal({ open, onClose, initialName, onConfirm, label = 'Name' }) {
  const [name, setName] = useState(initialName || '');

  useEffect(() => {
    setName(initialName || '');
  }, [initialName, open]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    onConfirm(name.trim());
  };

  return (
    <Modal open={open} onClose={onClose} title={`Rename ${label}`}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <input
          autoFocus
          className="input-field"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder={`Enter new ${label.toLowerCase()} name`}
        />
        <div className="flex justify-end gap-2">
          <button type="button" className="btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn-primary">
            Save
          </button>
        </div>
      </form>
    </Modal>
  );
}
