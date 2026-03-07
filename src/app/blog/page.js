import { getContentList, getAllTags } from '@/lib/content';
import BlogClient from './BlogClient';

export const metadata = {
    title: 'Blog — H4ss',
    description: 'Cybersecurity articles, tutorials, and insights by H4ss.',
};

export default function BlogPage() {
    const posts = getContentList('blog');
    const tags = getAllTags('blog');

    return <BlogClient posts={posts} tags={tags} />;
}
