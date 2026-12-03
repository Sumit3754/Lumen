'use client';

import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

// Tailwind has no typography plugin here, so style each element explicitly.
const components = {
  h1: (props) => <h2 className="mt-8 font-display text-3xl font-extrabold text-text" {...props} />,
  h2: (props) => <h2 className="mt-8 font-display text-2xl font-extrabold text-text first:mt-0" {...props} />,
  h3: (props) => <h3 className="mt-6 font-display text-xl font-extrabold text-text" {...props} />,
  p: (props) => <p className="mt-4 text-[15px] leading-8 text-text/90" {...props} />,
  ul: (props) => <ul className="mt-4 list-disc space-y-2 pl-6 text-[15px] leading-7 text-text/90" {...props} />,
  ol: (props) => <ol className="mt-4 list-decimal space-y-2 pl-6 text-[15px] leading-7 text-text/90" {...props} />,
  li: (props) => <li className="pl-1" {...props} />,
  strong: (props) => <strong className="font-extrabold text-text" {...props} />,
  a: (props) => <a className="font-bold text-primary underline underline-offset-2" target="_blank" rel="noreferrer" {...props} />,
  blockquote: (props) => (
    <blockquote className="mt-4 rounded-input border-l-4 border-accent bg-accent/10 px-4 py-3 text-sm leading-7 text-text" {...props} />
  ),
  table: (props) => (
    <div className="mt-4 overflow-x-auto rounded-input border border-[#ded7cd]">
      <table className="w-full border-collapse text-left text-sm" {...props} />
    </div>
  ),
  thead: (props) => <thead className="bg-[#f3eee7]" {...props} />,
  th: (props) => <th className="border-b border-[#ded7cd] px-3 py-2 font-extrabold text-text" {...props} />,
  td: (props) => <td className="border-b border-[#ece6dd] px-3 py-2 align-top text-text/90" {...props} />,
  hr: () => <hr className="my-8 border-[#ded7cd]" />,
  pre: (props) => (
    <pre className="mt-4 overflow-x-auto rounded-input bg-[#1f2a24] p-4 text-[13px] leading-6 text-[#e9f1ec]" {...props} />
  ),
  code: ({ className, children, ...props }) => {
    const isBlock = /language-/.test(className ?? '') || String(children).includes('\n');
    if (isBlock) {
      return <code className={`font-mono ${className ?? ''}`} {...props}>{children}</code>;
    }
    return (
      <code className="rounded bg-[#efe8de] px-1.5 py-0.5 font-mono text-[13px] text-[#7a3d10]" {...props}>
        {children}
      </code>
    );
  },
};

export function Markdown({ children }) {
  return (
    <div className="lesson-markdown">
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
        {children ?? ''}
      </ReactMarkdown>
    </div>
  );
}
