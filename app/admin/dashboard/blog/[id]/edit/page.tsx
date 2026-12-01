import { notFound } from "next/navigation";
import { getBlogPostById } from "@/lib/data/blog";
import { getBlogLinkOptions } from "@/lib/data/blog-options";
import { GlassCard } from "@/components/ui/GlassCard";
import { BlogPostForm } from "@/components/admin/blog/BlogPostForm";
import { updateBlogPost } from "../../actions";
import { RevisionHistory } from "@/components/admin/control/RevisionHistory";

export default async function EditBlogPostPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [post, options] = await Promise.all([getBlogPostById(id), getBlogLinkOptions()]);
  if (!post) notFound();

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-2xl font-bold text-hi">Edit Blog Post</h1>
      <GlassCard className="mt-6">
        <BlogPostForm post={post} action={updateBlogPost.bind(null, id)} {...options} />
      </GlassCard>
      <RevisionHistory table="blog_posts" id={id} />
    </div>
  );
}
