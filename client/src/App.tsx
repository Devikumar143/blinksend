import React, { useState } from 'react';
import { Navbar } from './components/common/Navbar';
import { ToastContainer } from './components/common/ToastContainer';
import { DragDropUpload } from './components/upload/DragDropUpload';
import { LiveScanTracker } from './components/tracking/LiveScanTracker';
import { FileManager } from './components/files/FileManager';
import { AnalyticsDashboard } from './components/analytics/AnalyticsDashboard';
import { DeveloperHub } from './components/developer/DeveloperHub';
import { PublicFileView } from './components/share/PublicFileView';
import { QRCustomizerModal } from './components/qr/QRCustomizerModal';
import { FileItem } from './types';
import { useSocketContext } from './context/SocketContext';
import { Bell, ShieldCheck } from 'lucide-react';

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState('upload');
  const [createdFile, setCreatedFile] = useState<FileItem | null>(null);

  const pathname = window.location.pathname;
  const isSharePage = pathname.startsWith('/share/');
  const shareIdFromUrl = isSharePage ? pathname.split('/share/')[1] : null;

  const { notifications } = useSocketContext();

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col font-sans relative selection:bg-zinc-800 selection:text-white">
      {/* Navbar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />

      {/* Live WebSocket Toast Notifications */}
      <ToastContainer />

      {/* Main Content Area */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-8 relative z-10">
        {shareIdFromUrl ? (
          <PublicFileView shareId={shareIdFromUrl} />
        ) : (
          <>
            {activeTab === 'upload' && (
              <div className="space-y-8 animate-fadeIn">
                {/* Hero Header */}
                <div className="text-center max-w-xl mx-auto space-y-2">
                  <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-zinc-100">
                    Real-Time QR File Sharing
                  </h1>
                  <p className="text-xs sm:text-sm text-zinc-400">
                    Instant friction-free file sharing with real-time scan tracking and automatic download.
                  </p>
                </div>

                {/* Upload Drag & Drop Component */}
                <DragDropUpload onUploadSuccess={(file) => setCreatedFile(file)} />

                {/* Live Telemetry Tracker beneath */}
                <LiveScanTracker />
              </div>
            )}

            {activeTab === 'files' && <FileManager />}
            {activeTab === 'analytics' && <AnalyticsDashboard />}
            {activeTab === 'developer' && <DeveloperHub />}

            {activeTab === 'notifications' && (
              <div className="max-w-2xl mx-auto glass-panel p-6 rounded-2xl border border-zinc-800 space-y-4">
                <h3 className="text-sm font-bold text-zinc-100 flex items-center gap-2">
                  <Bell className="w-4 h-4 text-zinc-400" />
                  Notifications
                </h3>

                <div className="space-y-2.5">
                  {notifications.map((n) => (
                    <div
                      key={n.id}
                      className="glass-card p-3 rounded-xl flex items-start gap-2.5 text-xs"
                    >
                      <ShieldCheck className="w-4 h-4 text-zinc-400 shrink-0 mt-0.5" />
                      <div className="flex-1">
                        <div className="font-semibold text-zinc-200">{n.title}</div>
                        <div className="text-zinc-400 mt-0.5">{n.message}</div>
                        <div className="text-[10px] text-zinc-500 mt-1 font-mono">
                          {new Date(n.createdAt).toLocaleTimeString()}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </main>

      {/* QR Studio Modal after Upload */}
      {createdFile && (
        <QRCustomizerModal file={createdFile} onClose={() => setCreatedFile(null)} />
      )}
    </div>
  );
};
