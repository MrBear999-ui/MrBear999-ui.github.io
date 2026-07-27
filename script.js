(() => {
  document.documentElement.classList.remove("no-js");

  const body = document.body;
  const root = document.documentElement;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const finePointer = window.matchMedia("(pointer: fine)");

  requestAnimationFrame(() => body.classList.add("is-ready"));

  document.querySelectorAll("[data-year]").forEach((node) => {
    node.textContent = String(new Date().getFullYear());
  });

  const header = document.querySelector("[data-header]");
  let scrollTicking = false;

  const updateScrollUI = () => {
    const scrollable = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
    const progress = Math.min(Math.max(window.scrollY / scrollable, 0), 1);
    root.style.setProperty("--scroll-progress", progress.toFixed(4));
    header?.classList.toggle("is-scrolled", window.scrollY > 24);
    scrollTicking = false;
  };

  window.addEventListener(
    "scroll",
    () => {
      if (!scrollTicking) {
        scrollTicking = true;
        requestAnimationFrame(updateScrollUI);
      }
    },
    { passive: true },
  );
  updateScrollUI();

  const revealNodes = document.querySelectorAll("[data-reveal]");
  if ("IntersectionObserver" in window && !reduceMotion.matches) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -10%", threshold: 0.08 },
    );
    revealNodes.forEach((node) => revealObserver.observe(node));
  } else {
    revealNodes.forEach((node) => node.classList.add("is-visible"));
  }

  const rotatingWord = document.querySelector(".rotating-word");
  const phrases = ["能玩的脸谱", "能旋转的模型", "能被验证的数据", "能跑起游戏的 CPU"];
  let phraseIndex = 0;
  let phraseTimer;

  const rotatePhrase = () => {
    if (!rotatingWord) return;
    rotatingWord.classList.add("is-changing");
    window.setTimeout(() => {
      phraseIndex = (phraseIndex + 1) % phrases.length;
      rotatingWord.textContent = phrases[phraseIndex];
      rotatingWord.classList.remove("is-changing");
    }, 230);
  };

  if (rotatingWord && !reduceMotion.matches) {
    phraseTimer = window.setInterval(rotatePhrase, 2400);
  }

  const maskLab = document.querySelector("[data-mask-lab]");
  if (maskLab) {
    const controls = [...maskLab.querySelectorAll("[data-mask-select]")];
    const variants = [...maskLab.querySelectorAll("[data-mask-variant]")];
    let activeMask = 0;

    const selectMask = (index) => {
      activeMask = (index + variants.length) % variants.length;
      controls.forEach((control, controlIndex) => {
        const selected = controlIndex === activeMask;
        control.setAttribute("aria-pressed", String(selected));
      });
      variants.forEach((variant, variantIndex) => {
        const selected = variantIndex === activeMask;
        variant.classList.toggle("is-selected", selected);
        variant.setAttribute("aria-hidden", String(!selected));
      });
    };

    controls.forEach((control, index) => {
      control.addEventListener("click", () => selectMask(index));
    });

    selectMask(0);
  }

  const counters = document.querySelectorAll("[data-count]");
  const animateCounter = (node) => {
    const target = Number(node.dataset.value || 0);
    const decimals = Number(node.dataset.decimals || 0);
    const duration = 1300;
    const start = performance.now();

    const render = (now) => {
      const elapsed = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - elapsed, 4);
      const current = target * eased;
      node.textContent =
        decimals > 0
          ? current.toFixed(decimals)
          : Math.round(current).toLocaleString("en-US");
      if (elapsed < 1) requestAnimationFrame(render);
    };

    requestAnimationFrame(render);
  };

  if ("IntersectionObserver" in window && !reduceMotion.matches) {
    const countObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          animateCounter(entry.target);
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.45 },
    );
    counters.forEach((counter) => countObserver.observe(counter));
  } else {
    counters.forEach((counter) => {
      const target = Number(counter.dataset.value || 0);
      const decimals = Number(counter.dataset.decimals || 0);
      counter.textContent = decimals ? target.toFixed(decimals) : target.toLocaleString("en-US");
    });
  }

  if (finePointer.matches && !reduceMotion.matches) {
    body.classList.add("has-pointer");

    window.addEventListener(
      "pointermove",
      (event) => {
        root.style.setProperty("--pointer-left", `${event.clientX}px`);
        root.style.setProperty("--pointer-top", `${event.clientY}px`);
      },
      { passive: true },
    );

    const parallaxStage = document.querySelector("[data-parallax-stage]");
    if (parallaxStage) {
      const masks = [...parallaxStage.querySelectorAll("[data-depth]")];
      parallaxStage.addEventListener("pointermove", (event) => {
        const bounds = parallaxStage.getBoundingClientRect();
        const x = (event.clientX - bounds.left) / bounds.width - 0.5;
        const y = (event.clientY - bounds.top) / bounds.height - 0.5;
        masks.forEach((mask) => {
          const depth = Number(mask.dataset.depth || 0.5);
          mask.style.setProperty("--mx", `${x * depth * 34}px`);
          mask.style.setProperty("--my", `${y * depth * 28}px`);
        });
      });
      parallaxStage.addEventListener("pointerleave", () => {
        masks.forEach((mask) => {
          mask.style.setProperty("--mx", "0px");
          mask.style.setProperty("--my", "0px");
        });
      });
    }

    document.querySelectorAll("[data-tilt]").forEach((card) => {
      card.addEventListener("pointermove", (event) => {
        const bounds = card.getBoundingClientRect();
        const x = (event.clientX - bounds.left) / bounds.width - 0.5;
        const y = (event.clientY - bounds.top) / bounds.height - 0.5;
        card.style.setProperty("--tilt-x", `${-y * 5}deg`);
        card.style.setProperty("--tilt-y", `${x * 6}deg`);
      });
      card.addEventListener("pointerleave", () => {
        card.style.setProperty("--tilt-x", "0deg");
        card.style.setProperty("--tilt-y", "0deg");
      });
    });

    document.querySelectorAll(".magnetic").forEach((element) => {
      element.addEventListener("pointermove", (event) => {
        const bounds = element.getBoundingClientRect();
        const x = event.clientX - (bounds.left + bounds.width / 2);
        const y = event.clientY - (bounds.top + bounds.height / 2);
        element.style.setProperty("--magnetic-x", `${x * 0.12}px`);
        element.style.setProperty("--magnetic-y", `${y * 0.12}px`);
      });
      element.addEventListener("pointerleave", () => {
        element.style.setProperty("--magnetic-x", "0px");
        element.style.setProperty("--magnetic-y", "0px");
      });
    });
  }

  reduceMotion.addEventListener?.("change", () => {
    if (reduceMotion.matches && phraseTimer) window.clearInterval(phraseTimer);
  });
})();
