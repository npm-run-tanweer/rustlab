import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { getProjectById, projectsData } from '@/lib/content/projects';
import { ProjectDetailClient } from './ProjectDetailClient';

export function generateStaticParams() {
  return projectsData.map((p) => ({ id: p.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const project = getProjectById(id);
  if (!project) return { title: 'Project Not Found | RustLab' };
  return {
    title: `${project.title} | RustLab Projects`,
    description: project.summary,
  };
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const project = getProjectById(id);
  if (!project) notFound();
  return <ProjectDetailClient project={project} />;
}
