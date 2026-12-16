# 5J Ranch website

*A little land, a lot of projects.*

The public family website at **https://5jranch.com**: a homepage, four journal pages, a moderated guestbook, and a link to the Family Recipe Box. It's plain HTML, CSS and JavaScript with no build step.

## How it fits together

| Piece | Where it lives | What it does |
|---|---|---|
| Public website | This repository, published by **GitHub Pages** from `main` / root | Pages, styling, images |
| Domain | **Cloudflare** DNS (DNS only) → GitHub Pages | Points 5jranch.com and www at this site |
| Journal Editor | Separate private repo `5j-ranch-blog-editor`, hosted on **Netlify** at https://5j-ranch-blog-editor.netlify.app | Where journal posts are written and published |
| Database | **Supabase** project `5J-Ranch-Blog-Editor` | `journal_posts` table, `journal-photos` storage, `guestbook_entries` table, editor login |
| Family Recipe Box | Separate app on **Netlify**: https://meek-chebakia-6d8737.netlify.app | Linked from the homepage only. Keep it separate. |

## Writing a journal post

**Don't edit files in this repository to add posts.** Use the Journal Editor:

1. Open https://5j-ranch-blog-editor.netlify.app and sign in.
2. Create the entry: title, date, category, excerpt, story, and photos with captions and descriptions.
3. Preview it, then save as **Draft** or **Published**.
4. Published posts appear on 5jranch.com automatically. Drafts stay hidden.

The category names must match exactly: `The Gardens`, `Around the Property`, `From the Kitchen`, `Current Project Build`.

## Reviewing guestbook notes

1. Open https://5jranch.com/guestbook-review.html and sign in.
2. Every new note arrives as **pending** and isn't shown publicly.
3. Use **Approve & Publish** to show a note on the homepage, or **Delete** to remove it.

## Files

| File | Purpose |
|---|---|
| `index.html` | Homepage: story, Recipe Box link, journal cards, bulletin board, guestbook |
| `styles.css` | All styling |
| `script.js` | Homepage menu, Recipe Box link, guestbook form and approved notes |
| `config.js` | **Shared settings**: Recipe Box address, Supabase address and publishable key. Used by the homepage, journal pages and guestbook review page. |
| `journal.js` | Reads published posts from Supabase and shows them on the journal pages |
| `journal-gardens.html`, `journal-property.html`, `journal-kitchen.html`, `journal-project.html` | The four journal category pages |
| `journal-entry.html` | Page for a single post (`journal-entry.html?id=…`) |
| `guestbook-review.html`, `guestbook-review.js` | Private guestbook review page (sign-in required) |
| `assets/` | Logo, header photo and other images. The Cookie Day photos here may be used by that post, so don't rename or delete them. |
| `CNAME` | Tells GitHub Pages to use 5jranch.com |
| `.nojekyll` | Tells GitHub Pages to serve the files as-is |

## Making a change to the website

1. Change the file in this repository on the `main` branch and commit it.
2. GitHub Pages republishes automatically, usually within a minute or two. Check **Actions** if it doesn't.
3. Open https://5jranch.com and press **Ctrl+F5** to see the new version.

Database rules, storage and login settings live in Supabase, not here. Changing files in this repository doesn't change them.

## Security rules

- `config.js` holds only the Supabase **publishable** key, which is safe in a browser. Never put a secret or service-role key, password or GitHub token in this repository.
- Row-level security (RLS) must stay **on**. Visitors can only read published posts and approved notes, and only submit pending notes. Creating, editing and deleting is limited to the owner's account.
- Public sign-ups are off in Supabase. Keep them off.
- The Supabase browser library on the guestbook review page is pinned to a specific version (`@supabase/supabase-js@2.120.1`) so a surprise update can't break it. Update it on purpose and test sign-in afterward.

## Keep in mind

- Keep the site modest and family-feeling, not a commercial ranch.
- Don't change the header photo, the logo or the current header layout without the owner asking.
- Don't change or redeploy the Recipe Box from here.
