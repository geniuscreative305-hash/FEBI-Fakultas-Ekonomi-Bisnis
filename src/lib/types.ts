export type OperatorRole = 'superadmin' | 'editor';
export type PageMenuGroup = 'profil' | 'akademik' | 'fasilitas' | 'layanan';
export type LecturerRoleType = 'dosen' | 'tendik';
export type PostStatus = 'draft' | 'published';

export interface OperatorRow {
  id: number;
  uuid: string;
  name: string;
  email: string;
  password_hash: string;
  role: OperatorRole;
  failed_attempts: number;
  locked_until: Date | string | null;
  created_at: Date | string;
}

export interface PageRow {
  id: number;
  title: string;
  slug: string;
  menu_group: PageMenuGroup;
  content: string;
  banner_image: string | null;
  is_published: boolean | number;
  updated_at: Date | string;
}

export interface ProgramRow {
  id: number;
  prodi_name: string;
  slug: string;
  degree: string;
  accreditation: string;
  vision_mission: string;
  career_prospects: string;
  curriculum_summary: string;
  thumbnail: string | null;
  updated_at: Date | string;
}

export interface LecturerRow {
  id: number;
  nidn_nip: string;
  full_name: string;
  photo_url: string | null;
  role_type: LecturerRoleType;
  program_id: number | null;
  prodi_name?: string | null;
  functional_position: string;
  expertise: string;
  scholar_url: string | null;
  sinta_url: string | null;
  sort_order: number;
  is_active: boolean | number;
  updated_at: Date | string;
}

export interface EventRow {
  id: number;
  title: string;
  event_category: string;
  start_date: string;
  end_date: string | null;
  location_or_note: string;
  academic_year: string;
  is_published: boolean | number;
  created_at: Date | string;
}

export interface DocumentRow {
  id: number;
  title: string;
  slug: string;
  doc_category: string;
  description: string;
  file_url: string;
  file_size: string;
  download_count: number;
  published_at: Date | string;
}

export interface CategoryRow {
  id: number;
  name: string;
  slug: string;
}

export interface PostRow {
  id: number;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  thumbnail: string | null;
  category_id: number | null;
  category_name?: string | null;
  category_slug?: string | null;
  author_id: number | null;
  author_name?: string | null;
  views: number;
  status: PostStatus;
  published_at: Date | string;
}

export interface GalleryRow {
  id: number;
  title: string;
  category: string;
  description: string;
  image_url: string;
  created_at: Date | string;
}

export interface SettingRow {
  setting_key: string;
  setting_value: string;
  updated_at: Date | string;
}

export interface HoneypotLogRow {
  id: number;
  ip_address: string;
  user_agent: string;
  trap_endpoint: string;
  attack_type: string;
  payload_attempt: string;
  is_blocked: boolean | number;
  blocked_until: Date | string | null;
  is_read: boolean | number;
  created_at: Date | string;
}

export type SiteSettingsMap = Record<string, string>;

export type DynamicPageStatus = 'published' | 'draft';

export interface DynamicPageRow {
  id: number;
  title: string;
  slug: string;
  content: string;
  banner_url: string | null;
  status: DynamicPageStatus;
  created_at: Date | string;
  updated_at: Date | string;
}

export type MenuTargetType = 'page' | 'prodi' | 'post_category' | 'internal' | 'custom';

export interface NavigationMenuRow {
  id: number;
  label: string;
  url: string;
  target_type: MenuTargetType;
  parent_id: number | null;
  order_index: number;
  is_active: boolean | number;
  open_in_new_tab: boolean | number;
  created_at?: Date | string;
  updated_at?: Date | string;
}

export interface NavigationMenuNode extends NavigationMenuRow {
  children: NavigationMenuNode[];
}

export interface HeroSlideRow {
  id: number;
  badge_label: string;
  title: string;
  description: string;
  image_url: string;
  cta1_text: string;
  cta1_url: string;
  cta2_text: string;
  cta2_url: string;
  order_index: number;
  is_active: boolean;
  created_at: Date | string;
  updated_at: Date | string;
}

export interface DeanGalleryPhotoRow {
  id: number;
  image_url: string;
  caption: string;
  order_index: number;
  is_active: boolean | number;
  created_at: Date | string;
}
