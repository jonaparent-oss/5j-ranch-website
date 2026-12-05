# 5J Ranch website

A simple, responsive static website for 5J Ranch. It is built with HTML, CSS and JavaScript and is suitable for GitHub Pages.

## Preview locally
Open `index.html` in a web browser.

## Connect the existing Family Recipe Box app
1. Open `config.js`.
2. Paste the full URL of your existing recipe app inside the quotes:
   `const RECIPE_APP_URL = "https://your-app-address";`
3. Save and publish the changes.

The Recipe Box button is intentionally not connected until you provide the real app address. No recipe data or app functionality has been recreated here.

## Publish with GitHub Pages
1. Create a GitHub repository, for example `5j-ranch-website`.
2. Upload the contents of this folder (including `index.html`, `styles.css`, `script.js`, `config.js`, `README.md`, and `assets/`).
3. In the repository, open **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Select the `main` branch and `/ (root)`, then save.
6. GitHub will provide a `github.io` address after deployment.

## Connect 5JRanch.com later
After you purchase the domain, configure the custom domain in GitHub Pages and add the DNS records GitHub specifies at your domain registrar. Enable HTTPS after DNS is verified.

## Notes
- The porch photograph is cropped from the Wix reference screenshot you supplied and can be replaced with a real family/property photograph.
- The garden/project and family bulletin board sections are intentionally simple placeholders for future updates.
- Guestbook, email subscriptions and video features are not active in this first version. They can be added later with appropriate storage, moderation and privacy controls.
- The site uses Google Fonts when an internet connection is available and falls back to system fonts otherwise.


## Around the Place journal

The Around the Place section now links to four subject pages: The Gardens, Around the Property, From the Kitchen, and Current Project Build. Each page automatically shows the newest entry first and keeps earlier entries in a previous-updates list.

### Adding a journal update

Open `journal-posts.js` and add a new entry inside the `JOURNAL_POSTS` list. Copy the example format at the top of that file. Use one of these topic values: `gardens`, `property`, `kitchen`, or `project`. Dates should use `YYYY-MM-DD`. Put photos in the `assets` folder and use a path such as `assets/my-garden-photo.jpg`. Give every entry a unique `id`. The page sorts entries by date automatically.

The `body` field supports simple HTML paragraphs, headings, and image tags. Only add content you want visitors to see publicly. Upload the changed `journal-posts.js` and any new photos to the matching locations in the GitHub repository, then commit the changes.
