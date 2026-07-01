import { useState } from 'react';
import Modal from './Modal';

export default function NewFolderModal({ open, onClose, onConfirm }) {
  const [name, setName] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    onConfirm(name.trim());
    setName('');
  };

  return (
    <Modal open={open} onClose={onClose} title="New folder">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <input
          autoFocus
          className="input-field"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Folder name"
        />
        <div className="flex justify-end gap-2">
          <button type="button" className="btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn-primary">
            Create
          </button>
        </div>
      </form>
    </Modal>
  );
}
