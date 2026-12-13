import { Metadata } from 'next';
import LabClient from './LabClient';

export const metadata: Metadata = {
  title: 'Rust Lab | RustLab',
  description: 'Interactive visualizations for ownership, borrowing, lifetimes, and concurrency.',
};

export default function LabPage() {
  return <LabClient />;
}