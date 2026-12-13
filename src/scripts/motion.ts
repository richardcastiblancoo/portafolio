import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

// Respeta "reducir movimiento": el contenido queda visible sin animaciones
if (document.documentElement.classList.contains("motion")) {
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });

  heroReveal();
  splitTitles();
  scrollReveals();
  parallax();

  // Recalcula posiciones cuando cargan fuentes e imágenes
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
  addEventListener("load", () => ScrollTrigger.refresh());
}

/** Revelado estilo tráiler: "RC" crece hasta mostrar la escena y entra el contenido. */
function heroReveal() {
  const hero = document.querySelector<HTMLElement>(".hero");
  if (!hero) return;

  const content = hero.querySelectorAll(".kicker, .hero-text h1 .line, .subtitle, .cta-buttons, .portrait");
  gsap.set(".hero-content", { autoAlpha: 1 });

  // Entrada inicial de la palabra al cargar
  gsap.from(".mask-intro", { scale: 0.8, autoAlpha: 0, svgOrigin: "800 470", duration: 1.4, ease: "expo.out" });
  gsap.from(".intro-caption span, .scroll-hint", { y: 20, autoAlpha: 0, duration: 1, delay: 0.4, stagger: 0.1, ease: "power3.out" });

  const tl = gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: {
      trigger: hero,
      start: "top top",
      end: "+=140%",
      scrub: 1,
      pin: true,
      anticipatePin: 1,
    },
  });

  tl.to(".intro-caption, .scroll-hint", { autoAlpha: 0, duration: 0.15 }, 0)
    .fromTo(".scene", { scale: 1.35 }, { scale: 1, duration: 1 }, 0)
    .fromTo(".mask-text", { scale: 1 }, { scale: 28, svgOrigin: "800 470", duration: 1, ease: "power2.in" }, 0)
    .to(".mask-layer", { autoAlpha: 0, duration: 0.25 }, 0.75)
    .to(".flash", { autoAlpha: 0, duration: 0.35 }, 0.62)
    .from(content, { y: 60, autoAlpha: 0, stagger: 0.06, duration: 0.4, ease: "power3.out" }, 0.85);
}

/** Divide los títulos de sección en palabras que suben desde una máscara. */
function splitTitles() {
  document.querySelectorAll<HTMLElement>("[data-split]").forEach((el) => {
    const label = el.textContent?.trim() ?? "";
    el.setAttribute("aria-label", label);

    // Recorre nodos para mantener <em> y demás etiquetas internas
    const wrapWords = (node: Node) => {
      [...node.childNodes].forEach((child) => {
        if (child.nodeType === Node.TEXT_NODE) {
          const frag = document.createDocumentFragment();
          (child.textContent ?? "").split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) return frag.append(" ");
            const outer = document.createElement("span");
            outer.className = "split-word";
            outer.setAttribute("aria-hidden", "true");
            const inner = document.createElement("span");
            inner.textContent = part;
            outer.append(inner);
            frag.append(outer);
          });
          child.replaceWith(frag);
        } else {
          wrapWords(child);
        }
      });
    };
    wrapWords(el);

    gsap.from(el.querySelectorAll(".split-word > span"), {
      yPercent: 110,
      rotate: 4,
      duration: 1,
      ease: "expo.out",
      stagger: 0.07,
      scrollTrigger: { trigger: el, start: "top 85%" },
    });
  });
}

/** Aparición escalonada de tarjetas y bloques al hacer scroll. */
function scrollReveals() {
  ScrollTrigger.batch("[data-reveal]", {
    start: "top 88%",
    once: true,
    onEnter: (batch) =>
      gsap.to(batch, {
        opacity: 1,
        y: 0,
        duration: 0.9,
        ease: "power3.out",
        stagger: 0.1,
        overwrite: true,
        clearProps: "transform",
      }),
  });
}

/** Ligero parallax para elementos marcados con data-speed. */
function parallax() {
  gsap.utils.toArray<HTMLElement>("[data-speed]").forEach((el) => {
    const speed = parseFloat(el.dataset.speed ?? "0.2");
    gsap.to(el, {
      yPercent: -100 * speed,
      ease: "none",
      scrollTrigger: { trigger: el.parentElement ?? el, start: "top bottom", end: "bottom top", scrub: true },
    });
  });
}
