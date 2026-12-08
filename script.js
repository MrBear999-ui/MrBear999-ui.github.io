(() => {
  const root = document.documentElement;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;

  // ---------- 深浅色切换（记住选择） ----------
  document.querySelector(".theme-toggle")?.addEventListener("click", () => {
    const dark =
      root.dataset.theme === "dark" ||
      (!root.dataset.theme && matchMedia("(prefers-color-scheme: dark)").matches);
    root.dataset.theme = dark ? "light" : "dark";
    localStorage.setItem("theme", root.dataset.theme);
  });

  // ---------- 名字逐字弹入 ----------
  const nameEl = document.querySelector(".name");
  if (nameEl) {
    const textNode = nameEl.firstChild;
    const chars = [...textNode.textContent.trim()];
    const frag = document.createDocumentFragment();
    chars.forEach((c, i) => {
      const s = document.createElement("span");
      s.className = "ch";
      s.style.setProperty("--i", i);
      s.textContent = c;
      frag.appendChild(s);
    });
    frag.appendChild(document.createTextNode(" "));
    nameEl.replaceChild(frag, textNode);
  }

  // ---------- 打字机：轮换岗位方向 ----------
  const typer = document.querySelector(".typer");
  if (typer) {
    const words = typer.dataset.words.split("|");
    let w = 0, i = words[0].length, deleting = true;
    const tick = () => {
      const word = words[w];
      typer.textContent = word.slice(0, i);
      if (deleting) {
        if (i > 0) { i--; return setTimeout(tick, 55); }
        deleting = false; w = (w + 1) % words.length;
        return setTimeout(tick, 250);
      }
      if (i < words[w].length) { i++; return setTimeout(tick, 110); }
      deleting = true;
      setTimeout(tick, 2200);
    };
    setTimeout(tick, 2600);
  }

  // ---------- 目录高亮 ----------
  const links = [...document.querySelectorAll(".toc a")];
  const byId = new Map(links.map((a) => [a.getAttribute("href").slice(1), a]));
  const spy = new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        links.forEach((a) => a.classList.remove("active"));
        byId.get(e.target.id)?.classList.add("active");
      }),
    { rootMargin: "-35% 0px -60% 0px" }
  );
  document.querySelectorAll("main .section").forEach((s) => spy.observe(s));

  // ---------- 滚动进度条 ----------
  const bar = document.querySelector(".progress span");
  const onScroll = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    bar?.style.setProperty("--p", max > 0 ? scrollY / max : 0);
  };
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // ---------- 鼠标：整页柔光 + 卡片光斑 + 磁吸按钮 ----------
  if (finePointer) {
    let raf = 0, px = 0, py = 0;
    addEventListener("pointermove", (e) => {
      px = e.clientX; py = e.clientY;
      root.classList.add("has-pointer");
      if (!raf) raf = requestAnimationFrame(() => {
        root.style.setProperty("--sx", px + "px");
        root.style.setProperty("--sy", py + "px");
        raf = 0;
      });
    }, { passive: true });

    document.querySelectorAll(".glow").forEach((el) => {
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        el.style.setProperty("--mx", e.clientX - r.left + "px");
        el.style.setProperty("--my", e.clientY - r.top + "px");
      });
    });

  }

  if (finePointer && !reduce) {
    document.querySelectorAll(".magnetic").forEach((el) => {
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2) * 0.25;
        const y = (e.clientY - r.top - r.height / 2) * 0.35;
        el.style.transform = `translate(${x}px, ${y}px)`;
      });
      el.addEventListener("pointerleave", () => (el.style.transform = ""));
    });

    // 脸谱 3D 倾斜
    const stage = document.querySelector("[data-tilt]");
    stage?.addEventListener("pointermove", (e) => {
      const r = stage.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      stage.style.setProperty("--ry", x * 24 + "deg");
      stage.style.setProperty("--rx", -y * 24 + "deg");
    });
    stage?.addEventListener("pointerleave", () => {
      stage.style.setProperty("--ry", "0deg");
      stage.style.setProperty("--rx", "0deg");
    });
  }

  // ---------- 脸谱切换 ----------
  const masks = [...document.querySelectorAll("[data-mask]")];
  const picks = [...document.querySelectorAll("[data-pick]")];
  let current = 0;
  const show = (i) => {
    current = i;
    masks.forEach((m, k) => m.classList.toggle("is-on", k === i));
    picks.forEach((b, k) => b.setAttribute("aria-pressed", String(k === i)));
  };
  picks.forEach((b) => b.addEventListener("click", () => show(+b.dataset.pick)));
  const feature = document.querySelector(".feature");
  let paused = false;
  feature?.addEventListener("mouseenter", () => (paused = true));
  feature?.addEventListener("mouseleave", () => (paused = false));
  if (masks.length) {
    setInterval(() => !paused && !document.hidden && show((current + 1) % masks.length), 3500);
  }

  // ---------- 视频弹窗 ----------
  const dialog = document.querySelector(".reel");
  document.querySelector("[data-open-reel]")?.addEventListener("click", () => {
    dialog.showModal();
    dialog.querySelector("video").play().catch(() => {});
  });
  dialog?.addEventListener("close", () => dialog.querySelector("video").pause());
  dialog?.addEventListener("click", (e) => e.target === dialog && dialog.close());

  // ---------- 数字滚动 ----------
  const countUp = (el) => {
    const target = parseFloat(el.dataset.count);
    const dec = +(el.dataset.decimals || 0);
    const start = performance.now(), dur = 1400;
    const step = (t) => {
      const k = Math.min(1, (t - start) / dur);
      const eased = 1 - Math.pow(1 - k, 3);
      el.textContent = (target * eased).toFixed(dec);
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  // ---------- 滚动渐显（错落） + 数字触发 ----------
  if ("IntersectionObserver" in window) {
    const groups = [".section-h", ".card", ".feature", ".tile", ".pr", ".stats", ".skills > div", ".honors li", ".contact-big", ".contact-links", "#about > p", ".marquee"];
    const items = document.querySelectorAll(groups.join(","));
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          e.target.classList.add("in");
          e.target.querySelectorAll?.("[data-count]").forEach(countUp);
          io.unobserve(e.target);
        }),
      { rootMargin: "0px 0px -8% 0px" }
    );
    items.forEach((el) => {
      const sibs = [...el.parentElement.children].filter((c) => c.matches(groups.join(",")));
      el.style.setProperty("--d", Math.min(sibs.indexOf(el), 6) * 0.08 + "s");
      el.classList.add("reveal");
      io.observe(el);
    });
  }

  const year = document.querySelector("[data-year]");
  if (year) year.textContent = new Date().getFullYear();
})();
