import React, { useEffect, useState } from 'react';
import { Shield, Users, HardDrive, Trash2, Terminal, AlertOctagon, CheckCircle2 } from 'lucide-react';
import { api } from '../../services/api';

export const AdminDashboard: React.FC = () => {
  const [overview, setOverview] = useState<any>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.getAdminOverview(), api.getAdminUsers()])
      .then(([ovRes, usrRes]) => {
        setOverview(ovRes);
        setUsers(usrRes.users || []);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading || !overview) {
    return <div className="py-12 text-center text-slate-400">Loading Admin Metrics...</div>;
  }

  return (
    <div className="w-full max-w-6xl mx-auto space-y-6">
      {/* Admin Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: 'Registered Accounts', value: overview.metrics.totalUsers, icon: Users },
          { label: 'Platform Files', value: overview.metrics.totalFiles, icon: HardDrive },
          { label: 'Global Scans', value: overview.metrics.totalScans, icon: Shield },
          {
            label: 'Total Storage Bytes',
            value: `${(overview.metrics.totalStorageBytes / 1024 / 1024).toFixed(1)} MB`,
            icon: HardDrive,
          },
        ].map((item, idx) => {
          const Icon = item.icon;
          return (
            <div key={idx} className="glass-panel p-5 rounded-3xl shadow-xl flex items-center gap-4">
              <div className="p-3 bg-indigo-500/10 text-indigo-400 rounded-2xl">
                <Icon className="w-6 h-6" />
              </div>
              <div>
                <div className="text-xl font-extrabold text-slate-100">{item.value}</div>
                <div className="text-xs text-slate-400">{item.label}</div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Users Management */}
      <div className="glass-panel rounded-3xl p-6 shadow-2xl space-y-4">
        <h4 className="text-base font-bold text-slate-200 flex items-center gap-2">
          <Users className="w-5 h-5 text-indigo-400" />
          User Management & Moderation
        </h4>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 font-bold uppercase text-[10px]">
                <th className="py-3 px-4">User</th>
                <th className="py-3 px-4">Role</th>
                <th className="py-3 px-4">Storage Used</th>
                <th className="py-3 px-4">2FA Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 font-medium">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="py-3 px-4 flex items-center gap-3">
                    <img src={u.avatar} alt="" className="w-7 h-7 rounded-full object-cover" />
                    <div>
                      <div className="text-slate-100 font-bold">{u.name}</div>
                      <div className="text-slate-400 text-[11px]">{u.email}</div>
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        u.role === 'ADMIN' ? 'bg-indigo-500/20 text-indigo-300' : 'bg-slate-800 text-slate-300'
                      }`}
                    >
                      {u.role}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-slate-300">
                    {(u.storageUsed / 1024 / 1024).toFixed(1)} MB / 10 GB
                  </td>
                  <td className="py-3 px-4">
                    {u.twoFactorEnabled ? (
                      <span className="text-emerald-400 font-bold">Enabled</span>
                    ) : (
                      <span className="text-slate-500">Disabled</span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button className="px-3 py-1 bg-slate-800 hover:bg-rose-500/20 text-slate-300 hover:text-rose-400 rounded-lg text-xs font-bold transition-all">
                      Moderate
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* System Server Logs */}
      <div className="glass-panel rounded-3xl p-6 shadow-2xl space-y-4">
        <h4 className="text-base font-bold text-slate-200 flex items-center gap-2">
          <Terminal className="w-5 h-5 text-indigo-400" />
          Server Audit Logs
        </h4>

        <div className="bg-slate-950 p-4 rounded-2xl font-mono text-xs text-slate-300 space-y-2 max-h-48 overflow-y-auto border border-slate-800">
          {overview.systemLogs.map((log: any) => (
            <div key={log.id} className="flex items-center gap-3">
              <span className="text-slate-500">{new Date(log.timestamp).toLocaleTimeString()}</span>
              <span className="text-indigo-400 font-bold">[{log.type}]</span>
              <span>{log.text}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
