import { getContentList } from '@/lib/content';
import PortfolioClient from './PortfolioClient';

export const metadata = {
    title: 'Portfolio — H4ss',
    description: 'Security tools, open-source projects, and development work by H4ss.',
};

export default function PortfolioPage() {
    const projects = getContentList('projects');

    return <PortfolioClient projects={projects} />;
}
