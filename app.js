/* ==========================================================================
   CONSPIRE — Estúdio de Sites Conceito para Empresas
   1. Troca dinâmica de paleta e preview no Hero
   2. Parallax multicamadas (mouse no desktop + scroll suave no celular) + sombra 1/4
   3. Canvas 60fps Retina de transformação (Site Comum -> Site Conceito Conspire) no scroll
   4. Configurador de briefing conectado nativamente ao WhatsApp (22) 99963-2040
   5. Rodapé CONSPIRE com ouro líquido escorrendo no scroll
   ========================================================================== */

(() => {
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isTouchDevice = window.matchMedia("(hover: none), (pointer: coarse)").matches;
  const WHATSAPP_NUMBER = "5522999632040";

  /* ------------------------------------------------------------------------
     1. NAVBAR SCROLL STATE
     ------------------------------------------------------------------------ */
  const nav = document.getElementById("siteNav");
  const updateNav = () => nav.classList.toggle("is-scrolled", window.scrollY > 36);
  window.addEventListener("scroll", updateNav, { passive: true });
  updateNav();

  /* ------------------------------------------------------------------------
     2. SELETOR DE PALETAS AO VIVO NO HERO
     ------------------------------------------------------------------------ */
  const THEMES = {
    obsidian: {
      bigWord: "CONSPIRE",
      img: "assets/case_letty_desktop_hero.webp",
      url: "confeitarialetty • site conceito",
    },
    cobalto: {
      bigWord: "VENDAS",
      img: "assets/case_conspire_club.webp",
      url: "conspire club • e-commerce esportivo",
    },
    salvia: {
      bigWord: "PROJETO 3D",
      img: "assets/case_studio_3d.webp",
      url: "estúdio 24m² • configurador 3d",
    },
    terracota: {
      bigWord: "MARCA",
      img: "assets/case_letty_festa.webp",
      url: "confeitaria letty • troca de temas",
    },
  };

  Object.values(THEMES).forEach((t) => {
    const i = new Image();
    i.src = t.img;
  });

  const heroBigWord = document.getElementById("heroBigWord");
  const heroShowcaseImg = document.getElementById("heroShowcaseImg");
  const heroBrowserUrl = document.getElementById("heroBrowserUrl");
  const themeButtons = document.querySelectorAll(".theme-pill");

  themeButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.dataset.themeKey;
      const cfg = THEMES[key];
      if (!cfg) return;

      themeButtons.forEach((b) => {
        const active = b.dataset.themeKey === key;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", active ? "true" : "false");
      });

      document.body.setAttribute("data-theme", key);

      heroBigWord.classList.add("is-switching");
      heroShowcaseImg.classList.add("is-switching");
      setTimeout(() => {
        heroBigWord.textContent = cfg.bigWord;
        heroBigWord.classList.remove("is-switching");
        heroShowcaseImg.src = cfg.img;
        heroShowcaseImg.classList.remove("is-switching");
        if (heroBrowserUrl && cfg.url) heroBrowserUrl.textContent = cfg.url;
      }, 170);
    });
  });

  /* ------------------------------------------------------------------------
     3. PARALLAX MULTICAMADAS + SOMBRA DE PROFUNDIDADE 1/4
     ------------------------------------------------------------------------ */
  const parallaxItems = Array.from(document.querySelectorAll("[data-parallax]"));
  const heroDesktopCard = document.getElementById("heroDesktopCard");
  const heroPhoneCard = document.getElementById("heroPhoneCard");
  const heroStageShadow = document.getElementById("heroStageShadow");
  const depthCards = Array.from(document.querySelectorAll("[data-depth-card]"));

  let targetMX = 0;
  let targetMY = 0;
  let curMX = 0;
  let curMY = 0;

  if (!prefersReduced) {
    if (!isTouchDevice) {
      window.addEventListener(
        "pointermove",
        (e) => {
          targetMX = (e.clientX / window.innerWidth) * 2 - 1;
          targetMY = (e.clientY / window.innerHeight) * 2 - 1;
        },
        { passive: true }
      );
    }

    const tickParallax = (now) => {
      if (isTouchDevice) {
        const s = Math.min(1.4, window.scrollY / Math.max(1, window.innerHeight));
        targetMX = Math.sin(now * 0.00065) * 0.26;
        targetMY = Math.cos(now * 0.0005) * 0.2 - s * 0.6;
      }

      curMX += (targetMX - curMX) * 0.08;
      curMY += (targetMY - curMY) * 0.08;

      for (const el of parallaxItems) {
        const d = parseFloat(el.dataset.parallax || "1");
        const rot = parseFloat(el.dataset.baseRot || "0");
        el.style.transform = `translate3d(${(-curMX * 28 * d).toFixed(2)}px, ${(-curMY * 20 * d).toFixed(2)}px, 0) rotate(${(rot + curMX * 3 * d).toFixed(2)}deg)`;
      }

      if (heroDesktopCard && heroStageShadow) {
        const dx = curMX * 12;
        const dy = curMY * 8;
        heroDesktopCard.style.transform = `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0)`;
        heroStageShadow.style.transform = `translate3d(${(dx * 0.25).toFixed(2)}px, ${(dy * 0.25).toFixed(2)}px, 0)`;
      }

      if (heroPhoneCard) {
        const floatY = Math.sin(now * 0.0018) * 5;
        heroPhoneCard.style.transform = `translate3d(${(curMX * 22).toFixed(2)}px, ${(curMY * 14 + floatY).toFixed(2)}px, 0)`;
      }

      for (const card of depthCards) {
        const img = card.querySelector(".case-img");
        const sh = card.querySelector(".case-shadow");
        if (!img || !sh) continue;
        const mx = curMX * (isTouchDevice ? 7 : 16);
        const my = curMY * (isTouchDevice ? 5 : 11);
        img.style.transform = `translate3d(${mx.toFixed(2)}px, ${my.toFixed(2)}px, 0)`;
        sh.style.transform = `translate3d(${(16 + mx * 0.25).toFixed(2)}px, ${(22 + my * 0.25).toFixed(2)}px, 0) scale(0.96)`;
      }

      requestAnimationFrame(tickParallax);
    };
    requestAnimationFrame(tickParallax);
  }

  /* ------------------------------------------------------------------------
     4. CANVAS RETINA 60FPS CONTROLADO PELO SCROLL
        Transformação contínua: Site Comum -> Arquitetura -> Site Conceito Conspire
     ------------------------------------------------------------------------ */
  const transformSection = document.getElementById("transformacao");
  const tCanvas = document.getElementById("transformCanvas");
  const tCtx = tCanvas.getContext("2d");
  const tFill = document.getElementById("transformProgressFill");
  const tLabel = document.getElementById("transformProgressLabel");
  const tHint = document.getElementById("transformHint");
  const tSteps = Array.from(document.querySelectorAll("#transformSteps .transform-step"));

  const afterImg = new Image();
  afterImg.src = "assets/case_letty_desktop_hero.webp";
  let lastProgress = -1;

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.closePath();
  }

  function renderTransformCanvas(p) {
    const W = tCanvas.width;
    const H = tCanvas.height;
    tCtx.clearRect(0, 0, W, H);

    // Fundo do palco
    const bg = tCtx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, "#101624");
    bg.addColorStop(1, "#070A12");
    tCtx.fillStyle = bg;
    tCtx.fillRect(0, 0, W, H);

    // Moldura do navegador interno
    const bx = 46;
    const by = 46;
    const bw = W - 92;
    const bh = H - 92;

    // 1) CAMADA "ANTES": Site corporativo comum genérico (cinza, sem impacto)
    tCtx.save();
    roundRect(tCtx, bx, by, bw, bh, 18);
    tCtx.clip();

    tCtx.fillStyle = "#ECEEF2";
    tCtx.fillRect(bx, by, bw, bh);

    // Topo cinza genérico
    tCtx.fillStyle = "#D8DCE4";
    tCtx.fillRect(bx, by, bw, 44);
    tCtx.fillStyle = "#9BA3B0";
    tCtx.font = "600 14px 'Plus Jakarta Sans', sans-serif";
    tCtx.fillText("www.suaempresa-comum.com.br", bx + 92, by + 27);
    for (let i = 0; i < 3; i++) {
      tCtx.beginPath();
      tCtx.arc(bx + 26 + i * 18, by + 22, 5, 0, Math.PI * 2);
      tCtx.fill();
    }

    // Header genérico sem personalidade
    tCtx.fillStyle = "#FFFFFF";
    tCtx.fillRect(bx, by + 44, bw, 58);
    tCtx.fillStyle = "#8B95A5";
    roundRect(tCtx, bx + 32, by + 63, 128, 20, 4);
    tCtx.fill();
    for (let i = 0; i < 4; i++) {
      roundRect(tCtx, bx + bw - 310 + i * 70, by + 67, 52, 12, 4);
      tCtx.fill();
    }

    // Bloco "Bem-vindo" genérico
    tCtx.fillStyle = "#C9D0DC";
    roundRect(tCtx, bx + 32, by + 126, bw - 64, 200, 8);
    tCtx.fill();
    tCtx.fillStyle = "#5F6B7C";
    tCtx.font = "700 28px 'Plus Jakarta Sans', sans-serif";
    tCtx.fillText("Bem-vindo ao nosso site", bx + 64, by + 196);
    tCtx.fillStyle = "#7D8796";
    tCtx.font = "500 16px 'Plus Jakarta Sans', sans-serif";
    tCtx.fillText("Template pronto igual a todos os concorrentes. Sem foco em conversão.", bx + 64, by + 230);
    roundRect(tCtx, bx + 64, by + 256, 146, 38, 6);
    tCtx.fillStyle = "#8C96A6";
    tCtx.fill();
    tCtx.fillStyle = "#FFFFFF";
    tCtx.font = "700 13px 'Plus Jakarta Sans', sans-serif";
    tCtx.fillText("Saiba mais", bx + 102, by + 280);

    // 3 caixas cinzas genéricas
    for (let i = 0; i < 3; i++) {
      const cw = (bw - 96) / 3;
      tCtx.fillStyle = "#FFFFFF";
      roundRect(tCtx, bx + 32 + i * (cw + 16), by + 350, cw, 198, 8);
      tCtx.fill();
      tCtx.fillStyle = "#D5DCE6";
      roundRect(tCtx, bx + 48 + i * (cw + 16), by + 368, cw - 32, 92, 6);
      tCtx.fill();
      roundRect(tCtx, bx + 48 + i * (cw + 16), by + 478, cw - 68, 16, 4);
      tCtx.fill();
      roundRect(tCtx, bx + 48 + i * (cw + 16), by + 504, cw - 44, 12, 4);
      tCtx.fill();
    }

    // Tag "ANTES" no canto inferior direito (permanece visível ao lado do PADRÃO CONSPIRE!)
    tCtx.fillStyle = "rgba(15, 23, 34, 0.78)";
    roundRect(tCtx, bx + bw - 156, by + bh - 46, 136, 30, 999);
    tCtx.fill();
    tCtx.fillStyle = "#FFFFFF";
    tCtx.font = "800 11px 'Plus Jakarta Sans', sans-serif";
    tCtx.fillText("SITE COMUM", bx + bw - 128, by + bh - 27);

    // 2) CAMADA INTERMEDIÁRIA (Wireframe Dourado de Conversão — p entre 0.15 e 0.65)
    const wireAlpha = Math.max(0, Math.min(1, p < 0.5 ? p * 2.2 : (1 - p) * 2.2));
    if (wireAlpha > 0.02) {
      tCtx.save();
      tCtx.globalAlpha = wireAlpha * 0.85;
      tCtx.strokeStyle = "#E5C178";
      tCtx.lineWidth = 1.6;
      tCtx.setLineDash([6, 6]);
      roundRect(tCtx, bx + 22, by + 58, bw - 44, bh - 78, 12);
      tCtx.stroke();
      tCtx.beginPath();
      tCtx.moveTo(bx + bw / 2, by + 58);
      tCtx.lineTo(bx + bw / 2, by + bh - 20);
      tCtx.stroke();
      tCtx.setLineDash([]);
      tCtx.restore();
    }

    // 3) CAMADA "DEPOIS": Site Conceito Conspire revelado por cortina luminosa controlada pelo scroll!
    const revealX = bx + bw * p;
    if (p > 0.01) {
      tCtx.save();
      tCtx.beginPath();
      tCtx.rect(bx, by, bw * p, bh);
      tCtx.clip();

      // Barra do navegador dark editorial
      tCtx.fillStyle = "#0F1522";
      tCtx.fillRect(bx, by, bw, 44);
      tCtx.fillStyle = "#E5C178";
      tCtx.font = "700 13px 'Plus Jakarta Sans', sans-serif";
      tCtx.fillText("PROJETO CONSPIRE • ALTO IMPACTO VISUAL", bx + 92, by + 27);
      const dotCols = ["#FF5F56", "#FFBD2E", "#27C93F"];
      dotCols.forEach((col, i) => {
        tCtx.fillStyle = col;
        tCtx.beginPath();
        tCtx.arc(bx + 26 + i * 18, by + 22, 5, 0, Math.PI * 2);
        tCtx.fill();
      });

      // Desenha o case real nítido
      if (afterImg.complete && afterImg.naturalWidth > 0) {
        tCtx.drawImage(afterImg, bx, by + 44, bw, bh - 44);
      }

      // Selo "PADRÃO CONSPIRE"
      tCtx.fillStyle = "#E5C178";
      roundRect(tCtx, bx + 20, by + bh - 46, 174, 30, 999);
      tCtx.fill();
      tCtx.fillStyle = "#12100B";
      tCtx.font = "800 11px 'Plus Jakarta Sans', sans-serif";
      tCtx.fillText("PADRÃO CONSPIRE ★", bx + 42, by + bh - 27);

      tCtx.restore();

      // Linha divisória luminosa dourada que acompanha a rolagem
      if (p < 0.99) {
        tCtx.save();
        const glow = tCtx.createLinearGradient(revealX - 24, 0, revealX + 24, 0);
        glow.addColorStop(0, "rgba(229, 193, 120, 0)");
        glow.addColorStop(0.5, "rgba(229, 193, 120, 0.55)");
        glow.addColorStop(1, "rgba(229, 193, 120, 0)");
        tCtx.fillStyle = glow;
        tCtx.fillRect(revealX - 24, by, 48, bh);

        tCtx.strokeStyle = "#FFF1C1";
        tCtx.lineWidth = 3;
        tCtx.beginPath();
        tCtx.moveTo(revealX, by);
        tCtx.lineTo(revealX, by + bh);
        tCtx.stroke();

        // Alça central na linha divisória
        tCtx.fillStyle = "#E5C178";
        tCtx.beginPath();
        tCtx.arc(revealX, by + bh / 2, 16, 0, Math.PI * 2);
        tCtx.fill();
        tCtx.fillStyle = "#12100B";
        tCtx.font = "800 13px 'Plus Jakarta Sans', sans-serif";
        tCtx.textAlign = "center";
        tCtx.fillText("⇄", revealX, by + bh / 2 + 5);
        tCtx.textAlign = "left";
        tCtx.restore();
      }
    }

    tCtx.restore();
  }

  afterImg.onload = () => renderTransformCanvas(Math.max(0, lastProgress));

  /* ------------------------------------------------------------------------
     5. SCROLL SYNC (TRANSFORM CANVAS + RODAPÉ OURO LÍQUIDO CONSPIRE)
     ------------------------------------------------------------------------ */
  const footerStage = document.getElementById("footerWordmarkStage");
  const wordmarkDrip = document.getElementById("wordmarkDrip");

  function updateScroll() {
    if (transformSection) {
      const r = transformSection.getBoundingClientRect();
      const scrollable = Math.max(1, transformSection.offsetHeight - window.innerHeight);
      const p = Math.max(0, Math.min(1, -r.top / scrollable));

      if (Math.abs(p - lastProgress) > 0.002) {
        lastProgress = p;
        renderTransformCanvas(p);
      }

      tFill.style.width = `${(p * 100).toFixed(1)}%`;
      const phase = p < 0.34 ? 0 : p < 0.72 ? 1 : 2;
      tLabel.textContent = `FASE 0${phase + 1} / 03`;
      tHint.style.opacity = p > 0.08 ? "0" : "1";
      tSteps.forEach((li, i) => li.classList.toggle("is-active", i === phase));
    }

    if (footerStage && wordmarkDrip && !prefersReduced) {
      const r = footerStage.getBoundingClientRect();
      const vh = window.innerHeight;
      const startY = vh * 0.96;
      const endY = vh * 0.46;
      const raw = (startY - r.top) / Math.max(1, startY - endY);
      const prog = Math.max(0, Math.min(1, raw));
      const eased = prog * prog * (3 - 2 * prog);
      wordmarkDrip.style.setProperty("--drip-pct", `${(eased * 100).toFixed(1)}%`);
    }
  }

  window.addEventListener("scroll", updateScroll, { passive: true });
  window.addEventListener("resize", updateScroll, { passive: true });
  renderTransformCanvas(0.08);
  updateScroll();

  /* ------------------------------------------------------------------------
     6. CONFIGURADOR DE BRIEFING -> WHATSAPP NATIVO (22) 99963-2040
     ------------------------------------------------------------------------ */
  const bizType = document.getElementById("bizType");
  const briefingChecks = Array.from(document.querySelectorAll("#briefingChecks input[type='checkbox']"));
  const briefingPreview = document.getElementById("briefingPreview");
  const briefingSendBtn = document.getElementById("briefingSendBtn");

  function updateBriefing() {
    const seg = bizType ? bizType.value : "minha empresa";
    const items = briefingChecks.filter((c) => c.checked).map((c) => c.value);
    const itemsText = items.length ? items.join(" + ") : "um site profissional";
    const msg = `Olá Conspire! Tenho uma empresa no segmento de ${seg} e quero orçamento para: ${itemsText}. Podemos conversar?`;
    if (briefingPreview) briefingPreview.textContent = `"${msg}"`;
    if (briefingSendBtn) {
      briefingSendBtn.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;
    }
  }

  if (bizType) bizType.addEventListener("change", updateBriefing);
  briefingChecks.forEach((c) => c.addEventListener("change", updateBriefing));
  updateBriefing();
})();
