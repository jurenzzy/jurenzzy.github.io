# jurenzzy.github.io

My portfolio and blog: <https://jurenzzy.github.io>

Built with [Astro](https://astro.build). Every push to `main` is published by GitHub Actions.

## Write a post

Copy `src/content/blog/_template.md` to a new file, for example `my-post.md`. The file name becomes the address: `/blog/my-post/`. Posts with `draft: true` are not published.

## Add a project

Copy `src/content/projects/_template.md` the same way. The first six projects and the four newest posts each get a box in the warehouse, with the name from `short`.

## See it on your computer

You need Node.js 22.23.4 or newer.

```
npm install
npm run dev
```

## Where things are

| | |
|---|---|
| `src/content/` | Posts and projects, in Markdown |
| `src/site.ts` | Name, email and links |
| `src/pages/about.astro` | The About page |
| `src/styles/global.css` | Colours and type |
| `src/lib/warehouse.ts` | The warehouse: floor plan, routes and drawing |
| `src/lib/robot.ts` | Moves the robot and reports what happens to each box |
| `src/lib/places.ts` | What the search can find |
| `public/` | Pictures and other files, copied as they are |
