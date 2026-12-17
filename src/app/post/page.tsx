import { PostView } from "@/components/post-view";

export default async function PostPage({ searchParams }: { searchParams: Promise<{ link?: string }> }) {
  const { link } = await searchParams;
  return <PostView demo={process.env.CUECUP_DEMO_UPLOADS === "1"} initialLink={link ?? ""} />;
}
