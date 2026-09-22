'use client';

import MarkdownContent from '@/components/MarkdownContent';

/** Same pipeline as the public article pages, so what you see is what ships. */
export default function MarkdownPreview({ children }) {
    return <MarkdownContent className="markdown-content">{children}</MarkdownContent>;
}
