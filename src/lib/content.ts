import { getCollection } from "astro:content";
import { RACK_A, RACK_B } from "./warehouse";

/** Published posts, newest first. Drafts show up only while you run `npm run dev`. */
export async function getPosts() {
  const posts = await getCollection("blog", ({ data }) => import.meta.env.DEV || !data.draft);
  return posts.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

/** Projects in the order set in each file. */
export async function getProjects() {
  const projects = await getCollection("projects");
  return projects.sort((a, b) => a.data.order - b.data.order);
}

export interface Item {
  bay: string;
  title: string;
  short: string;
  summary: string;
  href: string;
  action: string;
}

/** What is in the warehouse: rack B holds the first six projects, rack A the four newest posts. */
export async function getItems() {
  const projects = (await getProjects()).slice(0, RACK_B.length).map(
    ({ id, data }, i): Item => ({ ...pick(data), bay: RACK_B[i], href: `/projects/${id}/`, action: "Open project" }),
  );
  const posts = (await getPosts()).slice(0, RACK_A.length).map(
    ({ id, data }, i): Item => ({ ...pick(data), bay: RACK_A[i], href: `/blog/${id}/`, action: "Read post" }),
  );
  return { projects, posts, all: [...projects, ...posts] };
}

const pick = ({ title, short, summary }: { title: string; short: string; summary: string }) => ({ title, short, summary });

export const formatDate = (date: Date, month: "long" | "short" = "long") =>
  date.toLocaleDateString("en-GB", { day: "numeric", month, year: "numeric", timeZone: "UTC" });

export const readingTime = (text = "") => `${Math.max(1, Math.round(text.split(/\s+/).length / 220))} min read`;
