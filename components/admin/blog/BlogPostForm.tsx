"use client";

import { useMemo, useState } from "react";
import { useFormState } from "react-dom";
import { FormField } from "@/components/admin/FormField";
import { Input } from "@/components/admin/Input";
import { Select } from "@/components/admin/Select";
import { Textarea } from "@/components/admin/Textarea";
import { ImageUploader } from "@/components/admin/ImageUploader";
import { RichTextEditor } from "@/components/admin/RichTextEditor";
import { Card } from "@/components/admin/ui/Backstage";
import { EditorGrid, SaveBar } from "@/components/admin/ui/Editor";
import { Story } from "@/components/blog/paper/Archive";
import { gazetteFonts } from "@/components/blog/paper/fonts";
import { CATEGORIES, SPORTS, postSlug, type Category, type GazettePost } from "@/lib/blog";
import { useCan } from "@/components/admin/AccessProvider";
import { cn } from "@/lib/utils";
import type { BlogPost } from "@/lib/types";

type FormAction = (prevState: { error?: string; notice?: string } | undefined, formData: FormData) => Promise<{ error?: string; notice?: string }>;
type Option = { id: string; label: string };

const plain = (html: string) => html.replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
const warn = "rounded-[10px] border border-[#FBBF24]/40 px-3 py-2 text-[12.5px] leading-snug text-[#FBBF24] [[data-theme=light]_&]:text-[#B45309]";

// Blocks the published stories use that the editor (TipTap StarterKit) has no node for: saving
// a story from here drops them. Named so the editor can say what would be lost.
function lostBlocks(html: string): string[] {
  const out: string[] = [];
  if (/<table[\s>]/i.test(html)) out.push("results tables");
  if (/<aside[\s>]/i.test(html)) out.push("callout boxes");
  if (/<ul class="(events|people)">/i.test(html)) out.push("event and people lists");
  return out;
}

// Gazette story editor. A story needs a body to be published: the site never shows a
// summary-only post. Read time is worked out from the text.
export function BlogPostForm({ post, action, events, achievements, teams }: { post?: BlogPost; action: FormAction; events: Option[]; achievements: Option[]; teams: Option[] }) {
  const [state, formAction] = useFormState(action, {});
  const [title, setTitle] = useState(post?.title ?? "");
  const [standfirst, setStandfirst] = useState(post?.excerpt ?? "");
  const [body, setBody] = useState(post?.content ?? "");
  const [category, setCategory] = useState<Category>(CATEGORIES.find((c) => c.toLowerCase() === post?.category.toLowerCase()) ?? "Club news");
  const [sport, setSport] = useState(post?.sport ?? "");
  const [date, setDate] = useState(post?.date ?? new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Dhaka" }));
  const [slug, setSlug] = useState(post?.slug ?? "");
  const [cover, setCover] = useState<string | null>(post?.coverImage ?? null);
  const canPublish = useCan("publish", "gazette");
  // Writers without Publish file drafts; the server and the database hold them to that too.
  const [status, setStatus] = useState<"draft" | "published">(canPublish ? (post?.status ?? "published") : "draft");
  const liveLocked = !canPublish && post?.status === "published";

  const text = plain(body);
  const words = text ? text.split(" ").length : 0;
  const headings = (body.match(/<h2[^>]*>[\s\S]*?<\/h2>/g) ?? []).map(plain).filter(Boolean);
  const lost = post ? lostBlocks(post.content) : [];
  const address = postSlug({ slug: slug.trim() || null, title });

  // The story as an archive sheet prints it (only the fields the sheet reads).
  const story = useMemo(
    () =>
      ({
        id: post?.id ?? "draft",
        slug: address,
        title: title || "Headline",
        standfirst: standfirst || "The standfirst: one or two sentences under the headline.",
        category,
        sport: sport || null,
        date,
        cover,
        paragraphs: [],
        tags: [],
      }) as unknown as GazettePost,
    [post, address, title, standfirst, category, sport, date, cover],
  );

  return (
    <form action={formAction}>
      <EditorGrid
        live={
          <div className="space-y-3">
            {/* The archive sheet's paper and type; clicks don't leave the editor. */}
            <div className="site-type">
              <div className={cn("gazette gz-paper px-5 pb-1 pt-5 text-[#0b2524]", gazetteFonts)}>
                <Story post={story} index={0} q="" />
              </div>
            </div>
            <dl className="grid grid-cols-3 gap-2 font-mono text-[11px] uppercase tracking-[0.1em] text-ink/55">
              <div>
                <dt>Words</dt>
                <dd className="mt-0.5 text-[13px] text-hi">{words}</dd>
              </div>
              <div>
                <dt>Read</dt>
                <dd className="mt-0.5 text-[13px] text-hi">{Math.max(1, Math.round(words / 220))} min</dd>
              </div>
              <div>
                <dt>Sections</dt>
                <dd className="mt-0.5 text-[13px] text-hi">{headings.length}</dd>
              </div>
            </dl>
            <p className="break-all font-mono text-[11.5px] text-ink/60">/blog/{address}</p>
            {!words && <p className={warn}>No story yet. The Gazette only prints stories with a body, so this can&rsquo;t be saved until you write it.</p>}
          </div>
        }
      >
        <Card number="01" label="The story" frame>
          <div className="space-y-5">
            <FormField label="Headline" htmlFor="title" hint="Sentence case, like a newspaper: “Mridul captains IM10 FC to the title”.">
              <Input id="title" name="title" required defaultValue={post?.title} onChange={(e) => setTitle(e.target.value)} />
            </FormField>
            <FormField label="Standfirst" htmlFor="excerpt" hint="One or two sentences under the headline.">
              <Textarea id="excerpt" name="excerpt" rows={2} required defaultValue={post?.excerpt} onChange={(e) => setStandfirst(e.target.value)} />
            </FormField>
            {lost.length > 0 && (
              <p className={warn}>
                This story has {lost.join(", ").replace(/, ([^,]*)$/, " and $1")}, which this editor can&rsquo;t keep: saving here turns them into plain text. If those parts
                matter, leave this story as it is and ask for the change to be made in the database.
              </p>
            )}
            <FormField label="Story" htmlFor="content" hint="Required. Headings (H2) become “In this story”; quotes become pull quotes.">
              <RichTextEditor name="content" defaultValue={post?.content} onChange={setBody} />
            </FormField>
          </div>
        </Card>

        <Card number="02" label="Filing" frame>
          <div className="space-y-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <FormField label="Category" htmlFor="category" hint="The section of the paper it runs in.">
                <Select id="category" name="category" required value={category} onChange={(e) => setCategory(e.target.value as Category)}>
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </Select>
              </FormField>
              <FormField label="Sport" htmlFor="sport">
                <Select id="sport" name="sport" value={sport} onChange={(e) => setSport(e.target.value)}>
                  <option value="">None</option>
                  {SPORTS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </Select>
              </FormField>
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              <FormField label="Author" htmlFor="author">
                <Input id="author" name="author" required defaultValue={post?.author ?? "NSU SC Media Team"} />
              </FormField>
              <FormField label="Author's role" htmlFor="authorRole">
                <Input id="authorRole" name="authorRole" placeholder="Media team, NSU SC" defaultValue={post?.authorRole ?? ""} />
              </FormField>
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              <FormField label="Published" htmlFor="date" hint="The dateline. Newest stories lead the front page.">
                <Input id="date" name="date" type="date" required defaultValue={date} onChange={(e) => setDate(e.target.value)} />
              </FormField>
              <FormField label="Web address" htmlFor="slug" hint="Leave empty to make it from the headline.">
                <Input id="slug" name="slug" placeholder="made from the headline" defaultValue={post?.slug ?? ""} onChange={(e) => setSlug(e.target.value)} />
              </FormField>
            </div>
            <FormField label="Tags" htmlFor="tags" hint="Comma separated. Readers can filter the archive by them.">
              <Input id="tags" name="tags" placeholder="futsal, im10-fc" defaultValue={post?.tags.join(", ") ?? ""} />
            </FormField>
          </div>
        </Card>

        <Card number="03" label="Cover photo" frame>
          <div className="space-y-5">
            <ImageUploader name="coverImage" label="Cover photo" existingUrl={post?.coverImage} aspectRatio={16 / 10} onPreview={setCover} />
            <FormField label="Photo credit" htmlFor="coverCredit" hint="Empty prints “NSU Games & Sports Club”.">
              <Input id="coverCredit" name="coverCredit" placeholder="NSU Games & Sports Club" defaultValue={post?.coverCredit ?? ""} />
            </FormField>
          </div>
        </Card>

        <Card number="04" label="Linked to" frame>
          <p className="-mt-2 mb-4 text-[13px] text-ink/60">The story&rsquo;s fact file and &ldquo;more on this&rdquo; links come from these.</p>
          <div className="grid gap-5 sm:grid-cols-3">
            <FormField label="Event" htmlFor="relatedEventId">
              <Select id="relatedEventId" name="relatedEventId" defaultValue={post?.relatedEventId ?? ""}>
                <option value="">None</option>
                {events.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.label}
                  </option>
                ))}
              </Select>
            </FormField>
            <FormField label="Achievement" htmlFor="relatedAchievementId">
              <Select id="relatedAchievementId" name="relatedAchievementId" defaultValue={post?.relatedAchievementId ?? ""}>
                <option value="">None</option>
                {achievements.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.label}
                  </option>
                ))}
              </Select>
            </FormField>
            <FormField label="Squad" htmlFor="relatedTeamId">
              <Select id="relatedTeamId" name="relatedTeamId" defaultValue={post?.relatedTeamId ?? ""}>
                <option value="">None</option>
                {teams.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.label}
                  </option>
                ))}
              </Select>
            </FormField>
          </div>
        </Card>
      </EditorGrid>
      <fieldset className="mt-6 rounded-[14px] border border-hi/[0.08] bg-surface p-4 sm:p-5">
        <legend className="px-1 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-ink/55">On the site</legend>
        <input type="hidden" name="status" value={status} />
        {canPublish ? (
          <div role="radiogroup" aria-label="Story status" className="flex flex-wrap gap-2">
            {(
              [
                ["published", "Published", "In the Gazette once saved"],
                ["draft", "Draft", "Only admins see it"],
              ] as const
            ).map(([value, label, help]) => (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={status === value}
                onClick={() => setStatus(value)}
                className={cn(
                  "min-h-[44px] rounded-[10px] border px-4 py-2 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
                  status === value ? "border-accent/70 bg-accent/[0.08]" : "border-hi/10 hover:border-hi/25",
                )}
              >
                <span className="block text-[14px] font-semibold text-hi">{label}</span>
                <span className="block text-[12px] text-ink/60">{help}</span>
              </button>
            ))}
          </div>
        ) : (
          <p className="text-[14px] text-ink/75">
            {liveLocked
              ? "This story is live. Changing a live story needs Publish access: ask the Super Admin or an editor."
              : "Saved as a draft. Someone with Publish access puts it in the Gazette."}
          </p>
        )}
      </fieldset>
      {state?.notice && (
        <p role="status" className={cn(warn, "mt-6 px-4 py-3 text-[13px]")}>
          {state.notice}
        </p>
      )}
      <SaveBar
        status={status === "draft" ? "draft" : post ? (words ? "published" : "warning") : "draft"}
        statusLabel={status === "draft" ? "Draft" : post ? (words ? "In the Gazette" : "Not printed") : "New"}
        cancelHref="/admin/dashboard/blog"
        submitLabel={status === "draft" ? "Save draft" : post ? "Save changes" : "Publish story"}
        error={state?.error}
      />
    </form>
  );
}
