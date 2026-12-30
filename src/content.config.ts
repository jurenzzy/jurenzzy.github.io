import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

// Files that start with an underscore are templates and are never published.
const pattern = "**/[^_]*.md";

const blog = defineCollection({
  loader: glob({ pattern, base: "./src/content/blog" }),
  schema: z.object({
    title: z.string(),
    short: z.string(),        // two or three words, for the box in the warehouse
    summary: z.string(),
    date: z.coerce.date(),
    draft: z.boolean().default(false),
  }),
});

const projects = defineCollection({
  loader: glob({ pattern, base: "./src/content/projects" }),
  schema: z.object({
    title: z.string(),
    short: z.string(),        // two or three words, for the box in the warehouse
    summary: z.string(),
    order: z.number(),
    year: z.number(),
    tools: z.array(z.string()),
    code: z.url(),
    video: z.url().optional(),
    image: z.string().optional(),
    imageDark: z.string().optional(),
    imageAlt: z.string().default(""),
  }),
});

export const collections = { blog, projects };
