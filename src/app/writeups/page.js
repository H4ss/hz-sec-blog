import { getContentList, getAllTags } from '@/lib/content';
import WriteupsClient from './WriteupsClient';

export const metadata = {
    title: 'Write-ups — H4ss',
    description: 'PoC write-ups, CTF solutions, and vulnerability research by H4ss.',
};

export default function WriteupsPage() {
    const writeups = getContentList('writeups');
    const tags = getAllTags('writeups');

    return <WriteupsClient writeups={writeups} tags={tags} />;
}
