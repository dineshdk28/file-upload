import { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { uploadFiles } from '../api/fileApi';
import { useToast } from '../context/ToastContext';
import ProgressBar from './ProgressBar';
import { extractErrorMessage } from '../utils/formatters';

const ALLOWED_TYPES = [
  'image/jpeg',
  'image/png',
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
];
const MAX_SIZE = 10 * 1024 * 1024; // 10MB

export default function UploadBox({ folderId, onUploaded }) {
  const { showToast } = useToast();
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [activeFileName, setActiveFileName] = useState('');

  const onDrop = useCallback(
    async (acceptedFiles, rejectedFiles) => {
      if (rejectedFiles?.length) {
        rejectedFiles.forEach((r) => {
          const reason = r.errors?.[0]?.code === 'file-too-large'
            ? `${r.file.name} exceeds the 10MB limit.`
            : `${r.file.name} has an unsupported file type.`;
          showToast(reason, 'error');
        });
      }
      if (!acceptedFiles?.length) return;

      const formData = new FormData();
      acceptedFiles.forEach((f) => formData.append('files', f));
      if (folderId) formData.append('folder_id', folderId);

      setUploading(true);
      setProgress(0);
      setActiveFileName(
        acceptedFiles.length === 1 ? acceptedFiles[0].name : `${acceptedFiles.length} files`
      );

      try {
        await uploadFiles(formData, (evt) => {
          const percent = Math.round((evt.loaded * 100) / evt.total);
          setProgress(percent);
        });
        showToast('File(s) uploaded successfully.', 'success');
        onUploaded?.();
      } catch (err) {
        showToast(extractErrorMessage(err, 'Upload failed. Please try again.'), 'error');
      } finally {
        setUploading(false);
        setProgress(0);
        setActiveFileName('');
      }
    },
    [folderId, onUploaded, showToast]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    maxSize: MAX_SIZE,
    accept: ALLOWED_TYPES.reduce((acc, type) => ({ ...acc, [type]: [] }), {}),
  });

  return (
    <div
      {...getRootProps()}
      className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors ${
        isDragActive ? 'border-brand-500 bg-brand-50' : 'border-gray-300 bg-white hover:bg-gray-50'
      }`}
    >
      <input {...getInputProps()} />
      {uploading ? (
        <div className="max-w-sm mx-auto">
          <ProgressBar percent={progress} label={`Uploading ${activeFileName}...`} />
        </div>
      ) : (
        <>
          <div className="text-4xl mb-2">📤</div>
          <p className="font-medium text-gray-700">
            Drag & drop files here, or <span className="text-brand-600">browse</span>
          </p>
          <p className="text-xs text-gray-400 mt-1">
            JPG, PNG, PDF, DOCX, XLSX — max 10MB per file
          </p>
        </>
      )}
    </div>
  );
}
