(() => {
  "use strict";

  document.documentElement.classList.replace("no-js", "js");

  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* ------------------------------------------------------------------------
     Header, scroll progress, back to top
     ------------------------------------------------------------------------ */

  const header = $(".site-header");
  const progressBar = $(".scroll-progress span");
  const backToTop = $(".back-to-top");
  let scrollTicking = false;

  function updateScrollUI() {
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    header?.classList.toggle("is-scrolled", y > 18);
    if (progressBar) {
      progressBar.style.width = `${max > 0 ? Math.min(100, (y / max) * 100) : 0}%`;
    }
    backToTop?.classList.toggle("is-visible", y > 720);
    scrollTicking = false;
  }

  function requestScrollUpdate() {
    if (!scrollTicking) {
      scrollTicking = true;
      window.requestAnimationFrame(updateScrollUI);
    }
  }

  window.addEventListener("scroll", requestScrollUpdate, { passive: true });
  window.addEventListener("resize", requestScrollUpdate, { passive: true });
  updateScrollUI();

  backToTop?.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: reduceMotion.matches ? "auto" : "smooth" });
  });

  /* ------------------------------------------------------------------------
     Mobile navigation
     ------------------------------------------------------------------------ */

  const menuToggle = $(".menu-toggle");
  const nav = $("#site-nav");
  const mobileQuery = window.matchMedia("(max-width: 1080px)");

  function setMenu(open) {
    if (!header || !menuToggle) return;
    header.classList.toggle("nav-open", open);
    document.body.classList.toggle("menu-open", open && mobileQuery.matches);
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "关闭菜单" : "打开菜单");
  }

  menuToggle?.addEventListener("click", () => {
    setMenu(!header?.classList.contains("nav-open"));
  });

  nav?.addEventListener("click", (event) => {
    if (event.target.closest("a")) setMenu(false);
  });

  document.addEventListener("click", (event) => {
    if (!header?.classList.contains("nav-open")) return;
    if (!header.contains(event.target)) setMenu(false);
  });

  window.addEventListener("keydown", (event) => {
    if (event.key === "Escape") setMenu(false);
  });

  mobileQuery.addEventListener("change", () => setMenu(false));

  /* ------------------------------------------------------------------------
     Pointer glow
     ------------------------------------------------------------------------ */

  const glow = $(".cursor-glow");
  const finePointer = window.matchMedia("(pointer: fine)");

  if (glow && finePointer.matches && !reduceMotion.matches) {
    let gx = 0;
    let gy = 0;
    let currentX = 0;
    let currentY = 0;
    let glowVisible = false;
    let glowFrame = 0;

    const animateGlow = () => {
      currentX += (gx - currentX) * 0.12;
      currentY += (gy - currentY) * 0.12;
      glow.style.transform = `translate3d(${currentX - 320}px, ${currentY - 320}px, 0)`;
      glowFrame = window.requestAnimationFrame(animateGlow);
    };

    window.addEventListener(
      "pointermove",
      (event) => {
        if (event.pointerType !== "mouse") return;
        gx = event.clientX;
        gy = event.clientY;
        if (!glowVisible) {
          glowVisible = true;
          currentX = gx;
          currentY = gy;
          glow.style.opacity = "1";
          glowFrame = window.requestAnimationFrame(animateGlow);
        }
      },
      { passive: true },
    );

    document.addEventListener("mouseleave", () => {
      glowVisible = false;
      glow.style.opacity = "0";
      window.cancelAnimationFrame(glowFrame);
    });
  }

  /* ------------------------------------------------------------------------
     Scroll reveal
     ------------------------------------------------------------------------ */

  const reveals = $$(".reveal");

  if ("IntersectionObserver" in window && !reduceMotion.matches) {
    reveals.forEach((element) => {
      const siblings = Array.from(element.parentElement?.children ?? []).filter((child) =>
        child.classList.contains("reveal"),
      );
      const index = siblings.indexOf(element);
      if (index > 0) {
        element.style.setProperty("--reveal-delay", `${Math.min(index, 5) * 55}ms`);
      }
    });

    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -36px" },
    );

    reveals.forEach((element) => revealObserver.observe(element));
  } else {
    reveals.forEach((element) => element.classList.add("is-visible"));
  }

  /* ------------------------------------------------------------------------
     Login method tabs
     ------------------------------------------------------------------------ */

  const methodTabs = $$(".method-tab");
  const methodPanels = $$(".method-panel");

  function activateMethod(tab, moveFocus = false) {
    if (!tab) return;
    const targetId = tab.getAttribute("aria-controls");

    methodTabs.forEach((item) => {
      const active = item === tab;
      item.classList.toggle("is-active", active);
      item.setAttribute("aria-selected", String(active));
      item.tabIndex = active ? 0 : -1;
    });

    methodPanels.forEach((panel) => {
      const active = panel.id === targetId;
      panel.hidden = !active;
      panel.classList.toggle("is-active", active);
    });

    if (moveFocus) tab.focus();
  }

  methodTabs.forEach((tab, index) => {
    tab.addEventListener("click", () => activateMethod(tab));
    tab.addEventListener("keydown", (event) => {
      let nextIndex = index;

      if (event.key === "ArrowDown" || event.key === "ArrowRight") {
        nextIndex = (index + 1) % methodTabs.length;
      } else if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
        nextIndex = (index - 1 + methodTabs.length) % methodTabs.length;
      } else if (event.key === "Home") {
        nextIndex = 0;
      } else if (event.key === "End") {
        nextIndex = methodTabs.length - 1;
      } else {
        return;
      }

      event.preventDefault();
      activateMethod(methodTabs[nextIndex], true);
    });
  });

  /* ------------------------------------------------------------------------
     Active section in navigation
     ------------------------------------------------------------------------ */

  const navLinks = $$('.site-nav a[href^="#"]');
  const navSections = navLinks
    .map((link) => {
      const id = link.getAttribute("href").slice(1);
      const section = document.getElementById(id);
      return section ? { link, section } : null;
    })
    .filter(Boolean);

  if ("IntersectionObserver" in window && navSections.length > 0) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          navLinks.forEach((link) => link.classList.remove("is-current"));
          const current = navSections.find((item) => item.section === entry.target);
          current?.link.classList.add("is-current");
        });
      },
      { rootMargin: "-34% 0px -58% 0px", threshold: 0 },
    );

    navSections.forEach((item) => sectionObserver.observe(item.section));
  }

  /* ------------------------------------------------------------------------
     Copy silent install command
     ------------------------------------------------------------------------ */

  async function copyText(text) {
    if (navigator.clipboard?.writeText) {
      try {
        const copied = await Promise.race([
          navigator.clipboard.writeText(text).then(() => true),
          new Promise((resolve) => window.setTimeout(() => resolve(false), 600)),
        ]);
        if (copied) return true;
      } catch {
        /* Fall through to the legacy copy path. */
      }
    }

    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    let copied = false;
    try {
      copied = document.execCommand("copy");
    } catch {
      copied = false;
    }
    textarea.remove();
    return copied;
  }

  $$("[data-copy-target]").forEach((button) => {
    button.addEventListener("click", async () => {
      const target = document.getElementById(button.dataset.copyTarget);
      if (!target) return;
      const copied = await copyText(target.textContent.trim());
      const label = button.querySelector("span");
      if (!label) return;
      const original = label.textContent;
      label.textContent = copied ? "已复制" : "请手动复制";
      button.classList.toggle("is-copied", copied);
      window.setTimeout(() => {
        label.textContent = original;
        button.classList.remove("is-copied");
      }, 1800);
    });
  });

  /* ------------------------------------------------------------------------
     Keep the version and download links current.
     Gitee is queried first for domestic visitors; GitHub is both the fallback
     and the source of the portable ZIP.
     ------------------------------------------------------------------------ */

  const GITEE_REPO = "surinchi/Easiloginer";
  const GITHUB_REPO = "SurinChi/Easiloginer";
  const GITEE_RELEASE_API = `https://gitee.com/api/v5/repos/${GITEE_REPO}/releases/latest`;
  const GITHUB_RELEASE_API = `https://api.github.com/repos/${GITHUB_REPO}/releases/latest`;
  const RELEASE_TIMEOUT = 4500;

  async function fetchReleaseJson(url, headers) {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), RELEASE_TIMEOUT);

    try {
      const response = await fetch(url, {
        headers,
        signal: controller.signal,
        cache: "no-store",
      });

      if (response.status === 404) return null;
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return await response.json();
    } finally {
      window.clearTimeout(timeout);
    }
  }

  function normalizeRelease(source, data) {
    if (!data || !data.tag_name) return null;

    const tag = String(data.tag_name);
    const version = tag.replace(/^v/i, "");
    if (!/^\d+\.\d+\.\d+$/.test(version)) return null;

    const assets = Array.isArray(data.assets) ? data.assets : [];
    const setup = assets.find((asset) => /^EasiLoginer-Setup-.*\.exe$/i.test(String(asset.name || "")));
    const portable = assets.find((asset) => /^EasiLoginer_.*\.zip$/i.test(String(asset.name || "")));
    const checksum = assets.find((asset) => /^SHA256SUMS.*\.txt$/i.test(String(asset.name || "")));

    return {
      source,
      tag,
      version,
      setup: setup?.browser_download_url ? { url: setup.browser_download_url } : null,
      portable: portable?.browser_download_url ? { url: portable.browser_download_url } : null,
      checksum: checksum?.browser_download_url ? { url: checksum.browser_download_url } : null,
      releaseUrl:
        source === "gitee"
          ? `https://gitee.com/${GITEE_REPO}/releases/tag/${encodeURIComponent(tag)}`
          : data.html_url || `https://github.com/${GITHUB_REPO}/releases/tag/${encodeURIComponent(tag)}`,
    };
  }

  function compareVersions(a, b) {
    const left = a.split(".").map(Number);
    const right = b.split(".").map(Number);
    for (let index = 0; index < 3; index += 1) {
      if (left[index] !== right[index]) return left[index] - right[index];
    }
    return 0;
  }

  async function refreshReleaseInfo() {
    if (!/^https?:$/.test(window.location.protocol)) return;
    if (!document.querySelector("[data-release-version], [data-download]")) return;

    const [giteeResult, githubResult] = await Promise.allSettled([
      fetchReleaseJson(GITEE_RELEASE_API, { Accept: "application/json" }).then((data) =>
        normalizeRelease("gitee", data),
      ),
      fetchReleaseJson(GITHUB_RELEASE_API, { Accept: "application/vnd.github+json" }).then((data) =>
        normalizeRelease("github", data),
      ),
    ]);

    const releases = [giteeResult, githubResult]
      .filter((result) => result.status === "fulfilled" && result.value)
      .map((result) => result.value);

    if (releases.length === 0) return;

    // 版本更高者优先；同版本时 Gitee 优先，让国内用户先走国内线路。
    releases.sort((a, b) => compareVersions(b.version, a.version) || (a.source === "gitee" ? -1 : 1));

    const chosen = releases[0];
    const github = releases.find((release) => release.source === "github");

    $$("[data-release-version]").forEach((element) => {
      element.textContent = chosen.version;
    });

    const primarySetup = chosen.setup ?? github?.setup;
    const primarySetupLink = $('[data-download="setup"]');
    if (primarySetupLink && primarySetup) {
      primarySetupLink.href = primarySetup.url;
    }

    const githubSetupLink = $('[data-download="setup-github"]');
    if (githubSetupLink && github?.setup) {
      githubSetupLink.href = github.setup.url;
    }

    const portableLink = $('[data-download="portable"]');
    if (portableLink && github?.portable && compareVersions(github.version, chosen.version) === 0) {
      portableLink.href = github.portable.url;
    }

    const sourceBadge = $("[data-download-badge]");
    if (sourceBadge) {
      sourceBadge.textContent = chosen.source === "gitee" ? "Gitee" : "GitHub";
    }

    const checksum = chosen.checksum ?? github?.checksum;
    const checksumLink = $("[data-checksum-link]");
    const checksumWrap = $("[data-checksum-wrap]");
    if (checksumLink && checksumWrap && checksum) {
      checksumLink.href = checksum.url;
      checksumWrap.hidden = false;
    }

    $$("[data-release-link]").forEach((link) => {
      link.href = chosen.releaseUrl;
    });

    const silentCommand = $("[data-silent-command]");
    if (silentCommand) {
      silentCommand.textContent = `EasiLoginer-Setup-${chosen.version}.exe /VERYSILENT /SUPPRESSMSGBOXES /NORESTART`;
    }

    const structuredData = $('script[type="application/ld+json"]');
    if (structuredData) {
      try {
        const data = JSON.parse(structuredData.textContent);
        data.softwareVersion = chosen.version;
        structuredData.textContent = JSON.stringify(data);
      } catch {
        /* Static structured data remains valid. */
      }
    }
  }

  refreshReleaseInfo();
})();
