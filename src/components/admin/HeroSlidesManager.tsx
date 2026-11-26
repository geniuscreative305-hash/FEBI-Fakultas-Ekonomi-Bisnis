'use client';

import { useState } from 'react';
import { PencilSimple, Plus, Slideshow, Trash, UploadSimple, X } from '@phosphor-icons/react';
import type { HeroSlideRow } from '@/lib/types';

interface HeroSlidesManagerProps {
  initialSlides: HeroSlideRow[];
}

const EMPTY_FORM = {
  badge_label: '',
  title: '',
  description: '',
  image_url: '',
  cta1_text: '',
  cta1_url: '/',
  cta2_text: '',
  cta2_url: '',
  order_index: 0,
  is_active: true,
};

export function HeroSlidesManager({ initialSlides }: HeroSlidesManagerProps) {
  const [slides, setSlides] = useState<HeroSlideRow[]>(initialSlides);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);

  const showToast = (type: 'success' | 'error', text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 3500);
  };

  const refreshSlides = async () => {
    const res = await fetch('/api/hero-slides?all=1');
    if (res.ok) {
      const json = (await res.json()) as { data?: HeroSlideRow[] };
      setSlides(json.data || []);
    }
  };

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, order_index: slides.length });
    setModalOpen(true);
  };

  const openEdit = (slide: HeroSlideRow) => {
    setEditingId(slide.id);
    setForm({
      badge_label: slide.badge_label || '',
      title: slide.title || '',
      description: slide.description || '',
      image_url: slide.image_url || '',
      cta1_text: slide.cta1_text || '',
      cta1_url: slide.cta1_url || '/',
      cta2_text: slide.cta2_text || '',
      cta2_url: slide.cta2_url || '',
      order_index: slide.order_index ?? 0,
      is_active: Boolean(slide.is_active),
    });
    setModalOpen(true);
  };

  const handleUpload = async (file: File | null) => {
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('kind', 'image');
      const res = await fetch('/api/admin/upload', { method: 'POST', body: fd });
      const data = (await res.json()) as { fileUrl?: string; error?: string };
      if (!res.ok) {
        showToast('error', data.error || 'Gagal mengunggah gambar');
        return;
      }
      setForm((prev) => ({ ...prev, image_url: data.fileUrl || '' }));
      showToast('success', 'Gambar hero berhasil diunggah ke Vercel Blob.');
    } catch {
      showToast('error', 'Terjadi kesalahan saat mengunggah gambar.');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const url = editingId ? `/api/hero-slides/${editingId}` : '/api/hero-slides';
      const method = editingId ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        showToast('error', json.error || 'Gagal menyimpan slide.');
        return;
      }
      await refreshSlides();
      setModalOpen(false);
      showToast('success', editingId ? 'Slide diperbarui.' : 'Slide baru ditambahkan.');
    } catch {
      showToast('error', 'Terjadi kesalahan jaringan.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    const res = await fetch(`/api/hero-slides/${id}`, { method: 'DELETE' });
    if (res.ok) {
      await refreshSlides();
      showToast('success', 'Slide dihapus.');
    } else {
      showToast('error', 'Gagal menghapus slide.');
    }
    setConfirmDeleteId(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl font-bold text-febi-green">Hero Slider Beranda</h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Kelola gambar latar full-bleed, judul sorotan, dan tombol CTA pada Hero Carousel di Beranda.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-febi-green hover:bg-febi-green-light text-white text-sm font-semibold shadow-sm transition-colors"
        >
          <Plus size={18} weight="bold" aria-hidden="true" />
          <span>Tambah Slide</span>
        </button>
      </div>

      {toast && (
        <div
          role="status"
          className={`px-4 py-3 rounded-xl text-sm font-semibold border ${
            toast.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-red-50 border-red-200 text-red-700'
          }`}
        >
          {toast.text}
        </div>
      )}

      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-slate-700">
              <th className="px-4 py-3 font-semibold">Pratinjau</th>
              <th className="px-4 py-3 font-semibold">Judul &amp; Badge</th>
              <th className="px-4 py-3 font-semibold">Urutan</th>
              <th className="px-4 py-3 font-semibold">Status</th>
              <th className="px-4 py-3 font-semibold text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {slides.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-slate-500">
                  Belum ada slide hero. Klik &ldquo;Tambah Slide&rdquo; untuk memulai.
                </td>
              </tr>
            ) : (
              slides.map((slide) => (
                <tr key={slide.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3 w-32">
                    <div className="w-28 h-16 rounded-lg overflow-hidden bg-febi-green-soft border border-slate-200 flex items-center justify-center">
                      {slide.image_url ? (
                        <img
                          src={slide.image_url}
                          alt={slide.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <Slideshow size={22} className="text-febi-green/50" aria-hidden="true" />
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    {slide.badge_label && (
                      <span className="inline-block px-2 py-0.5 rounded bg-febi-green-soft text-febi-green text-[11px] font-bold mb-1">
                        {slide.badge_label}
                      </span>
                    )}
                    <p className="font-semibold text-slate-800 line-clamp-1">{slide.title}</p>
                    <p className="text-xs text-slate-500 line-clamp-1">{slide.description}</p>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-slate-600">
                    #{slide.order_index}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                        slide.is_active
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {slide.is_active ? 'Aktif' : 'Nonaktif'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => openEdit(slide)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-febi-green hover:bg-febi-green-soft mr-1"
                    >
                      <PencilSimple size={15} aria-hidden="true" />
                      <span>Edit</span>
                    </button>
                    {confirmDeleteId === slide.id ? (
                      <span className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleDelete(slide.id)}
                          className="px-2.5 py-1 rounded-lg bg-red-600 text-white text-xs font-bold"
                        >
                          Ya, Hapus
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-2 py-1 rounded-lg bg-slate-200 text-slate-700 text-xs"
                        >
                          Batal
                        </button>
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(slide.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-red-600 hover:bg-red-50"
                      >
                        <Trash size={15} aria-hidden="true" />
                        <span>Hapus</span>
                      </button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Modal Form */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white shadow-xl border border-slate-200">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
              <h2 className="font-serif text-xl font-bold text-febi-green">
                {editingId ? 'Edit Hero Slide' : 'Tambah Hero Slide'}
              </h2>
              <button
                type="button"
                aria-label="Tutup modal"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
              >
                <X size={20} aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Foto Latar Hero (Vercel Blob)
                </label>
                {form.image_url && (
                  <div className="mb-2 w-full max-w-sm aspect-video rounded-xl overflow-hidden border border-slate-200 bg-slate-50">
                    <img
                      src={form.image_url}
                      alt="Pratinjau Hero"
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
                <div className="space-y-2">
                  <input
                    type="text"
                    value={form.image_url}
                    onChange={(e) => setForm({ ...form, image_url: e.target.value })}
                    placeholder="URL gambar atau unggah dari perangkat..."
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-febi-green focus:outline-none"
                  />
                  <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-febi-green-soft text-xs font-semibold text-febi-green cursor-pointer">
                    <UploadSimple size={15} aria-hidden="true" />
                    <span>{uploading ? 'Mengunggah ke Vercel Blob...' : 'Unggah Foto Latar'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleUpload(e.target.files?.[0] || null)}
                    />
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Badge / Label Atas
                  </label>
                  <input
                    type="text"
                    value={form.badge_label}
                    onChange={(e) => setForm({ ...form, badge_label: e.target.value })}
                    placeholder="Contoh: Fakultas Ekonomi dan Bisnis Islam"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-febi-green focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Urutan Tampil
                  </label>
                  <input
                    type="number"
                    value={form.order_index}
                    onChange={(e) => setForm({ ...form, order_index: Number(e.target.value) })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-febi-green focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Judul Utama *
                </label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-febi-green focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Deskripsi Singkat
                </label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-febi-green focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Teks Tombol Utama (CTA 1)
                  </label>
                  <input
                    type="text"
                    value={form.cta1_text}
                    onChange={(e) => setForm({ ...form, cta1_text: e.target.value })}
                    placeholder="Pendaftaran Mahasiswa Baru"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-febi-green focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Link Tombol Utama (CTA 1)
                  </label>
                  <input
                    type="text"
                    value={form.cta1_url}
                    onChange={(e) => setForm({ ...form, cta1_url: e.target.value })}
                    placeholder="/ atau https://..."
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-febi-green focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Teks Tombol Sekunder (CTA 2)
                  </label>
                  <input
                    type="text"
                    value={form.cta2_text}
                    onChange={(e) => setForm({ ...form, cta2_text: e.target.value })}
                    placeholder="Jelajahi Profil Fakultas"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-febi-green focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Link Tombol Sekunder (CTA 2)
                  </label>
                  <input
                    type="text"
                    value={form.cta2_url}
                    onChange={(e) => setForm({ ...form, cta2_url: e.target.value })}
                    placeholder="/halaman/profil"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-febi-green focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="inline-flex items-center gap-2 text-sm text-slate-700">
                  <input
                    type="checkbox"
                    checked={form.is_active}
                    onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
                    className="rounded border-slate-300 text-febi-green focus:ring-febi-green"
                  />
                  <span>Tampilkan slide ini di Beranda</span>
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-slate-300 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-lg bg-febi-green hover:bg-febi-green-light text-white text-sm font-semibold disabled:opacity-60"
                >
                  {saving ? 'Menyimpan...' : 'Simpan Slide'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

