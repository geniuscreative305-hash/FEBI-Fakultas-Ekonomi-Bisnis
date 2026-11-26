'use client';

import { useState } from 'react';
import { CheckCircle, Prohibit, ShieldCheck, ShieldWarning } from '@phosphor-icons/react';
import type { HoneypotLogRow } from '@/lib/types';

interface SecurityAuditPanelProps {
  initialLogs: HoneypotLogRow[];
}

export function SecurityAuditPanel({ initialLogs }: SecurityAuditPanelProps) {
  const [logs, setLogs] = useState<HoneypotLogRow[]>(initialLogs);
  const [busyIp, setBusyIp] = useState<string | null>(null);

  const totalAttempts = logs.length;
  const unreadCount = logs.filter((l) => !Number(l.is_read)).length;
  const blockedIps = new Set(logs.filter((l) => Number(l.is_blocked) === 1).map((l) => l.ip_address)).size;

  const runAction = async (
    action: 'block_permanent' | 'unblock' | 'mark_all_read',
    ipAddress?: string
  ) => {
    setBusyIp(ipAddress || 'all');
    try {
      const res = await fetch('/api/admin/security', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, ip_address: ipAddress }),
      });
      if (res.ok) {
        const reload = await fetch('/api/admin/security');
        if (reload.ok) {
          const json = (await reload.json()) as { logs: HoneypotLogRow[] };
          setLogs(json.logs || []);
        }
      }
    } finally {
      setBusyIp(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-febi-green">
            Audit Keamanan &amp; Monitor Jebakan Honeypot
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Pemantauan serangan rute decoy (/admin, /wp-admin, /.env), bot form, dan daftar blokir IP.
          </p>
        </div>
        {unreadCount > 0 && (
          <button
            type="button"
            disabled={busyIp === 'all'}
            onClick={() => runAction('mark_all_read')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-febi-green text-white text-xs font-semibold hover:bg-febi-green-light"
          >
            <CheckCircle size={16} aria-hidden="true" />
            <span>Tandai Semua Dibaca ({unreadCount})</span>
          </button>
        )}
      </div>

      {/* 3-Column Threat Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-bold uppercase text-slate-500">Total Percobaan Tercatat</p>
          <p className="mt-2 font-serif text-3xl font-bold text-febi-green">{totalAttempts}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-bold uppercase text-slate-500">Notifikasi Serangan Baru</p>
          <p className="mt-2 font-serif text-3xl font-bold text-red-600">{unreadCount}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-bold uppercase text-slate-500">IP Sedang Diblokir</p>
          <p className="mt-2 font-serif text-3xl font-bold text-amber-600">{blockedIps}</p>
        </div>
      </div>

      {/* Log Table */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs sm:text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 uppercase text-[11px] tracking-wider">
              <th className="px-4 py-3 font-bold">IP Address</th>
              <th className="px-4 py-3 font-bold">Endpoint Jebakan</th>
              <th className="px-4 py-3 font-bold">Jenis Serangan</th>
              <th className="px-4 py-3 font-bold">Status Blokir</th>
              <th className="px-4 py-3 font-bold">Waktu</th>
              <th className="px-4 py-3 font-bold text-right">Aksi Cepat</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {logs.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                  Belum ada aktivitas mencurigakan yang tercatat.
                </td>
              </tr>
            ) : (
              logs.map((log) => {
                const isBlocked = Number(log.is_blocked) === 1;
                return (
                  <tr key={log.id} className={!Number(log.is_read) ? 'bg-red-50/40' : ''}>
                    <td className="px-4 py-3 font-mono font-semibold text-slate-800">
                      {log.ip_address}
                    </td>
                    <td className="px-4 py-3 text-slate-700">{log.trap_endpoint}</td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-100 text-amber-800 text-xs font-semibold">
                        <ShieldWarning size={13} aria-hidden="true" />
                        <span>{log.attack_type}</span>
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {isBlocked ? (
                        <span className="px-2 py-0.5 rounded-full bg-red-100 text-red-700 text-xs font-bold">
                          {log.blocked_until ? 'Diblokir Sementara' : 'Blokir Permanen'}
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-xs font-bold">
                          Dibuka
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-slate-500 text-xs">
                      {String(log.created_at).slice(0, 19).replace('T', ' ')}
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap space-x-2">
                      <button
                        type="button"
                        disabled={busyIp === log.ip_address}
                        onClick={() => runAction('block_permanent', log.ip_address)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold"
                      >
                        <Prohibit size={13} aria-hidden="true" />
                        <span>Blokir Permanen</span>
                      </button>
                      {isBlocked && (
                        <button
                          type="button"
                          disabled={busyIp === log.ip_address}
                          onClick={() => runAction('unblock', log.ip_address)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
                        >
                          <ShieldCheck size={13} aria-hidden="true" />
                          <span>Unblock</span>
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

