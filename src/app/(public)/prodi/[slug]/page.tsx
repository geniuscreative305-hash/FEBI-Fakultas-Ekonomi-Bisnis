import ProgramDetailPage from '@/app/(public)/akademik/[prodi]/page';

export const dynamic = 'force-dynamic';

export default async function ProdiSlugPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <ProgramDetailPage params={Promise.resolve({ prodi: slug })} />;
}

