import { query } from './db';
import type {
  CategoryRow,
  DeanGalleryPhotoRow,
  DocumentRow,
  DynamicPageRow,
  EventRow,
  GalleryRow,
  HeroSlideRow,
  LecturerRow,
  NavigationMenuNode,
  NavigationMenuRow,
  PageRow,
  PostRow,
  ProgramRow,
  SettingRow,
  SiteSettingsMap,
} from './types';

const DEFAULT_SETTINGS: SiteSettingsMap = {
  site_name: 'FEBI — Fakultas Ekonomi dan Bisnis Islam',
  site_short_name: 'FEBI',
  site_tagline: 'Membangun Peradaban Ekonomi Syariah yang Unggul & Berintegritas',
  contact_phone: '(021) 7401-2345',
  contact_email: 'humas@febi.ac.id',
  contact_address: 'Jl. Ir. H. Juanda No. 95, Kampus Terpadu Ekonomi Islam',
  office_hours: 'Senin – Jumat: 08.00 – 16.00 WIB',
  dean_name: 'Prof. Dr. H. Ahmad Fauzi, M.Ag.',
  dean_title: 'Dekan Fakultas Ekonomi dan Bisnis Islam',
  dean_welcome:
    'Selamat datang di portal resmi Fakultas Ekonomi dan Bisnis Islam (FEBI). Kami berkomitmen melahirkan generasi ekonom, bankir, akuntan, dan wirausahawan syariah yang unggul dalam penguasaan teknologi bisnis modern sekaligus kokoh dalam etika muamalah Islam.',
  stat_programs: '4 Prodi',
  stat_students: '2.850+',
  stat_accreditation: 'Unggul',
  stat_partners: '45+ Mitra',
  siakad_url: 'https://siakad.febi.ac.id',
  pmb_url: 'https://pmb.febi.ac.id',
};

export async function getSiteSettings(): Promise<SiteSettingsMap> {
  try {
    const rows = await query<SettingRow>(
      'SELECT setting_key, setting_value FROM febi_core_settings'
    );
    const map: SiteSettingsMap = { ...DEFAULT_SETTINGS };
    for (const row of rows) {
      map[row.setting_key] = row.setting_value;
    }
    return map;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export async function getPrograms(): Promise<ProgramRow[]> {
  try {
    return await query<ProgramRow>(
      'SELECT * FROM febi_core_programs ORDER BY id ASC'
    );
  } catch {
    return [];
  }
}

export async function getProgramBySlug(slug: string): Promise<ProgramRow | null> {
  try {
    const rows = await query<ProgramRow>(
      'SELECT * FROM febi_core_programs WHERE slug = $1 LIMIT 1',
      [slug]
    );
    return rows[0] || null;
  } catch {
    return null;
  }
}

export async function getPageBySlug(slug: string): Promise<PageRow | null> {
  try {
    const rows = await query<PageRow>(
      'SELECT * FROM febi_core_pages WHERE slug = $1 AND is_published = TRUE LIMIT 1',
      [slug]
    );
    return rows[0] || null;
  } catch {
    return null;
  }
}

export async function getPublishedPages(): Promise<PageRow[]> {
  try {
    return await query<PageRow>(
      'SELECT id, title, slug, menu_group, banner_image, is_published, updated_at FROM febi_core_pages WHERE is_published = TRUE ORDER BY id ASC'
    );
  } catch {
    return [];
  }
}

export async function getUpcomingEvents(limit = 3): Promise<EventRow[]> {
  try {
    return await query<EventRow>(
      `SELECT * FROM febi_core_events
       WHERE is_published = TRUE
       ORDER BY start_date ASC
       LIMIT $1`,
      [limit]
    );
  } catch {
    return [];
  }
}

export async function getAllEvents(academicYear?: string, month?: string): Promise<EventRow[]> {
  try {
    const conditions: string[] = ['is_published = TRUE'];
    const params: unknown[] = [];

    if (academicYear && academicYear !== 'all') {
      params.push(academicYear);
      conditions.push(`academic_year = $${params.length}`);
    }
    if (month && month !== 'all') {
      params.push(Number(month));
      conditions.push(`EXTRACT(MONTH FROM start_date) = $${params.length}`);
    }

    return await query<EventRow>(
      `SELECT * FROM febi_core_events WHERE ${conditions.join(' AND ')} ORDER BY start_date ASC`,
      params
    );
  } catch {
    return [];
  }
}

export async function getLecturers(programId?: string, q?: string): Promise<LecturerRow[]> {
  try {
    const conditions: string[] = ['l.is_active = TRUE'];
    const params: unknown[] = [];

    if (programId === 'tendik') {
      conditions.push("l.role_type = 'tendik'");
    } else if (programId && programId !== 'all') {
      params.push(Number(programId));
      conditions.push(`l.program_id = $${params.length}`);
    }

    if (q && q.trim()) {
      const like = `%${q.trim()}%`;
      const p1 = params.push(like);
      const p2 = params.push(like);
      const p3 = params.push(like);
      conditions.push(
        `(l.full_name ILIKE $${p1} OR l.expertise ILIKE $${p2} OR l.functional_position ILIKE $${p3})`
      );
    }

    return await query<LecturerRow>(
      `SELECT l.*, p.prodi_name
       FROM febi_core_lecturers l
       LEFT JOIN febi_core_programs p ON p.id = l.program_id
       WHERE ${conditions.join(' AND ')}
       ORDER BY l.sort_order ASC, l.full_name ASC`,
      params
    );
  } catch {
    return [];
  }
}

export async function getDocuments(category?: string, q?: string): Promise<DocumentRow[]> {
  try {
    const conditions: string[] = ['1=1'];
    const params: unknown[] = [];

    if (category && category !== 'all') {
      params.push(category);
      conditions.push(`doc_category = $${params.length}`);
    }
    if (q && q.trim()) {
      const like = `%${q.trim()}%`;
      const p1 = params.push(like);
      const p2 = params.push(like);
      conditions.push(`(title ILIKE $${p1} OR description ILIKE $${p2})`);
    }

    return await query<DocumentRow>(
      `SELECT * FROM febi_core_documents WHERE ${conditions.join(' AND ')} ORDER BY published_at DESC`,
      params
    );
  } catch {
    return [];
  }
}

export async function getGalleryItems(limit = 8): Promise<GalleryRow[]> {
  try {
    return await query<GalleryRow>(
      'SELECT * FROM febi_core_gallery ORDER BY id ASC LIMIT $1',
      [limit]
    );
  } catch {
    return [];
  }
}

export async function getCategories(): Promise<CategoryRow[]> {
  try {
    return await query<CategoryRow>('SELECT * FROM febi_core_categories ORDER BY name ASC');
  } catch {
    return [];
  }
}

export async function getPostsPaginated(opts: {
  page?: number;
  pageSize?: number;
  categorySlug?: string;
  q?: string;
}): Promise<{ posts: PostRow[]; total: number }> {
  try {
    const page = Math.max(1, opts.page || 1);
    const pageSize = Math.min(24, Math.max(1, opts.pageSize || 6));
    const offset = (page - 1) * pageSize;

    const conditions: string[] = ["p.status = 'published'"];
    const params: unknown[] = [];

    if (opts.categorySlug && opts.categorySlug !== 'all') {
      params.push(opts.categorySlug);
      conditions.push(`c.slug = $${params.length}`);
    }
    if (opts.q && opts.q.trim()) {
      const like = `%${opts.q.trim()}%`;
      const p1 = params.push(like);
      const p2 = params.push(like);
      conditions.push(`(p.title ILIKE $${p1} OR p.excerpt ILIKE $${p2})`);
    }

    const whereClause = conditions.join(' AND ');

    const countRows = await query<{ total: number }>(
      `SELECT COUNT(*) AS total
       FROM febi_core_posts p
       LEFT JOIN febi_core_categories c ON c.id = p.category_id
       WHERE ${whereClause}`,
      params
    );
    const total = Number(countRows[0]?.total || 0);

    const limitIdx = params.length + 1;
    const offsetIdx = params.length + 2;

    const posts = await query<PostRow>(
      `SELECT p.*, c.name AS category_name, c.slug AS category_slug, o.name AS author_name
       FROM febi_core_posts p
       LEFT JOIN febi_core_categories c ON c.id = p.category_id
       LEFT JOIN febi_core_operators o ON o.id = p.author_id
       WHERE ${whereClause}
       ORDER BY p.published_at DESC
       LIMIT $${limitIdx} OFFSET $${offsetIdx}`,
      [...params, pageSize, offset]
    );

    return { posts, total };
  } catch {
    return { posts: [], total: 0 };
  }
}

export async function getPostBySlug(slug: string): Promise<PostRow | null> {
  try {
    const rows = await query<PostRow>(
      `SELECT p.*, c.name AS category_name, c.slug AS category_slug, o.name AS author_name
       FROM febi_core_posts p
       LEFT JOIN febi_core_categories c ON c.id = p.category_id
       LEFT JOIN febi_core_operators o ON o.id = p.author_id
       WHERE p.slug = $1 AND p.status = 'published'
       LIMIT 1`,
      [slug]
    );
    return rows[0] || null;
  } catch {
    return null;
  }
}

export async function getDynamicPageBySlug(slug: string): Promise<DynamicPageRow | null> {
  try {
    const rows = await query<DynamicPageRow>(
      "SELECT * FROM pages WHERE slug = $1 AND status = 'published' LIMIT 1",
      [slug]
    );
    return rows[0] || null;
  } catch {
    return null;
  }
}

export async function getDynamicPages(): Promise<DynamicPageRow[]> {
  try {
    return await query<DynamicPageRow>(
      "SELECT * FROM pages WHERE status = 'published' ORDER BY title ASC"
    );
  } catch {
    return [];
  }
}

export async function getNavigationMenusTree(): Promise<NavigationMenuNode[]> {
  try {
    const rows = await query<NavigationMenuRow>(
      `SELECT * FROM navigation_menus
       WHERE is_active = TRUE
       ORDER BY COALESCE(parent_id, 0) ASC, order_index ASC, id ASC`
    );
    if (rows.length === 0) return [];

    const map = new Map<number, NavigationMenuNode>();
    const roots: NavigationMenuNode[] = [];

    for (const row of rows) {
      map.set(row.id, { ...row, children: [] });
    }
    for (const row of rows) {
      const node = map.get(row.id)!;
      if (row.parent_id !== null && map.has(row.parent_id)) {
        map.get(row.parent_id)!.children.push(node);
      } else if (row.parent_id === null) {
        roots.push(node);
      }
    }
    return roots;
  } catch {
    return [];
  }
}

export async function getHeroSlides(): Promise<HeroSlideRow[]> {
  try {
    return await query<HeroSlideRow>(
      'SELECT * FROM hero_slides WHERE is_active = TRUE ORDER BY order_index ASC, id ASC LIMIT 10'
    );
  } catch {
    return [];
  }
}

export async function getDeanGalleryPhotos(): Promise<DeanGalleryPhotoRow[]> {
  try {
    return await query<DeanGalleryPhotoRow>(
      'SELECT * FROM dean_gallery_photos WHERE is_active = TRUE ORDER BY order_index ASC, id DESC LIMIT 12'
    );
  } catch {
    return [];
  }
}
