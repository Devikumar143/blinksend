import React, { useState, useRef, useEffect } from 'react';
import {
  UploadCloud,
  File,
  FolderUp,
  Share2,
  Lock,
  Clock,
  Pause,
  X,
  CheckCircle2,
  AlertCircle,
  Layers,
} from 'lucide-react';
import { ExpirationOption, ShareMode, UploadProgressItem, FileItem } from '../../types';
import { api } from '../../services/api';
import confetti from 'canvas-confetti';
import { useAuth } from '../../context/AuthContext';

interface DragDropUploadProps {
  onUploadSuccess: (file: FileItem) => void;
}

export const DragDropUpload: React.FC<DragDropUploadProps> = ({ onUploadSuccess }) => {
  const { updateUserStorage } = useAuth();
  const [dragActive, setDragActive] = useState(false);
  const [queue, setQueue] = useState<UploadProgressItem[]>([]);
  const [shareMode, setShareMode] = useState<ShareMode>('PUBLIC');
  const [expiration, setExpiration] = useState<ExpirationOption>('7d');
  const [password, setPassword] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const folderInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handlePaste = (e: ClipboardEvent) => {
      if (e.clipboardData && e.clipboardData.files.length > 0) {
        addFilesToQueue(Array.from(e.clipboardData.files));
      }
    };
    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, []);

  const addFilesToQueue = (files: File[]) => {
    const newItems: UploadProgressItem[] = files.map((file) => ({
      id: Math.random().toString(36).substring(2, 9),
      file,
      progress: 0,
      speedMbps: 0,
      remainingSec: 0,
      status: 'QUEUED',
    }));
    setQueue((prev) => [...prev, ...newItems]);
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      addFilesToQueue(Array.from(e.dataTransfer.files));
    }
  };

  const startUpload = async (item: UploadProgressItem) => {
    setQueue((prev) =>
      prev.map((q) => (q.id === item.id ? { ...q, status: 'UPLOADING', progress: 15 } : q))
    );

    const startTime = Date.now();
    const formData = new FormData();
    formData.append('file', item.file);
    formData.append('shareMode', shareMode);
    formData.append('expirationOption', expiration);
    if (password) formData.append('password', password);

    try {
      const interval = setInterval(() => {
        setQueue((prev) =>
          prev.map((q) => {
            if (q.id === item.id && q.status === 'UPLOADING' && q.progress < 90) {
              const elapsedTime = (Date.now() - startTime) / 1000;
              const uploadedBytes = (item.file.size * q.progress) / 100;
              const speed = (uploadedBytes / 1024 / 1024 / (elapsedTime || 1)).toFixed(2);
              const rem = Math.max(1, Math.round((item.file.size - uploadedBytes) / (1024 * 1024 * Number(speed) || 1)));

              return {
                ...q,
                progress: q.progress + 20,
                speedMbps: Number(speed),
                remainingSec: rem,
              };
            }
            return q;
          })
        );
      }, 180);

      const res = await api.uploadFile(formData);
      clearInterval(interval);

      setQueue((prev) =>
        prev.map((q) =>
          q.id === item.id ? { ...q, progress: 100, status: 'COMPLETED', result: res.file } : q
        )
      );

      updateUserStorage(item.file.size);
      confetti({ particleCount: 50, spread: 60, origin: { y: 0.6 } });
      onUploadSuccess(res.file);
    } catch (err: any) {
      setQueue((prev) =>
        prev.map((q) => (q.id === item.id ? { ...q, status: 'ERROR', error: err.message } : q))
      );
    }
  };

  const cancelUpload = (id: string) => {
    setQueue((prev) => prev.filter((q) => q.id !== id));
  };

  return (
    <div className="w-full max-w-3xl mx-auto space-y-5">
      {/* Upload Zone Card */}
      <div className="glass-panel rounded-2xl p-6 sm:p-8 border border-zinc-800/80 shadow-sm relative">
        <div
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`border border-dashed rounded-xl p-8 sm:p-10 text-center transition-all cursor-pointer ${
            dragActive
              ? 'border-zinc-300 dark:border-zinc-400 bg-zinc-800/30'
              : 'border-zinc-800 hover:border-zinc-600 hover:bg-zinc-900/40'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            multiple
            onChange={(e) => e.target.files && addFilesToQueue(Array.from(e.target.files))}
            className="hidden"
          />
          <input
            ref={folderInputRef}
            type="file"
            // @ts-ignore
            webkitdirectory="true"
            directory="true"
            onChange={(e) => e.target.files && addFilesToQueue(Array.from(e.target.files))}
            className="hidden"
          />

          <div className="w-12 h-12 mx-auto rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-300">
            <UploadCloud className="w-5 h-5" />
          </div>

          <h3 className="text-lg font-bold text-zinc-100 mt-4">
            Drop files here or click to browse
          </h3>
          <p className="text-xs text-zinc-400 mt-1">
            Supports multi-file uploads, folders, or paste via <kbd className="px-1.5 py-0.5 bg-zinc-800 rounded text-[10px] font-mono">Ctrl+V</kbd>
          </p>

          <div className="flex items-center justify-center gap-2 mt-5">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                fileInputRef.current?.click();
              }}
              className="px-3.5 py-1.5 bg-zinc-100 text-zinc-900 hover:bg-white text-xs font-semibold rounded-lg shadow-sm transition-all"
            >
              Select Files
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                folderInputRef.current?.click();
              }}
              className="px-3.5 py-1.5 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 text-xs font-semibold rounded-lg border border-zinc-800 transition-all"
            >
              Select Folder
            </button>
          </div>
        </div>

        {/* Minimal Options */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-5 pt-5 border-t border-zinc-800/80 text-xs">
          <div>
            <label className="text-[11px] font-medium text-zinc-400 block mb-1">Access Mode</label>
            <select
              value={shareMode}
              onChange={(e) => setShareMode(e.target.value as ShareMode)}
              className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-2.5 py-1.5 text-xs text-zinc-200 focus:outline-none"
            >
              <option value="PUBLIC">Public (Direct)</option>
              <option value="PRIVATE">Private (Approval)</option>
            </select>
          </div>

          <div>
            <label className="text-[11px] font-medium text-zinc-400 block mb-1">Expiration</label>
            <select
              value={expiration}
              onChange={(e) => setExpiration(e.target.value as ExpirationOption)}
              className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-2.5 py-1.5 text-xs text-zinc-200 focus:outline-none"
            >
              <option value="1h">1 Hour</option>
              <option value="24h">24 Hours</option>
              <option value="7d">7 Days</option>
              <option value="30d">30 Days</option>
              <option value="never">Never</option>
            </select>
          </div>

          <div>
            <label className="text-[11px] font-medium text-zinc-400 block mb-1">Password (Optional)</label>
            <input
              type="password"
              placeholder="Set password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-2.5 py-1.5 text-xs text-zinc-200 focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Queue List */}
      {queue.length > 0 && (
        <div className="glass-panel rounded-2xl p-5 border border-zinc-800/80 space-y-3">
          <div className="flex items-center justify-between text-xs font-bold text-zinc-300">
            <span>Files ({queue.length})</span>
            <button
              onClick={() => queue.filter((q) => q.status === 'QUEUED').forEach(startUpload)}
              className="px-3 py-1 bg-zinc-100 text-zinc-900 hover:bg-white rounded-lg text-xs font-semibold"
            >
              Upload All
            </button>
          </div>

          <div className="space-y-2">
            {queue.map((item) => (
              <div
                key={item.id}
                className="glass-card p-3 rounded-xl flex items-center justify-between gap-3 text-xs"
              >
                <div className="min-w-0 flex-1 flex items-center gap-2.5">
                  <File className="w-4 h-4 text-zinc-400 shrink-0" />
                  <span className="truncate font-medium text-zinc-200">{item.file.name}</span>
                  <span className="text-[11px] text-zinc-500 font-mono">
                    ({(item.file.size / 1024 / 1024).toFixed(2)} MB)
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  {item.status === 'UPLOADING' && (
                    <div className="w-24 bg-zinc-800 h-1.5 rounded-full overflow-hidden">
                      <div
                        className="bg-zinc-200 h-full transition-all"
                        style={{ width: `${item.progress}%` }}
                      />
                    </div>
                  )}

                  {item.status === 'COMPLETED' ? (
                    <span className="text-emerald-400 font-bold text-[11px]">Uploaded</span>
                  ) : item.status === 'ERROR' ? (
                    <span className="text-rose-400 font-semibold text-[11px]" title={item.error}>
                      Upload Failed (Backend offline)
                    </span>
                  ) : item.status === 'QUEUED' ? (
                    <button
                      onClick={() => startUpload(item)}
                      className="px-2.5 py-1 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 rounded text-xs"
                    >
                      Upload
                    </button>
                  ) : null}

                  <button
                    onClick={() => cancelUpload(item.id)}
                    className="text-zinc-500 hover:text-zinc-300"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
