import { Metadata } from 'next';
import PlaygroundClient from './PlaygroundClient';

export const metadata: Metadata = {
  title: 'Rust Playground | RustLab',
  description: 'Write, run, and share Rust code in the browser.',
};

export default function PlaygroundPage() {
  return <PlaygroundClient />;
}