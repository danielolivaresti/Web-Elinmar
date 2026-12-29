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

// Proceso animado del inicio. La sala ya viene dibujada en images/planta/sala-proceso.webp (2400 x 2700,
// con el exterior del pontón en los 1500 de arriba) y las tapas en tapa-*.webp;
// aquí solo se dibuja lo que se mueve: agua, aspas, fuego, burbujas, vapor, mar y luces.
(() => {
  const root = document.getElementById("proceso");
  if (!root) return;
  const lienzo = root.querySelector(".pr-lienzo"), g = lienzo.getContext("2d"), foto = root.querySelector(".pr-escena img");
  const pasos = [...root.querySelectorAll(".pr-paso")], leyendas = [...root.querySelectorAll("[data-leyenda]")];
  const pausa = root.querySelector(".pr-pausa");
  const DURACION = [8000, 8000, 8000, 13000], CIELO = 1500;
  // La cámara se acerca a cada paso: [x, y, ancho]. El último sigue al vapor hasta afuera del pontón.
  const CAMARA = {
    ancha: [[0, 10, 1800], [800, 290, 1580], [900, 250, 1440], [900, -60, 1400], [0, -1400, 2400]],
    chica: [[30, 0, 1210], [1010, 180, 1290], [1040, 330, 1010], [1040, -110, 1000], [480, -1400, 1620]]
  };
  // qué se muestra abierto en cada paso; lo demás queda cerrado
  const ABIERTO = [{ tanque: 1, entrada: 1, agua: 1 }, { planta: 1 }, { planta: 1, tomas: 1 }, { planta: 1, tomas: 1, ducto: 1 }];
  const chica = window.matchMedia("(max-width: 639px)");
  const reducido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const PI2 = Math.PI * 2, az = (a, b) => a + Math.random() * (b - a), lim = (x, a, b) => Math.max(a, Math.min(b, x)), mezcla = (a, b, t) => a + (b - a) * t;

  // --- Perspectiva y medidas del dibujo ---
  const K = 4.6, CT = Math.cos(24 * Math.PI / 180), ST = Math.sin(24 * Math.PI / 180), CP = Math.cos(17 * Math.PI / 180), SP = Math.sin(17 * Math.PI / 180);
  const P = (x, y, z) => [1017 + K * (x * CT + y * ST), 943 - K * (z * CP + (y * CT - x * ST) * SP)];
  const D = {"entrada":[[45,77.2],[390.9,122.2],[401.3,124.6],[411.3,129.1],[420.5,135.5],[428.6,143.5],[435.2,152.8],[440.2,163.1],[443.2,174],[444.2,185],[444.2,291.9]],"agua":[[731.2,721.1],[1038,761.1]],"tomaA":[[1802.5,377.8],[1802.5,320.6],[1801.6,311.1],[1799,301.6],[1794.7,292.7],[1789,284.6],[1782,277.7],[1774,272.2],[1765.3,268.3],[1756.3,266.2],[1415.9,221.9]],"tomaB":[[1592.4,350.4],[1592.4,244.9]],"ducto":[[1357.1,315.4],[1357.1,-146.5]],"cano":[[1357.1,-344.4],[1357.1,-1079.1]],"estanque":[[521.1,794.9],[525.2,795],[529.2,794.2],[532.8,792.7],[536,790.4],[538.6,787.4],[540.5,783.8],[541.7,779.8],[542.1,775.6],[542.1,476.5],[541.7,472.1],[540.5,467.9],[538.6,463.8],[536,460.1],[532.8,457],[529.2,454.5],[525.2,452.7],[521.1,451.7],[210.2,411.3],[206.1,411.2],[202.1,411.9],[198.5,413.5],[195.3,415.8],[192.7,418.8],[190.7,422.3],[189.5,426.3],[189.1,430.5],[189.1,729.7],[189.5,734],[190.7,738.3],[192.7,742.3],[195.3,746],[198.5,749.2],[202.1,751.7],[206.1,753.4],[210.2,754.4]],"planta":[[2008.7,931.3],[2012.8,931.4],[2016.8,930.7],[2020.4,929.1],[2023.6,926.8],[2026.2,923.8],[2028.2,920.3],[2029.4,916.3],[2029.8,912.1],[2029.8,573.3],[2029.4,569],[2028.2,564.7],[2026.2,560.7],[2023.6,557],[2020.4,553.8],[2016.8,551.3],[2012.8,549.6],[2008.7,548.6],[1189.3,441.9],[1185.2,441.8],[1181.3,442.6],[1177.6,444.1],[1174.4,446.5],[1171.8,449.4],[1169.9,453],[1168.7,457],[1168.3,461.2],[1168.3,799.9],[1168.7,804.3],[1169.9,808.6],[1171.8,812.6],[1174.4,816.3],[1177.6,819.4],[1181.3,821.9],[1185.2,823.7],[1189.3,824.7]],"fuego":[[1351.2,782.9],[1346,777.3],[1341.2,771.3],[1336.8,764.8],[1333.1,757.9],[1330.1,750.6],[1327.9,743.2],[1326.6,735.5],[1326.2,727.6],[1326.7,719.7],[1328.1,711.7],[1330.5,703.8],[1333.6,695.9],[1337.5,688.2],[1341.9,680.6],[1346.9,673.2],[1352.2,666.1],[1738.8,716.4],[1740.1,724.4],[1741.4,732.6],[1742.7,740.9],[1744,749.3],[1745,757.7],[1745.8,766.1],[1746.3,774.3],[1746.4,782.3],[1746.2,790.1],[1745.6,797.5],[1744.6,804.6],[1743.5,811.3],[1742.1,817.5],[1740.6,823.3],[1739.2,828.5],[1737.8,833.2]],"ventana":[[2249.7,297.3],[2256.8,297.5],[2263.5,296.2],[2269.8,293.5],[2275.3,289.5],[2279.8,284.4],[2283.1,278.3],[2285.1,271.4],[2285.8,264.2],[2285.8,167.4],[2285.1,159.9],[2283.1,152.5],[2279.8,145.6],[2275.3,139.2],[2269.8,133.8],[2263.5,129.5],[2256.8,126.5],[2249.7,124.8],[1846.3,72.3],[1839.2,72.1],[1832.4,73.4],[1826.2,76.1],[1820.7,80.1],[1816.2,85.2],[1812.9,91.3],[1810.8,98.2],[1810.1,105.5],[1810.1,202.2],[1810.8,209.7],[1812.9,217.1],[1816.2,224],[1820.7,230.4],[1826.2,235.8],[1832.4,240.1],[1839.2,243.1],[1846.3,244.8]]};
  const zona = (pts) => { const t = new Path2D(); pts.forEach((q, i) => t[i ? "lineTo" : "moveTo"](q[0], q[1])); t.closePath(); return t; };
  const linea = (pts) => { const t = new Path2D(); pts.forEach((q, i) => t[i ? "lineTo" : "moveTo"](q[0], q[1])); return t; };
  const Z = { estanque: zona(D.estanque), planta: zona(D.planta), fuego: zona(D.fuego), ventana: zona(D.ventana) };
  // tubo con largo medido, para mover cosas por dentro a velocidad pareja
  const tubo = (pts, r) => {
    const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const total = L[L.length - 1];
    const en = (d) => { d = lim(d, 0, total); let i = 1; while (i < pts.length - 1 && L[i] < d) i++; const k = (d - L[i - 1]) / (L[i] - L[i - 1]), a = pts[i - 1], b = pts[i], n = Math.hypot(b[0] - a[0], b[1] - a[1]); return [mezcla(a[0], b[0], k), mezcla(a[1], b[1], k), -(b[1] - a[1]) / n, (b[0] - a[0]) / n]; };
    const iz = [], de = []; for (let i = 0; i <= 50; i++) { const q = en(total * i / 50); iz.push([q[0] + q[2] * r, q[1] + q[3] * r]); de.unshift([q[0] - q[2] * r, q[1] - q[3] * r]); }
    return { linea: linea(pts), banda: zona([...iz, ...de]), brillo: linea(iz.map((q, i) => { const c = en(total * i / 50); return [c[0] + (q[0] - c[0]) * -.5, c[1] + (q[1] - c[1]) * -.5]; })), total, en, r, ini: pts[0], fin: pts[pts.length - 1] };
  };
  const T = { entrada: tubo(D.entrada, 19), agua: tubo(D.agua, 12), tomaA: tubo(D.tomaA, 17), tomaB: tubo(D.tomaB, 17), ducto: tubo(D.ducto, 40), cano: tubo(D.cano, 40) };

  // --- Imágenes pequeñas reutilizables: evitan calcular degradados en cada cuadro ---
  const sprite = (n, pintar) => { const c = document.createElement("canvas"); c.width = c.height = n; pintar(c.getContext("2d")); return c; };
  const luz = (r, v, a) => sprite(64, (c) => { const d = c.createRadialGradient(32, 32, 0, 32, 32, 32); d.addColorStop(0, `rgba(${r},${v},${a},1)`); d.addColorStop(.35, `rgba(${r},${v},${a},.45)`); d.addColorStop(1, `rgba(${r},${v},${a},0)`); c.fillStyle = d; c.fillRect(0, 0, 64, 64); });
  const LLAMA = [luz(255, 236, 170), luz(255, 156, 36), luz(228, 66, 10)], CALOR = luz(255, 130, 40);
  const VAPOR = Array.from({ length: 4 }, () => sprite(128, (c) => { for (let i = 0; i < 26; i++) { const an = az(0, PI2), d = az(0, 34), x = 64 + Math.cos(an) * d, y = 64 + Math.sin(an) * d, t = az(12, 28), e = c.createRadialGradient(x, y, 0, x, y, t); e.addColorStop(0, "rgba(255,255,255,.2)"); e.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = e; c.fillRect(0, 0, 128, 128); } }));
  const BURBUJA = sprite(48, (c) => { const d = c.createRadialGradient(17, 16, 0, 24, 24, 23); d.addColorStop(0, "rgba(255,255,255,.5)"); d.addColorStop(.6, "rgba(230,255,250,.06)"); d.addColorStop(.88, "rgba(235,255,252,.5)"); d.addColorStop(1, "rgba(20,80,80,.35)"); c.fillStyle = d; c.beginPath(); c.arc(24, 24, 23, 0, PI2); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(16, 15, 4, 0, PI2); c.fill(); });
  const grad = (a, b, cs) => { const d = g.createLinearGradient(a[0], a[1], b[0], b[1]); cs.forEach(([t, c]) => d.addColorStop(t, c)); return d; };
  const NT = 72, NP = 77; // altura del líquido en el triturador y en la planta
  const C = {
    agua: grad(P(100, 0, NP), P(104, 0, 22), [[0, "rgba(116,212,202,.5)"], [.5, "rgba(38,134,136,.56)"], [1, "rgba(10,58,70,.84)"]]),
    aguaSup: grad(P(36, 0, NP), P(178, 69, NP), [[0, "rgba(190,240,232,.9)"], [.45, "rgba(98,190,184,.88)"], [1, "rgba(58,146,148,.88)"]]),
    sucia: grad(P(-155, 0, NT), P(-152, 0, 10), [[0, "#a87a44"], [.35, "#7f572b"], [1, "#352210"]]),
    suciaSup: grad(P(-206, 0, NT), P(-104, 80, NT), [[0, "#d0a56c"], [1, "#8c6437"]]),
    fuego: grad(P(70, 17, 52), P(162, 17, 52), [[0, "#240b07"], [.35, "#6b1a0a"], [.7, "#c2410c"], [1, "#ff8a1f"]]),
    lodo: grad(P(100, 0, 40), P(100, 0, 22), [[0, "#93683a"], [1, "#38230f"]]),
    tubo: grad(T.agua.ini, T.agua.fin, [[0, "#7b5a30"], [.5, "#5d7a5c"], [1, "#2f8f8b"]]),
    acero: grad([-24, 0], [22, 0], [[0, "#5f5b57"], [.35, "#ffffff"], [.62, "#b3aea9"], [1, "#55514d"]]),
    cielo: grad(P(180, 149, 173), P(180, 149, 146), [[0, "#7fc0ea"], [1, "#e3f3fb"]]),
    mar: grad(P(180, 149, 150), P(180, 149, 133), [[0, "#4f9fbe"], [1, "#1a6288"]])
  };

  // --- Partículas: se crean una vez y se reciclan, para que el movimiento nunca se corte ---
  const lista = (n, f) => Array.from({ length: n }, (_, i) => f(i / n));
  const restos = lista(110, () => ({ a: az(0, PI2), r: az(6, 62), t: az(1.6, 6.5), v: az(.7, 1.3), c: ["#3f2711", "#c69a5c", "#5d3d1b"][Math.floor(az(0, 3))] }));
  const solidos = lista(5, (k) => ({ k, x: az(-10, 10), t: az(9, 17), g: az(0, 6), v: az(.8, 1.2) }));
  const gotas = lista(26, (k) => ({ k, vx: az(-1, 1), h: az(.4, 1), t: az(2, 4.5) }));
  const llamas = lista(120, (k) => ({ k, v: az(.85, 1.5), e: az(-1, 1), t: az(26, 46), f: az(0, 6) }));
  const chispas = lista(26, (k) => ({ k, v: az(.6, 1.3), e: az(-1, 1), f: az(0, 6), t: az(1.4, 3) }));
  const burbujas = lista(150, (k) => ({ k, x: az(40, 175), v: az(.28, .6), t: 2 + az(0, 1) ** 3 * 13, f: az(0, 6), bajo: Math.random() < .3 }));
  const hervor = lista(60, (k) => ({ k, x: az(40, 174), y: az(3, 64), v: az(.7, 1.4), t: az(6, 15) }));
  const lodos = lista(40, (k) => ({ k, x: az(42, 172), v: az(.12, .25), t: az(1.5, 3.4), f: az(0, 6) }));
  const vahos = lista(46, (k) => ({ k, x: az(46, 172), v: az(.16, .28), t: az(34, 62), n: Math.floor(az(0, 4)), f: az(0, 6) }));
  const puffs = (n, vel) => lista(n, (k) => ({ k, v: vel * az(.9, 1.1), e: az(-.45, .45), n: Math.floor(az(0, 4)), f: az(0, 6) }));
  const enTubo = { tomaA: puffs(16, .3), tomaB: puffs(6, .9), ducto: puffs(13, .42), cano: puffs(18, .3) };
  const nubes = lista(4, (k) => ({ k, z: az(160, 170), t: az(30, 52), n: Math.floor(az(0, 4)) }));

  const pluma = lista(72, (k) => ({ k, v: az(.1, .125), e: az(-1, 1), n: Math.floor(az(0, 4)), f: az(0, 6), t: az(.8, 1.25) }));
  const celajes = lista(7, (k) => ({ k: k + az(0, .1), y: az(-1440, -1120), t: az(110, 210), n: Math.floor(az(0, 4)) }));
  const gaviotas = lista(5, (k) => ({ k, y: az(-1330, -1010), v: az(.02, .032), t: az(13, 21), f: az(0, 6) }));
  const destellos = lista(46, (k) => { const h = Math.random() ** 1.4; return { x: az(150, 2400), h, f: az(0, 6), v: az(1, 2.2) }; });

  let luzParte = 1;                                               // transparencia de la parte que se está dibujando
  let t = 0;                                                      // reloj de la animación, en segundos
  const ciclo = (p) => (p.k + t * p.v) % 1;                       // 0 a 1, continuo
  const onda = (x) => Math.sin(x * .16 + t * 3.1) * .8 + Math.sin(x * .37 - t * 4.3) * .45 + Math.sin(x * .07 + t * 1.7) * .7;
  const poner = (img, x, y, r, a, h = r) => { g.globalAlpha = a * luzParte; g.drawImage(img, x - r, y - h, r * 2, h * 2); };
  const punto = (x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, PI2); g.fill(); };
  const ola = (x0, x1, z, f = 1) => { const n = 34; for (let i = 0; i <= n; i++) { const x = mezcla(x0, x1, i / n), q = P(x, 0, z + onda(x) * f); g.lineTo(q[0], q[1]); } };
  const cerrar = (...pts) => { pts.forEach((q) => g.lineTo(q[0], q[1])); g.closePath(); };

  const ventana = () => {
    g.save(); g.clip(Z.ventana); g.fillStyle = C.cielo; g.fillRect(1500, 0, 900, 330);
    nubes.forEach((n) => { const x = 105 + ((n.k + t * .006) % 1) * 150, q = P(x, 149, n.z); poner(VAPOR[n.n], q[0], q[1], n.t * 1.9, .85, n.t * .7); });
    g.globalAlpha = 1;
    [["#8fb4bd", 151, 5, .07], ["#5f9079", 149, 4, .11]].forEach(([c, z, h, f], j) => { g.fillStyle = c; g.beginPath(); for (let x = 116; x <= 242; x += 4) { const q = P(x, 149, z + h * Math.abs(Math.sin(x * f + j * 2)) + Math.sin(x * .3) * .5); g.lineTo(q[0], q[1]); } cerrar(P(242, 149, 130), P(116, 149, 130)); g.fill(); });
    for (let j = 0; j < 3; j++) {
      g.globalAlpha = j ? .55 : 1; g.fillStyle = j ? ["", "#3c8fb0", "#2a7a9e"][j] : C.mar; g.beginPath();
      for (let x = 116; x <= 242; x += 3) { const q = P(x, 149, 149.5 - j * 5 + Math.sin(x * (.22 - j * .05) + t * (1.3 + j * .5)) * (.35 + j * .35)); g.lineTo(q[0], q[1]); }
      cerrar(P(242, 149, 125), P(116, 149, 125)); g.fill();
    }
    // balsas-jaula que se mecen
    g.globalAlpha = 1; g.lineWidth = 2.6; for (let i = 0; i < 3; i++) { const q = P(152 + i * 17, 149, 143.5 + Math.sin(t * 1.3 + i) * .4); g.strokeStyle = "#223b49"; g.beginPath(); g.ellipse(q[0], q[1], 27, 7, .1, 0, PI2); g.stroke(); g.beginPath(); g.ellipse(q[0], q[1] - 7, 27, 7, .1, 0, PI2); g.stroke(); }
    g.globalAlpha = .22; g.fillStyle = "#fff"; g.beginPath(); cerrar(P(134, 149, 128), P(158, 149, 180), P(172, 149, 180), P(148, 149, 128)); g.fill(); g.restore();
  };

  const estanque = () => {
    g.save(); g.clip(Z.estanque); g.globalAlpha = 1;
    // superficie y caída de sólidos
    g.fillStyle = C.suciaSup; g.beginPath(); ola(-206, -104, NT, .9); cerrar(P(-104, 81, NT), P(-206, 81, NT)); g.fill();
    const caida = P(-155, 38, NT);
    for (let i = 0; i < 3; i++) { const k = (t * .55 + i / 3) % 1; g.globalAlpha = (1 - k) * .55; g.strokeStyle = "#f0d3a2"; g.lineWidth = 2.5; g.beginPath(); g.ellipse(caida[0], caida[1], 14 + k * 95, 4 + k * 24, .12, 0, PI2); g.stroke(); }
    g.globalAlpha = .9; g.strokeStyle = "#8c6437"; g.lineCap = "round"; const alto = P(-155, 38, 116);
    for (let i = 0; i < 4; i++) { const x = alto[0] - 13 + i * 8.5; g.lineWidth = 8; g.beginPath(); g.moveTo(x, alto[1]); g.quadraticCurveTo(x + Math.sin(t * 7 + i) * 3, (alto[1] + caida[1]) / 2, x + Math.sin(t * 9 + i * 2) * 4, caida[1]); g.stroke(); }
    solidos.forEach((s) => { const k = (s.k + t * .75 * s.v) % 1, y = mezcla(alto[1], caida[1] + 12, k * k); g.save(); g.translate(alto[0] + s.x * 1.3, y); g.rotate(s.g + t * 3); g.globalAlpha = lim((1 - k) * 8, 0, 1); g.fillStyle = "#5a3a1a"; g.strokeStyle = "#caa064"; g.lineWidth = 2; g.beginPath(); for (let i = 0; i < 8; i++) { const r = s.t * (.8 + .22 * Math.sin(i * 2.3 + s.g)); g.lineTo(Math.cos(i * .785) * r, Math.sin(i * .785) * r); } g.closePath(); g.fill(); g.stroke(); g.restore(); });
    g.fillStyle = "#d3ab72"; gotas.forEach((s) => { const k = (s.k + t * 1.5) % 1; g.globalAlpha = 1 - k; punto(caida[0] + s.vx * k * 70, caida[1] - Math.sin(k * Math.PI) * 48 * s.h, s.t); });
    // líquido al frente
    g.globalAlpha = 1; g.fillStyle = C.sucia; g.beginPath(); ola(-206, -104, NT, .9); cerrar(P(-104, 0, 8), P(-206, 0, 8)); g.fill();
    g.globalAlpha = .75; g.strokeStyle = "#f0d3a2"; g.lineWidth = 3.5; g.beginPath(); ola(-206, -104, NT, .9); g.stroke();
    // remolino y aspas, en la perspectiva del frente
    const o = P(-155, 0, 41); g.save(); g.transform(CT, ST * SP, 0, CP, o[0], o[1]);
    restos.forEach((p) => { const a = p.a + t * p.v * 230 / (p.r + 45), r = p.r * K * (.82 + .06 * Math.sin(t * 2 + p.a)); g.globalAlpha = .72; g.fillStyle = p.c; punto(Math.cos(a) * r, lim(Math.sin(a) * r, -118, 160), p.t); });
    g.globalAlpha = .28; g.strokeStyle = "#e7c48d"; g.lineWidth = 3; for (let i = 0; i < 5; i++) { const a = t * 5 + i * 1.257; g.beginPath(); g.arc(0, 0, 124 + (i % 2) * 9, a, a + .75); g.stroke(); }
    const aspas = (alfa) => { g.globalAlpha = alfa; for (let i = 0; i < 6; i++) { g.rotate(Math.PI / 3); g.beginPath(); g.moveTo(-11, -20); g.quadraticCurveTo(-30, -62, -8, -112); g.lineTo(20, -103); g.quadraticCurveTo(4, -56, 13, -18); g.closePath(); g.fillStyle = C.acero; g.fill(); if (alfa === 1) { g.strokeStyle = "rgba(40,36,32,.7)"; g.lineWidth = 2; g.stroke(); } } };
    g.rotate(t * 5); g.save(); g.rotate(-.16); aspas(.16); g.restore(); g.save(); g.rotate(-.08); aspas(.26); g.restore(); aspas(1);
    g.globalAlpha = 1; g.fillStyle = "#6f6b67"; punto(0, 0, 27); g.fillStyle = "#e9e6e2"; punto(-2, -2, 23); g.fillStyle = "#a19c97"; punto(0, 0, 11); g.fillStyle = "#fff"; punto(-3, -3, 5);
    g.restore(); g.restore();
  };

  // un pedazo del dibujo original encima del agua: la chimenea interior que la atraviesa
  const recorteDucto = () => { const a = P(47, 38, 84), b = P(73, 38, 84), y0 = P(60, 38, 122)[1], y1 = P(60, 38, 79)[1]; g.globalAlpha = 1; g.drawImage(foto, a[0] - 1, y0 + CIELO, b[0] - a[0], y1 - y0, a[0] - 1, y0, b[0] - a[0], y1 - y0); };

  const planta = () => {
    g.save(); g.clip(Z.planta);
    g.save(); g.beginPath(); { const e = P(177.5, 0, 0)[0]; g.rect(0, 0, e - 14, 1200); } g.clip();
    g.globalAlpha = 1; g.fillStyle = C.aguaSup; g.beginPath(); ola(36, 178, NP, 1.2); cerrar(P(178, 69, NP), P(36, 69, NP)); g.fill();
    g.strokeStyle = "#fff"; g.lineWidth = 2.5; for (let i = 0; i < 9; i++) { const y = 8 + i * 6.6, x = 50 + ((i * 37 + t * 7) % 112), q = P(x, y, NP), r = P(x + 13 + (i % 3) * 6, y, NP); g.globalAlpha = .32 + .22 * Math.sin(t * 2.4 + i * 1.7); g.beginPath(); g.moveTo(q[0], q[1]); g.quadraticCurveTo((q[0] + r[0]) / 2, (q[1] + r[1]) / 2 - 5 * Math.sin(t * 3 + i), r[0], r[1]); g.stroke(); }
    // borbotones: la burbuja asoma, crece y revienta en un anillo
    hervor.forEach((p) => { const k = ciclo(p), q = P(p.x, p.y, NP); if (k < .6) { const r = p.t * (.35 + k); poner(BURBUJA, q[0], q[1] - r * .45, r, Math.min(1, k * 8)); } else { const m = (k - .6) / .4; g.globalAlpha = (1 - m) * .8; g.strokeStyle = "#fff"; g.lineWidth = 2; g.beginPath(); g.ellipse(q[0], q[1], p.t * (1 + m * 1.2), p.t * (.3 + m * .35), .1, 0, PI2); g.stroke(); } });
    recorteDucto();
    // vapor que sube y busca las tomas
    vahos.forEach((p) => { const k = ciclo(p), m = p.x < 84 ? 104 : p.x < 141 ? 116 : 166, x = mezcla(p.x, m, k * k * .85) + Math.sin(t * .9 + p.f) * 3, q = P(x, 34, mezcla(NP + 2, 121, k)); poner(VAPOR[p.n], q[0], q[1], p.t * (.7 + k * .7), Math.sin(Math.PI * Math.min(k * 1.15, 1)) * .72); });
    // agua delante, sin cubrir la ventana del fuego
    g.globalAlpha = 1; g.fillStyle = C.agua; g.beginPath(); ola(36, 178, NP, 1.2); cerrar(P(178, 0, 22), P(36, 0, 22)); D.fuego.forEach((q, i) => g[i ? "lineTo" : "moveTo"](q[0], q[1])); g.closePath(); g.fill("evenodd");
    // resplandor
    g.globalCompositeOperation = "lighter"; for (const [x, r, a] of [[150, 250, .4], [115, 210, .26], [82, 160, .14]]) { const q = P(x, 10, 50); poner(CALOR, q[0], q[1], r, a * (.88 + .12 * Math.sin(t * 9 + x))); } g.globalCompositeOperation = "source-over";
    // lodos
    g.fillStyle = C.lodo; g.globalAlpha = 1; g.beginPath(); for (let i = 0; i <= 40; i++) { const x = mezcla(36, 178, i / 40), q = P(x, 0, 38 + 1.6 * Math.sin(x * .13) + .9 * Math.sin(x * .33) + .35 * Math.sin(t * 1.2 + x * .2)); g.lineTo(q[0], q[1]); } cerrar(P(178, 0, 20), P(36, 0, 20)); g.fill();
    lodos.forEach((p, i) => { const k = ciclo(p), q = P(p.x + Math.sin(t + p.f) * 2, 0, mezcla(48, 37.5, k)), e = P(p.x, 0, 33.5 + (i % 5) * .9); g.globalAlpha = Math.sin(Math.PI * k) * .9; g.fillStyle = "#6d4a22"; punto(q[0], q[1], p.t); g.globalAlpha = .7; g.fillStyle = i % 2 ? "#5a3c1c" : "#b98a50"; punto(e[0], e[1], p.t); });
    // burbujas
    burbujas.forEach((p) => { const k = ciclo(p), z = p.bajo ? mezcla(39, NP, k) : mezcla(69, NP + onda(p.x) * .8, k), q = P(p.x + Math.sin(k * 11 + p.f) * 1.2, 0, z); poner(BURBUJA, q[0], q[1], p.t * (.55 + k * .6), lim(Math.min(k * 7, (1 - k) * 12), 0, 1) * .95); });
    g.globalAlpha = .9; g.strokeStyle = "#f0fffc"; g.lineWidth = 4; g.beginPath(); ola(36, 178, NP, 1.2); g.stroke();
    g.restore();
    // fuego dentro del cilindro
    g.save(); g.clip(Z.fuego); g.globalAlpha = 1; g.fillStyle = C.fuego; g.fillRect(1200, 500, 700, 400); g.globalCompositeOperation = "lighter";
    llamas.forEach((p) => { const k = (p.k + t * p.v) % 1, x = 166 - k * 84 * (1 - .12 * Math.abs(p.e)), z = 53 + p.e * 6.5 * (1 - k * .55) + Math.sin(t * 8 + p.f + k * 6) * 1.7 * k + k * 2.5, q = P(x, 17, z); poner(LLAMA[k < .24 ? 0 : k < .58 ? 1 : 2], q[0], q[1], p.t * (1 + k), .52 * (1 - k) * Math.min(1, k * 12), p.t * (.55 + k * .3)); });
    g.fillStyle = "#ffe9b0"; chispas.forEach((p) => { const k = ciclo(p), q = P(164 - k * 92, 17, 53 + p.e * 9 * k + Math.sin(t * 5 + p.f) * 2); g.globalAlpha = 1 - k; punto(q[0], q[1], p.t); });
    { const q = P(165, 17, 53); poner(LLAMA[0], q[0], q[1], 62 + 5 * Math.sin(t * 27), .85, 44); }
    g.restore(); g.restore();
    // ventilador del quemador
    const v = P(205, 13.8, 51); g.save(); g.clip(Z.planta); g.transform(CT, ST * SP, 0, CP, v[0], v[1]); g.globalAlpha = 1; g.fillStyle = "#15191d"; punto(0, 0, 32); g.rotate(-t * 9); g.fillStyle = "#cfd6dc"; for (let i = 0; i < 5; i++) { g.rotate(PI2 / 5); g.beginPath(); g.moveTo(0, -5); g.quadraticCurveTo(13, -15, 8, -28); g.lineTo(-4, -28); g.quadraticCurveTo(3, -14, -4, -4); g.closePath(); g.fill(); } g.fillStyle = "#e23b32"; punto(0, 0, 7); g.restore();
  };

  // tubería con visor: canal oscuro, contenido en movimiento y reflejo de vidrio
  const visor = (c, ancho, color) => { g.lineCap = "round"; g.lineJoin = "round"; g.globalAlpha = luzParte; g.strokeStyle = "#4a4744"; g.lineWidth = ancho + 7; g.stroke(c.linea); g.strokeStyle = "#f7f5f2"; g.lineWidth = ancho + 3; g.stroke(c.linea); g.strokeStyle = color; g.lineWidth = ancho; g.stroke(c.linea); };
  const corriente = (c, ancho, color, claro, vel) => {
    visor(c, ancho, color); g.strokeStyle = claro;
    [[.5, 46, 40, 1], [.28, 22, 58, 1.35], [.14, 70, 34, .8]].forEach(([w, a, b, v], i) => { g.globalAlpha = (.34 + i * .08) * luzParte; g.lineWidth = ancho * w; g.setLineDash([a, b]); g.lineDashOffset = -t * vel * v - i * 31; g.stroke(c.linea); });
    g.setLineDash([]); g.globalAlpha = .5 * luzParte; g.strokeStyle = "#fff"; g.lineWidth = ancho * .13; g.stroke(c.brillo);
  };
  const conVapor = (c, ancho, ps, tono) => {
    visor(c, ancho, tono); g.save(); g.clip(c.banda);
    ps.forEach((p) => { const k = ciclo(p), q = c.en(k * c.total), r = ancho * .5; poner(VAPOR[p.n], q[0] + q[2] * r * p.e, q[1] + q[3] * r * p.e, r * (1.7 + .25 * Math.sin(t * 2 + p.f)), .9); });
    g.restore(); g.globalAlpha = .45 * luzParte; g.strokeStyle = "#fff"; g.lineWidth = ancho * .08; g.stroke(c.brillo);
  };

  const detalles = () => {
    const parte = (n, dibujar) => { luzParte = suave(ver[n]); if (luzParte > .01) dibujar(); luzParte = 1; };
    parte("entrada", () => corriente(T.entrada, 30, "#6b4822", "#d9ad6c", 150));
    parte("agua", () => corriente(T.agua, 19, C.tubo, "#d8e6c8", 170));
    parte("tomas", () => { conVapor(T.tomaB, 27, enTubo.tomaB, "#3b4753"); conVapor(T.tomaA, 27, enTubo.tomaA, "#3b4753"); });
    parte("ducto", () => conVapor(T.ducto, 66, enTubo.ducto, "#36424e"));
    // medidor de nivel
    const a = P(18, -9.5, 77), b = P(18, -9.5, 96 + onda(18) * .7); g.lineCap = "round"; g.globalAlpha = 1; g.strokeStyle = "#35a39d"; g.lineWidth = 9; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke();
    // tablero: pantalla y luces
    const o = P(-128, 137.3, 111.5); g.save(); g.transform(CT, ST * SP, 0, CP, o[0], o[1]); g.strokeStyle = "#fff"; g.lineWidth = 3; g.lineJoin = "round"; g.beginPath();
    for (let i = 0; i <= 44; i++) { const f = ((i / 44 * 2 - t * .6) % 1 + 1) % 1, y = f > .4 && f < .47 ? -17 * (f - .4) / .07 : f >= .47 && f < .55 ? -17 + 28 * (f - .47) / .08 : f >= .55 && f < .6 ? 11 - 11 * (f - .55) / .05 : 0; g.lineTo(-2 + i * 2, y); } g.stroke(); g.restore();
    [[-118, 128, [40, 225, 180], 0], [-128, 95, [60, 230, 110], 1.4]].forEach(([x, z, c, f], i) => { const q = P(x, 137, z); g.globalCompositeOperation = "lighter"; poner(BRILLOS[i], q[0], q[1], 34, .45 + .4 * Math.sin(t * 3 + f)); g.globalCompositeOperation = "source-over"; });
  };
  const BRILLOS = [luz(40, 225, 180), luz(60, 230, 110)];

  const exterior = () => {
    celajes.forEach((n) => { const x = -300 + ((n.k + t * .0035) % 1) * 3000; poner(VAPOR[n.n], x, n.y, n.t * 1.7, .8, n.t * .5); poner(VAPOR[(n.n + 1) % 4], x + n.t, n.y + 14, n.t * 1.2, .7, n.t * .36); });
    // destellos sobre el mar, solo por encima de la baranda
    g.strokeStyle = "#fff"; g.lineCap = "round"; destellos.forEach((d) => { const y = -700 + d.h * (70 + (d.x - 150) * .085), w = 9 + d.h * 22; g.globalAlpha = lim(Math.sin(t * d.v + d.f), 0, 1) * .75; g.lineWidth = 1.6 + d.h * 1.6; g.beginPath(); g.moveTo(d.x - w, y); g.quadraticCurveTo(d.x, y - 3 - d.h * 4, d.x + w, y); g.stroke(); });
    gaviotas.forEach((b) => { const k = (b.k + t * b.v) % 1, x = -100 + k * 2600, y = b.y + Math.sin(t * .8 + b.f) * 26, al = Math.sin(t * 5 + b.f) * (.45 + .55 * Math.max(0, Math.sin(t * .7 + b.f))) * b.t * .6; g.globalAlpha = .95; g.strokeStyle = "#f8fbfd"; g.lineWidth = 5; for (const _ of [0, 1]) { g.beginPath(); g.moveTo(x - b.t * 1.7, y - al); g.quadraticCurveTo(x - b.t * .7, y - al * .9 - 8, x, y); g.quadraticCurveTo(x + b.t * .7, y - al * .9 - 8, x + b.t * 1.7, y - al); g.stroke(); g.strokeStyle = "#4b5d6b"; g.lineWidth = 2; } });
    luzParte = suave(ver.ducto); if (luzParte > .01) {
      conVapor(T.cano, 66, enTubo.cano, "#36424e");
      // el vapor sale por la boca del caño y el viento lo abre
      const o = P(60, 47, 470);
      pluma.forEach((p) => { const k = ciclo(p), s = Math.pow(k, .8), x = o[0] + 980 * k * k + p.e * (16 + 120 * k) + Math.sin(t * .9 + p.f + k * 5) * 26 * k, y = o[1] - 175 * s + p.e * 34 * k * Math.cos(p.f); poner(VAPOR[p.n], x, y, (36 + 190 * k) * p.t, Math.min(1, k * 14) * Math.pow(1 - k, .9)); });
    } luzParte = 1;
  };

  // --- Nombres: [texto, punto, posición del cartel, 1 o posición propia en celular] ---
  const NOMBRES = [
    [["Aguas negras", P(-215, 42, 158), [150, 215], 1], ["Estanque triturador", P(-178, 0, 102), [330, 330], 0], ["Aspas", P(-155, 0, 41), [250, 850], 1], ["Bomba", P(-56, 12, 14), [985, 850], [560, 860]], ["Válvula", P(-12, -18, 62), [905, 585], 0]],
    [["Quemador", P(208, 20, 62), [2090, 950], [2090, 330]], ["Fuego dentro del cilindro", P(120, 17, 52), [1520, 1035], 1], ["Agua", P(44, 0, 60), [1060, 950], 0]],
    [["Vapor", P(98, 34, 104), [1170, 350], [1200, 400]], ["Agua hirviendo", P(96, 0, 74), [1240, 915], [1290, 1000]], ["Lodos", P(158, 0, 34), [1760, 930], [1700, 1020]]],
    [["Tomas de vapor", P(166, 47, 150), [2060, 250], [1880, 400]], ["Gases del quemador", P(60, 38, 100), [1090, 330], 0], ["Ducto principal", P(60, 47, 190), [1080, 90], [1200, 60]]],
    [["Caño de salida", P(60, 47, 395), [1000, -870], 1], ["Vapor al aire libre", [1640, -1265], [1900, -1010], [1800, -1010]], ["Cubierta del pontón", P(-60, 112, 276), [420, -300], [720, -270]]]
  ];
  const nombres = (grupo, a) => {
    if (a <= .01) return;
    const peq = chica.matches, k = vista[2] / lienzo.clientWidth, alto = lienzo.clientHeight * k, tam = (peq ? 12 : 14) * k, h = (peq ? 25 : 31) * k;
    g.font = `700 ${tam}px Montserrat, sans-serif`; g.textBaseline = "middle"; g.textAlign = "center"; g.lineCap = "round";
    NOMBRES[grupo].forEach(([texto, p, c, movil]) => {
      if (peq && !movil) return;
      if (peq && movil.length) c = movil;
      const w = g.measureText(texto).width + (peq ? 16 : 24) * k, m = 8 * k, cx = lim(c[0], vista[0] + w / 2 + m, vista[0] + vista[2] - w / 2 - m), cy = lim(c[1], vista[1] + h / 2 + m, vista[1] + alto - h / 2 - m), r = 8 * k;
      g.globalAlpha = a; g.strokeStyle = "#0f172a"; g.lineWidth = 3.4 * k; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(cx, cy); g.stroke(); g.strokeStyle = "#fff"; g.lineWidth = 1.7 * k; g.stroke();
      g.fillStyle = "#fff"; punto(p[0], p[1], 7 * k); g.fillStyle = "#2563eb"; punto(p[0], p[1], 4.6 * k); g.globalAlpha = a * .5 * (1 - (t * .8) % 1); g.strokeStyle = "#2563eb"; g.beginPath(); g.arc(p[0], p[1], (6 + ((t * .8) % 1) * 12) * k, 0, PI2); g.stroke();
      const caja = (d) => { g.beginPath(); g.moveTo(cx - w / 2 + r, cy - h / 2 + d); g.arcTo(cx + w / 2, cy - h / 2 + d, cx + w / 2, cy + h / 2 + d, r); g.arcTo(cx + w / 2, cy + h / 2 + d, cx - w / 2, cy + h / 2 + d, r); g.arcTo(cx - w / 2, cy + h / 2 + d, cx - w / 2, cy - h / 2 + d, r); g.arcTo(cx - w / 2, cy - h / 2 + d, cx + w / 2, cy - h / 2 + d, r); g.closePath(); g.fill(); };
      g.globalAlpha = a * .22; g.fillStyle = "#0f172a"; caja(2.5 * k); g.globalAlpha = a; g.fillStyle = "#fff"; caja(0); g.fillStyle = "#0f172a"; g.fillText(texto, cx, cy + k);
    });
  };

  // --- Control ---
  let fase = 0, pasado = 0, antes = 0, visible = false, pausado = reducido, vista, desde = null, inicio = 0;
  const suave = (x) => x * x * (3 - 2 * x), acercar = (x) => x < .5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2;
  const ver = { tanque: 1, planta: 0, entrada: 1, agua: 1, tomas: 0, ducto: 0 };
  const SUBE = 3000, LLEGA = 7400;                                // momento en que la cámara sube con el vapor y llega afuera
  const subida = () => fase < 3 ? 0 : reducido ? 1 : suave(lim((pasado - SUBE) / (LLEGA - SUBE), 0, 1));
  const destino = () => {
    const c = CAMARA[chica.matches ? "chica" : "ancha"], v = c[fase];
    // en el último paso sube siguiendo el caño y recién arriba se abre la vista
    if (fase === 3) { const s = subida(), z = c[4], e = s * s, w = mezcla(v[2], z[2], e), alto = lienzo.clientHeight / lienzo.clientWidth || .5, eje = P(60, 47, 0)[0], fx = mezcla((eje - v[0]) / v[2], (eje - z[0]) / z[2], e); return [eje - fx * w, mezcla(v[1] + v[2] * alto, z[1] + z[2] * alto, s) - w * alto, w]; }
    // en los demás, un acercamiento muy leve mientras dura el paso
    const m = reducido ? 0 : lim(pasado / DURACION[fase], 0, 1) * .035, alto = lienzo.clientHeight / lienzo.clientWidth || .5; return [v[0] + v[2] * m / 2, v[1] + v[2] * alto * m / 2, v[2] * (1 - m)];
  };
  const tapas = {}; [["tanque", 149, 362], ["planta", 1015, 377]].forEach(([n, x, y]) => { const img = new Image(); img.src = `images/planta/tapa-${n}.webp`; tapas[n] = { img, x, y }; });
  const tapar = (n) => { const c = tapas[n], v = 1 - suave(ver[n]); if (v > .005 && c.img.complete && c.img.naturalWidth) { g.globalAlpha = v; g.drawImage(c.img, c.x, c.y); } };
  const pintar = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.75), cw = lienzo.clientWidth, w = Math.round(cw * dpr), h = Math.round(lienzo.clientHeight * dpr);
    if (!w || !foto.complete || !foto.naturalWidth) return false;
    if (lienzo.width !== w || lienzo.height !== h) { lienzo.width = w; lienzo.height = h; }
    const e = cw / vista[2]; foto.style.transform = `translate3d(${-vista[0] * e}px, ${(-CIELO - vista[1]) * e}px, 0) scale(${e})`;
    const k = w / vista[2], fondo = vista[1] + vista[2] * h / w; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.clearRect(0, 0, w, h); g.setTransform(k, 0, 0, k, -vista[0] * k, -vista[1] * k);
    // solo se dibuja lo que está a la vista: así se mantiene fluida
    if (vista[1] < -250) exterior();
    if (fondo > 20) {
      ventana();
      if (vista[0] < 640) { if (ver.tanque > .01) estanque(); tapar("tanque"); }
      if (fondo > 380) { if (ver.planta > .01) planta(); tapar("planta"); }
    }
    if (fondo > -190) detalles();
    if (reducido) nombres(fase === 3 ? 4 : fase, 1);
    else if (fase < 3) nombres(fase, lim((pasado - 1100) / 450, 0, 1) * lim((DURACION[fase] - pasado) / 300, 0, 1));
    else { nombres(3, lim((pasado - 1100) / 400, 0, 1) * lim((SUBE - pasado) / 300, 0, 1)); nombres(4, lim((pasado - LLEGA) / 450, 0, 1) * lim((DURACION[3] - pasado) / 300, 0, 1)); }
    g.globalAlpha = 1; return true;
  };
  const barras = () => pasos.forEach((p, i) => { p.querySelector(".pr-barra span").style.transform = `scaleX(${i < fase ? 1 : i > fase ? 0 : reducido ? 1 : Math.min(pasado / DURACION[i], 1)})`; });
  const boton = () => { pausa.textContent = pausado ? "Reproducir" : "Pausar"; };
  const quieta = () => { for (const n in ver) ver[n] = ABIERTO[fase][n] || 0; vista = destino(); t = 5; if (!pintar()) foto.addEventListener("load", quieta, { once: true }); };
  const ir = (n) => {
    desde = vista; inicio = performance.now(); fase = n; pasado = 0; root.dataset.fase = n;
    pasos.forEach((p, i) => i === n ? p.setAttribute("aria-current", "step") : p.removeAttribute("aria-current"));
    leyendas.forEach((l, i) => { l.hidden = i !== n; });
    if (reducido) quieta(); barras();
  };
  const cuadro = (ahora) => {
    if (!visible) return;
    const dt = Math.min(ahora - antes, 100); antes = ahora;
    const meta = destino();
    if (desde) { const x = lim((ahora - inicio) / 1700, 0, 1), e = acercar(x); vista = desde.map((n, i) => mezcla(n, meta[i], e)); if (x === 1) desde = null; } else vista = meta;
    for (const n in ver) { const m = ABIERTO[fase][n] || 0; ver[n] += lim(m - ver[n], -dt / 1100, dt / 1100); }
    if (!pausado) t += dt / 1000;
    if (pintar() && !pausado) { pasado += dt; if (pasado >= DURACION[fase]) ir((fase + 1) % 4); else barras(); }
    requestAnimationFrame(cuadro);
  };
  vista = destino(); boton(); barras();
  if (reducido) { pausa.hidden = true; quieta(); Object.values(tapas).forEach((c) => c.img.addEventListener("load", quieta)); window.addEventListener("resize", quieta); }
  chica.addEventListener("change", () => { desde = null; if (reducido) quieta(); });
  pasos.forEach((p) => p.addEventListener("click", () => { if (!reducido) { pausado = false; boton(); } ir(+p.dataset.ir); }));
  pausa.addEventListener("click", () => { pausado = !pausado; boton(); });
  if (!reducido) new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !visible) { visible = true; antes = performance.now(); requestAnimationFrame(cuadro); } else if (!e.isIntersecting) visible = false;
  }, { threshold: 0.15 }).observe(root);
})();
