import type { ComponentType } from "react";
import { Post as MicroInteractions } from "./micro-interactions/post";

/** Each post's words, by slug. A new post adds one line here and one in BLOGS (lib/blogs.ts). */
export const POSTS: Record<string, ComponentType> = {
  "micro-interactions": MicroInteractions,
};
