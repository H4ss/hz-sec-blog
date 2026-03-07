import { getContentList } from '@/lib/content';
import HomeClient from './HomeClient';

export default function Home() {
  const posts = getContentList('blog').slice(0, 3);
  const projects = getContentList('projects').slice(0, 3);
  const writeups = getContentList('writeups').slice(0, 3);

  return <HomeClient posts={posts} projects={projects} writeups={writeups} />;
}
