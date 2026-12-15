/* Number field with the design-system chevrons (shared): the native spinner is hidden and two 16x12 step buttons
   (i-step-up / i-step-down, the table sort chevrons) sit inside the right edge. Styles: .num-field in shared/components.css.
   Use it for every number input.
     JibbleNum.html(attrs, label)  → markup for a new field, e.g. JibbleNum.html('min="0" step="0.5" data-a value="8"', "Hours")
     JibbleNum.enhance(input)      → wraps an existing <input type="number"> in place
   Clicking a chevron calls stepUp/stepDown (so min, max and step apply), fires "input" and keeps focus in the field.
   The chevrons are aria-hidden and out of the tab order; the keyboard uses the input's own Arrow Up/Down. */
(() => {
  "use strict";
  const icon = id => `<svg class="i" aria-hidden="true"><use href="#i-${id}"/></svg>`;
  const steps = `<span class="num-step" aria-hidden="true"><button type="button" tabindex="-1" data-num-step="1">${icon("step-up")}</button><button type="button" tabindex="-1" data-num-step="-1">${icon("step-down")}</button></span>`;
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  function html(attrs, label) {
    return `<span class="num-field"><input type="number" ${attrs}${label ? ` aria-label="${esc(label)}"` : ""}>${steps}</span>`;
  }
  function enhance(input) {
    if (input.parentElement?.classList.contains("num-field")) return input;
    const wrap = document.createElement("span");
    wrap.className = "num-field";
    input.replaceWith(wrap);
    wrap.append(input);
    wrap.insertAdjacentHTML("beforeend", steps);
    return input;
  }
  // Keep focus in the input when a chevron is pressed, then step on click.
  document.addEventListener("mousedown", e => { if (e.target.closest("[data-num-step]")) e.preventDefault(); });
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-num-step]"); if (!b) return;
    const input = b.closest(".num-field")?.querySelector("input"); if (!input || input.disabled || input.readOnly) return;
    if (input.value === "") input.value = input.min && +input.min > 0 ? input.min : 0;
    else +b.dataset.numStep > 0 ? input.stepUp() : input.stepDown();
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.focus();
  });
  window.JibbleNum = { html, enhance };
})();
