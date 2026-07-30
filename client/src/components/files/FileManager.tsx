import React, { useState, useEffect } from 'react';
import {
  Search,
  Filter,
  Pin,
  Star,
  MoreVertical,
  QrCode,
  Download,
  Trash2,
  Edit2,
  Lock,
  Clock,
  Share2,
  Eye,
  FileText,
  FileArchive,
  Sparkles,
} from 'lucide-react';
import { FileItem, ExpirationOption } from '../../types';
import { api } from '../../services/api';
import { QRCustomizerModal } from '../qr/QRCustomizerModal';

export const FileManager: React.FC = () => {
  const [files, setFiles] = useState<FileItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'pinned' | 'favorite'>('all');
  const [selectedFileForQR, setSelectedFileForQR] = useState<FileItem | null>(null);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [newName, setNewName] = useState('');

  useEffect(() => {
    fetchFiles();
  }, []);

  const fetchFiles = async () => {
    try {
      const res = await api.getMyFiles();
      setFiles(res.files || []);
    } catch (err) {
      console.error(err);
    }
  };

  const togglePin = async (file: FileItem) => {
    try {
      const res = await api.updateFile(file.id, { isPinned: !file.isPinned });
      setFiles((prev) => prev.map((f) => (f.id === file.id ? res.file : f)));
    } catch (err) {
      console.error(err);
    }
  };

  const toggleFavorite = async (file: FileItem) => {
    try {
      const res = await api.updateFile(file.id, { isFavorite: !file.isFavorite });
      setFiles((prev) => prev.map((f) => (f.id === file.id ? res.file : f)));
    } catch (err) {
      console.error(err);
    }
  };

  const handleRename = async (id: string) => {
    if (!newName.trim()) return;
    try {
      const res = await api.updateFile(id, { originalName: newName });
      setFiles((prev) => prev.map((f) => (f.id === id ? res.file : f)));
      setRenamingId(null);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this file?')) return;
    try {
      await api.deleteFile(id);
      setFiles((prev) => prev.filter((f) => f.id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  const extendExpiration = async (id: string, option: ExpirationOption) => {
    try {
      const res = await api.updateFile(id, { expirationOption: option });
      setFiles((prev) => prev.map((f) => (f.id === id ? res.file : f)));
    } catch (err) {
      console.error(err);
    }
  };

  const filteredFiles = files.filter((f) => {
    const matchesSearch = f.originalName.toLowerCase().includes(searchQuery.toLowerCase());
    if (filterType === 'pinned') return matchesSearch && f.isPinned;
    if (filterType === 'favorite') return matchesSearch && f.isFavorite;
    return matchesSearch;
  });

  return (
    <div className="w-full max-w-6xl mx-auto space-y-6">
      {/* Search & Filter Header Bar */}
      <div className="glass-panel rounded-3xl p-4 sm:p-6 shadow-xl flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full sm:w-96">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Search files by name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-900/80 border border-slate-700/60 rounded-xl pl-10 pr-4 py-2 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          {[
            { id: 'all', label: 'All Files' },
            { id: 'pinned', label: 'Pinned' },
            { id: 'favorite', label: 'Favorites' },
          ].map((type) => (
            <button
              key={type.id}
              onClick={() => setFilterType(type.id as any)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                filterType === type.id
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'bg-slate-800/60 text-slate-400 hover:text-white'
              }`}
            >
              {type.label}
            </button>
          ))}
        </div>
      </div>

      {/* Files Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredFiles.map((file) => (
          <div
            key={file.id}
            className="glass-card rounded-2xl p-5 shadow-lg relative group flex flex-col justify-between"
          >
            {/* Top Toolbar badges */}
            <div>
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-500/20">
                  {file.shareMode}
                </span>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => togglePin(file)}
                    className={`p-1.5 rounded-lg transition-colors ${
                      file.isPinned ? 'text-amber-400 bg-amber-500/10' : 'text-slate-500 hover:text-white'
                    }`}
                    title="Pin File"
                  >
                    <Pin className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => toggleFavorite(file)}
                    className={`p-1.5 rounded-lg transition-colors ${
                      file.isFavorite ? 'text-rose-400 bg-rose-500/10' : 'text-slate-500 hover:text-white'
                    }`}
                    title="Favorite File"
                  >
                    <Star className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* File Title & Icon */}
              <div className="flex items-start gap-3 mt-4">
                <div className="w-10 h-10 rounded-xl bg-slate-800 flex items-center justify-center text-indigo-400 shrink-0">
                  <FileText className="w-5 h-5" />
                </div>
                <div className="min-w-0 flex-1">
                  {renamingId === file.id ? (
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={newName}
                        onChange={(e) => setNewName(e.target.value)}
                        className="w-full bg-slate-900 border border-indigo-500 rounded px-2 py-0.5 text-xs text-white"
                      />
                      <button
                        onClick={() => handleRename(file.id)}
                        className="px-2 py-0.5 bg-indigo-600 text-white rounded text-xs"
                      >
                        Save
                      </button>
                    </div>
                  ) : (
                    <h4
                      className="text-sm font-bold text-slate-100 truncate cursor-pointer hover:text-indigo-400"
                      onClick={() => {
                        setRenamingId(file.id);
                        setNewName(file.originalName);
                      }}
                    >
                      {file.originalName}
                    </h4>
                  )}
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    {(file.size / 1024 / 1024).toFixed(2)} MB • {file.scansCount} scans • {file.downloadsCount} downloads
                  </p>
                </div>
              </div>
            </div>

            {/* Bottom Actions Footer */}
            <div className="mt-6 pt-4 border-t border-slate-800/80 flex items-center justify-between gap-2">
              <button
                onClick={() => setSelectedFileForQR(file)}
                className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 bg-indigo-600/20 hover:bg-indigo-600 text-indigo-300 hover:text-white rounded-xl text-xs font-bold transition-all border border-indigo-500/30"
              >
                <QrCode className="w-4 h-4" />
                <span>QR Code</span>
              </button>

              <a
                href={`/api/files/download/${file.shareId}`}
                target="_blank"
                rel="noreferrer"
                className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-bold transition-all"
                title="Download Direct"
              >
                <Download className="w-4 h-4" />
              </a>

              <button
                onClick={() => handleDelete(file.id)}
                className="p-2 bg-slate-800 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 rounded-xl text-xs font-bold transition-all"
                title="Delete File"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* QR Code Modal Popup */}
      {selectedFileForQR && (
        <QRCustomizerModal
          file={selectedFileForQR}
          onClose={() => setSelectedFileForQR(null)}
        />
      )}
    </div>
  );
};
