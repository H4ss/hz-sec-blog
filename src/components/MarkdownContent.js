'use client';

import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeHighlight from 'rehype-highlight';
import { markdownComponents, headingSlug } from './MarkdownComponents';

/**
 * The one place markdown is turned into HTML — article pages and the studio
 * preview both go through it, so the preview can't drift from the real page.
 *
 * It has to be a client component: `markdownComponents` lives behind the
 * 'use client' boundary, and handing that object to ReactMarkdown from a
 * server component silently drops the overrides (no <figure>, no captions).
 * Next still prerenders this on the server, so the HTML stays indexable.
 */
export default function MarkdownContent({ children, className, headingIds = false }) {
    const components = headingIds
        ? {
            ...markdownComponents,
            h2: ({ node, children: heading, ...props }) => (
                <h2 id={headingSlug(heading)} {...props}>
                    {heading}
                </h2>
            ),
        }
        : markdownComponents;

    return (
        <div className={className}>
            <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                rehypePlugins={[rehypeHighlight]}
                components={components}
            >
                {children || ''}
            </ReactMarkdown>
        </div>
    );
}
