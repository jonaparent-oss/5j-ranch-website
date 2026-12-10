/* 5J Ranch Journal
   Public pages read only entries whose status is "published".
   The Supabase publishable key is safe for browser use because table access
   is restricted by the journal_posts row-level security policies. */
(function () {
  const SUPABASE_URL = "https://nqarfgnemcwkoytkrjzk.supabase.co";
  const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_eYWq_839s-i__5n3LEYS6w_TojePLiT";
  const REST_URL = SUPABASE_URL + "/rest/v1/journal_posts";
  const topics = {
    gardens: { title: "The Gardens", intro: "Planting, growing, harvesting, and learning what works in the garden.", category: "The Gardens", page: "journal-gardens.html" },
    property: { title: "Around the Property", intro: "Barn projects, property improvements, and everyday life around the place.", category: "Around the Property", page: "journal-property.html" },
    kitchen: { title: "From the Kitchen", intro: "Cooking, preserving food, using the harvest, and family favorites.", category: "From the Kitchen", page: "journal-kitchen.html" },
    project: { title: "Current Project Build", intro: "Follow a project from the first idea through the work-in-progress and finished result.", category: "Current Project Build", page: "journal-project.html" }
  };
  const headers = {
    apikey: SUPABASE_PUBLISHABLE_KEY,
    Authorization: "Bearer " + SUPABASE_PUBLISHABLE_KEY
  };
  const escapeHtml = value => String(value == null ? "" : value).replace(/[&<>"']/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c]));
  const dateValue = post => post.post_date || post.published_at || post.created_at || "";
  const dateText = value => value ? new Date(value.length === 10 ? value + "T12:00:00" : value).toLocaleDateString(undefined, {year:"numeric",month:"long",day:"numeric"}) : "";
  const topicKey = category => Object.keys(topics).find(key => topics[key].category === category) || "project";
  const photosFor = post => Array.isArray(post.images) ? post.images.filter(photo => photo && photo.url) : [];
  async function getPosts(id) {
    const params = new URLSearchParams({
      select: "id,title,category,excerpt,content,status,images,post_date,published_at,created_at",
      status: "eq.published",
      order: "post_date.desc,published_at.desc,created_at.desc"
    });
    if (id != null) params.set("id", "eq." + id);
    const response = await fetch(REST_URL + "?" + params.toString(), { headers });
    if (!response.ok) throw new Error("The journal could not be loaded right now. Please try again in a little while.");
    return response.json();
  }
  function photoMarkup(photos) {
    return photos.map(photo => `<figure class="journal-photo">
      <img src="${escapeHtml(photo.url)}" alt="${escapeHtml(photo.caption || photo.name || "5J Ranch journal photo")}" loading="lazy">
      ${photo.caption ? `<h3>${escapeHtml(photo.caption)}</h3>` : ""}
      ${photo.description ? `<figcaption>${escapeHtml(photo.description).replace(/\n/g, "<br>")}</figcaption>` : ""}
    </figure>`).join("");
  }
  function storyParagraphs(content) {
    return String(content || "").split(/\n\s*\n/).map(part => part.trim()).filter(Boolean)
      .map(part => "<p>" + escapeHtml(part).replace(/\n/g, "<br>") + "</p>").join("");
  }
  function card(post, latest) {
    const topic = topicKey(post.category);
    const photos = photosFor(post);
    const image = photos[0] ? `<img src="${escapeHtml(photos[0].url)}" alt="${escapeHtml(photos[0].caption || post.title)}" loading="lazy">` : "";
    return `<article class="journal-entry-card">${image}<div><span class="entry-date">${escapeHtml(dateText(dateValue(post)))}</span><h3>${escapeHtml(post.title)}</h3><p>${escapeHtml(post.excerpt || "")}</p><a href="journal-entry.html?id=${encodeURIComponent(post.id)}">${latest ? "Read the latest update" : "Read this update"} →</a></div></article>`;
  }
  async function renderTopic(root) {
    const key = root.dataset.journalTopic;
    const topic = topics[key];
    if (!topic) return;
    document.title = topic.title + " | 5J Ranch";
    document.getElementById("journal-title").textContent = topic.title;
    document.getElementById("journal-intro").textContent = topic.intro;
    const latest = document.getElementById("journal-latest");
    const archive = document.getElementById("journal-archive");
    try {
      const posts = (await getPosts()).filter(post => post.category === topic.category);
      if (!posts.length) {
        latest.innerHTML = '<div class="journal-empty"><h2>Our first update is coming soon.</h2><p>There are no published posts here yet. Check back as we add pictures, notes, and stories from 5J Ranch.</p></div>';
        archive.innerHTML = '<p class="entry-date">Previous updates will be listed here as they are added.</p>';
        return;
      }
      latest.innerHTML = card(posts[0], true);
      archive.innerHTML = posts.slice(1).map(post => card(post, false)).join("") || '<p class="entry-date">This is the first update. Older posts will appear here as they are added.</p>';
    } catch (error) {
      latest.innerHTML = '<div class="journal-empty"><h2>Journal temporarily unavailable</h2><p>' + escapeHtml(error.message) + '</p></div>';
      archive.innerHTML = "";
    }
  }
  async function renderEntry(root) {
    const id = new URLSearchParams(location.search).get("id");
    const content = document.getElementById("journal-entry-content");
    if (!id) {
      content.innerHTML = '<h1>That update could not be found.</h1><p>It may have moved, or the link may be incorrect.</p><a href="index.html#around">Return to Around the Place</a>';
      return;
    }
    try {
      const posts = await getPosts(id);
      const post = posts[0];
      if (!post) {
        content.innerHTML = '<h1>That update could not be found.</h1><p>This entry may have been unpublished or removed.</p><a href="index.html#around">Return to Around the Place</a>';
        return;
      }
      const key = topicKey(post.category);
      const topic = topics[key];
      const photos = photosFor(post);
      document.title = post.title + " | 5J Ranch";
      content.innerHTML = `<a class="journal-back" href="${topic.page}">← Back to ${topic.title}</a>
        <span class="entry-date">${escapeHtml(dateText(dateValue(post)))} · ${escapeHtml(topic.title)}</span>
        <h1>${escapeHtml(post.title)}</h1>
        ${post.excerpt ? "<p>" + escapeHtml(post.excerpt) + "</p>" : ""}
        <div class="entry-body">${storyParagraphs(post.content)}</div>
        <div class="journal-photo-gallery">${photoMarkup(photos)}</div>`;
    } catch (error) {
      content.innerHTML = '<h1>Journal temporarily unavailable</h1><p>' + escapeHtml(error.message) + '</p>';
    }
  }
  const topicRoot = document.querySelector("[data-journal-topic]");
  const entryRoot = document.querySelector("[data-journal-entry]");
  if (topicRoot) renderTopic(topicRoot);
  if (entryRoot) renderEntry(entryRoot);
})();