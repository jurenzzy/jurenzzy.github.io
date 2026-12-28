import rss from "@astrojs/rss";
import type { APIContext } from "astro";
import { getPosts } from "../lib/content";
import { site } from "../site";

export async function GET(context: APIContext) {
  return rss({
    title: `${site.name}, blog`,
    description: site.description,
    site: context.site!,
    items: (await getPosts()).map(({ id, data }) => ({
      title: data.title,
      description: data.summary,
      pubDate: data.date,
      link: `/blog/${id}/`,
    })),
  });
}
