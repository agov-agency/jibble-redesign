import * as maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import workerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?url";
import { BASEMAP_STYLE, restyle } from "../shared/basemap.js";

// The build does not emit the worker next to the MapLibre chunk, so point MapLibre at it explicitly.
maplibregl.setWorkerUrl(workerUrl);

const host = document.getElementById("map");
if (host) {
  const map = new maplibregl.Map({
    container: host, style: BASEMAP_STYLE, center: [-73.97, 40.72], zoom: 10, minZoom: 1.5, maxZoom: 18,
    attributionControl: { compact: true }, dragRotate: false, pitchWithRotate: false, touchPitch: false,
  });
  map.touchZoomRotate.disableRotation();
  map.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-right");

  let markers = [], ready = false, userMoved = false;
  const render = () => {
    if (!ready) return;
    const pins = window.__mapPins || [];
    const openId = markers.find(m => m.getPopup().isOpen())?.pinId;
    markers.forEach(m => m.remove()); markers = [];
    pins.forEach(p => {
      const btn = document.createElement("button");
      // Circle with the number of people clocked in; grey when nobody is. Name label to its right.
      btn.type = "button"; btn.className = "map__pin"; btn.dataset.tone = p.counts[0] ? "in" : "out"; btn.setAttribute("aria-label", p.label);
      btn.innerHTML = `<span class="map__count" aria-hidden="true">${p.counts[0]}</span><span class="map__name"></span>`; btn.lastChild.textContent = p.name;
      const popup = new maplibregl.Popup({ className: "map__popup", offset: 22, maxWidth: "260px" }).setHTML(p.popup);
      popup.on("open", () => requestAnimationFrame(() => {
        const el = popup.getElement(); if (!el) return;
        const r = el.getBoundingClientRect(), h = host.getBoundingClientRect(), pad = 12;
        const dx = r.left < h.left + pad ? r.left - h.left - pad : r.right > h.right - pad ? r.right - h.right + pad : 0;
        const dy = r.top < h.top + pad ? r.top - h.top - pad : r.bottom > h.bottom - pad ? r.bottom - h.bottom + pad : 0;
        if (dx || dy) map.panBy([dx, dy], { duration: 250 });
      }));
      const m = new maplibregl.Marker({ element: btn, subpixelPositioning: true }) // centred on its point; no whole-pixel snapping while zooming
        .setLngLat([p.lng, p.lat])
        .setPopup(popup)
        .addTo(map);
      m.pinId = p.id; markers.push(m);
      if (p.id === openId) m.togglePopup();
    });
    if (!userMoved) fit();
  };
  // Show every location, labels included: a pin is centred on its point and its name label sticks out to the right.
  // Refit on resize until the person pans or zooms themselves.
  const fit = () => {
    const pins = window.__mapPins || [];
    if (!ready || !pins.length || !host.clientWidth) return;
    const els = markers.map(m => m.getElement());
    const half = Math.max(0, ...els.map(e => e.offsetHeight)) / 2;
    const label = Math.max(0, ...els.map(e => e.querySelector(".map__name")?.offsetWidth ?? 0));
    const edge = 16, w = host.clientWidth, h = host.clientHeight;
    const ctrl = 48; // zoom buttons: 32px wide plus their 10px inset and a little air
    const pad = { top: half + edge, bottom: half + edge, left: half + edge, right: half + label + edge + ctrl };
    if (pad.left + pad.right >= w - 40) pad.left = pad.right = Math.max(edge, (w - 40) / 2);
    if (pad.top + pad.bottom >= h - 40) pad.top = Math.max(edge, h - 40 - pad.bottom);
    const b = new maplibregl.LngLatBounds();
    pins.forEach(p => b.extend([p.lng, p.lat]));
    map.fitBounds(b, { padding: pad, maxZoom: 12, duration: 0 });
  };
  map.on("movestart", e => { if (e.originalEvent) userMoved = true; });
  map.on("load", () => { restyle(map); ready = true; render(); });
  window.addEventListener("jb-map-pins", render);
  new ResizeObserver(() => { map.resize(); if (!userMoved) fit(); }).observe(host);
}
