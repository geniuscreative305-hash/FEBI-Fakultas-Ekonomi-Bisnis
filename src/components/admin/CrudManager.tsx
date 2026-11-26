'use client';

import { useState } from 'react';
import { PencilSimple, Plus, Trash, UploadSimple, X } from '@phosphor-icons/react';

export interface FieldDef {
  name: string;
  label: string;
  type: 'text' | 'textarea' | 'select' | 'date' | 'number' | 'checkbox' | 'upload-image' | 'upload-pdf';
  options?: { value: string | number; label: string }[];
  required?: boolean;
  placeholder?: string;
}

export interface ColumnDef {
  key: string;
  label: string;
}

interface CrudManagerProps {
  title: string;
  subtitle: string;
  resource: string;
  primaryKey?: string;
  initialRows: Record<string, unknown>[];
  columns: ColumnDef[];
  fields: FieldDef[];
  disableCreate?: boolean;
  disableDelete?: boolean;
}

export function CrudManager({
  title,
  subtitle,
  resource,
  primaryKey = 'id',
  initialRows,
  columns,
  fields,
  disableCreate = false,
  disableDelete = false,
}: CrudManagerProps) {
  const [rows, setRows] = useState<Record<string, unknown>[]>(initialRows);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingRow, setEditingRow] = useState<Record<string, unknown> | null>(null);
  const [formData, setFormData] = useState<Record<string, unknown>>({});
  const [saving, setSaving] = useState(false);
  const [uploadingField, setUploadingField] = useState<string | null>(null);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<unknown | null>(null);

  const showToast = (type: 'success' | 'error', text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 3500);
  };

  const refreshRows = async () => {
    const res = await fetch(`/api/admin/${resource}`);
    if (res.ok) {
      const json = (await res.json()) as { data: Record<string, unknown>[] };
      setRows(json.data || []);
    }
  };

  const openCreate = () => {
    setEditingRow(null);
    const defaults: Record<string, unknown> = {};
    for (const f of fields) {
      if (f.type === 'checkbox') defaults[f.name] = 1;
      else if (f.type === 'select' && f.options?.[0]) defaults[f.name] = f.options[0].value;
      else defaults[f.name] = '';
    }
    setFormData(defaults);
    setModalOpen(true);
  };

  const openEdit = (row: Record<string, unknown>) => {
    setEditingRow(row);
    const copy: Record<string, unknown> = { ...row };
    for (const f of fields) {
      if (f.type === 'date' && copy[f.name]) {
        copy[f.name] = String(copy[f.name]).slice(0, 10);
      }
    }
    setFormData(copy);
    setModalOpen(true);
  };

  const handleUpload = async (fieldName: string, kind: 'image' | 'pdf', file: File | null) => {
    if (!file) return;
    setUploadingField(fieldName);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('kind', kind);
      const res = await fetch('/api/admin/upload', { method: 'POST', body: fd });
      const data = (await res.json()) as { fileUrl?: string; fileSizeLabel?: string; error?: string };
      if (!res.ok) {
        showToast('error', data.error || 'Gagal mengunggah file');
        return;
      }
      setFormData((prev) => ({
        ...prev,
        [fieldName]: data.fileUrl || '',
        ...(kind === 'pdf' && data.fileSizeLabel ? { file_size: data.fileSizeLabel } : {}),
      }));
      showToast('success', 'File berhasil divalidasi & diunggah aman.');
    } catch {
      showToast('error', 'Terjadi kesalahan saat mengunggah file.');
    } finally {
      setUploadingField(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const method = editingRow ? 'PUT' : 'POST';
      const payload = editingRow
        ? { ...formData, [primaryKey]: editingRow[primaryKey] }
        : formData;

      const res = await fetch(`/api/admin/${resource}`, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        showToast('error', json.error || 'Gagal menyimpan data.');
        return;
      }
      await refreshRows();
      setModalOpen(false);
      showToast('success', editingRow ? 'Data berhasil diperbarui.' : 'Data berhasil ditambahkan.');
    } catch {
      showToast('error', 'Koneksi gagal saat menyimpan.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (idValue: unknown) => {
    try {
      const res = await fetch(`/api/admin/${resource}?id=${encodeURIComponent(String(idValue))}`, {
        method: 'DELETE',
      });
      if (!res.ok) {
        showToast('error', 'Gagal menghapus data.');
        return;
      }
      setRows((prev) => prev.filter((r) => r[primaryKey] !== idValue));
      setConfirmDeleteId(null);
      showToast('success', 'Data berhasil dihapus.');
    } catch {
      showToast('error', 'Gagal menghubungi server.');
    }
  };

  return (
    <div className="space-y-6">
      {toast && (
        <div
          role="status"
          className={`fixed bottom-5 right-5 z-50 px-4 py-3 rounded-xl shadow-lg text-sm font-semibold text-white ${
            toast.type === 'success' ? 'bg-febi-green' : 'bg-red-600'
          }`}
        >
          {toast.text}
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-febi-green">{title}</h1>
          <p className="text-sm text-slate-600 mt-1">{subtitle}</p>
        </div>
        {!disableCreate && (
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-febi-green hover:bg-febi-green-light text-white text-sm font-semibold transition-colors shrink-0"
          >
            <Plus size={18} weight="bold" aria-hidden="true" />
            <span>Tambah Data</span>
          </button>
        )}
      </div>

      {/* Responsive Table */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs sm:text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 uppercase text-[11px] tracking-wider">
              {columns.map((col) => (
                <th key={col.key} className="px-4 py-3.5 font-bold">
                  {col.label}
                </th>
              ))}
              <th className="px-4 py-3.5 font-bold text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.length === 0 ? (
              <tr>
                <td colSpan={columns.length + 1} className="px-4 py-8 text-center text-slate-500">
                  Belum ada data tersedia.
                </td>
              </tr>
            ) : (
              rows.map((row) => (
                <tr key={String(row[primaryKey])} className="hover:bg-slate-50/80">
                  {columns.map((col) => (
                    <td key={col.key} className="px-4 py-3 text-slate-700 align-top">
                      {String(row[col.key] ?? '-').slice(0, 120)}
                    </td>
                  ))}
                  <td className="px-4 py-3 text-right whitespace-nowrap space-x-2">
                    <button
                      type="button"
                      onClick={() => openEdit(row)}
                      aria-label="Edit data"
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-febi-green-soft text-febi-green hover:bg-febi-green hover:text-white text-xs font-semibold transition-colors"
                    >
                      <PencilSimple size={14} aria-hidden="true" />
                      <span>Edit</span>
                    </button>
                    {!disableDelete && (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(row[primaryKey])}
                        aria-label="Hapus data"
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-red-50 text-red-700 hover:bg-red-600 hover:text-white text-xs font-semibold transition-colors"
                      >
                        <Trash size={14} aria-hidden="true" />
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
                {editingRow ? `Edit ${title}` : `Tambah ${title}`}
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
              {fields.map((field) => (
                <div key={field.name}>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    {field.label}
                  </label>
                  {field.type === 'textarea' ? (
                    <textarea
                      rows={4}
                      required={field.required}
                      value={String(formData[field.name] ?? '')}
                      onChange={(e) => setFormData({ ...formData, [field.name]: e.target.value })}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-febi-green focus:outline-none"
                    />
                  ) : field.type === 'select' ? (
                    <select
                      value={String(formData[field.name] ?? '')}
                      onChange={(e) => setFormData({ ...formData, [field.name]: e.target.value })}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white focus:border-febi-green focus:outline-none"
                    >
                      {field.options?.map((opt) => (
                        <option key={String(opt.value)} value={String(opt.value)}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  ) : field.type === 'checkbox' ? (
                    <label className="inline-flex items-center gap-2 text-sm text-slate-700">
                      <input
                        type="checkbox"
                        checked={Boolean(Number(formData[field.name] ?? 0))}
                        onChange={(e) =>
                          setFormData({ ...formData, [field.name]: e.target.checked ? 1 : 0 })
                        }
                        className="rounded border-slate-300 text-febi-green focus:ring-febi-green"
                      />
                      <span>Aktif / Dipublikasikan</span>
                    </label>
                  ) : field.type === 'upload-image' || field.type === 'upload-pdf' ? (
                    <div className="space-y-2">
                      {field.type === 'upload-image' && Boolean(formData[field.name]) && (
                        <div className="relative w-full max-w-xs aspect-video rounded-xl overflow-hidden border border-slate-200 bg-slate-50">
                          <img
                            src={String(formData[field.name])}
                            alt={`Pratinjau ${field.label}`}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      )}
                      <input
                        type="text"
                        value={String(formData[field.name] ?? '')}
                        onChange={(e) => setFormData({ ...formData, [field.name]: e.target.value })}
                        placeholder="URL file atau unggah dari perangkat..."
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-febi-green focus:outline-none"
                      />
                      <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-febi-green-soft text-xs font-semibold text-febi-green cursor-pointer">
                        <UploadSimple size={15} aria-hidden="true" />
                        <span>
                          {uploadingField === field.name
                            ? 'Memvalidasi & Mengunggah...'
                            : field.type === 'upload-pdf'
                              ? 'Unggah PDF Aman'
                              : 'Unggah Gambar Aman'}
                        </span>
                        <input
                          type="file"
                          accept={field.type === 'upload-pdf' ? 'application/pdf' : 'image/*'}
                          className="hidden"
                          onChange={(e) =>
                            handleUpload(
                              field.name,
                              field.type === 'upload-pdf' ? 'pdf' : 'image',
                              e.target.files?.[0] || null
                            )
                          }
                        />
                      </label>
                    </div>
                  ) : (
                    <input
                      type={field.type}
                      required={field.required}
                      placeholder={field.placeholder}
                      value={String(formData[field.name] ?? '')}
                      onChange={(e) => setFormData({ ...formData, [field.name]: e.target.value })}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-febi-green focus:outline-none"
                    />
                  )}
                </div>
              ))}

              <div className="pt-4 border-t border-slate-200 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-xl bg-febi-green hover:bg-febi-green-light text-white text-sm font-semibold disabled:opacity-60"
                >
                  {saving ? 'Menyimpan...' : 'Simpan Perubahan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Custom Delete Confirmation Modal */}
      {confirmDeleteId !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl border border-slate-200">
            <h3 className="font-serif text-lg font-bold text-slate-900">Konfirmasi Hapus</h3>
            <p className="mt-2 text-sm text-slate-600">
              Apakah Anda yakin ingin menghapus data ini? Tindakan ini tidak dapat dibatalkan.
            </p>
            <div className="mt-5 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmDeleteId(null)}
                className="px-4 py-2 rounded-xl border border-slate-300 text-sm font-semibold text-slate-700"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => handleDelete(confirmDeleteId)}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-semibold"
              >
                Ya, Hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

