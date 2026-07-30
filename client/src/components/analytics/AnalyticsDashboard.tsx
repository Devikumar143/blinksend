import React, { useEffect, useState } from 'react';
import {
  Upload,
  Download,
  QrCode,
  Link2,
  HardDrive,
  Activity,
  Globe,
  PieChart,
  BarChart2,
  TrendingUp,
} from 'lucide-react';
import { api } from '../../services/api';

export const AnalyticsDashboard: React.FC = () => {
  const [summary, setSummary] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .getAnalyticsSummary()
      .then((res) => {
        setSummary(res.summary);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading || !summary) {
    return <div className="py-12 text-center text-slate-400">Loading Analytics...</div>;
  }

  return (
    <div className="w-full max-w-6xl mx-auto space-y-6">
      {/* Top Metrics Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Uploads', value: summary.totalUploads, icon: Upload, color: 'text-indigo-400' },
          { label: 'Total Downloads', value: summary.totalDownloads, icon: Download, color: 'text-emerald-400' },
          { label: 'QR Scans', value: summary.totalScans, icon: QrCode, color: 'text-purple-400' },
          {
            label: 'Bandwidth Served',
            value: `${(summary.bandwidthUsedBytes / 1024 / 1024).toFixed(1)} MB`,
            icon: HardDrive,
            color: 'text-cyan-400',
          },
        ].map((metric, i) => {
          const Icon = metric.icon;
          return (
            <div key={i} className="glass-panel p-5 rounded-3xl shadow-xl flex items-center gap-4">
              <div className={`p-3 bg-slate-900 rounded-2xl ${metric.color}`}>
                <Icon className="w-6 h-6" />
              </div>
              <div>
                <div className="text-2xl font-extrabold text-slate-100">{metric.value}</div>
                <div className="text-xs text-slate-400 font-medium">{metric.label}</div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Analytics Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Device & Browser Telemetry */}
        <div className="glass-panel p-6 rounded-3xl shadow-xl space-y-4">
          <h4 className="text-base font-bold text-slate-200 flex items-center gap-2">
            <PieChart className="w-5 h-5 text-indigo-400" />
            Device Distribution
          </h4>

          <div className="space-y-3">
            {Object.entries(summary.scansByDevice || {}).map(([device, count]: any) => (
              <div key={device} className="space-y-1">
                <div className="flex items-center justify-between text-xs font-bold text-slate-300">
                  <span>{device}</span>
                  <span>{count} scans</span>
                </div>
                <div className="w-full bg-slate-900 h-2 rounded-full overflow-hidden">
                  <div
                    className="bg-indigo-500 h-full"
                    style={{ width: `${Math.min(100, (count / summary.totalScans) * 100 || 50)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Top Shared Files */}
        <div className="glass-panel p-6 rounded-3xl shadow-xl space-y-4">
          <h4 className="text-base font-bold text-slate-200 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-emerald-400" />
            Top Shared Files
          </h4>

          <div className="space-y-3">
            {summary.topFiles.map((file: any) => (
              <div
                key={file.id}
                className="glass-card p-3 rounded-2xl flex items-center justify-between gap-3 text-xs"
              >
                <div className="min-w-0 flex-1">
                  <div className="font-bold text-slate-100 truncate">{file.originalName}</div>
                  <div className="text-slate-400">{file.shareId}</div>
                </div>
                <div className="text-right">
                  <span className="font-extrabold text-indigo-400">{file.downloadsCount}</span>{' '}
                  downloads
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
