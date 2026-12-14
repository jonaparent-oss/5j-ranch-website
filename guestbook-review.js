(() => {
  const loginSection = document.getElementById("guestbook-admin-login");
  const dashboard = document.getElementById("guestbook-admin-dashboard");
  const loginForm = document.getElementById("guestbook-admin-login-form");
  const resetRequestForm = document.getElementById("guestbook-admin-reset-request-form");
  const newPasswordForm = document.getElementById("guestbook-admin-new-password-form");
  const forgotButton = document.getElementById("guestbook-admin-forgot");
  const resetCancelButton = document.getElementById("guestbook-admin-reset-cancel");
  const loginStatus = document.getElementById("guestbook-admin-login-status");
  const dashboardStatus = document.getElementById("guestbook-admin-status");
  const list = document.getElementById("guestbook-admin-list");
  const accountLabel = document.getElementById("guestbook-admin-account");
  const signOutButton = document.getElementById("guestbook-admin-signout");
  const refreshButton = document.getElementById("guestbook-admin-refresh");

  if (!window.supabase || !window.supabase.createClient) {
    loginStatus.textContent = "The secure sign-in service did not load. Refresh this page and try again.";
    return;
  }
  if (typeof SUPABASE_URL === "undefined" || typeof SUPABASE_PUBLISHABLE_KEY === "undefined") {
    loginStatus.textContent = "The Supabase connection settings are missing.";
    return;
  }

  const client = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
  let busy = false;
  // Supabase's browser implicit flow returns recovery links with type=recovery in the URL fragment.
  let passwordRecoveryMode = new URLSearchParams(window.location.hash.slice(1)).get("type") === "recovery";

  function showPasswordRecovery() {
    passwordRecoveryMode = true;
    loginSection.hidden = false;
    dashboard.hidden = true;
    loginForm.hidden = true;
    resetRequestForm.hidden = true;
    newPasswordForm.hidden = false;
    setStatus(loginStatus, "You're verified. Enter and confirm your new password.");
  }
  if (passwordRecoveryMode) showPasswordRecovery();

  function setStatus(element, message, isError = false) {
    element.textContent = message;
    element.classList.toggle("is-error", Boolean(isError));
  }

  function showSignedIn(session) {
    loginSection.hidden = Boolean(session);
    dashboard.hidden = !session;
    if (session) {
      accountLabel.textContent = session.user && session.user.email
        ? "Signed in as " + session.user.email
        : "Signed in to your editor account.";
      // Run after the auth callback completes to avoid blocking Supabase Auth.
      window.setTimeout(loadEntries, 0);
    } else {
      list.replaceChildren();
      loginForm.reset();
    }
  }

  function makeElement(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
  }

  function makeField(labelText, value, type, maxLength) {
    const label = makeElement("label", "guestbook-admin-field", labelText);
    let control;
    if (type === "textarea") {
      control = document.createElement("textarea");
      control.rows = 4;
    } else {
      control = document.createElement("input");
      control.type = "text";
    }
    control.maxLength = maxLength;
    control.value = value || "";
    label.appendChild(control);
    return { label, control };
  }

  async function loadEntries() {
    if (busy) return;
    busy = true;
    list.replaceChildren(makeElement("p", "guestbook-admin-loading", "Loading messages…"));
    setStatus(dashboardStatus, "");

    try {
      const { data, error } = await client
        .from("guestbook_entries")
        .select("id,created_at,name,location,message,status")
        .order("created_at", { ascending: false });

      if (error) throw error;

      list.replaceChildren();
      if (!data || data.length === 0) {
        list.appendChild(makeElement(
          "p",
          "guestbook-admin-empty",
          "There are no guestbook messages yet."
        ));
        return;
      }

      data.forEach((entry) => list.appendChild(createEntryCard(entry)));
      const pendingCount = data.filter(entry => entry.status === "pending").length;
      setStatus(
        dashboardStatus,
        data.length + " message(s) total · " + pendingCount + " waiting for review."
      );
    } catch (error) {
      console.error("Guestbook review load error:", error);
      list.replaceChildren(makeElement(
        "p",
        "guestbook-admin-error",
        "Messages could not be loaded. " + (error.message || "Check your sign-in and table permissions.")
      ));
      setStatus(dashboardStatus, "Could not load guestbook messages.", true);
    } finally {
      busy = false;
    }
  }

  function createEntryCard(entry) {
    const card = makeElement("article", "guestbook-admin-card");
    const header = makeElement("div", "guestbook-admin-card-header");
    const title = makeElement("h3", "", entry.name || "Unnamed visitor");
    const badge = makeElement(
      "span",
      "guestbook-admin-badge " + (entry.status === "approved" ? "is-approved" : "is-pending"),
      entry.status === "approved" ? "Approved" : "Pending review"
    );
    header.append(title, badge);
    card.appendChild(header);

    if (entry.created_at) {
      const date = new Date(entry.created_at);
      card.appendChild(makeElement(
        "p",
        "guestbook-admin-date",
        "Submitted " + date.toLocaleString()
      ));
    }

    const nameField = makeField("Visitor name", entry.name, "text", 80);
    const locationField = makeField("Town and state (optional)", entry.location, "text", 100);
    const messageField = makeField("Visitor message", entry.message, "textarea", 2000);
    const fields = makeElement("div", "guestbook-admin-fields");
    fields.append(nameField.label, locationField.label, messageField.label);
    card.appendChild(fields);

    const actions = makeElement("div", "guestbook-admin-actions");
    const saveButton = makeElement("button", "button button-dark", "Save edits");
    saveButton.type = "button";
    saveButton.addEventListener("click", async () => {
      const name = nameField.control.value.trim();
      const location = locationField.control.value.trim();
      const message = messageField.control.value.trim();
      if (!name || !message) {
        setStatus(dashboardStatus, "A visitor name and message are required.", true);
        return;
      }
      saveButton.disabled = true;
      try {
        const { data, error } = await client
          .from("guestbook_entries")
          .update({
            name,
            location: location || null,
            message
          })
          .eq("id", entry.id)
          .select("id")
          .maybeSingle();
        if (error) throw error;
        if (!data) throw new Error("No row was changed. Check that this is the authorized editor account.");
        setStatus(dashboardStatus, "Edits saved.");
        await loadEntries();
      } catch (error) {
        console.error(error);
        setStatus(dashboardStatus, "Could not save edits. " + (error.message || ""), true);
      } finally {
        saveButton.disabled = false;
      }
    });
    actions.appendChild(saveButton);

    if (entry.status !== "approved") {
      const approveButton = makeElement("button", "button button-light admin-approve-button", "Approve & Publish");
      approveButton.type = "button";
      approveButton.addEventListener("click", async () => {
        if (!window.confirm("Approve this message and make it visible on the public 5J Ranch website?")) return;
        approveButton.disabled = true;
        try {
          const { data, error } = await client
            .from("guestbook_entries")
            .update({ status: "approved" })
            .eq("id", entry.id)
            .select("id")
            .maybeSingle();
          if (error) throw error;
          if (!data) throw new Error("No row was approved. Check that this is the authorized editor account.");
          setStatus(dashboardStatus, "Message approved. It can now appear on the public guestbook.");
          await loadEntries();
        } catch (error) {
          console.error(error);
          setStatus(dashboardStatus, "Could not approve this message. " + (error.message || ""), true);
        } finally {
          approveButton.disabled = false;
        }
      });
      actions.appendChild(approveButton);
    }

    const deleteButton = makeElement("button", "admin-delete-button", "Delete");
    deleteButton.type = "button";
    deleteButton.addEventListener("click", async () => {
      if (!window.confirm("Permanently delete this guestbook message? This cannot be undone.")) return;
      deleteButton.disabled = true;
      try {
        const { data, error } = await client
          .from("guestbook_entries")
          .delete()
          .eq("id", entry.id)
          .select("id")
          .maybeSingle();
        if (error) throw error;
        if (!data) throw new Error("No row was deleted. Check that this is the authorized editor account.");
        setStatus(dashboardStatus, "Message deleted.");
        await loadEntries();
      } catch (error) {
        console.error(error);
        setStatus(dashboardStatus, "Could not delete this message. " + (error.message || ""), true);
      } finally {
        deleteButton.disabled = false;
      }
    });
    actions.appendChild(deleteButton);
    card.appendChild(actions);
    return card;
  }

  forgotButton.addEventListener("click", () => {
    loginForm.hidden = true;
    resetRequestForm.hidden = false;
    resetRequestForm.elements.email.value = loginForm.elements.email.value.trim();
    setStatus(loginStatus, "Enter the email address for your private editor account.");
  });

  resetCancelButton.addEventListener("click", () => {
    resetRequestForm.hidden = true;
    loginForm.hidden = false;
    setStatus(loginStatus, "");
  });

  resetRequestForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const button = resetRequestForm.querySelector('button[type="submit"]');
    const email = String(new FormData(resetRequestForm).get("email") || "").trim();
    button.disabled = true;
    setStatus(loginStatus, "Sending password-reset email…");
    try {
      const redirectTo = window.location.origin + window.location.pathname;
      const { error } = await client.auth.resetPasswordForEmail(email, { redirectTo });
      if (error) throw error;
      setStatus(loginStatus, "If that email belongs to your editor account, Supabase will send a password-reset link. Check your inbox and spam folder.");
    } catch (error) {
      console.error("Password reset request error:", error);
      setStatus(loginStatus, "The reset email could not be sent. " + (error.message || ""), true);
    } finally {
      button.disabled = false;
    }
  });

  newPasswordForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const formData = new FormData(newPasswordForm);
    const password = String(formData.get("password") || "");
    const confirmPassword = String(formData.get("confirmPassword") || "");
    if (password.length < 8) {
      setStatus(loginStatus, "Please use a password at least 8 characters long.", true);
      return;
    }
    if (password !== confirmPassword) {
      setStatus(loginStatus, "The two passwords do not match. Please try again.", true);
      return;
    }
    const button = newPasswordForm.querySelector('button[type="submit"]');
    button.disabled = true;
    setStatus(loginStatus, "Saving your new password…");
    try {
      const { error } = await client.auth.updateUser({ password });
      if (error) throw error;
      passwordRecoveryMode = false;
      window.history.replaceState({}, document.title, window.location.pathname);
      newPasswordForm.reset();
      loginForm.hidden = false;
      newPasswordForm.hidden = true;
      setStatus(loginStatus, "Your password has been changed. You can now sign in with your new password.");
      const { data } = await client.auth.getSession();
      if (data.session) showSignedIn(data.session);
    } catch (error) {
      console.error("Password update error:", error);
      setStatus(loginStatus, "Your password could not be changed. " + (error.message || ""), true);
    } finally {
      button.disabled = false;
    }
  });

  loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const submitButton = loginForm.querySelector('button[type="submit"]');
    const formData = new FormData(loginForm);
    const email = String(formData.get("email") || "").trim();
    const password = String(formData.get("password") || "");
    submitButton.disabled = true;
    setStatus(loginStatus, "Signing in…");

    try {
      const { data, error } = await client.auth.signInWithPassword({ email, password });
      if (error) throw error;
      if (!data.session) throw new Error("Sign-in did not return a session.");
      showSignedIn(data.session);
      setStatus(loginStatus, "");
    } catch (error) {
      console.error("Guestbook editor sign-in error:", error);
      setStatus(loginStatus, "Sign-in failed. Check the email and password for your private editor account.", true);
    } finally {
      submitButton.disabled = false;
    }
  });

  signOutButton.addEventListener("click", async () => {
    signOutButton.disabled = true;
    const { error } = await client.auth.signOut();
    signOutButton.disabled = false;
    if (error) setStatus(dashboardStatus, "Sign out could not be completed. " + error.message, true);
  });

  refreshButton.addEventListener("click", loadEntries);

  client.auth.onAuthStateChange((event, session) => {
    if (event === "PASSWORD_RECOVERY") {
      showPasswordRecovery();
      return;
    }
    if (!passwordRecoveryMode) showSignedIn(session);
  });

  client.auth.getSession().then(({ data, error }) => {
    if (error) {
      setStatus(loginStatus, "Could not check sign-in status. Refresh the page and try again.", true);
      return;
    }
    if (!passwordRecoveryMode) showSignedIn(data.session);
  });
})();
