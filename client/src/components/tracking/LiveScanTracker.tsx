import React, { useEffect, useState } from 'react';
import {
  QrCode,
  Globe,
  Smartphone,
  Laptop,
  CheckCircle2,
  Clock,
  Activity,
  Radio,
  Eye,
  Download,
  Filter,
} from 'lucide-react';
import { ScanRecord, FileItem } from '../../types';
import { useSocketContext } from '../../context/SocketContext';
import { api } from '../../services/api';

export const LiveScanTracker: React.FC = () => {
  const { socket } = useSocketContext();
  const [scans, setScans] = useState<ScanRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Initial fetch of analytics summary
    api
      .getAnalyticsSummary()
      .then((res) => {
        setScans(res.summary.recentScans || []);
      })
      .finally(() => setLoading(false));

    // Listen for live scan updates via socket
    socket.on('scan_updated', (data: { scanRecord: ScanRecord }) => {
      setScans((prev) => [data.scanRecord, ...prev]);
    });

    return () => {
      socket.off('scan_updated');
    };
  }, [socket]);

  return (
    <div className="w-full max-w-5xl mx-auto space-y-6">
      {/* Live Stream Banner */}
      <div className="glass-panel rounded-3xl p-6 shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border border-indigo-500/20">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-indigo-500/10 flex items-center justify-center text-indigo-400">
            <Radio className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-extrabold text-slate-100">Live QR Activity Feed</h3>
              <span className="flex items-center gap-1 text-[11px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" /> Real-time
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Bi-directional WebSocket streaming scan telemetry and download authorization events
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 text-xs font-mono text-slate-300 bg-slate-900/60 px-4 py-2 rounded-xl border border-slate-800">
          <div>Total Events: <span className="font-bold text-indigo-400">{scans.length}</span></div>
        </div>
      </div>

      {/* Scans Telemetry Table */}
      <div className="glass-panel rounded-3xl p-6 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between mb-4">
          <h4 className="text-sm font-bold text-slate-200 flex items-center gap-2">
            <Activity className="w-4 h-4 text-indigo-400" />
            Recent Telemetry Scans
          </h4>
        </div>

        {loading ? (
          <div className="py-12 text-center text-slate-400 text-sm">Loading telemetry stream...</div>
        ) : scans.length === 0 ? (
          <div className="py-12 text-center text-slate-500 text-sm">
            No scans recorded yet. Share a QR code to view live telemetry!
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 uppercase font-semibold text-[10px] tracking-wider">
                  <th className="py-3 px-4">Time</th>
                  <th className="py-3 px-4">Location</th>
                  <th className="py-3 px-4">Device & OS</th>
                  <th className="py-3 px-4">Browser</th>
                  <th className="py-3 px-4">IP Address</th>
                  <th className="py-3 px-4 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-medium">
                {scans.map((scan) => (
                  <tr key={scan.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-3.5 px-4 text-slate-300 font-mono">
                      {new Date(scan.scannedAt).toLocaleTimeString()}
                    </td>
                    <td className="py-3.5 px-4 text-slate-100 flex items-center gap-2">
                      <Globe className="w-4 h-4 text-indigo-400" />
                      <span>{scan.city}, {scan.country}</span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-300">
                      <div className="flex items-center gap-2">
                        {scan.device === 'Mobile' ? (
                          <Smartphone className="w-4 h-4 text-purple-400" />
                        ) : (
                          <Laptop className="w-4 h-4 text-cyan-400" />
                        )}
                        <span>{scan.os} ({scan.device})</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-slate-300">{scan.browser}</td>
                    <td className="py-3.5 px-4 text-slate-400 font-mono">{scan.ip}</td>
                    <td className="py-3.5 px-4 text-right">
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Logged
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
