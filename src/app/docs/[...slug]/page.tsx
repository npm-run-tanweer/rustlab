import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { isValidElement, type ReactNode } from 'react';
import { compileMDX } from 'next-mdx-remote/rsc';
import remarkGfm from 'remark-gfm';
import fs from 'fs';
import path from 'path';
import { DocLayout } from '@/components/layouts/DocLayout';
import { getChapterMetadata, getAllSlugs } from '@/lib/content/sidebar';
import { CodeBlock, CodeTabs } from '@/components/ui/CodeBlock';
import { CalloutComponent } from '@/components/ui/Callout';
import { Icon } from '@/components/ui/Icon';
import { Ferris } from '@/components/ui/Ferris';
import { MdxPre } from '@/components/ui/MdxPre';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@/components/ui/table';
import { LearningCurveChart } from '@/components/charts/RustAreaCharts';
import {
  KnowledgeCheck,
  CodeComparison,
  StepByStepExample,
  KeyTakeaways,
} from '@/components/learning/LearningBlocks';
import {
  StackHeapDiagram,
  OwnershipExplorer,
  BorrowingExplorer,
} from '@/components/visualizations/MemoryVisuals';
import {
  LifetimeTimeline,
  DataStructureDiagram,
  SmartPointerDiagram,
} from '@/components/visualizations/TypeAndLayoutVisuals';
import {
  ControlFlowDiagram,
  TraitAndGenericDiagram,
  CompilationPipeline,
  CargoArchitectureDiagram,
} from '@/components/visualizations/FlowAndCompilerVisuals';
import {
  ConcurrencyDiagram,
  ConcurrencyExplorer,
} from '@/components/visualizations/ConcurrencyVisuals';
import {
  ProjectFlowDiagram,
  ProjectCodeWalkthrough,
} from '@/components/visualizations/ProjectVisuals';
import type { TocItem } from '@/types/documentation';

function remarkPreserveCodeMeta() {
  return (tree: unknown) => {
    function visit(node: { type?: string; meta?: string; data?: { hProperties?: Record<string, unknown> }; children?: unknown[] }) {
      if (node.type === 'code' && node.meta) {
        node.data = node.data || {};
        node.data.hProperties = node.data.hProperties || {};
        node.data.hProperties['data-meta'] = node.meta;
      }
      if (Array.isArray(node.children)) {
        for (const child of node.children) {
          if (child && typeof child === 'object') visit(child as typeof node);
        }
      }
    }
    if (tree && typeof tree === 'object') visit(tree as Parameters<typeof visit>[0]);
  };
}

function extractText(node: ReactNode): string {
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(extractText).join('');
  if (isValidElement<{ children?: ReactNode }>(node)) {
    return extractText(node.props.children);
  }
  return '';
}

function slugifyHeading(node: ReactNode): string {
  return extractText(node)
    .trim()
    .toLowerCase()
    .replace(/[^\w]+/g, '-');
}

const components = {
  CodeBlock,
  CodeTabs,
  Callout: CalloutComponent,
  Icon,
  LearningCurveChart,
  KnowledgeCheck,
  CodeComparison,
  StepByStepExample,
  KeyTakeaways,
  StackHeapDiagram,
  OwnershipExplorer,
  BorrowingExplorer,
  LifetimeTimeline,
  DataStructureDiagram,
  SmartPointerDiagram,
  ControlFlowDiagram,
  TraitAndGenericDiagram,
  CompilationPipeline,
  CargoArchitectureDiagram,
  ConcurrencyDiagram,
  ConcurrencyExplorer,
  ProjectFlowDiagram,
  ProjectCodeWalkthrough,
  h1: (props: React.HTMLAttributes<HTMLHeadingElement>) => (
    <h1 {...props} className="text-3xl font-semibold tracking-tight mb-6 mt-10 text-text-primary" />
  ),
  h2: (props: React.HTMLAttributes<HTMLHeadingElement>) => (
    <h2
      {...props}
      id={props.id ?? slugifyHeading(props.children)}
      className="scroll-mt-20 text-2xl font-semibold tracking-tight mb-4 mt-10 text-text-primary"
    />
  ),
  h3: (props: React.HTMLAttributes<HTMLHeadingElement>) => (
    <h3
      {...props}
      id={props.id ?? slugifyHeading(props.children)}
      className="scroll-mt-20 text-xl font-semibold tracking-tight mb-3 mt-8 text-text-primary"
    />
  ),
  h4: (props: React.HTMLAttributes<HTMLHeadingElement>) => (
    <h4
      {...props}
      id={props.id ?? slugifyHeading(props.children)}
      className="scroll-mt-20 text-lg font-semibold tracking-tight mb-2 mt-6 text-text-primary"
    />
  ),
  p: (props: React.HTMLAttributes<HTMLParagraphElement>) => (
    <p {...props} className="mb-4 leading-relaxed text-text-secondary" />
  ),
  a: (props: React.AnchorHTMLAttributes<HTMLAnchorElement>) => (
    <a {...props} className="text-accent hover:text-accent-hover underline underline-offset-2" />
  ),
  ul: (props: React.HTMLAttributes<HTMLUListElement>) => (
    <ul {...props} className="list-disc list-inside mb-4 space-y-2 text-text-secondary" />
  ),
  ol: (props: React.HTMLAttributes<HTMLOListElement>) => (
    <ol {...props} className="list-decimal list-inside mb-4 space-y-2 text-text-secondary" />
  ),
  li: (props: React.HTMLAttributes<HTMLLIElement>) => (
    <li {...props} className="leading-relaxed" />
  ),
  code: (props: React.HTMLAttributes<HTMLElement>) => {
    const isBlockCode =
      typeof props.className === 'string' && props.className.includes('language-');
    if (isBlockCode) {
      return <code {...props} />;
    }
    return (
      <code
        {...props}
        className="font-mono text-sm bg-bg-code px-1.5 py-0.5 rounded text-accent-dark"
      />
    );
  },
  pre: MdxPre,
  blockquote: (props: React.QuoteHTMLAttributes<HTMLQuoteElement>) => (
    <blockquote {...props} className="border-l-4 border-accent pl-4 italic text-text-secondary my-4" />
  ),
  table: Table,
  thead: TableHeader,
  tbody: TableBody,
  tr: TableRow,
  th: TableHead,
  td: TableCell,
  hr: (props: React.HTMLAttributes<HTMLHRElement>) => (
    <hr {...props} className="border-border-primary my-8" />
  ),
  kbd: (props: React.HTMLAttributes<HTMLElement>) => (
    <kbd {...props} className="font-mono text-xs bg-bg-tertiary px-1.5 py-0.5 rounded border border-border-primary" />
  ),
};

const contentDir = path.join(process.cwd(), 'src/content');

function getContent(slug: string): string | null {
  const filePath = path.join(contentDir, `${slug}.mdx`);
  if (!fs.existsSync(filePath)) return null;
  return fs.readFileSync(filePath, 'utf-8');
}

function extractTocItems(content: string): TocItem[] {
  const headingRegex = /^(#{2,4})\s+(.+)$/gm;
  const items: TocItem[] = [];
  let match;

  while ((match = headingRegex.exec(content)) !== null) {
    const level = match[1].length;
    const title = match[2].trim();
    const id = title.toLowerCase().replace(/[^\w]+/g, '-');
    items.push({ id, title, level });
  }

  const nested: TocItem[] = [];
  const stack: TocItem[] = [];

  for (const item of items) {
    while (stack.length > 0 && stack[stack.length - 1].level >= item.level) {
      stack.pop();
    }
    if (stack.length === 0) {
      nested.push(item);
    } else {
      if (!stack[stack.length - 1].children) {
        stack[stack.length - 1].children = [];
      }
      stack[stack.length - 1].children!.push(item);
    }
    stack.push(item);
  }

  return nested;
}

interface DocPageProps {
  params: Promise<{ slug: string[] }>;
}

export async function generateStaticParams() {
  const slugs = getAllSlugs();
  return slugs.map((slug) => ({ slug: slug.split('/') }));
}

export async function generateMetadata({ params }: DocPageProps): Promise<Metadata> {
  const resolvedParams = await params;
  const slug = resolvedParams.slug.join('/');
  const meta = getChapterMetadata(slug);

  if (!meta) {
    return { title: 'Page Not Found | RustLab' };
  }

  return {
    title: `${meta.title} | RustLab`,
    description: `Learn ${meta.title} through interactive documentation with visualizations and exercises.`,
  };
}

export default async function DocPage({ params }: DocPageProps) {
  const resolvedParams = await params;
  const slug = resolvedParams.slug.join('/');

  const meta = getChapterMetadata(slug);
  if (!meta) notFound();

  const content = getContent(slug);

  if (!content) {
    return (
      <DocLayout
        currentSlug={slug}
        title={meta.title}
        description={meta.learningObjectives[0]}
        learningObjectives={meta.learningObjectives}
      >
        <div className="not-prose rounded-2xl border border-border-primary bg-bg-secondary p-6 sm:p-8 flex flex-col sm:flex-row items-center gap-6">
          <Ferris pose="gesture" size={92} />
          <div className="space-y-3 text-center sm:text-left">
            <span className="inline-block rounded-full bg-accent-light px-2.5 py-0.5 font-mono text-xs font-medium text-accent-dark">
              Chapter {meta.index + 1} of {meta.total} · {meta.category}
            </span>
            <h2 className="text-xl font-semibold text-text-primary m-0">
              Ferris is still writing this chapter
            </h2>
            <p className="text-sm text-text-secondary m-0">
              This topic is part of the RustLab curriculum. In the meantime, explore the Getting
              Started chapters or practice directly in the Rust Lab and Playground.
            </p>
            <div className="flex flex-wrap justify-center sm:justify-start gap-3 pt-1">
              <Link
                href="/lab"
                className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white no-underline hover:bg-accent-hover"
              >
                <Icon name="flask" size={15} />
                Open Rust Lab
              </Link>
              <Link
                href="/playground"
                className="inline-flex items-center gap-1.5 rounded-lg border border-border-primary bg-bg-primary px-4 py-2 text-sm font-medium text-text-primary no-underline hover:bg-bg-hover"
              >
                <Icon name="terminal" size={15} />
                Try in Playground
              </Link>
            </div>
          </div>
        </div>
      </DocLayout>
    );
  }

  const tocItems = extractTocItems(content);
  const { content: mdxContent } = await compileMDX({
    source: content,
    components,
    options: {
      parseFrontmatter: true,
      blockJS: false,
      mdxOptions: {
        remarkPlugins: [remarkGfm, remarkPreserveCodeMeta],
      },
    },
  });

  return (
    <DocLayout
      currentSlug={slug}
      tocItems={tocItems}
      title={meta.title}
      description={meta.learningObjectives[0]}
      learningObjectives={meta.learningObjectives}
    >
      {mdxContent}
    </DocLayout>
  );
}
