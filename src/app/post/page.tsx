import { PostView } from "@/components/post-view";

export default async function PostPage({ searchParams }: { searchParams: Promise<{ link?: string }> }) {
  const { link } = await searchParams;
  return <PostView initialLink={link ?? ""} />;
}
