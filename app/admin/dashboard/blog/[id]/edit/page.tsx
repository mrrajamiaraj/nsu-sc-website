import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { getBlogPostById } from "@/lib/data/blog";
import { getBlogLinkOptions } from "@/lib/data/blog-options";
import { dateline, postSlug } from "@/lib/blog";
import { AdminButton, MetaLine, PageHeader, shortId } from "@/components/admin/ui/Backstage";
import { BlogPostForm } from "@/components/admin/blog/BlogPostForm";
import { updateBlogPost } from "../../actions";
import { RevisionHistory } from "@/components/admin/control/RevisionHistory";

export default async function EditBlogPostPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [post, options] = await Promise.all([getBlogPostById(id), getBlogLinkOptions()]);
  if (!post) notFound();

  return (
    <div className="space-y-6">
      <div>
        <PageHeader
          eyebrow={`Backstage / Newsroom / Gazette / ${post.category}`}
          title="Edit"
          outline="Story"
          subline={post.title}
          actions={
            <AdminButton href={`/blog/${postSlug(post)}`} variant="secondary" size="sm" icon={ExternalLink}>
              View story
            </AdminButton>
          }
        />
        <MetaLine className="mt-3" items={[`ID ${shortId(post.id)}`, dateline(post.date), `By ${post.author}`]} />
      </div>
      <BlogPostForm post={post} action={updateBlogPost.bind(null, id)} {...options} />
      <RevisionHistory table="blog_posts" id={id} />
    </div>
  );
}
