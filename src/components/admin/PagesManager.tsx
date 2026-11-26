'use client';

import { useState } from 'react';
import {
  ArrowSquareOut,
  PencilSimple,
  Plus,
  Trash,
  UploadSimple,
  X,
} from '@phosphor-icons/react';
import type { DynamicPageRow, DynamicPageStatus } from '@/lib/types';

interface PagesManagerProps {
  initialPages: DynamicPageRow[];
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

export function PagesManager({ initialPages }: PagesManagerProps) {
  const [pages, setPages] = useState<DynamicPageRow[]>(initialPages);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<DynamicPageRow | null>(null);

  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [slugTouched, setSlugTouched] = useState(false);
  const [content, setContent] = useState('');
  const [bannerUrl, setBannerUrl] = useState('');
  const [status, setStatus] = useState<DynamicPageStatus>('published');

  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [toast, setToast] = useState('');

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  };

  const refreshPages = async () => {
    const res = await fetch('/api/pages');
    if (res.ok) {
      const json = (await res.json()) as { data: DynamicPageRow[] };
      setPages(json.data || []);
    }
  };

  const openCreate = () => {
    setEditing(null);
    setTitle('');
    setSlug('');
    setSlugTouched(false);
    setContent('');
    setBannerUrl('');
    setStatus('published');
    setErrorMsg('');
    setModalOpen(true);
  };

  const openEdit = (page: DynamicPageRow) => {
    setEditing(page);
    setTitle(page.title);
    setSlug(page.slug);
    setSlugTouched(true);
    setContent(page.content || '');
    setBannerUrl(page.banner_url || '');
    setStatus(page.status || 'published');
    setErrorMsg('');
    setModalOpen(true);
  };

  const handleTitleChange = (val: string) => {
    setTitle(val);
    if (!slugTouched) {
      setSlug(slugify(val));
    }
  };

  const handleBannerUpload = async (file: File) => {
    setUploading(true);
    setErrorMsg('');
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('kind', 'image');
      const res = await fetch('/api/admin/upload', { method: 'POST', body: fd });
      const data = (await res.json()) as { fileUrl?: string; error?: string };
      if (!res.ok) throw new Error(data.error || 'Upload gagal.');
      setBannerUrl(data.fileUrl || '');
      showToast('Banner berhasil diunggah ke Vercel Blob.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Upload gagal.');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg('');

    try {
      const endpoint = editing ? `/api/pages/${editing.id}` : '/api/pages';
      const method = editing ? 'PUT' : 'POST';

      const res = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          slug,
          content,
          banner_url: bannerUrl || null,
          status,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || 'Gagal menyimpan halaman.');

      await refreshPages();
      setModalOpen(false);
      showToast(editing ? 'Halaman berhasil diperbarui.' : 'Halaman baru berhasil dibuat.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Terjadi kesalahan.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (page: DynamicPageRow) => {
    if (!window.confirm(`Hapus halaman "${page.title}"?`)) return;
    try {
      const res = await fetch(`/api/pages/${page.id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Gagal menghapus halaman.');
      await refreshPages();
      showToast('Halaman dihapus.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal menghapus.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-febi-green">
            Halaman Dinamis (Pages)
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Buat dan kelola halaman informasi mandiri yang dapat ditautkan ke Menu Navigasi.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-febi-green text-white text-sm font-semibold hover:bg-febi-green-light transition-colors shadow-sm"
        >
          <Plus size={18} weight="bold" aria-hidden="true" />
          <span>Tambah Halaman</span>
        </button>
      </div>

      {toast && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">
          {toast}
        </div>
      )}

      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500">
                <th className="px-4 py-3.5 font-bold">Judul Halaman</th>
                <th className="px-4 py-3.5 font-bold">Slug URL</th>
                <th className="px-4 py-3.5 font-bold">Status</th>
                <th className="px-4 py-3.5 font-bold">Diperbarui</th>
                <th className="px-4 py-3.5 font-bold text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {pages.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-slate-500">
                    Belum ada halaman dinamis. Klik &quot;Tambah Halaman&quot; untuk membuat.
                  </td>
                </tr>
              ) : (
                pages.map((page) => (
                  <tr key={page.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-4 py-3.5 font-semibold text-slate-800">
                      {page.title}
                    </td>
                    <td className="px-4 py-3.5 text-slate-600 font-mono text-xs">
                      /halaman/{page.slug}
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-bold ${
                          page.status === 'published'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {page.status === 'published' ? 'Published' : 'Draft'}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-slate-500 text-xs">
                      {String(page.updated_at).slice(0, 10)}
                    </td>
                    <td className="px-4 py-3.5 text-right space-x-2 whitespace-nowrap">
                      <a
                        href={`/halaman/${page.slug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                      >
                        <ArrowSquareOut size={14} aria-hidden="true" />
                        <span>Lihat</span>
                      </a>
                      <button
                        type="button"
                        onClick={() => openEdit(page)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-febi-green-soft text-febi-green text-xs font-semibold hover:bg-febi-green hover:text-white transition-colors"
                      >
                        <PencilSimple size={14} aria-hidden="true" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(page)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-red-50 text-red-600 text-xs font-semibold hover:bg-red-600 hover:text-white transition-colors"
                      >
                        <Trash size={14} aria-hidden="true" />
                        <span>Hapus</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between">
              <h2 className="font-serif text-xl font-bold text-febi-green">
                {editing ? 'Edit Halaman' : 'Tambah Halaman Baru'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {errorMsg && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {errorMsg}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                    Judul Halaman *
                  </label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => handleTitleChange(e.target.value)}
                    placeholder="Contoh: Sejarah Fakultas"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-febi-green focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                    Slug URL *
                  </label>
                  <input
                    type="text"
                    required
                    value={slug}
                    onChange={(e) => {
                      setSlugTouched(true);
                      setSlug(slugify(e.target.value));
                    }}
                    placeholder="sejarah-fakultas"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-mono focus:border-febi-green focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                    Status Publikasi
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as DynamicPageStatus)}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-febi-green focus:outline-none"
                  >
                    <option value="published">Published (Tampil di Publik)</option>
                    <option value="draft">Draft (Disembunyikan)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                    Banner Gambar (Opsional)
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={bannerUrl}
                      onChange={(e) => setBannerUrl(e.target.value)}
                      placeholder="https://..."
                      className="flex-1 rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-febi-green focus:outline-none"
                    />
                    <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer">
                      <UploadSimple size={15} />
                      <span>{uploading ? '...' : 'Upload'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        disabled={uploading}
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handleBannerUpload(file);
                        }}
                      />
                    </label>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                  Konten Halaman (Mendukung HTML / Rich Text)
                </label>
                <textarea
                  rows={10}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="<h2>Judul Bagian</h2><p>Isi paragraf halaman...</p>"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-mono focus:border-febi-green focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2.5 rounded-xl bg-febi-green text-white text-sm font-semibold hover:bg-febi-green-light disabled:opacity-60"
                >
                  {saving ? 'Menyimpan...' : 'Simpan Halaman'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

