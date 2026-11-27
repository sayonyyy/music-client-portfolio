/* Arbaaz Hossain – Portfolio scripts (loaded once, with `defer`) */
document.documentElement.classList.add("js");

document.addEventListener("DOMContentLoaded", () => {
  /* ---------- Footer year ---------- */
  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  /* ---------- Sticky nav background ---------- */
  const nav = document.getElementById("nav");
  const onScroll = () => nav.classList.toggle("scrolled", window.scrollY > 30);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---------- Mobile menu ---------- */
  const toggle = document.getElementById("navToggle");
  const links = document.getElementById("navLinks");
  const setMenu = (open) => {
    links.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    document.body.style.overflow = open ? "hidden" : "";
  };
  toggle.addEventListener("click", () =>
    setMenu(!links.classList.contains("open")),
  );
  links
    .querySelectorAll("a")
    .forEach((a) => a.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") setMenu(false);
  });

  /* ---------- Reveal on scroll ---------- */
  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("visible");
            obs.unobserve(e.target);
          }
        });
      },
      { threshold: 0.15 },
    );
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("visible"));
  }

  /* ---------- Scroll-spy ---------- */
  const sections = document.querySelectorAll("main section[id]");
  const navAnchors = document.querySelectorAll(".nav-links a");
  const spy = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          navAnchors.forEach((a) =>
            a.classList.toggle(
              "active",
              a.getAttribute("href") === "#" + e.target.id,
            ),
          );
        }
      });
    },
    { rootMargin: "-45% 0px -50% 0px" },
  );
  sections.forEach((s) => spy.observe(s));

  /* ---------- Music player (one track at a time) ---------- */
  const fmt = (s) => {
    if (!isFinite(s)) return "--:--";
    const m = Math.floor(s / 60);
    return m + ":" + String(Math.floor(s % 60)).padStart(2, "0");
  };

  const players = [];
  document.querySelectorAll(".track").forEach((card) => {
    const audio = new Audio();
    audio.preload = "metadata";
    audio.src = card.dataset.src;

    const btn = card.querySelector(".play");
    const icon = btn.querySelector("i");
    const bar = card.querySelector(".bar");
    const fill = card.querySelector(".bar-fill");
    const cur = card.querySelector(".cur");
    const dur = card.querySelector(".dur");

    const setPlaying = (on) => {
      card.classList.toggle("playing", on);
      icon.className = on ? "fa-solid fa-pause" : "fa-solid fa-play";
    };

    btn.addEventListener("click", () => {
      if (audio.paused) {
        players.forEach((p) => {
          if (p !== audio) p.pause();
        });
        audio.play().catch(() => {});
      } else {
        audio.pause();
      }
    });

    audio.addEventListener("loadedmetadata", () => {
      dur.textContent = fmt(audio.duration);
    });
    audio.addEventListener("play", () => setPlaying(true));
    audio.addEventListener("pause", () => setPlaying(false));
    audio.addEventListener("ended", () => {
      setPlaying(false);
      audio.currentTime = 0;
      fill.style.width = "0";
      cur.textContent = "0:00";
    });
    audio.addEventListener("timeupdate", () => {
      const pct = audio.duration
        ? (audio.currentTime / audio.duration) * 100
        : 0;
      fill.style.width = pct + "%";
      bar.setAttribute("aria-valuenow", Math.round(pct));
      cur.textContent = fmt(audio.currentTime);
    });

    const seek = (clientX) => {
      if (!audio.duration) return;
      const r = bar.getBoundingClientRect();
      audio.currentTime =
        Math.min(Math.max((clientX - r.left) / r.width, 0), 1) * audio.duration;
    };
    bar.addEventListener("click", (e) => seek(e.clientX));
    bar.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight")
        audio.currentTime = Math.min(
          audio.currentTime + 5,
          audio.duration || 0,
        );
      if (e.key === "ArrowLeft")
        audio.currentTime = Math.max(audio.currentTime - 5, 0);
    });

    players.push(audio);
  });

  /* ---------- Live show videos (YouTube or own mp4, loaded on click) ---------- */
  document.querySelectorAll(".video-card").forEach((card) => {
    const yt = (card.dataset.yt || "").trim();
    const mp4 = (card.dataset.mp4 || "").trim();
    const poster = card.dataset.poster || "";

    if (poster) card.style.backgroundImage = `url("${poster}")`;
    else if (yt)
      card.style.backgroundImage = `url("https://img.youtube.com/vi/${yt}/hqdefault.jpg")`;

    if (!yt && !mp4) {
      card.classList.add("soon");
      return;
    }

    card.querySelector(".video-play").addEventListener("click", () => {
      let el;
      if (yt) {
        el = document.createElement("iframe");
        el.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(yt)}?autoplay=1&rel=0`;
        el.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
        el.allowFullscreen = true;
        el.title = card.querySelector("h3")?.textContent || "Live show video";
      } else {
        el = document.createElement("video");
        el.src = mp4;
        el.controls = true;
        el.autoplay = true;
        el.playsInline = true;
        if (poster) el.poster = poster;
      }
      card.appendChild(el);
      card.querySelector(".video-play").remove();
      card.querySelector(".video-meta")?.remove();
      card.classList.add("loaded");
    });
  });

  /* ---------- Award photos: hide broken image so trophy icon shows ---------- */
  document.querySelectorAll(".award-img img").forEach((img) => {
    img.addEventListener("error", () => img.remove());
  });

  /* ---------- Gallery lightbox ---------- */
  const lb = document.getElementById("lightbox");
  const lbImg = document.getElementById("lbImg");
  const closeLb = () => {
    lb.hidden = true;
    lbImg.src = "";
    document.body.style.overflow = "";
  };
  document.querySelectorAll(".shot").forEach((shot) => {
    shot.addEventListener("click", () => {
      lbImg.src = shot.dataset.full;
      lbImg.alt = shot.dataset.alt || "";
      lb.hidden = false;
      document.body.style.overflow = "hidden";
    });
  });
  lb.addEventListener("click", (e) => {
    if (e.target !== lbImg) closeLb();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !lb.hidden) closeLb();
  });

  /* ---------- Contact form (Formspree, no page reload) ---------- */
  const form = document.getElementById("contactForm");
  const thanks = document.getElementById("thankYouMessage");
  const errBox = document.getElementById("formError");
  const sendBtn = document.getElementById("sendBtn");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    errBox.hidden = true;
    sendBtn.disabled = true;
    const original = sendBtn.innerHTML;
    sendBtn.innerHTML = "Sending…";

    try {
      const res = await fetch(form.action, {
        method: "POST",
        body: new FormData(form),
        headers: { Accept: "application/json" },
      });
      if (res.ok) {
        form.reset();
        form.hidden = true;
        thanks.hidden = false;
      } else {
        throw new Error("Bad response");
      }
    } catch (err) {
      errBox.textContent =
        "Sorry, something went wrong. Please try again, or email me directly.";
      errBox.hidden = false;
      console.error(err);
    } finally {
      sendBtn.disabled = false;
      sendBtn.innerHTML = original;
    }
  });
});
