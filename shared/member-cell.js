/* Member cell: 48px initials avatar + name + position, the first column of every member table
   (Timesheets, Time off requests). One markup, styled by .mem in shared/components.css.
   JibbleMember.cell(m, { me, href }) → HTML; with href it renders a link, otherwise a plain block. */
(() => {
  "use strict";
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const initials = n => { const w = n.split(" ").filter(x => !x.endsWith(".")); return (w[0][0] + (w.length > 1 ? w[w.length - 1][0] : "")).toUpperCase(); };
  const avatar = (m, size = 48, me = false) => `<span class="avatar avatar--${size}${me ? " avatar--me" : ""}" aria-hidden="true">${window.JibbleAvatars.img(m.name, size)}</span>`;
  const cell = (m, { me = false, href = "" } = {}) => {
    const inner = `${avatar(m, 48, me)}<span class="mem__text"><span class="mem__name">${esc(m.name)}</span><span class="mem__role">${esc(m.pos)}</span></span>`;
    return href ? `<a class="mem" href="${esc(href)}">${inner}</a>` : `<div class="mem">${inner}</div>`;
  };
  window.JibbleMember = { cell, avatar, initials };
})();
