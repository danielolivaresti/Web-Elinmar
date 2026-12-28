// ==========================================================================
// INTERACTIVIDAD Y ANIMACIONES AVANZADAS - ELINMAR LTDA.
// ==========================================================================

document.addEventListener("DOMContentLoaded", () => {
  // 1. Menú Móvil Desplegable
  const menuBtn = document.getElementById("menu-btn");
  const mobileMenu = document.getElementById("mobile-menu");

  if (menuBtn && mobileMenu) {
    menuBtn.addEventListener("click", () => {
      mobileMenu.classList.toggle("hidden");
    });

    mobileMenu.querySelectorAll("a").forEach(link => {
      link.addEventListener("click", () => {
        mobileMenu.classList.add("hidden");
      });
    });
  }

  // 2. Simulador de Modos de Operación
  const modeButtons = document.querySelectorAll(".mode-btn");
  const simTitle = document.getElementById("sim-mode-title");
  const simDesc = document.getElementById("sim-mode-desc");
  const simPlc = document.getElementById("sim-plc-status");
  const simStat = document.getElementById("sim-stat-value");

  const modeData = {
    standard: {
      title: "MODO ESTÁNDAR CONTINUO (50 LTS/H)",
      desc: "Funcionamiento nominal en centro de cultivo. Procesamiento y eliminación continua de 50 litros por hora de aguas negras mediante oxidación térmica.",
      plc: "OPERANDO OK · 100% AUTÓNOMO",
      stat: "85°C / 1.2 Bar"
    },
    eco: {
      title: "MODO ECO NOCTURNO (BAJO CONSUMO)",
      desc: "Optimización nocturna para dotaciones reducidas. Regula automáticamente los sopladores y reduce el consumo energético manteniendo el sello sanitario activo.",
      plc: "AHORRO ENERGÉTICO · CICLO LENTO",
      stat: "60°C / 0.8 Bar"
    },
    steam: {
      title: "CICLO DE VAPOR LIMPIO PURO (ESTERILIZACIÓN)",
      desc: "Inyección intensiva de vapor limpio a alta temperatura para la purificación total de cámaras e intercambio térmico sin residuos químicos.",
      plc: "ESTERILIZANDO · MÁXIMA POTENCIA",
      stat: "120°C / 2.5 Bar"
    }
  };

  modeButtons.forEach(btn => {
    btn.addEventListener("click", () => {
      modeButtons.forEach(b => {
        b.className = "mode-btn px-5 py-2.5 rounded-xl text-xs font-bold bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white transition-all";
      });
      btn.className = "mode-btn px-5 py-2.5 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-500 text-white shadow-lg transition-all";

      const mode = btn.getAttribute("data-mode");
      if (modeData[mode] && simTitle && simDesc && simPlc && simStat) {
        simTitle.textContent = modeData[mode].title;
        simDesc.textContent = modeData[mode].desc;
        simPlc.textContent = modeData[mode].plc;
        simStat.textContent = modeData[mode].stat;
      }
    });
  });

  // 3. Formulario de Envío de CV (envío real vía FormSubmit, con archivo adjunto)
  // FormSubmit no acepta archivos por AJAX: se envía de forma normal y vuelve a esta página con ?enviado=1
  const cvForm = document.getElementById("cv-form");
  const cvSuccess = document.getElementById("cv-success");
  const MAX_CV_MB = 5;

  if (cvForm) {
    const nextField = cvForm.querySelector('input[name="_next"]');
    if (nextField && location.protocol.startsWith("http")) {
      nextField.value = location.origin + location.pathname + "?enviado=1";
    } else if (nextField) {
      nextField.remove(); // abierto como archivo local: FormSubmit mostrará su propia página de gracias
    }

    cvForm.addEventListener("submit", (e) => {
      const file = cvForm.querySelector('input[type="file"]');
      if (file && file.files[0] && file.files[0].size > MAX_CV_MB * 1024 * 1024) {
        e.preventDefault();
        alert(`El archivo supera los ${MAX_CV_MB} MB. Adjunte una versión más liviana (PDF recomendado).`);
        return;
      }
      const btn = cvForm.querySelector('button[type="submit"]');
      if (btn) { btn.disabled = true; btn.textContent = "Enviando..."; }
    });

    if (cvSuccess && new URLSearchParams(location.search).get("enviado") === "1") {
      cvSuccess.classList.remove("hidden");
      cvSuccess.scrollIntoView({ behavior: "smooth", block: "center" });
      history.replaceState(null, "", location.pathname);
    }
  }

  // 3b. Formulario de Cotización (envío real vía FormSubmit AJAX, sin salir de la página)
  const quoteForm = document.getElementById("quote-form");
  const quoteSuccess = document.getElementById("quote-success");
  const quoteError = document.getElementById("quote-error");

  if (quoteForm) {
    quoteForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const btn = quoteForm.querySelector('button[type="submit"]');
      const btnText = btn ? btn.textContent : "";
      if (btn) { btn.disabled = true; btn.textContent = "Enviando..."; }
      if (quoteError) quoteError.classList.add("hidden");

      try {
        const ajaxUrl = quoteForm.action.replace("formsubmit.co/", "formsubmit.co/ajax/");
        const res = await fetch(ajaxUrl, {
          method: "POST",
          headers: { Accept: "application/json" },
          body: new FormData(quoteForm)
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || data.success === false || data.success === "false") {
          throw new Error(data.message || "Error " + res.status);
        }
        quoteForm.reset();
        if (quoteSuccess) {
          quoteSuccess.classList.remove("hidden");
          setTimeout(() => quoteSuccess.classList.add("hidden"), 10000);
        }
      } catch (err) {
        console.error("Error al enviar cotización:", err);
        if (quoteError) {
          quoteError.textContent = "No pudimos enviar su solicitud. Inténtelo nuevamente o escriba a ivonne.sarabia@elinmar.cl.";
          quoteError.classList.remove("hidden");
        }
      } finally {
        if (btn) { btn.disabled = false; btn.textContent = btnText; }
      }
    });
  }

  // 4. Tarjetas de Contacto Interactivas (Expandibles con Zoom Individual)
  const contactCards = document.querySelectorAll(".contact-card");
  contactCards.forEach(card => {
    card.addEventListener("click", () => {
      const isAlreadyActive = card.classList.contains("ring-2");

      contactCards.forEach(c => {
        c.classList.remove("scale-105", "z-20", "shadow-2xl", "ring-2", "ring-blue-500", "bg-blue-50");
        c.classList.add("bg-white");
        const content = c.querySelector(".expandable-content");
        const indicator = c.querySelector(".toggle-indicator");
        if (content) content.classList.add("hidden");
        if (indicator) indicator.textContent = "Ver más +";
      });

      if (!isAlreadyActive) {
        card.classList.remove("bg-white");
        card.classList.add("scale-105", "z-20", "shadow-2xl", "ring-2", "ring-blue-500", "bg-blue-50");
        const content = card.querySelector(".expandable-content");
        const indicator = card.querySelector(".toggle-indicator");
        if (content) content.classList.remove("hidden");
        if (indicator) indicator.textContent = "Ver menos -";
      }
    });
  });

  // 6. Chatbot Widget Interactivo
  const chatToggleBtn = document.getElementById("chat-toggle-btn");
  const chatCloseBtn = document.getElementById("chat-close-btn");
  const chatWindow = document.getElementById("chat-window");
  const chatInput = document.getElementById("chat-input");
  const chatSendBtn = document.getElementById("chat-send-btn");
  const chatMessages = document.getElementById("chat-messages");

  if (chatToggleBtn && chatWindow && chatCloseBtn) {
    chatToggleBtn.addEventListener("click", () => {
      chatWindow.classList.toggle("hidden");
    });

    chatCloseBtn.addEventListener("click", () => {
      chatWindow.classList.add("hidden");
    });
  }

  // Respuestas del asistente por palabras clave (sin tildes y en minúsculas)
  const CHAT_KB = [
    { k: ["precio", "valor", "cuesta", "costo", "cuanto sale", "cuanto vale", "tarifa", "cotiz", "presupuesto"], r: "Cada proyecto se cotiza según capacidad, ubicación y requerimientos. Complete el formulario y le enviamos una propuesta.", link: "cotizar.html", label: "Solicitar cotización" },
    { k: ["planta", "jema", "jmwc60", "aguas negras", "tratamiento", "vapor"], r: "Fabricamos la planta de tratamiento de aguas negras Jema JMWC60 de 50 litros por hora, con estanque triturador previo y supervisión desde la oficina del pontón.", link: "planta.html", label: "Ver planta JMWC60" },
    { k: ["mantencion", "mantenciones", "reparacion", "falla", "soporte"], r: "Realizamos mantenciones preventivas y correctivas en terreno, incluidos centros en alta mar.", link: "servicios.html", label: "Ver servicios" },
    { k: ["ponton", "pontones", "sala tecnica", "electromecanic", "centro de cultivo", "salmon"], r: "Fabricamos, montamos y mantenemos equipos y salas técnicas para pontones habitacionales de centros de cultivo.", link: "servicios.html", label: "Ver servicios" },
    { k: ["taller", "acero", "inoxidable", "aisi", "316", "maestranza", "soldadura"], r: "Contamos con maestranza propia en Chonchi, especializada en acero inoxidable AISI 316L y con pruebas hidráulicas en taller.", link: "servicios.html#taller", label: "Ver taller" },
    { k: ["trabajo", "trabajar", "empleo", "cv", "curriculum", "postular", "postulacion", "vacante"], r: "Recibimos currículums para áreas técnicas, operativas y administrativas en Chonchi.", link: "trabaja.html", label: "Enviar currículum" },
    { k: ["telefono", "celular", "whatsapp", "llamar", "correo", "email", "mail", "contacto", "hablar"], r: "Puede escribir a Ivonne Sarabia por WhatsApp o ver los datos de cada encargado.", link: "https://wa.me/56996996424?text=Hola%2C%20quisiera%20consultar%20por%20la%20planta%20JMWC60.", label: "Escribir por WhatsApp", link2: "equipo.html", label2: "Ver contactos" },
    { k: ["cobertura", "zona", "region", "aysen", "palena", "los lagos", "llegan", "viajan"], r: "Atendemos Chiloé, el resto de la Región de Los Lagos (incluida Palena) y la Región de Aysén. Otras zonas, a consultar.", link: "cotizar.html", label: "Consultar mi zona" },
    { k: ["ubicacion", "donde", "direccion", "chonchi", "oficina"], r: "Estamos en Chonchi, Chiloé, donde se encuentran nuestra oficina y taller.", link: "nosotros.html", label: "Conocer Elinmar" },
    { k: ["flamy", "mascota"], r: "Soy Flamy, la mascota de Elinmar. Le ayudo a encontrar información en el sitio." },
    { k: ["gracias", "chao", "adios", "listo"], r: "Con gusto. Si necesita algo más, escríbame." },
    { k: ["hola", "buenas", "buenos dias", "buenas tardes"], r: "Hola. Puedo orientarle sobre la planta Jema JMWC60, servicios en pontones, nuestro taller, cotizaciones o postulaciones." }
  ];
  const CHAT_FALLBACK = { r: "No estoy seguro de haber entendido. Puede pedir una cotización o escribir a nuestro equipo.", link: "cotizar.html", label: "Solicitar cotización", link2: "equipo.html", label2: "Ver contactos" };

  const normalize = (s) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  const findAnswer = (text) => {
    const t = normalize(text);
    return CHAT_KB.find(entry => entry.k.some(word => t.includes(word))) || CHAT_FALLBACK;
  };
  const chatLink = (href, label) => {
    const a = document.createElement("a");
    a.href = href;
    a.textContent = label + " ➔";
    a.className = "inline-block mt-2 mr-2 text-sky-400 font-bold hover:text-sky-300";
    return a;
  };

  if (chatSendBtn && chatInput && chatMessages) {
    const handleSend = () => {
      const text = chatInput.value.trim();
      if (!text) return;

      // Mensaje usuario (textContent: nunca se interpreta como HTML)
      const userBubble = document.createElement("div");
      userBubble.className = "bg-blue-600 text-white p-3 rounded-2xl max-w-[85%] ml-auto text-right";
      userBubble.textContent = text;
      chatMessages.appendChild(userBubble);
      chatInput.value = "";
      chatMessages.scrollTop = chatMessages.scrollHeight;

      // Respuesta del asistente según palabras clave
      const answer = findAnswer(text);
      setTimeout(() => {
        const botBubble = document.createElement("div");
        botBubble.className = "bg-slate-900 p-3 rounded-2xl border border-slate-800 max-w-[85%] text-slate-300";
        const p = document.createElement("p");
        p.textContent = answer.r;
        botBubble.appendChild(p);
        if (answer.link) botBubble.appendChild(chatLink(answer.link, answer.label));
        if (answer.link2) botBubble.appendChild(chatLink(answer.link2, answer.label2));
        chatMessages.appendChild(botBubble);
        chatMessages.scrollTop = chatMessages.scrollHeight;
      }, 600);
    };

    chatSendBtn.addEventListener("click", handleSend);
    chatInput.addEventListener("keypress", (e) => {
      if (e.key === "Enter") handleSend();
    });
  }

  // Planos animados de los pasos: reinicia el dibujo cada vez que se muestra uno
  const playDiagram = (stage) => {
    if (!stage) return;
    stage.classList.remove("is-drawing");
    void stage.offsetWidth;
    stage.classList.add("is-drawing");
  };
  const firstDiagram = document.querySelector('.anim-slide:not(.hidden) .bp-diagram');
  if (firstDiagram) {
    if (!("IntersectionObserver" in window)) playDiagram(firstDiagram);
    else new IntersectionObserver((entries, obs) => {
      if (entries[0].isIntersecting) { playDiagram(firstDiagram); obs.disconnect(); }
    }, { threshold: 0.4 }).observe(firstDiagram);
  }

  // 7. Animación Interactiva de 4 Pasos en Planta de Tratamiento
  const processBtns = document.querySelectorAll(".process-step-btn");
  const animSlides = document.querySelectorAll(".anim-slide");

  if (processBtns.length > 0 && animSlides.length > 0) {
    processBtns.forEach(btn => {
      btn.addEventListener("click", () => {
        const step = btn.getAttribute("data-step");

        processBtns.forEach(b => {
          b.classList.remove("is-active");
          b.setAttribute("aria-pressed", "false");
        });
        btn.classList.add("is-active");
        btn.setAttribute("aria-pressed", "true");

        animSlides.forEach(slide => {
          if (slide.getAttribute("data-content") === step) {
            slide.classList.remove("hidden");
            playDiagram(slide.querySelector(".bp-diagram"));
          } else {
            slide.classList.add("hidden");
          }
        });
      });
    });
  }

  // 8. Línea del Navbar: marca la página actual y se desliza a la que se hace click
  const header = document.querySelector("header");
  const navContainer = header && header.querySelector("nav");

  if (navContainer) {
    const SLIDE_MS = 450; // Debe coincidir con la transición de .nav-indicator en estilos.css
    const navLinks = Array.from(navContainer.querySelectorAll("a"));
    const activeLink = navContainer.querySelector("a.active");
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let navigationTimer;

    const indicator = document.createElement("span");
    indicator.className = "nav-indicator";
    indicator.setAttribute("aria-hidden", "true");
    navContainer.appendChild(indicator);

    const placeIndicator = (link) => {
      if (!link) return;
      indicator.style.left = link.offsetLeft + "px";
      indicator.style.width = link.offsetWidth + "px";
    };

    const resetIndicator = () => {
      indicator.classList.remove("is-sliding");
      placeIndicator(activeLink);
    };

    resetIndicator();

    // Las fuentes y Tailwind (CDN) cambian el ancho del menú después de cargar
    new ResizeObserver(resetIndicator).observe(navContainer);

    // Al volver con el botón "Atrás" la página se restaura con la línea en el destino
    window.addEventListener("pageshow", (e) => {
      if (e.persisted) resetIndicator();
    });

    header.addEventListener("click", (e) => {
      const clicked = e.target.closest("a[href]");
      if (!clicked || clicked.closest("#mobile-menu")) return;

      // Incluye el logo, que lleva a Inicio
      const target = navLinks.find(link => link.getAttribute("href") === clicked.getAttribute("href"));
      const opensElsewhere = e.ctrlKey || e.metaKey || e.shiftKey || e.altKey;
      if (!target || target === activeLink || opensElsewhere) return;
      if (reduceMotion.matches || navContainer.offsetWidth === 0) return;

      e.preventDefault();
      indicator.classList.add("is-sliding");
      placeIndicator(target);

      clearTimeout(navigationTimer);
      navigationTimer = setTimeout(() => {
        window.location.href = clicked.href;
      }, SLIDE_MS);
    });
  }
  // 9. Efecto Blueprint: dibuja el plano y revela la foto al aparecer en pantalla
  const bpStages = document.querySelectorAll(".bp-stage:not(.bp-diagram)");
  const bpReduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  bpStages.forEach(stage => {
    const DRAW_MS = 4200, REVEAL_MS = 1700;
    let timers = [];
    const play = () => {
      timers.forEach(clearTimeout);
      stage.classList.remove("is-drawing", "is-revealing", "is-done");
      void stage.offsetWidth; // reinicia las animaciones CSS
      stage.classList.add("is-drawing");
      timers = [
        setTimeout(() => stage.classList.add("is-revealing"), DRAW_MS),
        setTimeout(() => { stage.classList.remove("is-drawing", "is-revealing"); stage.classList.add("is-done"); }, DRAW_MS + REVEAL_MS)
      ];
    };
    if (bpReduce || !("IntersectionObserver" in window)) { stage.classList.add("is-done"); return; }
    new IntersectionObserver((entries, obs) => {
      if (entries[0].isIntersecting) { play(); obs.disconnect(); }
    }, { threshold: 0.4 }).observe(stage);
    const replay = stage.querySelector(".bp-replay");
    if (replay) replay.addEventListener("click", play);
  });
});

// Aparición al hacer scroll: cada bloque [data-reveal] entra una sola vez; las tarjetas de una misma fila en cascada
(() => {
  const items = document.querySelectorAll("[data-reveal]");
  if (!items.length || !("IntersectionObserver" in window)) return;
  document.documentElement.classList.add("js-reveal");
  const siblingsIndex = (el) => [...el.parentElement.children].filter((c) => c.hasAttribute("data-reveal")).indexOf(el);
  items.forEach((el) => { const i = siblingsIndex(el); if (i > 0) el.style.setProperty("--reveal-delay", `${Math.min(i, 5) * 60}ms`); });
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-visible"); io.unobserve(e.target); } });
  }, { rootMargin: "0px 0px -80px 0px" });
  items.forEach((el) => io.observe(el));
})();

// Secciones en borrador: visibles solo al trabajar en local, nunca en elinmar.cl
if (["127.0.0.1", "localhost"].includes(location.hostname)) {
  document.querySelectorAll("[data-borrador]").forEach((el) => { el.hidden = false; });
}

// Proceso animado del inicio: avanza solo, mueve la cámara y se puede pausar o elegir un paso
(() => {
  const root = document.getElementById("proceso");
  if (!root) return;
  const svgs = root.querySelectorAll(".pr-svg");
  const pasos = [...root.querySelectorAll(".pr-paso")];
  const leyendas = [...root.querySelectorAll("[data-leyenda]")];
  const pausa = root.querySelector(".pr-pausa");
  const DURACION = [8000, 7000, 8000, 8000];
  const CAMARA = {
    ancha: [[10, 150, 700, 350], [340, 165, 640, 320], [375, 165, 560, 280], [150, 0, 870, 435]],
    chica: [[25, 155, 392, 294], [440, 165, 400, 300], [385, 165, 380, 285], [345, 0, 460, 345]]
  };
  const chica = window.matchMedia("(max-width: 639px)");
  const reducido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let fase = 0, pasado = 0, antes = 0, visible = false, pausado = reducido;
  let vista = null, desde = null, inicioCamara = 0;

  // Partículas en las mismas coordenadas del dibujo: restos, chispas, burbujas, sedimento y vapor
  const lienzo = root.querySelector(".pr-particulas");
  const ctx = lienzo.getContext("2d");
  const nivelAgua = root.querySelector(".pr-nivel");
  const NIVEL = [268, 268, 280, 292];
  const az = (a, b) => a + Math.random() * (b - a);
  const restos = Array.from({ length: 70 }, () => ({ a: az(0, 6.3), r: az(8, 80), t: az(.8, 2.8), v: az(.6, 1.4), c: ["#2f210b", "#5d4519", "#b0915a"][Math.floor(az(0, 3))] }));
  const pompa = document.createElement("canvas");
  pompa.width = pompa.height = 64;
  const pc = pompa.getContext("2d"), pg = pc.createRadialGradient(32, 32, 0, 32, 32, 32);
  pg.addColorStop(0, "rgba(255,255,255,.9)"); pg.addColorStop(.5, "rgba(255,255,255,.35)"); pg.addColorStop(1, "rgba(255,255,255,0)");
  pc.fillStyle = pg; pc.fillRect(0, 0, 64, 64);
  let vivas = [], deuda = {}, nivel = 340;

  const nacer = (tipo, porSegundo, dt, crear) => {
    deuda[tipo] = (deuda[tipo] || 0) + porSegundo * dt;
    while (deuda[tipo] >= 1) { deuda[tipo]--; vivas.push({ tipo, e: 0, ...crear() }); }
  };
  const mover = (dt) => {
    nivel += Math.max(-14 * dt, Math.min(14 * dt, NIVEL[fase] - nivel));
    nivelAgua.setAttribute("transform", `translate(0 ${(nivel - 268).toFixed(1)})`);
    restos.forEach((p) => { p.a += p.v * dt * (fase === 0 ? 3.2 : .25); });
    if (fase === 0) nacer("gota", 40, dt, () => ({ x: 175 + az(-8, 8), y: 303, vx: az(-45, 45), vy: az(-75, -25), t: az(1, 2.4), vida: .7 }));
    if (fase >= 1) nacer("chispa", 60, dt, () => ({ x: 722, y: 330 + az(-13, 13), vx: az(-260, -130), vy: az(-9, 9), t: az(.7, 1.9), vida: az(.6, 1.4) }));
    if (fase >= 1) nacer("burbuja", fase === 1 ? 10 : 75, dt, () => {
      const abajo = Math.random() < .25;
      return { x: abajo ? az(410, 446) : az(458, 720), y: abajo ? 380 : 301, vy: az(-62, -28), t: fase === 1 ? az(.8, 1.8) : az(1, 4.6), f: az(0, 6.3), vida: 5 };
    });
    if (fase >= 2) {
      nacer("lodo", 16, dt, () => ({ x: az(415, 715), y: az(360, 366), vy: az(8, 18), t: az(.8, 2), vida: 1.6 }));
      nacer("vaho", 16, dt, () => ({ x: az(420, 710), y: nivel - 2, vy: az(-24, -10), t: az(9, 15), f: az(0, 6.3), vida: az(1.8, 3) }));
    }
    if (fase === 3) nacer("vapor", 34, dt, () => ({ x: 565 + az(-9, 9), y: 212, vx: 0, vy: az(-105, -80), t: az(9, 13), f: az(0, 6.3), vida: az(3.4, 5) }));
    vivas.forEach((p) => {
      p.e += dt;
      if (p.tipo === "gota") { p.vy += 230 * dt; if (p.y > 306) p.e = 9; }
      if (p.tipo === "burbuja") { p.x += Math.sin(p.e * 7 + p.f) * 9 * dt; p.t += .5 * dt; if (p.y < nivel + 2) p.e = 9; }
      if (p.tipo === "vaho") { p.t += 6 * dt; p.x += Math.sin(p.e * 2 + p.f) * 8 * dt; if (fase === 3) p.x += (565 - p.x) * .5 * dt; }
      if (p.tipo === "vapor" && p.y < 60) { p.vy += (-22 - p.vy) * 1.6 * dt; p.vx += (34 - p.vx) * .7 * dt; p.x += Math.sin(p.e * 2.4 + p.f) * 12 * dt; p.t += 11 * dt; }
      p.x += (p.vx || 0) * dt; p.y += (p.vy || 0) * dt;
      if (p.tipo === "lodo" && p.y > 385) p.e = 9;
    });
    vivas = vivas.filter((p) => p.e < p.vida);
  };
  const recorte = (x, y, w, h, dibujar) => { ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); dibujar(); ctx.restore(); };
  const punto = (x, y, r) => { ctx.beginPath(); ctx.arc(x, y, r, 0, 6.3); ctx.fill(); };
  const nube = (p, a) => { ctx.globalAlpha = a; ctx.drawImage(pompa, p.x - p.t, p.y - p.t, p.t * 2, p.t * 2); };
  const pintar = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5), w = Math.round(lienzo.clientWidth * dpr), h = Math.round(lienzo.clientHeight * dpr);
    if (lienzo.width !== w || lienzo.height !== h) { lienzo.width = w; lienzo.height = h; }
    const k = w / vista[2], de = (t) => vivas.filter((p) => p.tipo === t);
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, w, h);
    ctx.setTransform(k, 0, 0, k, -vista[0] * k, -vista[1] * k);
    recorte(106, 306, 138, 88, () => restos.forEach((p) => { ctx.globalAlpha = .8; ctx.fillStyle = p.c; punto(175 + Math.cos(p.a) * p.r, 352 + Math.sin(p.a) * p.r * .72, p.t); }));
    recorte(106, 256, 138, 138, () => { ctx.fillStyle = "#a1834a"; ctx.globalAlpha = .9; de("gota").forEach((p) => punto(p.x, p.y, p.t)); });
    recorte(406, 216, 318, 178, () => {
      ctx.fillStyle = "#3a2810"; ctx.globalAlpha = .85; de("lodo").forEach((p) => punto(p.x, p.y, p.t));
      ctx.lineWidth = .9;
      de("burbuja").forEach((p) => {
        ctx.globalAlpha = Math.min(p.e * 5, .9); ctx.fillStyle = "rgba(210,240,245,.28)"; ctx.strokeStyle = "rgba(240,252,255,.85)";
        ctx.beginPath(); ctx.arc(p.x, p.y, p.t, 0, 6.3); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#fff"; punto(p.x - p.t * .35, p.y - p.t * .35, p.t * .22);
      });
      de("vaho").forEach((p) => nube(p, .55 * Math.sin(Math.PI * p.e / p.vida)));
    });
    recorte(456, 308, 270, 44, () => {
      ctx.globalCompositeOperation = "lighter";
      de("chispa").forEach((p) => { const v = p.e / p.vida; ctx.globalAlpha = 1 - v; ctx.fillStyle = v < .35 ? "#fff3b0" : v < .7 ? "#ffb02e" : "#ff5a1f"; punto(p.x, p.y, p.t); });
    });
    const vapor = de("vapor");
    recorte(548, 62, 34, 154, () => vapor.forEach((p) => { if (p.y > 56) nube(p, .8); }));
    vapor.forEach((p) => { if (p.y <= 62) nube(p, .8 * Math.max(0, 1 - p.e / p.vida)); });
    ctx.globalAlpha = 1;
  };

  const destino = () => CAMARA[chica.matches ? "chica" : "ancha"][fase];
  const encuadrar = (v) => { vista = v; const caja = v.map((n) => n.toFixed(1)).join(" "); svgs.forEach((s) => s.setAttribute("viewBox", caja)); };
  const barras = () => pasos.forEach((p, i) => {
    p.querySelector(".pr-barra span").style.transform = `scaleX(${i < fase ? 1 : i > fase ? 0 : reducido ? 1 : Math.min(pasado / DURACION[i], 1)})`;
  });
  const boton = () => { pausa.textContent = pausado ? "Reproducir" : "Pausar"; root.classList.toggle("is-paused", pausado); };
  const ir = (n) => {
    if (n > 0 && nivel > 296) nivel = 280; // al saltar de paso, el estanque ya está lleno
    fase = n; pasado = 0; root.dataset.fase = n;
    pasos.forEach((p, i) => i === n ? p.setAttribute("aria-current", "step") : p.removeAttribute("aria-current"));
    leyendas.forEach((l, i) => { l.hidden = i !== n; });
    if (reducido) { encuadrar(destino()); vivas = []; nivel = NIVEL[n]; for (let i = 0; i < 90; i++) mover(.033); pintar(); } else { desde = vista; inicioCamara = performance.now(); }
    barras();
  };
  const cuadro = (t) => {
    if (!visible) return;
    const dt = Math.min(t - antes, 1000); antes = t;
    if (desde) {
      const x = Math.min(Math.max((t - inicioCamara) / 1100, 0), 1), e = x < .5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2, d = destino();
      encuadrar(desde.map((n, i) => n + (d[i] - n) * e));
      if (x === 1) desde = null;
    }
    if (!pausado) for (let r = Math.min(dt, 300); r > 0; r -= 40) mover(Math.min(r, 40) / 1000);
    pintar();
    if (!pausado) { pasado += dt; if (pasado >= DURACION[fase]) ir((fase + 1) % 4); else barras(); }
    requestAnimationFrame(cuadro);
  };

  encuadrar(destino()); boton(); barras();
  if (reducido) ir(0);
  if (reducido) pausa.hidden = true;
  chica.addEventListener("change", () => { desde = null; encuadrar(destino()); });
  pasos.forEach((p) => p.addEventListener("click", () => { if (!reducido) { pausado = false; boton(); } ir(+p.dataset.ir); }));
  pausa.addEventListener("click", () => { pausado = !pausado; boton(); });
  new IntersectionObserver(([e]) => {
    const ahora = e.isIntersecting;
    if (ahora && !visible) { visible = true; antes = performance.now(); root.classList.add("is-on"); requestAnimationFrame(cuadro); }
    else if (!ahora) { visible = false; root.classList.remove("is-on"); }
  }, { threshold: 0.25 }).observe(root);
})();
