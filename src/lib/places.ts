import { getPosts, getProjects } from "./content";
import { site } from "../site";

export interface Place {
  group: "Pages" | "Projects" | "Posts" | "Actions";
  name: string;
  /** Extra words that should find it too. */
  words: string;
  href?: string;
  action?: "theme-light" | "theme-dark" | "theme-system" | "copy-email";
}

/** Everything the search can find. The 404 page uses the same list for its suggestion. */
export async function getPlaces(): Promise<Place[]> {
  return [
    { group: "Pages", name: "Home", words: "warehouse start robot", href: "/" },
    { group: "Pages", name: "Projects", words: "work portfolio", href: "/projects/" },
    { group: "Pages", name: "Blog", words: "posts writing", href: "/blog/" },
    { group: "Pages", name: "About", words: "contact story who", href: "/about/" },
    ...(await getProjects()).map(({ id, data }): Place => ({
      group: "Projects", name: data.title, words: `${data.short} ${data.tools.join(" ")} ${data.year}`, href: `/projects/${id}/`,
    })),
    ...(await getPosts()).map(({ id, data }): Place => ({
      group: "Posts", name: data.title, words: `${data.short} ${data.summary}`, href: `/blog/${id}/`,
    })),
    { group: "Actions", name: "Copy my email address", words: `${site.email} contact mail`, action: "copy-email" },
    { group: "Actions", name: "Use the light theme", words: "mode colour appearance", action: "theme-light" },
    { group: "Actions", name: "Use the dark theme", words: "mode colour appearance night", action: "theme-dark" },
    { group: "Actions", name: "Use the same theme as my device", words: "mode colour appearance system auto", action: "theme-system" },
    { group: "Actions", name: "Open GitHub", words: "code repository", href: site.github },
    { group: "Actions", name: "Open LinkedIn", words: "contact profile", href: site.linkedin },
  ];
}
