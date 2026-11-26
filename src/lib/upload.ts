import { put } from '@vercel/blob';
import sharp from 'sharp';
import { v4 as uuidv4 } from 'uuid';

export type AllowedUploadKind = 'image' | 'pdf';

interface UploadResult {
  fileUrl: string;
  fileSizeLabel: string;
  mimeType: string;
}

const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB
const MAX_PDF_BYTES = 15 * 1024 * 1024; // 15 MB

function detectMagicType(buf: Buffer): 'jpeg' | 'png' | 'webp' | 'pdf' | null {
  if (buf.length < 12) return null;

  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return 'jpeg';
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return 'png';
  }
  // WebP: RIFF....WEBP
  if (
    buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buf.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'webp';
  }
  // PDF: %PDF-
  if (buf.subarray(0, 5).toString('ascii') === '%PDF-') {
    return 'pdf';
  }

  return null;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

/**
 * Validasi file berbasis Magic Bytes biner, re-encode gambar dengan sharp
 * untuk menghapus EXIF/payload tersembunyi, dan simpan ke Vercel Blob Storage.
 */
export async function validateAndSaveUpload(
  file: File,
  kind: AllowedUploadKind
): Promise<UploadResult> {
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    throw new Error('Konfigurasi BLOB_READ_WRITE_TOKEN belum diatur.');
  }

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  if (kind === 'image' && buffer.length > MAX_IMAGE_BYTES) {
    throw new Error('Ukuran gambar melebihi batas maksimal 5 MB.');
  }
  if (kind === 'pdf' && buffer.length > MAX_PDF_BYTES) {
    throw new Error('Ukuran dokumen PDF melebihi batas maksimal 15 MB.');
  }

  const detected = detectMagicType(buffer);
  if (!detected) {
    throw new Error('Signature biner file tidak valid atau tidak diizinkan.');
  }

  const id = uuidv4();

  if (kind === 'pdf') {
    if (detected !== 'pdf') {
      throw new Error('File bukan dokumen PDF yang valid.');
    }
    const blob = await put(`febi/documents/${id}.pdf`, buffer, {
      access: 'public',
      contentType: 'application/pdf',
      addRandomSuffix: false,
    });
    return {
      fileUrl: blob.url,
      fileSizeLabel: formatBytes(buffer.length),
      mimeType: 'application/pdf',
    };
  }

  if (detected === 'pdf') {
    throw new Error('File gambar harus berformat JPG, PNG, atau WebP.');
  }

  // Re-encode gambar menggunakan sharp (menghapus metadata EXIF & script sisipan)
  const cleanWebpBuffer = await sharp(buffer)
    .rotate()
    .webp({ quality: 86 })
    .toBuffer();

  const blob = await put(`febi/images/${id}.webp`, cleanWebpBuffer, {
    access: 'public',
    contentType: 'image/webp',
    addRandomSuffix: false,
  });

  return {
    fileUrl: blob.url,
    fileSizeLabel: formatBytes(cleanWebpBuffer.length),
    mimeType: 'image/webp',
  };
}
