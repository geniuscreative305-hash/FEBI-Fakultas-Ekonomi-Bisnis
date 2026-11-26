import { Footer } from '@/components/layout/Footer';
import { MainNavbar } from '@/components/layout/MainNavbar';
import { TopUtilityBar } from '@/components/layout/TopUtilityBar';
import {
  getNavigationMenusTree,
  getPrograms,
  getSiteSettings,
} from '@/lib/public-data';

export const dynamic = 'force-dynamic';

export default async function PublicLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [settings, programs, menus] = await Promise.all([
    getSiteSettings(),
    getPrograms(),
    getNavigationMenusTree(),
  ]);

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <TopUtilityBar settings={settings} />
      <MainNavbar programs={programs} menus={menus} />
      <main className="flex-1">{children}</main>
      <Footer settings={settings} programs={programs} />
    </div>
  );
}
