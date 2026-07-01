import { useState, useEffect, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import Layout from '../components/Layout';
import Breadcrumb from '../components/Breadcrumb';
import UploadBox from '../components/UploadBox';
import FolderCard from '../components/FolderCard';
import FileCard from '../components/FileCard';
import FileTable from '../components/FileTable';
import { SortDropdown } from '../components/SortDropdown';
import EmptyState from '../components/EmptyState';
import LoadingSkeleton from '../components/LoadingSkeleton';
import NewFolderModal from '../components/NewFolderModal';
import RenameModal from '../components/RenameModal';
import DeleteConfirmModal from '../components/DeleteConfirmModal';
import MoveFileModal from '../components/MoveFileModal';
import PreviewModal from '../components/PreviewModal';
import { listFiles, renameFile, moveFile, deleteFile } from '../api/fileApi';
import { listFolders, createFolder, renameFolder, deleteFolder } from '../api/folderApi';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';
import useDebounce from '../hooks/useDebounce';
import api from '../api/axios';
import { extractErrorMessage } from '../utils/formatters';

export default function FolderView() {
  const { id: folderId } = useParams(); // undefined when on /dashboard (root)
  const { user } = useAuth();
  const { showToast } = useToast();

  const [folders, setFolders] = useState([]);
  const [files, setFiles] = useState([]);
  const [breadcrumb, setBreadcrumb] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 400);
  const [sortBy, setSortBy] = useState('uploaded_at');
  const [order, setOrder] = useState('desc');
  const [view, setView] = useState('grid'); // grid | table

  // Modal state
  const [newFolderOpen, setNewFolderOpen] = useState(false);
  const [renameTarget, setRenameTarget] = useState(null); // { type: 'file'|'folder', item }
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [moveTarget, setMoveTarget] = useState(null);
  const [previewFile, setPreviewFile] = useState(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const fileParams = { sortBy, order };
      const folderParams = {};
      if (debouncedSearch) {
        fileParams.search = debouncedSearch;
      } else if (folderId) {
        fileParams.folder_id = folderId;
        folderParams.parent_folder_id = folderId;
      }

      const [filesRes, foldersRes] = await Promise.all([
        listFiles(fileParams),
        listFolders(folderParams),
      ]);

      setFiles(filesRes.data.files);
      setFolders(debouncedSearch ? [] : foldersRes.data.folders);
      setBreadcrumb(foldersRes.data.breadcrumb || []);
    } catch (err) {
      showToast(extractErrorMessage(err, 'Failed to load files.'), 'error');
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [folderId, debouncedSearch, sortBy, order]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // --- Folder actions ---
  const handleCreateFolder = async (name) => {
    try {
      await createFolder({ name, parent_folder_id: folderId || null });
      showToast('Folder created.', 'success');
      setNewFolderOpen(false);
      loadData();
    } catch (err) {
      showToast(extractErrorMessage(err, 'Could not create folder.'), 'error');
    }
  };

  const handleFolderRenameConfirm = async (newName) => {
    try {
      await renameFolder(renameTarget.item.id, newName);
      showToast('Folder renamed.', 'success');
      setRenameTarget(null);
      loadData();
    } catch (err) {
      showToast(extractErrorMessage(err, 'Could not rename folder.'), 'error');
    }
  };

  // --- File actions ---
  const handleFileMenuAction = (action, file) => {
    if (action === 'rename') setRenameTarget({ type: 'file', item: file });
    if (action === 'delete') setDeleteTarget({ type: 'file', item: file });
    if (action === 'move') setMoveTarget(file);
    if (action === 'download') handleDownload(file);
  };

  const handleDownload = async (file) => {
    try {
      const res = await api.get(`/files/${file.id}/download`, { responseType: 'blob' });
      const url = URL.createObjectURL(res.data);
      const a = document.createElement('a');
      a.href = url;
      a.download = file.original_filename;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      showToast(extractErrorMessage(err, 'Download failed.'), 'error');
    }
  };

  const handleFileRenameConfirm = async (newName) => {
    try {
      await renameFile(renameTarget.item.id, newName);
      showToast('File renamed.', 'success');
      setRenameTarget(null);
      loadData();
    } catch (err) {
      showToast(extractErrorMessage(err, 'Could not rename file.'), 'error');
    }
  };

  const handleMoveConfirm = async (destFolderId) => {
    try {
      await moveFile(moveTarget.id, destFolderId);
      showToast('File moved.', 'success');
      setMoveTarget(null);
      loadData();
    } catch (err) {
      showToast(extractErrorMessage(err, 'Could not move file.'), 'error');
    }
  };

  const handleDeleteConfirm = async () => {
    try {
      if (deleteTarget.type === 'file') {
        await deleteFile(deleteTarget.item.id);
        showToast('File deleted.', 'success');
      } else {
        await deleteFolder(deleteTarget.item.id);
        showToast('Folder deleted.', 'success');
      }
      setDeleteTarget(null);
      loadData();
    } catch (err) {
      showToast(extractErrorMessage(err, 'Delete failed.'), 'error');
    }
  };

  const canManageFile = (file) => user?.role === 'admin' || file.owner_id === user?.id;
  const canManageFolder = (folder) => user?.role === 'admin' || folder.owner_id === user?.id;

  const isEmpty = !loading && folders.length === 0 && files.length === 0;

  return (
    <Layout search={search} onSearchChange={setSearch}>
      {!debouncedSearch && <Breadcrumb trail={breadcrumb} />}

      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <h1 className="text-xl font-bold text-gray-800">
          {debouncedSearch ? `Search results for "${debouncedSearch}"` : breadcrumb.length ? breadcrumb[breadcrumb.length - 1].name : 'My Files'}
        </h1>
        <div className="flex items-center gap-2 flex-wrap">
          <SortDropdown sortBy={sortBy} order={order} onChange={(s, o) => { setSortBy(s); setOrder(o); }} />
          <button
            className="btn-secondary text-sm"
            onClick={() => setView(view === 'grid' ? 'table' : 'grid')}
          >
            {view === 'grid' ? '☰ Table view' : '▦ Grid view'}
          </button>
          {!debouncedSearch && (
            <button className="btn-secondary text-sm" onClick={() => setNewFolderOpen(true)}>
              + New folder
            </button>
          )}
        </div>
      </div>

      {!debouncedSearch && (
        <div className="mb-6">
          <UploadBox folderId={folderId} onUploaded={loadData} />
        </div>
      )}

      {loading ? (
        <LoadingSkeleton />
      ) : isEmpty ? (
        <EmptyState
          title={debouncedSearch ? 'No files match your search.' : 'This folder is empty.'}
          subtitle={debouncedSearch ? 'Try a different filename.' : 'Upload a file or create a folder to get started.'}
        />
      ) : view === 'grid' ? (
        <div className="flex flex-col gap-6">
          {folders.length > 0 && (
            <div>
              <h2 className="text-sm font-semibold text-gray-500 mb-2">Folders</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
                {folders.map((folder) => (
                  <FolderCard
                    key={folder.id}
                    folder={folder}
                    canManage={canManageFolder(folder)}
                    onRename={(f) => setRenameTarget({ type: 'folder', item: f })}
                    onDelete={(f) => setDeleteTarget({ type: 'folder', item: f })}
                  />
                ))}
              </div>
            </div>
          )}
          {files.length > 0 && (
            <div>
              <h2 className="text-sm font-semibold text-gray-500 mb-2">Files</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
                {files.map((file) => (
                  <FileCard
                    key={file.id}
                    file={file}
                    canManage={canManageFile(file)}
                    onClick={setPreviewFile}
                    onMenuAction={handleFileMenuAction}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <FileTable
          files={files}
          onClick={setPreviewFile}
          onMenuAction={handleFileMenuAction}
          canManage={true}
        />
      )}

      {/* Modals */}
      <NewFolderModal
        open={newFolderOpen}
        onClose={() => setNewFolderOpen(false)}
        onConfirm={handleCreateFolder}
      />

      <RenameModal
        open={!!renameTarget}
        onClose={() => setRenameTarget(null)}
        initialName={renameTarget?.type === 'file' ? renameTarget?.item?.original_filename : renameTarget?.item?.name}
        label={renameTarget?.type === 'folder' ? 'Folder' : 'File'}
        onConfirm={renameTarget?.type === 'folder' ? handleFolderRenameConfirm : handleFileRenameConfirm}
      />

      <DeleteConfirmModal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        itemName={deleteTarget?.type === 'file' ? deleteTarget?.item?.original_filename : deleteTarget?.item?.name}
        itemType={deleteTarget?.type}
        onConfirm={handleDeleteConfirm}
      />

      <MoveFileModal
        open={!!moveTarget}
        onClose={() => setMoveTarget(null)}
        onConfirm={handleMoveConfirm}
      />

      <PreviewModal open={!!previewFile} onClose={() => setPreviewFile(null)} file={previewFile} />
    </Layout>
  );
}
