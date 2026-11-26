'use client';

import { useParams, useRouter } from 'next/navigation';
import { useState } from 'react';
import { LockKey, ShieldCheck } from '@phosphor-icons/react';
import { HoneypotField } from '@/components/ui/HoneypotField';

export default function AdminLoginPage() {
  const router = useRouter();
  const params = useParams<{ secretAdminPath: string }>();
  const secretPath = params?.secretAdminPath || '';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [hpField, setHpField] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch('/api/admin/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          password,
          website_url: hpField,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || 'Autentikasi gagal.');
        return;
      }
      router.push(`/${secretPath}`);
      router.refresh();
    } catch {
      setError('Gagal terhubung ke server.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-febi-green flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-2xl border border-slate-200">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-11 h-11 rounded-xl bg-febi-green text-febi-gold flex items-center justify-center">
            <ShieldCheck size={24} weight="duotone" aria-hidden="true" />
          </div>
          <div>
            <h1 className="font-serif text-xl font-bold text-febi-green">
              Portal Kendali FEBI
            </h1>
            <p className="text-xs text-slate-500">Khusus Operator &amp; Administrator</p>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-4 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-xs font-semibold text-red-700"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <HoneypotField
            name="website_url"
            value={hpField}
            onChange={setHpField}
          />
          <div>
            <label htmlFor="adm-email" className="block text-xs font-bold text-slate-700 mb-1.5">
              Email Operator
            </label>
            <input
              id="adm-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@febi.ac.id"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-febi-green focus:outline-none focus:ring-2 focus:ring-febi-green/20"
            />
          </div>

          <div>
            <label htmlFor="adm-pass" className="block text-xs font-bold text-slate-700 mb-1.5">
              Kata Sandi
            </label>
            <input
              id="adm-pass"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-febi-green focus:outline-none focus:ring-2 focus:ring-febi-green/20"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-febi-green hover:bg-febi-green-light text-white font-bold text-sm transition-colors disabled:opacity-60"
          >
            <LockKey size={18} aria-hidden="true" />
            <span>{loading ? 'Memverifikasi...' : 'Masuk Panel Kendali'}</span>
          </button>
        </form>
      </div>
    </div>
  );
}

