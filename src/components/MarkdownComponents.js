'use client';

import Image from 'next/image';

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
 * Shared markdown component overrides for ReactMarkdown.
 * Use: <ReactMarkdown components={markdownComponents} ...>
 */
export const markdownComponents = {
    img: ({ node, ...props }) => <MarkdownImage {...props} />,
};
