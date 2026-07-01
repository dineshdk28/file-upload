import Modal from './Modal';

export default function DeleteConfirmModal({ open, onClose, itemName, onConfirm, itemType = 'file' }) {
  return (
    <Modal open={open} onClose={onClose} title={`Delete ${itemType}`}>
      <p className="text-sm text-gray-600 mb-5">
        Are you sure you want to delete <span className="font-medium text-gray-800">"{itemName}"</span>?
        {itemType === 'folder' && ' All files and subfolders inside it will also be deleted.'} This
        action cannot be undone.
      </p>
      <div className="flex justify-end gap-2">
        <button className="btn-secondary" onClick={onClose}>
          Cancel
        </button>
        <button className="btn-danger" onClick={onConfirm}>
          Delete
        </button>
      </div>
    </Modal>
  );
}
