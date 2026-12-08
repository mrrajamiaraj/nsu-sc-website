import Image from "next/image";
import Link from "next/link";
import { ExternalLink, Newspaper, Pencil, Plus } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { mapBlogPostRow } from "@/lib/mappers";
import { hasVisibleContent } from "@/lib/sanitize";
import { dateline, postSlug } from "@/lib/blog";
import { ConfirmDeleteButton } from "@/components/admin/ConfirmDeleteButton";
import { AdminButton, EmptyState, MetaLine, PageHeader, StatStrip, StatusChip, editFrame } from "@/components/admin/ui/Backstage";
import { IfCan } from "@/components/admin/access/IfCan";
import { cn } from "@/lib/utils";
import { deleteBlogPost } from "./actions";

// "The newsroom": every story, newest first (the order the Gazette prints them). A story
// without a body isn't printed, so it's flagged here.
export default async function AdminBlogPage() {
  const supabase = await createClient();
  const { data: rows } = await supabase.from("blog_posts").select("id, title, category, sport, date, author, slug, cover_image, content, status").order("date", { ascending: false });
  const posts = (rows ?? []).map(mapBlogPostRow).map((post) => ({ post, printed: post.status === "published" && hasVisibleContent(post.content) }));
  const front = posts.find(({ printed }) => printed)?.post.id;
  const year = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Dhaka" }).slice(0, 4);

  return (
    <div className="space-y-8">
      <div>
        <PageHeader
          eyebrow="Backstage / Newsroom / Gazette"
          title="The"
          outline="Newsroom"
          subline="Every Gazette story, newest first, as the paper prints them. The newest one leads the front page."
          actions={
            <>
              <AdminButton href="/blog" variant="secondary" icon={ExternalLink}>
                View the Gazette
              </AdminButton>
              <IfCan>
                <AdminButton href="/admin/dashboard/blog/new" icon={Plus}>
                  New story
                </AdminButton>
              </IfCan>
            </>
          }
        />
        {posts.length > 0 && (
          <StatStrip
            stats={[
              { label: "Stories", value: posts.length },
              { label: `Filed in ${year}`, value: posts.filter(({ post }) => post.date.startsWith(year)).length },
              { label: "No cover photo", value: posts.filter(({ post }) => !post.coverImage).length, tone: "warn" },
              { label: "Drafts", value: posts.filter(({ post }) => post.status === "draft").length },
              { label: "Not printed", value: posts.filter(({ post, printed }) => !printed && post.status !== "draft").length, tone: "warn" },
            ]}
          />
        )}
      </div>

      {posts.length === 0 ? (
        <EmptyState
          icon={Newspaper}
          sentence="No stories yet. File the first one and it leads the front page."
          action={
            <IfCan>
              <AdminButton href="/admin/dashboard/blog/new" icon={Plus}>
                New story
              </AdminButton>
            </IfCan>
          }
        />
      ) : (
        <ul className="space-y-3">
          {posts.map(({ post, printed }) => (
            <li
              key={post.id}
              className={cn(
                "flex flex-wrap items-center gap-4 rounded-[14px] border bg-surface p-4 shadow-[inset_0_1px_0_rgb(var(--c-hi)/0.05)] sm:flex-nowrap",
                post.id === front ? "border-accent/50" : "border-hi/[0.08]",
                editFrame,
              )}
            >
              <span className="relative hidden aspect-[4/3] w-24 shrink-0 overflow-hidden rounded-[10px] bg-surface-2 sm:block">
                {post.coverImage ? (
                  <Image src={post.coverImage} alt="" fill sizes="96px" className="object-cover grayscale-[35%]" />
                ) : (
                  <Newspaper aria-hidden className="absolute inset-0 m-auto h-5 w-5 text-ink/35" />
                )}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  {post.status === "draft" ? <StatusChip status="draft">Draft</StatusChip> : !printed ? <StatusChip status="warning">Not printed</StatusChip> : post.id === front ? <StatusChip status="live">Front page</StatusChip> : null}
                  <MetaLine items={[post.category, post.sport, dateline(post.date)]} />
                </div>
                <p className="mt-1.5 text-[17px] font-semibold leading-snug text-hi [text-wrap:balance]">{post.title}</p>
                <MetaLine className="mt-1 truncate" items={[`By ${post.author}`, `/blog/${postSlug(post)}`]} />
              </div>
              <div className="ml-auto flex shrink-0 items-center gap-2">
                <Link
                  href={`/admin/dashboard/blog/${post.id}/edit`}
                  aria-label={`Edit ${post.title}`}
                  className="flex h-9 w-9 items-center justify-center rounded-[10px] border border-hi/15 text-ink/75 transition hover:border-accent hover:text-accent active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  <Pencil className="h-4 w-4" />
                </Link>
                <ConfirmDeleteButton action={deleteBlogPost.bind(null, post.id)} itemLabel={post.title} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
