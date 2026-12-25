/* KaTeX math rendering for the encyclopedia (KaTeX 0.16.11, MIT, bundled
   locally under assets/katex/ — no CDN, fully offline).
   Renders \(...\), \[...\] and $$...$$ inside lesson prose. auto-render
   ignores <pre> and <code> by default, so bash/$ and code samples are safe.
   Graceful fallback: if KaTeX failed to load, or a formula fails to parse,
   the LaTeX source stays visible as plain text (throwOnError: false,
   errorColor: 'inherit'). Called on page load and after every soft
   navigation via window.ENC_KATEX_RENDER (see app.js ENC_SOFT_REINIT). */
(function () {
  /* A short symbol such as p_o inside a sentence must stay on the text line.
     Only long or tall formulas (fractions, sums...) keep their own block. */
  function inlineShort() {
    document.querySelectorAll("p .katex-display:not(.kx-in), li .katex-display:not(.kx-in), td .katex-display:not(.kx-in)").forEach(function (d) {
      var box = d.closest("p,li,td"), src = d.querySelector("annotation"), tex = src ? src.textContent.trim() : "";
      if (!tex || tex.length > 28 || /\\\\|\\begin|\\d?frac|\\sum|\\prod|\\int/.test(tex)) return;
      var rest = box.cloneNode(true);
      rest.querySelectorAll(".katex-display").forEach(function (x) { x.remove(); });
      if (rest.textContent.trim().length > 12) d.classList.add("kx-in");
    });
  }
  function render() {
    if (!window.renderMathInElement) return;
    try {
      window.renderMathInElement(document.body, {
        delimiters: [
          { left: "\\[", right: "\\]", display: true },
          { left: "\\(", right: "\\)", display: false },
          { left: "$$", right: "$$", display: true }
        ],
        throwOnError: false,
        errorColor: "inherit",
        strict: false,
        trust: false
      });
      inlineShort();
    } catch (e) { /* leave the LaTeX source visible */ }
  }
  window.ENC_KATEX_RENDER = render;
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", render);
  } else {
    render();
  }
})();
