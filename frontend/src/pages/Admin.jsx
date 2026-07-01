import { useState, useEffect, useCallback } from 'react';
import Layout from '../components/Layout';
import FileTable from '../components/FileTable';
import LoadingSkeleton from '../components/LoadingSkeleton';
import EmptyState from '../components/EmptyState';
import RenameModal from '../components/RenameModal';
import DeleteConfirmModal from '../components/DeleteConfirmModal';
import MoveFileModal from '../components/MoveFileModal';
import PreviewModal from '../components/PreviewModal';
import { SortDropdown } from '../components/SortDropdown';
import { listFiles, renameFile, moveFile, deleteFile } from '../api/fileApi';
import { useToast } from '../context/ToastContext';
import { extractErrorMessage, formatBytes } from '../utils/formatters';
import api from '../api/axios';
import useDebounce from '../hooks/useDebounce';

export default function Admin() {
  const { showToast } = useToast();

  const [files, setFiles]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch]   = useState('');
  const debouncedSearch       = useDebounce(search, 400);
  const [sortBy, setSortBy]   = useState('uploaded_at');
  const [order, setOrder]     = useState('desc');

  const [renameTarget, setRenameTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [moveTarget, setMoveTarget]     = useState(null);
  const [previewFile, setPreviewFile]   = useState(null);

  const loadFiles = useCallback(async () => {
    setLoading(true);
    try {
      const params = { sortBy, order, admin: true };
      if (debouncedSearch) params.search = debouncedSearch;
      const res = await listFiles(params);
      setFiles(res.data.files);
    } catch (err) {
      showToast(extractErrorMessage(err, 'Failed to load files.'), 'error');
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, sortBy, order, showToast]);

  useEffect(() => { loadFiles(); }, [loadFiles]);

  const handleMenuAction = (action, file) => {
    if (action === 'rename')   setRenameTarget(file);
    if (action === 'delete')   setDeleteTarget(file);
    if (action === 'move')     setMoveTarget(file);
    if (action === 'download') handleDownload(file);
  };

  const handleDownload = async (file) => {
    try {
      const res = await api.get(`/files/${file.id}/download`, { responseType: 'blob' });
      const url = URL.createObjectURL(res.data);
      const a = document.createElement('a');
      a.href = url; a.download = file.original_filename; a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      showToast(extractErrorMessage(err, 'Download failed.'), 'error');
    }
  };

  const handleRenameConfirm = async (newName) => {
    try {
      await renameFile(renameTarget.id, newName);
      showToast('File renamed.', 'success');
      setRenameTarget(null); loadFiles();
    } catch (err) {
      showToast(extractErrorMessage(err, 'Rename failed.'), 'error');
    }
  };

  const handleDeleteConfirm = async () => {
    try {
      await deleteFile(deleteTarget.id);
      showToast('File deleted.', 'success');
      setDeleteTarget(null); loadFiles();
    } catch (err) {
      showToast(extractErrorMessage(err, 'Delete failed.'), 'error');
    }
  };

  const handleMoveConfirm = async (destFolderId) => {
    try {
      await moveFile(moveTarget.id, destFolderId);
      showToast('File moved.', 'success');
      setMoveTarget(null); loadFiles();
    } catch (err) {
      showToast(extractErrorMessage(err, 'Move failed.'), 'error');
    }
  };

  // Summary stats
  const totalSize  = files.reduce((acc, f) => acc + (f.file_size || 0), 0);
  const totalFiles = files.length;

  return (
    <Layout search={search} onSearchChange={setSearch}>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800">🛡️ Admin Panel</h1>
        <p className="text-sm text-gray-500 mt-1">Manage all users' files and storage.</p>
      </div>

      {/* Stats bar */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-6">
        <div className="card p-4">
          <p className="text-xs text-gray-400 mb-1">Total Files</p>
          <p className="text-2xl font-bold text-gray-800">{totalFiles}</p>
        </div>
        <div className="card p-4">
          <p className="text-xs text-gray-400 mb-1">Total Storage Used</p>
          <p className="text-2xl font-bold text-gray-800">{formatBytes(totalSize)}</p>
        </div>
        <div className="card p-4 col-span-2 sm:col-span-1">
          <p className="text-xs text-gray-400 mb-1">Unique Owners</p>
          <p className="text-2xl font-bold text-gray-800">
            {new Set(files.map((f) => f.owner_id)).size}
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
        <h2 className="font-semibold text-gray-700">All Files</h2>
        <SortDropdown
          sortBy={sortBy}
          order={order}
          onChange={(s, o) => { setSortBy(s); setOrder(o); }}
        />
      </div>

      {loading ? (
        <LoadingSkeleton count={8} />
      ) : files.length === 0 ? (
        <EmptyState
          title={debouncedSearch ? 'No files match your search.' : 'No files uploaded yet.'}
        />
      ) : (
        <FileTable
          files={files}
          onClick={setPreviewFile}
          onMenuAction={handleMenuAction}
          canManage={true}
          showOwner={true}
        />
      )}

      <RenameModal
        open={!!renameTarget}
        onClose={() => setRenameTarget(null)}
        initialName={renameTarget?.original_filename}
        label="File"
        onConfirm={handleRenameConfirm}
      />
      <DeleteConfirmModal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        itemName={deleteTarget?.original_filename}
        itemType="file"
        onConfirm={handleDeleteConfirm}
      />
      <MoveFileModal
        open={!!moveTarget}
        onClose={() => setMoveTarget(null)}
        onConfirm={handleMoveConfirm}
      />
      <PreviewModal
        open={!!previewFile}
        onClose={() => setPreviewFile(null)}
        file={previewFile}
      />
    </Layout>
  );
}
