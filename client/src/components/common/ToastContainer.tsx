import React from 'react';
import { useSocketContext } from '../../context/SocketContext';
import { Bell, CheckCircle2, AlertTriangle, QrCode, X, ShieldCheck, ShieldX } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const ToastContainer: React.FC = () => {
  const { toasts, pendingRequests, dismissToast, respondAccessRequest } = useSocketContext();

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-3 max-w-md w-full pointer-events-none px-4 sm:px-0">
      <AnimatePresence>
        {/* Private Mode Download Access Requests */}
        {pendingRequests.map((req) => (
          <motion.div
            key={req.id}
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, x: 50 }}
            className="pointer-events-auto glass-panel p-4 rounded-2xl border-l-4 border-l-amber-500 shadow-2xl bg-slate-900/90"
          >
            <div className="flex items-start gap-3">
              <div className="p-2 bg-amber-500/10 text-amber-400 rounded-xl">
                <AlertTriangle className="w-5 h-5 animate-pulse" />
              </div>
              <div className="flex-1">
                <h4 className="text-sm font-bold text-slate-100">Private Download Authorization</h4>
                <p className="text-xs text-slate-300 mt-1">
                  Someone from <span className="font-semibold text-white">{req.country}</span> ({req.os}{' '}
                  {req.browser}) is requesting permission to download your file.
                </p>

                <div className="flex items-center gap-2 mt-3">
                  <button
                    onClick={() => respondAccessRequest(req.id, true)}
                    className="flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold transition-all shadow-md shadow-emerald-600/30"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    <span>Approve</span>
                  </button>
                  <button
                    onClick={() => respondAccessRequest(req.id, false)}
                    className="flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 bg-rose-600 hover:bg-rose-500 text-white rounded-lg text-xs font-bold transition-all"
                  >
                    <ShieldX className="w-4 h-4" />
                    <span>Deny</span>
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        ))}

        {/* Live Toasts */}
        {toasts.map((toast) => (
          <motion.div
            key={toast.toastId}
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, x: 50 }}
            className="pointer-events-auto glass-panel p-4 rounded-2xl border border-indigo-500/30 shadow-xl bg-slate-900/95 flex items-start gap-3"
          >
            <div className="p-2 bg-indigo-500/10 text-indigo-400 rounded-xl">
              {toast.type === 'QR_SCANNED' ? (
                <QrCode className="w-5 h-5 text-indigo-400" />
              ) : toast.type.includes('APPROVED') ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
              ) : (
                <Bell className="w-5 h-5 text-purple-400" />
              )}
            </div>

            <div className="flex-1">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold text-slate-100">{toast.title}</h4>
                <button
                  onClick={() => dismissToast(toast.toastId)}
                  className="text-slate-400 hover:text-white transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-xs text-slate-300 mt-1 leading-relaxed">{toast.message}</p>
              <div className="text-[10px] text-slate-500 mt-2 font-mono">
                {new Date(toast.createdAt).toLocaleTimeString()}
              </div>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};
