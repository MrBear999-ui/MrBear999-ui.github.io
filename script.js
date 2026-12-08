(() => {
  const root = document.documentElement;

  // 深浅色切换（记住选择）
  const toggle = document.querySelector(".theme-toggle");
  toggle?.addEventListener("click", () => {
    const dark =
      root.dataset.theme === "dark" ||
      (!root.dataset.theme && matchMedia("(prefers-color-scheme: dark)").matches);
    root.dataset.theme = dark ? "light" : "dark";
    localStorage.setItem("theme", root.dataset.theme);
  });

  // 左侧目录高亮当前区块
  const links = [...document.querySelectorAll(".toc a")];
  const byId = new Map(links.map((a) => [a.getAttribute("href").slice(1), a]));
  const spy = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        links.forEach((a) => a.classList.remove("active"));
        byId.get(e.target.id)?.classList.add("active");
      });
    },
    { rootMargin: "-35% 0px -60% 0px" }
  );
  document.querySelectorAll("main .section").forEach((s) => spy.observe(s));

  // 脸谱切换：点色块，或每 4 秒自动轮换（悬停时暂停）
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
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches && masks.length) {
    setInterval(() => !paused && !document.hidden && show((current + 1) % masks.length), 4000);
  }

  // 项目片段弹窗
  const dialog = document.querySelector(".reel");
  document.querySelector("[data-open-reel]")?.addEventListener("click", () => {
    dialog.showModal();
    dialog.querySelector("video").play().catch(() => {});
  });
  dialog?.addEventListener("close", () => dialog.querySelector("video").pause());
  dialog?.addEventListener("click", (e) => e.target === dialog && dialog.close());

  // 滚动渐显（只在支持时启用，内容不会因脚本失败而隐藏）
  if ("IntersectionObserver" in window) {
    const items = document.querySelectorAll(".section-h, .card, .feature, .tile, .pr, .stats, .contact-big");
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        }),
      { rootMargin: "0px 0px -8% 0px" }
    );
    items.forEach((el) => {
      el.classList.add("reveal");
      io.observe(el);
    });
  }

  const year = document.querySelector("[data-year]");
  if (year) year.textContent = new Date().getFullYear();
})();
