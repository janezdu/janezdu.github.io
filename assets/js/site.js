(function () {
  "use strict";

  async function loadJson(url) {
    const response = await fetch(url, { cache: "no-store" });
    if (!response.ok) {
      throw new Error(`Failed to load ${url}`);
    }
    return response.json();
  }

  function byId(id) {
    return document.getElementById(id);
  }

  function formatDate(dateStr) {
    const date = new Date(dateStr + "T00:00:00");
    if (Number.isNaN(date.getTime())) return dateStr;
    return date.toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric"
    });
  }

  function setFooterYear() {
    const year = byId("year");
    if (year) year.textContent = String(new Date().getFullYear());
  }

  function renderHome(profile) {
    byId("name").textContent = profile.name;
    byId("headline").textContent = profile.headline;
    byId("location").textContent = profile.location;

    const email = byId("email");
    email.href = `mailto:${profile.email}`;
    email.textContent = profile.email;

    const bio = byId("bio");
    profile.bio.forEach((paragraph) => {
      const p = document.createElement("p");
      p.innerHTML = paragraph;
      bio.appendChild(p);
    });

    const brandIcons = {
      github: '<svg viewBox="0 0 24 24" aria-hidden="true" class="btn-icon"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z"/></svg>',
      linkedin: '<svg viewBox="0 0 24 24" aria-hidden="true" class="btn-icon"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>',
      "google scholar": '<svg viewBox="0 0 24 24" aria-hidden="true" class="btn-icon"><path d="M12 24a7 7 0 1 1 0-14 7 7 0 0 1 0 14zm0-24L0 9.5l4.838 3.94A8 8 0 0 1 12 9a8 8 0 0 1 7.162 4.44L24 9.5z"/></svg>',
    };

    const social = byId("social");
    profile.social.forEach((item) => {
      const a = document.createElement("a");
      a.href = item.url;
      a.className = "button-link secondary";
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      const key = item.label.toLowerCase();
      const icon = brandIcons[key] || "";
      a.innerHTML = `${icon}<span>${item.label}</span>`;
      social.appendChild(a);
    });

    const cv = byId("cv-link");
    cv.href = profile.cvUrl;

    const jobMarket = byId("job-market");
    if (profile.jobMarket) {
      jobMarket.textContent = profile.jobMarket;
      jobMarket.hidden = false;
    }
  }

  function renderPublications(publications) {
    const grid = byId("publication-list");

    function isExternalUrl(url) {
      return /^https?:\/\//i.test(url || "");
    }

    function appendPaperLink(card, url, label) {
      if (!url) return;
      const link = document.createElement("a");
      link.href = url;
      link.textContent = label;
      link.className = "inline-link";
      if (isExternalUrl(url)) {
        link.target = "_blank";
        link.rel = "noopener noreferrer";
      }
      card.appendChild(link);
    }

    // Machine learning papers come first; each group is shown newest first.
    const groups = [
      { label: "Machine Learning", items: publications.filter((p) => p.category !== "other") },
      { label: "Other", items: publications.filter((p) => p.category === "other") },
    ];

    groups.forEach((group) => {
      if (group.items.length === 0) return;
      const heading = document.createElement("p");
      heading.className = "teaching-section-label";
      heading.textContent = group.label;
      grid.appendChild(heading);
      group.items
        .sort((a, b) => (b.date || "").localeCompare(a.date || ""))
        .forEach(renderCard);
    });

    function renderCard(item) {
      const card = document.createElement("article");
      card.className = "card";
      card.innerHTML = `
        <div class="card-head">
          <h3>${item.title}</h3>
          <span class="meta">${formatDate(item.date)} · ${item.venue}</span>
        </div>
        <p>${item.excerpt}</p>
        <p class="meta">${item.citation}</p>
      `;

      // Prefer a local PDF when available, otherwise use external journal/conference link.
      const localUrl = item.localPaperUrl || "";
      const paperUrl = item.paperUrl || "";
      const externalUrl = item.externalUrl || "";

      let hasAnyLink = false;
      const primaryUrl = localUrl || paperUrl;

      if (primaryUrl) {
        const primaryLabel = isExternalUrl(primaryUrl) ? "View paper" : "Download PDF";
        appendPaperLink(card, primaryUrl, primaryLabel);
        hasAnyLink = true;
      }

      // Optional explicit external link if it's different from the primary URL.
      if (externalUrl && externalUrl !== primaryUrl) {
        const sep = document.createElement("span");
        sep.className = "meta";
        sep.textContent = "  |  ";
        card.appendChild(sep);
        appendPaperLink(card, externalUrl, "Journal/Proceedings link");
        hasAnyLink = true;
      }

      if (!hasAnyLink) {
        const warning = document.createElement("div");
        warning.className = "warning";
        warning.textContent = item.note || "PDF currently unavailable.";
        card.appendChild(warning);
      }

      grid.appendChild(card);
    }
  }

  function appendHighlights(card, item) {
    if (Array.isArray(item.highlights) && item.highlights.length > 0) {
      const list = document.createElement("ul");
      list.className = "teaching-highlights";
      item.highlights.forEach((point) => {
        const li = document.createElement("li");
        li.textContent = point;
        list.appendChild(li);
      });
      card.appendChild(list);
    }

    if (item.link) {
      const link = document.createElement("a");
      link.href = item.link;
      link.textContent = item.linkLabel || "More information";
      link.className = "inline-link";
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      card.appendChild(link);
    }
  }

  function renderProjects(projects) {
    const grid = byId("project-list");
    projects.forEach((item) => {
      const card = document.createElement("article");
      card.className = "card";
      card.innerHTML = `
        <div class="card-head">
          <h3>${item.title}</h3>
          <span class="meta">${item.date || ""}</span>
        </div>
      `;
      appendHighlights(card, item);
      grid.appendChild(card);
    });
  }

  function renderInternships(internships) {
    const grid = byId("internship-list");
    internships.forEach((item) => {
      const card = document.createElement("article");
      card.className = "card";
      card.innerHTML = `
        <div class="card-head">
          <h3>${item.company}</h3>
          <span class="meta">${item.date || ""}</span>
        </div>
        <p class="meta">${[item.role, item.location].filter(Boolean).join(" · ")}</p>
      `;

      appendHighlights(card, item);

      grid.appendChild(card);
    });
  }

  function renderTeaching(teaching) {
    const grid = byId("teaching-list");
    teaching.forEach((item) => {
      const card = document.createElement("article");
      card.className = "card";
      const heading = [item.venue, item.location].filter(Boolean).join(", ");
      const dateText = item.date || "";

      card.innerHTML = `
        <div class="card-head">
          <h3>${heading}</h3>
          <span class="meta">${dateText}</span>
        </div>
      `;

      if (Array.isArray(item.highlights) && item.highlights.length > 0) {
        const label = document.createElement("p");
        label.className = "teaching-section-label";
        label.textContent = "Highlights";
        card.appendChild(label);
        const highlightList = document.createElement("ul");
        highlightList.className = "teaching-highlights";
        item.highlights.forEach((point) => {
          const li = document.createElement("li");
          li.textContent = point;
          highlightList.appendChild(li);
        });
        card.appendChild(highlightList);
      }

      if (Array.isArray(item.courses) && item.courses.length > 0) {
        const label = document.createElement("p");
        label.className = "teaching-section-label";
        label.textContent = "Courses";
        card.appendChild(label);
        const coursesList = document.createElement("ul");
        coursesList.className = "teaching-courses";
        item.courses.forEach((course) => {
          const li = document.createElement("li");
          li.textContent = course;
          coursesList.appendChild(li);
        });
        card.appendChild(coursesList);
      }

      if (item.details) {
        const p = document.createElement("p");
        p.textContent = item.details;
        card.appendChild(p);
      }

      grid.appendChild(card);
    });
  }

  function setupScrollSpy() {
    const links = Array.from(document.querySelectorAll(".nav a"));
    const sections = links
      .map((a) => document.querySelector(a.getAttribute("href")))
      .filter(Boolean);

    function update() {
      // The active section is the last one whose top has passed below the sticky header.
      const header = document.querySelector(".site-header");
      const offset = (header ? header.offsetHeight : 0) + 24;
      let current = sections[0];
      sections.forEach((section) => {
        if (section.getBoundingClientRect().top - offset <= 0) current = section;
      });
      // At the bottom of the page, highlight the last section even if it is short.
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
        current = sections[sections.length - 1];
      }
      links.forEach((a) => {
        a.classList.toggle("active", a.getAttribute("href") === `#${current.id}`);
      });
    }

    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    update();
  }

  async function init() {
    setFooterYear();

    const sections = [
      { file: "data/profile.json", render: renderHome },
      { file: "data/projects.json", render: renderProjects },
      { file: "data/publications.json", render: renderPublications },
      { file: "data/internships.json", render: renderInternships },
      { file: "data/teaching.json", render: renderTeaching },
    ];

    const failed = [];
    await Promise.all(sections.map(async ({ file, render }) => {
      try {
        render(await loadJson(file));
      } catch (err) {
        failed.push(file);
        console.error(err);
      }
    }));

    if (failed.length > 0) {
      const target = byId("page-error");
      target.textContent = `Could not load content. Please check ${failed.join(", ")}.`;
      target.className = "warning";
    }

    setupScrollSpy();

    // Content renders after load, so re-apply any #hash jump once it exists.
    if (location.hash) {
      const target = document.querySelector(location.hash);
      if (target) target.scrollIntoView();
    }
  }

  init();
})();
