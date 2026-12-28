"use client";

import { useEffect, useState } from "react";
import Link from "@/components/site/link";
import { blogDate, type BlogInfo } from "@/lib/blogs";
import { FilterRow } from "./library-grid";

/**
 * The /blogs list with its filter row (2026-12-28), the same row as /components: All, then one pill per
 * topic the posts use, in the order they first appear (newest post first). The pick lives in the address
 * (?topic=craft) so a filtered list can be shared; the page is plain files, so it is read in the browser.
 * Picking a topic swaps the cards and they rise in again calmly (CSS in app/blogs/page.tsx).
 */
export function BlogGrid({ posts }: { posts: BlogInfo[] }) {
  const topics = [...new Set(posts.map((p) => p.topic))];
  const filters = [{ id: "all", label: "All" }, ...topics.map((t) => ({ id: t.toLowerCase(), label: t }))];
  const [pick, setPick] = useState("all");

  useEffect(() => {
    const t = new URLSearchParams(location.search).get("topic");
    if (t && filters.some((f) => f.id === t)) setPick(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const choose = (id: string) => {
    setPick(id);
    const url = new URL(location.href);
    if (id === "all") url.searchParams.delete("topic");
    else url.searchParams.set("topic", id);
    history.replaceState(history.state, "", url);
  };

  const shown = pick === "all" ? posts : posts.filter((p) => p.topic.toLowerCase() === pick);

  return (
    <>
      <FilterRow filters={filters} pick={pick} onPick={choose} label="Show one topic" controls="blog-list" />
      {/* A new key per pick: the cards mount again, so they rise in again. */}
      <ul id="blog-list" key={pick} className="post-grid mt-10">
        {shown.map((p, n) => (
          <li key={p.slug} className="flex">
            <PostCard post={p} index={n} />
          </li>
        ))}
      </ul>
    </>
  );
}

/**
 * One post: the whole cover picture (never cropped), then the title, the gray excerpt, and the date and
 * read time at the two ends of one line. No box around it: the picture's own rounded frame is the card.
 * No topic label on the card (user, 2026-12-28): the filter row above names the topics.
 */
function PostCard({ post, index }: { post: BlogInfo; index: number }) {
  return (
    <Link
      href={`/blogs/${post.slug}`}
      className="post-card group flex w-full flex-col rounded-xl outline-offset-4 focus-visible:outline-2 focus-visible:outline-[var(--brand-500)]"
      style={{ "--i": index } as React.CSSProperties}
    >
      {/* The cover at its own shape, so all of it shows. */}
      <div className="post-frame overflow-hidden rounded-xl bg-[var(--panel-2)] shadow-[0_0_0_1px_var(--line)]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={post.cover.light}
          alt={post.cover.alt}
          width={1200}
          height={648}
          loading={index < 6 ? "eager" : "lazy"}
          decoding="async"
          draggable={false}
          className="post-cover block h-auto w-full dark:hidden"
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={post.cover.dark}
          alt={post.cover.alt}
          width={1200}
          height={648}
          loading={index < 6 ? "eager" : "lazy"}
          decoding="async"
          draggable={false}
          className="post-cover hidden h-auto w-full dark:block"
        />
      </div>

      {/* Type (font-master, card in a 3-a-row index): Heading 20/26 title in ink, Copy 14/20 excerpt and
          Label 13 meta in gray. Two tones, three styles. */}
      <div className="flex flex-1 flex-col pt-5">
        <h2 className="post-title text-heading-20 text-balance text-[var(--fg)]">{post.title}</h2>
        <p className="mt-2 text-copy-14 text-pretty text-[var(--muted)]">{post.excerpt}</p>
        <p className="mt-auto flex items-center justify-between gap-3 pt-4 text-label-13 text-[var(--muted)]">
          <time dateTime={post.published}>{blogDate(post.published)}</time>
          <span className="tabular-nums">{post.minutes}&nbsp;min read</span>
        </p>
      </div>
    </Link>
  );
}
