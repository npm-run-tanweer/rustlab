import type { Metadata } from 'next';
import { getSidebarData } from '@/lib/content/sidebar';
import { LearnClient } from './LearnClient';

export const metadata: Metadata = {
  title: 'Learn Rust | RustLab',
  description: 'Structured learning path from Rust fundamentals to advanced systems programming.',
};

export default function LearnPage() {
  const sidebarData = getSidebarData();
  return <LearnClient categories={sidebarData} />;
}
