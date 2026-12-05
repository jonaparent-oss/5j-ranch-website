(function () {
  const topics = {
    gardens: { title: "The Gardens", intro: "Planting, growing, harvesting, and learning what works in the garden." },
    property: { title: "Around the Property", intro: "Barn projects, property improvements, and everyday life around the place." },
    kitchen: { title: "From the Kitchen", intro: "Cooking, preserving food, using the harvest, and family favorites." },
    project: { title: "Current Project Build", intro: "Follow a project from the first idea through the work-in-progress and finished result." }
  };
  const posts = (window.JOURNAL_POSTS || []).slice().sort((a,b) => (b.date || "").localeCompare(a.date || ""));
  const dateText = value => value ? new Date(value + "T12:00:00").toLocaleDateString(undefined,{year:"numeric",month:"long",day:"numeric"}) : "A family day at 5J Ranch";
  const root = document.querySelector("[data-journal-topic]");
  if (root) {
    const key = root.dataset.journalTopic; const topic = topics[key];
    if (!topic) return;
    document.title = topic.title + " | 5J Ranch";
    document.getElementById("journal-title").textContent = topic.title;
    document.getElementById("journal-intro").textContent = topic.intro;
    const items = posts.filter(post => post.topic === key);
    const latest = document.getElementById("journal-latest");
    const archive = document.getElementById("journal-archive");
    if (!items.length) {
      latest.innerHTML = '<div class="journal-empty"><h2>Our first update is coming soon.</h2><p>There are no posts here yet. Check back as we add pictures, notes, and stories from 5J Ranch.</p></div>';
      archive.innerHTML = '<p class="entry-date">Previous updates will be listed here as they are added.</p>';
    } else {
      const first = items[0];
      latest.innerHTML = `<article class="journal-entry-card">${first.image ? `<img src="${first.image}" alt="">` : ''}<div><span class="entry-date">${dateText(first.date)}</span><h3>${first.title}</h3><p>${first.excerpt}</p><a href="journal-entry.html?id=${encodeURIComponent(first.id)}">Read the latest update →</a></div></article>`;
      archive.innerHTML = items.slice(1).map(post => `<article class="journal-entry-card">${post.image ? `<img src="${post.image}" alt="">` : ''}<div><span class="entry-date">${dateText(post.date)}</span><h3>${post.title}</h3><p>${post.excerpt}</p><a href="journal-entry.html?id=${encodeURIComponent(post.id)}">Read this update →</a></div></article>`).join("") || '<p class="entry-date">This is the first update. Older posts will appear here as they are added.</p>';
    }
  }
  const entryRoot = document.querySelector("[data-journal-entry]");
  if (entryRoot) {
    const id = new URLSearchParams(location.search).get("id");
    const post = posts.find(item => item.id === id);
    const content = document.getElementById("journal-entry-content");
    if (!post) { content.innerHTML = '<h1>That update could not be found.</h1><p>It may have moved, or the link may be incorrect.</p><a href="index.html#around">Return to Around the Place</a>'; return; }
    const topic = topics[post.topic] || {title:"5J Ranch Journal"};
    document.title = post.title + " | 5J Ranch";
    content.innerHTML = `<a class="journal-back" href="journal-${post.topic === 'gardens' ? 'gardens' : post.topic === 'property' ? 'property' : post.topic === 'kitchen' ? 'kitchen' : 'project'}.html">← Back to ${topic.title}</a><span class="entry-date">${dateText(post.date)} · ${topic.title}</span><h1>${post.title}</h1><p>${post.excerpt}</p>${post.image ? `<img src="${post.image}" alt="" style="width:100%;height:auto;margin:18px 0;">` : ''}<div class="entry-body">${post.body || ''}</div>`;
  }
})();
