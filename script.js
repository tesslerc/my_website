(() => {
  "use strict";

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  function initReveals() {
    const elements = [...document.querySelectorAll(".reveal")];
    if (prefersReducedMotion.matches || !("IntersectionObserver" in window)) {
      elements.forEach((element) => element.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver((entries, instance) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        instance.unobserve(entry.target);
      });
    }, { threshold: 0.12 });

    elements.forEach((element) => observer.observe(element));
  }

  function initSectionNav() {
    const links = [...document.querySelectorAll(".section-nav a")];
    if (!links.length) return;
    const sections = links.map((link) => document.querySelector(link.hash));
    let current;
    const update = () => {
      const line = window.innerHeight * 0.25;
      let active = 0;
      sections.forEach((section, index) => {
        if (section.getBoundingClientRect().top <= line) active = index;
      });
      if (current === links[active]) return;
      current?.removeAttribute("aria-current");
      current = links[active];
      current.setAttribute("aria-current", "location");
    };
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    if ("ResizeObserver" in window) {
      const observer = new ResizeObserver(update);
      sections.forEach((section) => observer.observe(section));
    }
    update();
  }

  function paperCitation(article) {
    const title = article.querySelector("h3").textContent.trim();
    const authors = article.querySelector(".publication-authors").textContent
      .replaceAll("*", "").split(", ").map((name) => name.trim());
    const meta = article.querySelector(".publication-meta");
    const year = meta.firstChild.textContent.trim();
    const venue = meta.querySelector("span").textContent.trim();
    const url = meta.querySelector(".publication-links a")?.href;
    const key = (authors[0].split(" ").pop() + year + title.split(/\s+/).slice(0, 2).join(""))
      .toLowerCase().replace(/[^a-z0-9]/g, "");
    const fields = { title: "{" + title + "}", author: authors.join(" and "), year };
    let type = "inproceedings";
    if (venue.includes("PREPRINT")) {
      type = "misc";
      const arxiv = url?.match(/arxiv\.org\/abs\/([\d.]+)/);
      if (arxiv) {
        fields.eprint = arxiv[1];
        fields.archivePrefix = "arXiv";
      } else {
        fields.note = "Preprint";
      }
    } else if (["ACM TOG", "MACHINE LEARNING"].includes(venue)) {
      type = "article";
      fields.journal = venue === "ACM TOG" ? "ACM Transactions on Graphics" : "Machine Learning";
    } else {
      fields.booktitle = venue;
    }
    if (url) fields.url = url;
    const lines = Object.entries(fields).map(([name, value]) => "  " + name + " = {" + value + "}");
    return "@" + type + "{" + key + ",\n" + lines.join(",\n") + "\n}";
  }

  function addCitationButton(article, copy) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "copy-citation";
    button.textContent = "Copy BibTeX";
    button.setAttribute("aria-live", "polite");
    copy.append(button);
    button.addEventListener("click", async () => {
      const citation = paperCitation(article);
      try {
        await navigator.clipboard.writeText(citation);
        button.textContent = "Copied";
        setTimeout(() => { button.textContent = "Copy BibTeX"; }, 1800);
      } catch {
        // Local files and some browsers cannot access the clipboard.
        const field = document.createElement("textarea");
        field.readOnly = true;
        field.value = citation;
        field.setAttribute("aria-label", "BibTeX citation, select and copy");
        field.rows = 6;
        button.replaceWith(field);
        field.select();
      }
    });
  }

  function initPaperPreviews() {
    document.querySelectorAll(".publication-item").forEach((article, index) => {
      const panel = article.querySelector(".paper-preview");
      if (!panel) return;
      const heading = article.querySelector("h3");
      const toggle = document.createElement("button");
      toggle.className = "paper-toggle";
      toggle.type = "button";
      toggle.textContent = heading.textContent;
      panel.id = "preview-" + index;
      toggle.setAttribute("aria-controls", panel.id);
      toggle.setAttribute("aria-expanded", "false");
      heading.replaceChildren(toggle);
      addCitationButton(article, panel.querySelector("div"));
      article.addEventListener("click", (event) => {
        if (event.target.closest("a, .paper-preview")) return;
        if (event.target !== toggle && !window.getSelection().isCollapsed) return;
        if (!panel.querySelector("img, video")) {
          const image = article.querySelector(".publication-thumb").cloneNode();
          image.className = "preview-art";
          panel.prepend(image);
        }
        panel.hidden = !panel.hidden;
        toggle.setAttribute("aria-expanded", String(!panel.hidden));
        if (!("IntersectionObserver" in window)) document.dispatchEvent(new Event("paper-toggle"));
      });
    });
  }

  function initProjectThreads() {
    const threads = [...document.querySelectorAll(".project-thread")];
    threads.forEach((thread) => {
      thread.addEventListener("toggle", () => {
        if (!thread.open) return;
        threads.forEach((otherThread) => {
          if (otherThread !== thread) otherThread.open = false;
        });
      });
    });

    const cards = [...document.querySelectorAll(".project-card")];
    cards.forEach((card) => {
      const thread = card.querySelector(".project-thread");
      if (!thread) return;
      card.addEventListener("click", (event) => {
        if (event.target.closest("a, button, video, summary, input, select, textarea")) return;
        thread.open = !thread.open;
      });
    });
  }

  function initProjectVideos() {
    const videos = [...document.querySelectorAll(".project-video, .framework-reel")];
    if (!videos.length) return;

    const nearby = new Set();
    const sync = (video) => {
      if (document.hidden || prefersReducedMotion.matches || !nearby.has(video) || video.closest("[hidden]")) {
        video.autoplay = false;
        video.pause();
        return;
      }
      video.play()?.catch(() => {});
    };
    const syncAll = () => videos.forEach(sync);

    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver((entries) => {
        for (const { target, isIntersecting } of entries) {
          if (isIntersecting) nearby.add(target);
          else nearby.delete(target);
          sync(target);
        }
      }, { rootMargin: "120px 0px", threshold: 0.01 });
      videos.forEach((video) => observer.observe(video));
    } else {
      videos.forEach((video) => nearby.add(video));
      document.addEventListener("paper-toggle", syncAll);
    }
    syncAll();
    document.addEventListener("visibilitychange", syncAll);
    prefersReducedMotion.addEventListener?.("change", syncAll);
  }

  function initProjectVideoLabels() {
    document.querySelectorAll("[data-video-segments]").forEach((frame) => {
      const video = frame.querySelector("video");
      const labels = [...frame.querySelectorAll("[data-start]")];
      const sync = (time = video.currentTime) => {
        let active = 0;
        labels.forEach((label, index) => {
          if (time >= Number(label.dataset.start)) active = index;
        });
        labels.forEach((label, index) => { label.hidden = index !== active; });
      };
      // Follow media time, including seeks and loop resets, not a wall-clock timer.
      ["timeupdate", "seeking", "loadedmetadata", "emptied"].forEach((event) => {
        video.addEventListener(event, () => sync());
      });
      if (typeof video.requestVideoFrameCallback === "function") {
        const onFrame = (_now, metadata) => {
          sync(metadata.mediaTime);
          video.requestVideoFrameCallback(onFrame);
        };
        video.requestVideoFrameCallback(onFrame);
      }
      sync();
    });
  }

  function initOpenSourceImpact() {
    const value = document.querySelector("[data-github-stars]");
    const impact = value?.closest(".open-source-impact");
    if (!value || !impact) return;
    const fallback = value.dataset.githubStarsFallback || value.textContent;

    fetch("https://api.github.com/repos/NVlabs/ProtoMotions", {
      headers: { Accept: "application/vnd.github+json" },
    })
      .then((response) => {
        if (!response.ok) throw new Error("GitHub repository request failed");
        return response.json();
      })
      .then((repository) => {
        if (!Number.isFinite(repository.stargazers_count)) throw new Error("GitHub star count missing");
        value.textContent = new Intl.NumberFormat("en-US", {
          notation: "compact",
          maximumFractionDigits: 1,
        }).format(repository.stargazers_count);
        impact.setAttribute("aria-label", `${repository.stargazers_count.toLocaleString()} ProtoMotions community stars on GitHub`);
      })
      .catch(() => {
        value.textContent = fallback;
        impact.setAttribute("aria-label", `${fallback} ProtoMotions community stars on GitHub`);
      });
  }

  const year = document.querySelector("#year");
  if (year) year.textContent = String(new Date().getFullYear());
  initSectionNav();
  initPaperPreviews();
  initReveals();
  initProjectThreads();
  initProjectVideoLabels();
  initProjectVideos();
  initOpenSourceImpact();
})();
