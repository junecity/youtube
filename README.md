# June City Studio · Video Landing Page

A single-page experience for browsing every June City Studio YouTube short in one place. The page is built as a lightweight static site that you can host on GitHub Pages, Netlify, or any static host.

## Project structure

```
index.html              # Page markup and layout
assets/css/styles.css   # Tailored design system for the page
assets/js/app.js        # Client-side filtering, sorting, and search
assets/data/videos.js   # Curated list of your videos
assets/img/logo.svg     # Simple gradient logo used in the header
```

## Updating your video list

1. Open `assets/data/videos.js`.
2. Add or edit objects with the following properties:
   - `id`: The YouTube video ID (copy the value after `watch?v=` in your video URL).
   - `title`: Display title on the card.
   - `description`: Short teaser line that appears beneath the title.
   - `tag`: One of `behind-the-scenes`, `design`, `tips`, or `project`. The filter buttons populate automatically from the tags you use.
   - `duration`: Optional display value such as `0:45`.
   - `publishedAt`: ISO date string (`YYYY-MM-DD`).
   - `views`: Optional total view count as a number.
   - `featured`: Set to `true` for whichever video should auto-load in the hero player.
3. Save the file and reload the page.

The thumbnails are loaded automatically using the standard YouTube preview URL pattern: `https://img.youtube.com/vi/<VIDEO_ID>/hqdefault.jpg`.

## Customizing the highlight reel

The hero section uses the first video marked with `"featured": true`. Update the flag in `videos.js` to change which video loads in the embedded player. The “Play featured reel” button forces autoplay for that video.

## Running locally

No build step is required. Open `index.html` in your browser, or use a lightweight static server:

```bash
python -m http.server
```

Then visit `http://localhost:8000` to view the page.

## Publishing to GitHub

1. Create an empty repository on GitHub (or reuse an existing one).
2. Point this project at the new remote:

   ```bash
   git init
   git remote add origin git@github.com:<your-user>/<your-repo>.git
   git checkout -b main
   git add .
   git commit -m "Initial landing page"
   git push -u origin main
   ```

3. The included GitHub Actions workflow automatically publishes the site to GitHub Pages whenever you push to `main`.

### Enabling GitHub Pages

1. Visit **Settings → Pages** in your repository.
2. Set the **Source** to "GitHub Actions". The next push to `main` will upload the static site and provide a live URL in the Actions run summary.
3. (Optional) Configure a custom domain from the same page once DNS is in place.

## Deployment tips

- **GitHub Pages**: Covered above with the automated workflow.
- **Netlify/Vercel**: create a new site from Git, set the build command to `None` (or leave blank) and the publish directory to `/`.
- **Custom domain**: upload the same files to any static host or S3 bucket.

Feel free to adjust the styling variables in `assets/css/styles.css` to match new color palettes or typography.
