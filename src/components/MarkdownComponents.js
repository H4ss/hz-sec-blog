'use client';

import { createContext, useContext } from 'react';

/**
 * Set while rendering a paragraph that mixes an image with text: a <figure>
 * is not allowed inside a <p>, so such an image renders as a plain <img>.
 */
const InlineImageContext = createContext(false);

/**
 * Custom image component for markdown rendering.
 * Wraps images in <figure> with rounded corners and optional caption.
 *
 * Usage in markdown:
 *   ![This is the caption](/images/screenshot.png)
 *
 * The alt text becomes the figure caption automatically.
 */
export function MarkdownImage({ src, alt, ...props }) {
    const inline = useContext(InlineImageContext);

    if (inline) {
        return (
            <img
                src={src}
                alt={alt || ''}
                loading="lazy"
                className="md-inline-img"
                {...props}
            />
        );
    }

    return (
        <figure className="md-figure">
            <img
                src={src}
                alt={alt || ''}
                loading="lazy"
                className="md-figure-img"
                {...props}
            />
            {alt && alt.trim() !== '' && (
                <figcaption className="md-figure-caption">{alt}</figcaption>
            )}
        </figure>
    );
}

/**
 * Anchor id for a `##` heading — must match extractHeadings() in the
 * write-up page so the table of contents actually jumps somewhere.
 */
export function headingSlug(children) {
    const text = typeof children === 'string' ? children : String(children);
    return text
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-');
}

/**
 * True when a paragraph holds nothing but images (and whitespace).
 * Markdown wraps a lone image in a <p>, but <figure> is not allowed inside
 * one — the browser would close the <p> early and break hydration.
 */
function isImageOnlyParagraph(node) {
    if (!node?.children?.length) return false;
    return node.children.every(
        (child) =>
            (child.type === 'element' && child.tagName === 'img') ||
            (child.type === 'text' && child.value.trim() === '')
    );
}

/**
 * Shared markdown component overrides for ReactMarkdown.
 * Use: <ReactMarkdown components={markdownComponents} ...>
 */
export const markdownComponents = {
    img: ({ node, ...props }) => <MarkdownImage {...props} />,
    p: ({ node, children, ...props }) =>
        isImageOnlyParagraph(node) ? (
            <>{children}</>
        ) : (
            <InlineImageContext.Provider value={true}>
                <p {...props}>{children}</p>
            </InlineImageContext.Provider>
        ),
};
