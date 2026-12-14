document.getElementById("year").textContent = new Date().getFullYear();

const menuToggle = document.querySelector(".menu-toggle");
const navigation = document.querySelector(".navigation");
menuToggle.addEventListener("click", () => {
  const isOpen = navigation.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
});
navigation.querySelectorAll("a").forEach(link => {
  link.addEventListener("click", () => {
    navigation.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
  });
});

const recipeLink = document.getElementById("recipe-link");
const recipeNote = document.getElementById("recipe-note");
if (typeof RECIPE_APP_URL !== "undefined" && RECIPE_APP_URL.trim()) {
  recipeLink.href = RECIPE_APP_URL;
  recipeLink.target = "_blank";
  recipeLink.rel = "noopener noreferrer";
  recipeNote.textContent = "Opens the family recipe app in a new tab.";
} else {
  recipeLink.addEventListener("click", (event) => {
    event.preventDefault();
    alert("The Recipe Box button is ready. Add the address of your existing recipe app in config.js to connect it.");
  });
}


// 5J Ranch guestbook: public visitors can submit pending notes and read approved notes.
(() => {
  const form = document.getElementById("guestbook-form");
  const list = document.getElementById("guestbook-list");
  const formStatus = document.getElementById("guestbook-form-status");
  if (!form || !list || !formStatus) return;

  const apiBase = `${SUPABASE_URL}/rest/v1/guestbook_entries`;
  // Publishable keys are sent in the apikey header only (they are not JWTs).
  const headers = {
    apikey: SUPABASE_PUBLISHABLE_KEY
  };
  const formStartedAt = Date.now();

  const showText = (element, message, className) => {
    element.textContent = message;
    if (className) element.className = className;
  };

  async function loadApprovedMessages() {
    try {
      const query = "?select=id,created_at,name,location,message&status=eq.approved&order=created_at.desc&limit=50";
      const response = await fetch(apiBase + query, { headers });
      if (!response.ok) throw new Error("Could not load approved guestbook messages.");
      const messages = await response.json();
      list.replaceChildren();

      if (!messages.length) {
        const empty = document.createElement("p");
        empty.className = "guestbook-empty";
        empty.textContent = "No notes here just yet. Be the first to leave one!";
        list.appendChild(empty);
        return;
      }

      messages.forEach((entry) => {
        const card = document.createElement("article");
        card.className = "guestbook-message";

        const byline = document.createElement("div");
        byline.className = "guestbook-message-byline";

        const name = document.createElement("strong");
        name.className = "guestbook-message-name";
        name.textContent = entry.name || "A visitor";
        byline.appendChild(name);

        if (entry.location) {
          const location = document.createElement("span");
          location.className = "guestbook-message-location";
          location.textContent = entry.location;
          byline.appendChild(location);
        }

        card.appendChild(byline);

        const message = document.createElement("p");
        message.textContent = entry.message || "";
        card.appendChild(message);

        if (entry.created_at) {
          const date = document.createElement("div");
          date.className = "guestbook-message-date";
          date.textContent = new Date(entry.created_at).toLocaleDateString(undefined, {
            year: "numeric", month: "long", day: "numeric"
          });
          date.style.marginTop = "12px";
          card.appendChild(date);
        }
        list.appendChild(card);
      });
    } catch (error) {
      console.error(error);
      list.replaceChildren();
      const message = document.createElement("p");
      message.className = "guestbook-list-error";
      message.textContent = "Guestbook notes aren't available right now. Please try again later.";
      list.appendChild(message);
    }
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const submitButton = form.querySelector('button[type="submit"]');
    const data = new FormData(form);
    const name = String(data.get("name") || "").trim();
    const location = String(data.get("location") || "").trim();
    const message = String(data.get("message") || "").trim();
    const honeypot = String(data.get("website") || "").trim();

    // A quiet honeypot and minimum completion time deter simple automated spam.
    if (honeypot) {
      showText(formStatus, "Thanks for stopping by. Your note has been received.", "guestbook-form-status");
      form.reset();
      return;
    }
    if (Date.now() - formStartedAt < 1200) {
      showText(formStatus, "Please take a moment to review your note, then submit again.", "guestbook-form-status");
      return;
    }
    if (!name || !message || name.length > 80 || message.length > 2000 || location.length > 100) {
      showText(formStatus, "Please check the required fields and length limits.", "guestbook-form-status");
      return;
    }

    submitButton.disabled = true;
    showText(formStatus, "Sending your note for review…", "guestbook-form-status");

    try {
      const response = await fetch(apiBase, {
        method: "POST",
        headers: {
          ...headers,
          "Content-Type": "application/json",
          Prefer: "return=minimal"
        },
        body: JSON.stringify({
          name,
          location: location || null,
          message
          // The database supplies id, created_at, and status='pending'.
        })
      });
      if (!response.ok) {
        console.error("Guestbook submission failed:", await response.text());
        throw new Error("Submission failed.");
      }
      form.reset();
      showText(formStatus, "Thank you! Your note has been sent for review. It will appear here after approval.", "guestbook-form-status");
    } catch (error) {
      console.error(error);
      showText(formStatus, "Sorry, your note couldn't be sent just now. Please try again later.", "guestbook-form-status");
    } finally {
      submitButton.disabled = false;
    }
  });

  loadApprovedMessages();
})();
