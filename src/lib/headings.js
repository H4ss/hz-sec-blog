// Must stay in sync with the heading id logic in MarkdownComponents.js
export function extractHeadings(content) {
    const headingRegex = /^##\s+(.+)$/gm;
    const headings = [];
    let match;
    while ((match = headingRegex.exec(content)) !== null) {
        const text = match[1];
        const id = text
            .toLowerCase()
            .replace(/[^a-z0-9\s-]/g, '')
            .replace(/\s+/g, '-');
        headings.push({ text, id });
    }
    return headings;
}
