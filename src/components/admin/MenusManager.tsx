'use client';

import { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  FloppyDisk,
  LinkSimple,
  Plus,
  Trash,
} from '@phosphor-icons/react';
import type {
  CategoryRow,
  DynamicPageRow,
  MenuTargetType,
  NavigationMenuRow,
  ProgramRow,
} from '@/lib/types';

interface MenusManagerProps {
  initialMenus: NavigationMenuRow[];
  pages: DynamicPageRow[];
  programs: ProgramRow[];
  categories: CategoryRow[];
}

const INTERNAL_SHORTCUTS = [
  { label: 'Beranda', url: '/' },
  { label: 'Fasilitas & Galeri', url: '/fasilitas' },
  { label: 'Direktori Dosen & Tendik', url: '/dosen' },
  { label: 'Kalender Akademik', url: '/kalender-akademik' },
  { label: 'Repositori Dokumen', url: '/dokumen' },
  { label: 'Portal Berita', url: '/berita' },
  { label: 'Kontak', url: '/kontak' },
];

export function MenusManager({
  initialMenus,
  pages,
  programs,
  categories,
}: MenusManagerProps) {
  const [menus, setMenus] = useState<NavigationMenuRow[]>(initialMenus);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editForm, setEditForm] = useState<{
    label: string;
    url: string;
    parent_id: string;
    order_index: number;
    is_active: boolean;
    open_in_new_tab: boolean;
  } | null>(null);

  const [customLabel, setCustomLabel] = useState('');
  const [customUrl, setCustomUrl] = useState('');
  const [customNewTab, setCustomNewTab] = useState(false);

  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState('');

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  };

  const reloadMenus = async () => {
    const res = await fetch('/api/menus');
    if (res.ok) {
      const json = (await res.json()) as { data: NavigationMenuRow[] };
      setMenus(json.data || []);
    }
  };

  const rootMenus = useMemo(
    () =>
      menus
        .filter((m) => m.parent_id === null)
        .sort((a, b) => a.order_index - b.order_index || a.id - b.id),
    [menus]
  );

  const childrenByParent = useMemo(() => {
    const map = new Map<number, NavigationMenuRow[]>();
    for (const item of menus) {
      if (item.parent_id !== null) {
        const list = map.get(item.parent_id) || [];
        list.push(item);
        map.set(item.parent_id, list);
      }
    }
    for (const [key, list] of map.entries()) {
      map.set(
        key,
        list.sort((a, b) => a.order_index - b.order_index || a.id - b.id)
      );
    }
    return map;
  }, [menus]);

  const addMenuItem = async (payload: {
    label: string;
    url: string;
    target_type: MenuTargetType;
    open_in_new_tab?: boolean;
  }) => {
    setBusy(true);
    try {
      const res = await fetch('/api/menus', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          label: payload.label,
          url: payload.url,
          target_type: payload.target_type,
          parent_id: null,
          is_active: true,
          open_in_new_tab: Boolean(payload.open_in_new_tab),
        }),
      });
      if (!res.ok) {
        const err = (await res.json()) as { error?: string };
        throw new Error(err.error || 'Gagal menambah item menu.');
      }
      await reloadMenus();
      showToast(`"${payload.label}" ditambahkan ke struktur menu.`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal menambah menu.');
    } finally {
      setBusy(false);
    }
  };

  const handleAddCustom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customLabel.trim() || !customUrl.trim()) return;
    await addMenuItem({
      label: customLabel.trim(),
      url: customUrl.trim(),
      target_type: 'custom',
      open_in_new_tab: customNewTab,
    });
    setCustomLabel('');
    setCustomUrl('');
    setCustomNewTab(false);
  };

  const startEdit = (item: NavigationMenuRow) => {
    setEditingId(item.id);
    setEditForm({
      label: item.label,
      url: item.url,
      parent_id: item.parent_id === null ? '' : String(item.parent_id),
      order_index: item.order_index,
      is_active: Boolean(item.is_active),
      open_in_new_tab: Boolean(item.open_in_new_tab),
    });
  };

  const saveEdit = async (id: number) => {
    if (!editForm) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/menus/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          label: editForm.label,
          url: editForm.url,
          parent_id: editForm.parent_id ? Number(editForm.parent_id) : null,
          order_index: Number(editForm.order_index),
          is_active: editForm.is_active,
          open_in_new_tab: editForm.open_in_new_tab,
        }),
      });
      if (!res.ok) throw new Error('Gagal menyimpan perubahan menu.');
      setEditingId(null);
      setEditForm(null);
      await reloadMenus();
      showToast('Item menu berhasil diperbarui.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal menyimpan.');
    } finally {
      setBusy(false);
    }
  };

  const shiftOrder = async (item: NavigationMenuRow, delta: number) => {
    setBusy(true);
    try {
      const nextOrder = Math.max(0, item.order_index + delta);
      await fetch(`/api/menus/${item.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ order_index: nextOrder }),
      });
      await reloadMenus();
    } finally {
      setBusy(false);
    }
  };

  const deleteItem = async (item: NavigationMenuRow) => {
    if (!window.confirm(`Hapus menu "${item.label}" beserta sub-menunya (jika ada)?`)) {
      return;
    }
    setBusy(true);
    try {
      const res = await fetch(`/api/menus/${item.id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Gagal menghapus menu.');
      await reloadMenus();
      showToast(`"${item.label}" dihapus.`);
    } finally {
      setBusy(false);
    }
  };

  const renderMenuRow = (item: NavigationMenuRow, isChild: boolean) => {
    const isEditing = editingId === item.id && editForm !== null;

    return (
      <div
        key={item.id}
        className={`rounded-xl border transition-colors ${
          isChild
            ? 'ml-6 sm:ml-10 border-slate-200 bg-slate-50/70'
            : 'border-slate-200 bg-white'
        }`}
      >
        <div className="px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-sm text-slate-800">{item.label}</span>
              {isChild && (
                <span className="px-2 py-0.5 rounded bg-febi-green-soft text-febi-green text-[11px] font-bold">
                  Sub-menu
                </span>
              )}
              {!item.is_active && (
                <span className="px-2 py-0.5 rounded bg-slate-200 text-slate-600 text-[11px] font-bold">
                  Nonaktif
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 font-mono truncate">{item.url}</p>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-xs text-slate-400 mr-1">#{item.order_index}</span>
            <button
              type="button"
              disabled={busy}
              onClick={() => shiftOrder(item, -1)}
              title="Naikkan urutan"
              className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100"
            >
              <ArrowUp size={14} />
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => shiftOrder(item, 1)}
              title="Turunkan urutan"
              className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100"
            >
              <ArrowDown size={14} />
            </button>
            <button
              type="button"
              onClick={() => (isEditing ? setEditingId(null) : startEdit(item))}
              className="px-2.5 py-1.5 rounded-lg bg-febi-green-soft text-febi-green text-xs font-semibold hover:bg-febi-green hover:text-white transition-colors"
            >
              {isEditing ? 'Tutup' : 'Atur'}
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => deleteItem(item)}
              className="p-1.5 rounded-lg bg-red-50 text-red-600 hover:bg-red-600 hover:text-white transition-colors"
              title="Hapus item"
            >
              <Trash size={14} />
            </button>
          </div>
        </div>

        {isEditing && editForm && (
          <div className="border-t border-slate-200 bg-slate-50/50 p-4 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                  Label Menu
                </label>
                <input
                  type="text"
                  value={editForm.label}
                  onChange={(e) => setEditForm({ ...editForm, label: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                  URL Tujuan
                </label>
                <input
                  type="text"
                  value={editForm.url}
                  onChange={(e) => setEditForm({ ...editForm, url: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono bg-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                  Induk Menu (Parent)
                </label>
                <select
                  value={editForm.parent_id}
                  onChange={(e) => setEditForm({ ...editForm, parent_id: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
                >
                  <option value="">— Menu Utama (Top Level) —</option>
                  {rootMenus
                    .filter((r) => r.id !== item.id)
                    .map((r) => (
                      <option key={r.id} value={r.id}>
                        Sub-menu dari: {r.label}
                      </option>
                    ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                  Urutan (Order Index)
                </label>
                <input
                  type="number"
                  value={editForm.order_index}
                  onChange={(e) =>
                    setEditForm({ ...editForm, order_index: Number(e.target.value) })
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
              <div className="flex flex-wrap items-center gap-4 text-xs text-slate-700">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editForm.is_active}
                    onChange={(e) =>
                      setEditForm({ ...editForm, is_active: e.target.checked })
                    }
                    className="rounded border-slate-300 text-febi-green"
                  />
                  <span>Tampilkan di Navbar</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editForm.open_in_new_tab}
                    onChange={(e) =>
                      setEditForm({ ...editForm, open_in_new_tab: e.target.checked })
                    }
                    className="rounded border-slate-300 text-febi-green"
                  />
                  <span>Buka di Tab Baru</span>
                </label>
              </div>

              <button
                type="button"
                disabled={busy}
                onClick={() => saveEdit(item.id)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-febi-green text-white text-xs font-semibold hover:bg-febi-green-light"
              >
                <FloppyDisk size={15} />
                <span>Simpan</span>
              </button>
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-febi-green">
          Manajemen Menu Navigasi
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Pilih sumber item di panel kiri untuk ditambahkan, lalu atur hierarki dropdown dan
          urutannya di panel kanan.
        </p>
      </div>

      {toast && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">
          {toast}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Panel Kiri: Sumber Item Menu */}
        <div className="lg:col-span-5 space-y-4">
          {/* Halaman Dinamis */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="font-serif text-base font-bold text-febi-green mb-3">
              Halaman (Pages)
            </h2>
            {pages.length === 0 ? (
              <p className="text-xs text-slate-500">
                Belum ada halaman berstatus Published.
              </p>
            ) : (
              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {pages.map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center justify-between gap-2 text-sm py-1.5 border-b border-slate-100 last:border-0"
                  >
                    <span className="truncate text-slate-700">{p.title}</span>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() =>
                        addMenuItem({
                          label: p.title,
                          url: `/halaman/${p.slug}`,
                          target_type: 'page',
                        })
                      }
                      className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-febi-green-soft text-febi-green text-xs font-semibold hover:bg-febi-green hover:text-white"
                    >
                      <Plus size={12} />
                      <span>Tambah</span>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Program Studi */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="font-serif text-base font-bold text-febi-green mb-3">
              Program Studi
            </h2>
            <div className="space-y-2">
              {programs.map((prog) => (
                <div
                  key={prog.id}
                  className="flex items-center justify-between gap-2 text-sm py-1.5 border-b border-slate-100 last:border-0"
                >
                  <span className="truncate text-slate-700">
                    {prog.degree} {prog.prodi_name}
                  </span>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() =>
                      addMenuItem({
                        label: `${prog.degree} ${prog.prodi_name}`,
                        url: `/prodi/${prog.slug}`,
                        target_type: 'prodi',
                      })
                    }
                    className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-febi-green-soft text-febi-green text-xs font-semibold hover:bg-febi-green hover:text-white"
                  >
                    <Plus size={12} />
                    <span>Tambah</span>
                  </button>
                </div>
              ))}
            </div>
          </section>

          {/* Kategori Berita & Rute Bawaan */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="font-serif text-base font-bold text-febi-green mb-3">
              Kategori Berita &amp; Rute Bawaan
            </h2>
            <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
              {INTERNAL_SHORTCUTS.map((item) => (
                <div
                  key={item.url}
                  className="flex items-center justify-between gap-2 text-sm py-1.5 border-b border-slate-100"
                >
                  <span className="truncate text-slate-700">{item.label}</span>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() =>
                      addMenuItem({
                        label: item.label,
                        url: item.url,
                        target_type: 'internal',
                      })
                    }
                    className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-febi-green-soft text-febi-green text-xs font-semibold hover:bg-febi-green hover:text-white"
                  >
                    <Plus size={12} />
                    <span>Tambah</span>
                  </button>
                </div>
              ))}
              {categories.map((cat) => (
                <div
                  key={cat.id}
                  className="flex items-center justify-between gap-2 text-sm py-1.5 border-b border-slate-100 last:border-0"
                >
                  <span className="truncate text-slate-700">Kategori: {cat.name}</span>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() =>
                      addMenuItem({
                        label: cat.name,
                        url: `/berita?kategori=${cat.slug}`,
                        target_type: 'post_category',
                      })
                    }
                    className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-febi-green-soft text-febi-green text-xs font-semibold hover:bg-febi-green hover:text-white"
                  >
                    <Plus size={12} />
                    <span>Tambah</span>
                  </button>
                </div>
              ))}
            </div>
          </section>

          {/* Custom Link */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="font-serif text-base font-bold text-febi-green flex items-center gap-2 mb-3">
              <LinkSimple size={18} className="text-febi-gold" />
              <span>Custom Link</span>
            </h2>
            <form onSubmit={handleAddCustom} className="space-y-3">
              <input
                type="text"
                required
                value={customLabel}
                onChange={(e) => setCustomLabel(e.target.value)}
                placeholder="Teks Menu (misal: SIAKAD)"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                type="text"
                required
                value={customUrl}
                onChange={(e) => setCustomUrl(e.target.value)}
                placeholder="URL (https://... atau /path)"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-mono"
              />
              <label className="inline-flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={customNewTab}
                  onChange={(e) => setCustomNewTab(e.target.checked)}
                />
                <span>Buka di tab baru</span>
              </label>
              <button
                type="submit"
                disabled={busy}
                className="w-full py-2.5 rounded-xl bg-febi-green text-white text-sm font-semibold hover:bg-febi-green-light"
              >
                Tambahkan Custom Link
              </button>
            </form>
          </section>
        </div>

        {/* Panel Kanan: Struktur & Hierarki Menu */}
        <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-3">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="font-serif text-lg font-bold text-febi-green">
              Struktur Menu Header ({menus.length} item)
            </h2>
            <span className="text-xs text-slate-500">
              Klik &quot;Atur&quot; untuk menjadikan sub-menu dropdown
            </span>
          </div>

          {rootMenus.length === 0 ? (
            <p className="py-10 text-center text-sm text-slate-500">
              Belum ada item menu. Tambahkan dari panel sebelah kiri.
            </p>
          ) : (
            <div className="space-y-2.5">
              {rootMenus.map((root) => {
                const children = childrenByParent.get(root.id) || [];
                return (
                  <div key={root.id} className="space-y-2">
                    {renderMenuRow(root, false)}
                    {children.map((child) => renderMenuRow(child, true))}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

