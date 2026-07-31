import React, { useEffect, useState } from 'react';
import {
  Download,
  ShieldAlert,
  Lock,
  FileCheck,
  QrCode,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';
import { FileItem } from '../../types';
import { api } from '../../services/api';
import { useSocketContext } from '../../context/SocketContext';

interface PublicFileViewProps {
  shareId: string;
}

export const PublicFileView: React.FC<PublicFileViewProps> = ({ shareId }) => {
  const { socket } = useSocketContext();
  const [file, setFile] = useState<FileItem | null>(null);
  const [hasPassword, setHasPassword] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [unlocked, setUnlocked] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [requestStatus, setRequestStatus] = useState<'IDLE' | 'PENDING' | 'APPROVED' | 'DENIED'>('IDLE');
  const [downloadStarted, setDownloadStarted] = useState(false);

  useEffect(() => {
    // 1. Fetch file info
    api
      .getFileByShareId(shareId)
      .then((res) => {
        setFile(res.file);
        setHasPassword(res.hasPassword);
        if (!res.hasPassword) setUnlocked(true);

        // 2. Send live scan telemetry notification to backend websocket
        socket.emit('join_share_room', shareId);
        socket.emit('notify_scan', {
          shareId,
          userAgent: navigator.userAgent,
        });

        // 3. INSTANT AUTOMATIC DOWNLOAD FOR PUBLIC MODE
        if (res.file.shareMode === 'PUBLIC' && !res.hasPassword) {
          setDownloadStarted(true);
          const downloadUrl = `/api/files/download/${shareId}`;
          setTimeout(() => {
            window.location.href = downloadUrl;
          }, 400);
        }
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));

    // Listen for Private Mode approval/denial
    socket.on('access_response', (data: { status: 'APPROVED' | 'DENIED' }) => {
      setRequestStatus(data.status);
      if (data.status === 'APPROVED') {
        setDownloadStarted(true);
        window.location.href = `/api/files/download/${shareId}`;
      }
    });

    return () => {
      socket.off('access_response');
    };
  }, [shareId, socket]);

  const verifyPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.verifyPassword(shareId, passwordInput);
      setUnlocked(true);
      setDownloadStarted(true);
      window.location.href = `/api/files/download/${shareId}`;
    } catch (err: any) {
      setError(err.message || 'Invalid password');
    }
  };

  const handleRequestAccess = () => {
    setRequestStatus('PENDING');
    socket.emit('request_access', {
      shareId,
      userAgent: navigator.userAgent,
    });
  };

  if (loading) {
    return <div className="py-20 text-center text-zinc-400 text-xs font-mono">Scanning BlinkSend link...</div>;
  }

  if (error || !file) {
    return (
      <div className="max-w-md mx-auto my-12 glass-panel p-8 rounded-2xl text-center space-y-4 border border-zinc-800">
        <div className="w-12 h-12 mx-auto rounded-xl bg-rose-500/10 text-rose-400 flex items-center justify-center">
          <AlertCircle className="w-6 h-6" />
        </div>
        <h3 className="text-base font-bold text-zinc-100">Link Unavailable</h3>
        <p className="text-xs text-zinc-400">{error || 'This file has expired or was removed by the owner.'}</p>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto my-8 px-4">
      <div className="glass-panel rounded-2xl p-6 shadow-xl space-y-5 relative overflow-hidden border border-zinc-800">
        {/* Brand Bar */}
        <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-zinc-100 text-zinc-900 flex items-center justify-center font-bold">
              <QrCode className="w-4 h-4" />
            </div>
            <span className="font-bold text-sm text-zinc-100">BlinkSend</span>
          </div>
          <span className="text-[11px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full">
            Instant Direct Transfer
          </span>
        </div>

        {/* Password Screen */}
        {!unlocked && hasPassword ? (
          <form onSubmit={verifyPassword} className="space-y-3">
            <div className="w-12 h-12 mx-auto rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-300 flex items-center justify-center">
              <Lock className="w-5 h-5" />
            </div>
            <div className="text-center">
              <h3 className="text-sm font-bold text-zinc-100">Password Protected File</h3>
              <p className="text-xs text-zinc-400 mt-0.5">Enter password to initiate instant download</p>
            </div>

            <input
              type="password"
              placeholder="Enter password"
              value={passwordInput}
              onChange={(e) => setPasswordInput(e.target.value)}
              className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-zinc-100 focus:outline-none"
            />

            <button
              type="submit"
              className="w-full py-2 bg-zinc-100 text-zinc-900 hover:bg-white text-xs font-semibold rounded-lg shadow-sm"
            >
              Unlock & Download
            </button>
          </form>
        ) : (
          /* File Details & Instant Download Status */
          <div className="space-y-4">
            <div className="p-4 bg-zinc-900/80 rounded-xl border border-zinc-800 flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-zinc-800 flex items-center justify-center text-zinc-200 shrink-0">
                <FileCheck className="w-5 h-5" />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="text-sm font-bold text-zinc-100 truncate">{file.originalName}</h3>
                <p className="text-xs text-zinc-400 mt-0.5">
                  {(file.size / 1024 / 1024).toFixed(2)} MB • {file.mimeType}
                </p>
              </div>
            </div>

            {/* Public Instant Download Banner */}
            {file.shareMode === 'PUBLIC' && (
              <div className="space-y-3 text-center">
                {downloadStarted && (
                  <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-xs text-emerald-400 font-medium flex items-center justify-center gap-2">
                    <CheckCircle2 className="w-4 h-4 animate-pulse" />
                    <span>Instant download started automatically...</span>
                  </div>
                )}

                <a
                  href={`/api/files/download/${file.shareId}`}
                  className="w-full flex items-center justify-center gap-2 py-3 bg-zinc-100 text-zinc-900 hover:bg-white text-xs font-bold rounded-xl shadow-sm transition-all"
                >
                  <Download className="w-4 h-4" />
                  <span>Click here if download does not start</span>
                </a>
              </div>
            )}

            {/* Private Mode Action */}
            {file.shareMode === 'PRIVATE' && (
              <div className="space-y-3">
                <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl text-xs text-amber-300">
                  <span className="font-bold">Private Mode:</span> The uploader must approve download requests.
                </div>

                {requestStatus === 'IDLE' && (
                  <button
                    onClick={handleRequestAccess}
                    className="w-full flex items-center justify-center gap-2 py-3 bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold rounded-xl shadow-sm"
                  >
                    <ShieldAlert className="w-4 h-4" />
                    <span>Request Download Authorization</span>
                  </button>
                )}

                {requestStatus === 'PENDING' && (
                  <div className="py-3 bg-zinc-900 border border-amber-500/30 rounded-xl text-center text-xs font-bold text-amber-400 flex items-center justify-center gap-2">
                    <span className="w-2 h-2 bg-amber-400 rounded-full animate-ping" />
                    <span>Waiting for Uploader Approval...</span>
                  </div>
                )}

                {requestStatus === 'DENIED' && (
                  <div className="py-3 bg-rose-500/10 border border-rose-500/20 rounded-xl text-center text-xs font-bold text-rose-400">
                    Download Request Denied
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
