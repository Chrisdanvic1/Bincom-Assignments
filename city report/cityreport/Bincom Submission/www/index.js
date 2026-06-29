// STATE
const STATE = {
  currentUser: null,
  filter: "all",
  reports: [],
};

const STALE_DAYS = 7; // Reports older than this get visual fade

//  STORAGE
const Store = {
  getUsers: () => JSON.parse(localStorage.getItem("cp_users") || "[]"),
  saveUsers: (u) => localStorage.setItem("cp_users", JSON.stringify(u)),
  getReports: () => JSON.parse(localStorage.getItem("cp_reports") || "[]"),
  saveReports: (r) => localStorage.setItem("cp_reports", JSON.stringify(r)),
  getSession: () => JSON.parse(localStorage.getItem("cp_session") || "null"),
  saveSession: (u) => localStorage.setItem("cp_session", JSON.stringify(u)),
  clearSession: () => localStorage.removeItem("cp_session"),
};

//  AUTH
function switchTab(tab) {
  document.querySelectorAll(".auth-tab").forEach((t, i) => {
    t.classList.toggle(
      "active",
      (tab === "login" && i === 0) || (tab === "signup" && i === 1),
    );
  });
  document
    .getElementById("panel-login")
    .classList.toggle("active", tab === "login");
  document
    .getElementById("panel-signup")
    .classList.toggle("active", tab === "signup");
}

function validateEmail(e) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
}

function showFieldError(id, show) {
  const el = document.getElementById(id);
  el.classList.toggle("visible", show);
  const input = el.previousElementSibling;
  if (input && input.classList.contains("form-input")) {
    input.classList.toggle("error", show);
  }
}

function setButtonLoading(id, loading) {
  const btn = document.getElementById(id);
  btn.classList.toggle("loading", loading);
  btn.disabled = loading;
}

function handleLogin() {
  const email = document.getElementById("login-email").value.trim();
  const pass = document.getElementById("login-password").value;

  let valid = true;
  if (!validateEmail(email)) {
    showFieldError("login-email-err", true);
    valid = false;
  } else showFieldError("login-email-err", false);
  if (!pass) {
    showFieldError("login-pass-err", true);
    valid = false;
  } else showFieldError("login-pass-err", false);

  if (!valid) return;

  setButtonLoading("login-btn", true);

  setTimeout(() => {
    const users = Store.getUsers();
    const user = users.find((u) => u.email === email && u.password === pass);
    if (!user) {
      setButtonLoading("login-btn", false);
      showToast(
        "error",
        "Invalid credentials",
        "Email or password is incorrect.",
      );
      return;
    }
    Store.saveSession(user);
    enterDashboard(user);
    setButtonLoading("login-btn", false);
  }, 700);
}

function handleSignup() {
  const name = document.getElementById("signup-name").value.trim();
  const email = document.getElementById("signup-email").value.trim();
  const pass = document.getElementById("signup-password").value;

  let valid = true;
  if (!name) {
    showFieldError("signup-name-err", true);
    valid = false;
  } else showFieldError("signup-name-err", false);
  if (!validateEmail(email)) {
    showFieldError("signup-email-err", true);
    valid = false;
  } else showFieldError("signup-email-err", false);
  if (pass.length < 6) {
    showFieldError("signup-pass-err", true);
    valid = false;
  } else showFieldError("signup-pass-err", false);

  if (!valid) return;

  setButtonLoading("signup-btn", true);

  setTimeout(() => {
    const users = Store.getUsers();
    if (users.find((u) => u.email === email)) {
      setButtonLoading("signup-btn", false);
      showToast("error", "Email already in use", "Try signing in instead.");
      return;
    }
    const user = {
      id: genId(),
      name,
      email,
      password: pass,
      createdAt: Date.now(),
    };
    users.push(user);
    Store.saveUsers(users);
    Store.saveSession(user);
    enterDashboard(user);
    setButtonLoading("signup-btn", false);
    showToast(
      "success",
      "Account created!",
      `Welcome to CivicPulse, ${name.split(" ")[0]}!`,
    );
  }, 700);
}

function enterDashboard(user) {
  STATE.currentUser = user;
  document.getElementById("auth-page").classList.remove("active");
  document.getElementById("dashboard-page").classList.add("active");
  const initials = user.name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .substring(0, 2)
    .toUpperCase();
  document.getElementById("nav-avatar").textContent = initials;
  document.getElementById("nav-username").textContent = user.name.split(" ")[0];
  STATE.reports = Store.getReports();
  STATE.filter = "all";
  renderFeed();
  updateStats();
}

function handleLogout() {
  Store.clearSession();
  STATE.currentUser = null;
  document.getElementById("dashboard-page").classList.remove("active");
  document.getElementById("auth-page").classList.add("active");
  // clear inputs
  ["login-email", "login-password"].forEach(
    (id) => (document.getElementById(id).value = ""),
  );
  showToast("info", "Signed out", "See you next time!");
}

//  REPORTS
function openReportModal() {
  ["r-title", "r-location", "r-desc"].forEach((id) => {
    document.getElementById(id).value = "";
  });
  document.getElementById("r-category").value = "";
  ["r-title-err", "r-cat-err", "r-loc-err", "r-desc-err"].forEach((id) =>
    showFieldError(id, false),
  );
  document.getElementById("report-modal").classList.add("open");
  setTimeout(() => document.getElementById("r-title").focus(), 300);
}

function closeReportModal() {
  document.getElementById("report-modal").classList.remove("open");
}

function handleSubmitReport() {
  const title = document.getElementById("r-title").value.trim();
  const category = document.getElementById("r-category").value;
  const location = document.getElementById("r-location").value.trim();
  const desc = document.getElementById("r-desc").value.trim();

  let valid = true;
  if (!title) {
    showFieldError("r-title-err", true);
    valid = false;
  } else showFieldError("r-title-err", false);
  if (!category) {
    showFieldError("r-cat-err", true);
    valid = false;
  } else showFieldError("r-cat-err", false);
  if (!location) {
    showFieldError("r-loc-err", true);
    valid = false;
  } else showFieldError("r-loc-err", false);
  if (!desc) {
    showFieldError("r-desc-err", true);
    valid = false;
  } else showFieldError("r-desc-err", false);

  if (!valid) return;

  setButtonLoading("submit-report-btn", true);

  setTimeout(() => {
    const report = {
      id: genId(),
      title,
      category,
      location,
      description: desc,
      authorId: STATE.currentUser.id,
      authorName: STATE.currentUser.name,
      createdAt: Date.now(),
    };
    STATE.reports.unshift(report);
    Store.saveReports(STATE.reports);
    closeReportModal();
    renderFeed();
    updateStats();
    setButtonLoading("submit-report-btn", false);
    showToast(
      "success",
      "Report submitted!",
      "Your report has been added to the feed.",
    );
  }, 600);
}

function deleteReport(id) {
  STATE.reports = STATE.reports.filter((r) => r.id !== id);
  Store.saveReports(STATE.reports);
  renderFeed();
  updateStats();
  showToast("info", "Report removed", "The report has been deleted.");
}

//  FILTER
function setFilter(filter, btn) {
  STATE.filter = filter;
  document
    .querySelectorAll(".filter-btn")
    .forEach((b) => b.classList.remove("active"));
  btn.classList.add("active");
  const labels = {
    all: "All Reports",
    infrastructure: "Infrastructure",
    safety: "Safety",
    environment: "Environment",
    utilities: "Utilities",
    noise: "Noise",
    other: "Other",
  };
  document.getElementById("feed-title").textContent =
    labels[filter] || "Reports";
  renderFeed();
}

//  RENDER
function renderFeed() {
  const feed = document.getElementById("report-feed");
  const filtered =
    STATE.filter === "all"
      ? STATE.reports
      : STATE.reports.filter((r) => r.category === STATE.filter);

  document.getElementById("feed-count").textContent =
    `${filtered.length} report${filtered.length !== 1 ? "s" : ""}`;

  if (filtered.length === 0) {
    feed.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--muted)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>
        </div>
        <div class="empty-title">No reports yet</div>
        <div class="empty-sub">${STATE.filter === "all" ? "Submit the first report to get started." : `No ${STATE.filter} reports found.`}</div>
      </div>`;
    return;
  }

  feed.innerHTML = filtered
    .map((r, i) => {
      const isStale = Date.now() - r.createdAt > STALE_DAYS * 86400000;
      const isMine = r.authorId === STATE.currentUser.id;
      const initials = r.authorName
        .split(" ")
        .map((w) => w[0])
        .join("")
        .substring(0, 2)
        .toUpperCase();

      return `
    <div class="report-card cat-${r.category}${isStale ? " faded" : ""}" id="card-${r.id}" style="animation-delay:${i * 0.04}s">
      <div class="report-top">
        <div class="report-meta">
          <span class="report-badge badge-${r.category}">${catIcon(r.category)} ${capitalize(r.category)}</span>
          ${isStale ? `<span style="font-size:11px;color:var(--amber);opacity:0.8">⏱ Older than ${STALE_DAYS}d</span>` : ""}
        </div>
        <div class="report-time">${formatTime(r.createdAt)}</div>
      </div>
      <div class="report-title">${escapeHtml(r.title)}</div>
      <div class="report-desc">${escapeHtml(r.description)}</div>
      <div class="report-location">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
        ${escapeHtml(r.location)}
      </div>
      <div class="report-footer">
        <div class="report-author">
          <div class="mini-avatar">${initials}</div>
          ${escapeHtml(r.authorName)}${isMine ? ' <span style="color:var(--accent2);font-size:11px;margin-left:4px">· You</span>' : ""}
        </div>
        ${isMine ? `<div class="report-actions"><button class="btn btn-danger btn-sm" onclick="confirmDelete('${r.id}')"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg> Delete</button></div>` : ""}
      </div>
      <div class="confirm-overlay" id="confirm-${r.id}">
        <p>Delete <strong>"${escapeHtml(r.title.length > 40 ? r.title.substring(0, 40) + "..." : r.title)}"</strong>?<br>This cannot be undone.</p>
        <div class="confirm-btns">
          <button class="btn btn-ghost btn-sm" onclick="cancelDelete('${r.id}')">Cancel</button>
          <button class="btn btn-danger btn-sm" onclick="deleteReport('${r.id}')">Delete</button>
        </div>
      </div>
    </div>`;
    })
    .join("");
}

function confirmDelete(id) {
  document.getElementById("confirm-" + id).classList.add("show");
}
function cancelDelete(id) {
  document.getElementById("confirm-" + id).classList.remove("show");
}

function updateStats() {
  const reports = STATE.reports;
  const mine = reports.filter(
    (r) => r.authorId === STATE.currentUser.id,
  ).length;
  const weekAgo = Date.now() - 7 * 86400000;
  const week = reports.filter((r) => r.createdAt > weekAgo).length;
  const old = reports.filter(
    (r) => Date.now() - r.createdAt > STALE_DAYS * 86400000,
  ).length;
  document.getElementById("stat-total").textContent = reports.length;
  document.getElementById("stat-mine").textContent = mine;
  document.getElementById("stat-week").textContent = week;
  document.getElementById("stat-old").textContent = old;
}

//  TOAST
function showToast(type, title, message) {
  const container = document.getElementById("toast-container");
  const id = "toast-" + genId();
  const icons = {
    success: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`,
    error: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>`,
    info: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>`,
  };
  const el = document.createElement("div");
  el.className = `toast toast-${type}`;
  el.id = id;
  el.innerHTML = `<div class="toast-icon">${icons[type]}</div><div><div class="toast-title">${title}</div><div class="toast-msg">${message}</div></div>`;
  container.appendChild(el);
  setTimeout(() => {
    el.classList.add("exiting");
    el.addEventListener("animationend", () => el.remove());
  }, 4000);
}

//  UTILS
function genId() {
  return Math.random().toString(36).substring(2, 10) + Date.now().toString(36);
}
function capitalize(s) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}
function escapeHtml(s) {
  const d = document.createElement("div");
  d.appendChild(document.createTextNode(s));
  return d.innerHTML;
}
function formatTime(ts) {
  const diff = Date.now() - ts;
  const mins = Math.floor(diff / 60000);
  const hrs = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  if (hrs < 24) return `${hrs}h ago`;
  if (days < 7) return `${days}d ago`;
  return new Date(ts).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}
function catIcon(cat) {
  const icons = {
    infrastructure: "🛣",
    safety: "⚠️",
    environment: "🌿",
    utilities: "⚡",
    noise: "🔊",
    other: "📌",
  };
  return icons[cat] || "📌";
}

//  KEYBOARD
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeReportModal();
});

document.getElementById("report-modal").addEventListener("click", function (e) {
  if (e.target === this) closeReportModal();
});

// ─── Enter key in auth forms ────────────────────────────────────
["login-email", "login-password"].forEach((id) => {
  document.getElementById(id).addEventListener("keydown", (e) => {
    if (e.key === "Enter") handleLogin();
  });
});
["signup-name", "signup-email", "signup-password"].forEach((id) => {
  document.getElementById(id).addEventListener("keydown", (e) => {
    if (e.key === "Enter") handleSignup();
  });
});

// ─── Clear field error on input ─────────────────────────────────
document.querySelectorAll(".form-input").forEach((input) => {
  input.addEventListener("input", () => {
    input.classList.remove("error");
    const next = input.nextElementSibling;
    if (next && next.classList.contains("field-error"))
      next.classList.remove("visible");
  });
});

//  INIT
(function init() {
  const session = Store.getSession();
  if (session) {
    // Verify user still exists
    const users = Store.getUsers();
    const user = users.find((u) => u.id === session.id);
    if (user) {
      enterDashboard(user);
    } else {
      Store.clearSession();
    }
  }

  // Seed demo data if first run
  const reports = Store.getReports();
  if (reports.length === 0) {
    const demoUser = {
      id: "demo001",
      name: "Demo User",
      email: "demo@example.com",
      password: "demo123",
      createdAt: Date.now(),
    };
    const users = Store.getUsers();
    if (!users.find((u) => u.email === demoUser.email)) {
      users.push(demoUser);
      Store.saveUsers(users);
    }
    const now = Date.now();
    const day = 86400000;
    const seed = [
      {
        id: genId(),
        title: "Large pothole on Broadway near 5th Ave",
        category: "infrastructure",
        location: "Broadway & 5th Ave",
        description:
          "A significant pothole approximately 50cm wide has appeared following last week's heavy rain. Multiple vehicles have been damaged. Road surface is crumbling.",
        authorId: "demo001",
        authorName: "Demo User",
        createdAt: now - 1 * day,
      },
      {
        id: genId(),
        title: "Broken street light causing safety hazard",
        category: "safety",
        location: "Oak Street, Block 12",
        description:
          "The street light has been broken for 3 weeks now. The area is very dark at night and there have been two reported incidents in the vicinity. Urgent repair needed.",
        authorId: "demo001",
        authorName: "Demo User",
        createdAt: now - 3 * day,
      },
      {
        id: genId(),
        title: "Illegal dumping in Riverside Park",
        category: "environment",
        location: "Riverside Park, North Entrance",
        description:
          "A large pile of construction waste has been illegally dumped near the park entrance. Includes concrete, metal scraps, and what appears to be asbestos sheeting. Biohazard risk.",
        authorId: "demo001",
        authorName: "Demo User",
        createdAt: now - 10 * day,
      },
      {
        id: genId(),
        title: "Water main leak on Cedar Ave",
        category: "utilities",
        location: "Cedar Ave & 3rd St",
        description:
          "Water has been bubbling up from the road surface for two days. The water pressure in nearby buildings has dropped. There is visible flooding and road surface damage.",
        authorId: "demo001",
        authorName: "Demo User",
        createdAt: now - 2 * day,
      },
      {
        id: genId(),
        title: "Excessive noise from construction site after hours",
        category: "noise",
        location: "421 Market Street",
        description:
          "Construction site operating heavy machinery past 10pm every night for the past week. Violating city noise ordinance. Multiple residents on the block have complained.",
        authorId: "demo001",
        authorName: "Demo User",
        createdAt: now - 5 * day,
      },
      {
        id: genId(),
        title: "Abandoned vehicle blocking bus stop",
        category: "other",
        location: "Main St Bus Stop #47",
        description:
          "Silver sedan, no license plates, has been abandoned directly in front of Bus Stop #47 for 6 days. Bus passengers are unable to board safely and must stand in traffic.",
        authorId: "demo001",
        authorName: "Demo User",
        createdAt: now - 14 * day,
      },
    ];
    Store.saveReports(seed);
  }
})();
