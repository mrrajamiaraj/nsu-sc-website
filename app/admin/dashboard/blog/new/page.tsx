import { PageHeader } from "@/components/admin/ui/Backstage";
import { BlogPostForm } from "@/components/admin/blog/BlogPostForm";
import { createBlogPost } from "../actions";
import { getBlogLinkOptions } from "@/lib/data/blog-options";

export default async function NewBlogPostPage() {
  const options = await getBlogLinkOptions();
  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Backstage / Newsroom / Gazette / New" title="New" outline="Story" subline="It goes to print when you publish: the newest story leads the front page." />
      <BlogPostForm action={createBlogPost} {...options} />
    </div>
  );
}
