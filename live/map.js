/* Live locations map (Figma 2285:77934). Each location shows its geofence and, zoomed out, a dark pin with the
   number of members there; zoomed in, those members get their own avatar pins inside the geofence. Members away
   from every location always have their own pin. State lives in live/live.js (window.JibbleLive). No routes. */
import * as maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import workerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?url";
import { BASEMAP_STYLE, restyle } from "../shared/basemap.js";

// The build does not emit the worker next to the MapLibre chunk, so point MapLibre at it explicitly.
maplibregl.setWorkerUrl(workerUrl);

const L = window.JibbleLive;
const host = document.getElementById("liveMap");
if (L && host) {
  const { LOCATIONS, members, state } = L;
  const SPLIT = 15;          // from this zoom up, members at a location get their own pins
  const MEMBER_ZOOM = 16.5;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const ms = d => (reduce ? 0 : d);
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const initials = n => { const w = n.split(" ").filter(x => !x.endsWith(".")); return (w[0][0] + (w.length > 1 ? w[w.length - 1][0] : "")).toUpperCase(); };

  // ---------- Geometry ----------
  const M_PER_DEG = 111320;
  const offset = ([lng, lat], d, a) => [lng + (d * Math.sin(a)) / (M_PER_DEG * Math.cos((lat * Math.PI) / 180)), lat + (d * Math.cos(a)) / M_PER_DEG];
  const circle = (c, r) => { const pts = []; for (let i = 0; i <= 64; i++) pts.push(offset(c, r, (i / 64) * 2 * Math.PI)); return pts; };
  const hash = s => { let h = 2166136261; for (const ch of s) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return (h >>> 0) / 4294967295; };
  const locOf = id => LOCATIONS.find(l => l.id === id);
  // Where each member is: their own position when away, otherwise a stable spot inside the location's geofence.
  const posOf = m => {
    if (m.pos) return m.pos;
    const l = locOf(m.loc), a = hash(m.id + "a") * 2 * Math.PI, d = l.r * (0.15 + 0.55 * hash(m.id + "d"));
    return offset([l.lng, l.lat], d, a);
  };
  const onMap = m => m.status !== "out"; // clocked-out members have no live location

  // ---------- Map ----------
  const map = new maplibregl.Map({
    container: host, style: BASEMAP_STYLE, center: [-73.982, 40.711], zoom: 13.5, minZoom: 10, maxZoom: 18, // the city and its sites; no need to zoom out to the world
    attributionControl: { compact: true }, dragRotate: false, pitchWithRotate: false, touchPitch: false,
  });
  map.touchZoomRotate.disableRotation();

  const allBounds = () => {
    const b = new maplibregl.LngLatBounds();
    LOCATIONS.forEach(l => { b.extend(offset([l.lng, l.lat], l.r, 0)); b.extend(offset([l.lng, l.lat], l.r, Math.PI)); b.extend(offset([l.lng, l.lat], l.r, Math.PI / 2)); b.extend(offset([l.lng, l.lat], l.r, -Math.PI / 2)); });
    members.filter(m => m.pos && onMap(m)).forEach(m => b.extend(m.pos));
    return b;
  };
  const PAD = { top: 64, bottom: 72, left: 56, right: 56 }; // clear of the pins' height and the bottom controls
  const fitAll = (duration = 0) => map.fitBounds(allBounds(), { padding: PAD, maxZoom: 15, duration: ms(duration) });
  // A selected location's geofence fills most of the map, whatever its radius.
  const fitLocation = l => {
    const b = new maplibregl.LngLatBounds();
    circle([l.lng, l.lat], l.r).forEach(p => b.extend(p));
    map.fitBounds(b, { padding: PAD, maxZoom: 17, duration: ms(700), essential: true });
  };

  // ---------- Geofences ----------
  const fenceData = () => ({
    type: "FeatureCollection",
    features: LOCATIONS.map(l => ({ type: "Feature", properties: { id: l.id }, geometry: { type: "Polygon", coordinates: [circle([l.lng, l.lat], l.r)] } }))
      .concat(LOCATIONS.map(l => ({ type: "Feature", properties: { id: l.id, center: true }, geometry: { type: "Point", coordinates: [l.lng, l.lat] } }))),
  });
  const PRIMARY = getComputedStyle(document.documentElement).getPropertyValue("--primary").trim() || "#FC6300"; /* ds-allow: fallback for the brand token read into WebGL */
  const SURFACE = getComputedStyle(document.documentElement).getPropertyValue("--surface").trim() || "#fff"; /* ds-allow: fallback for the surface token read into WebGL */
  const FENCE_LAYERS = ["fence-fill", "fence-line", "fence-center"];
  const addFences = () => {
    map.addSource("fences", { type: "geojson", data: fenceData() });
    map.addLayer({ id: "fence-fill", type: "fill", source: "fences", filter: ["==", "$type", "Polygon"], paint: { "fill-color": PRIMARY, "fill-opacity": 0.1 } });
    map.addLayer({ id: "fence-line", type: "line", source: "fences", filter: ["==", "$type", "Polygon"], paint: { "line-color": PRIMARY, "line-width": 0.75 } });
    map.addLayer({ id: "fence-center", type: "circle", source: "fences", filter: ["==", "$type", "Point"], paint: { "circle-radius": 4.5, "circle-color": PRIMARY, "circle-stroke-color": SURFACE, "circle-stroke-width": 1 } });
    showFences(state.fences);
  };
  const showFences = on => FENCE_LAYERS.forEach(id => map.getLayer(id) && map.setLayoutProperty(id, "visibility", on ? "visible" : "none"));

  // ---------- Pins ----------
  const BALLOON = `<svg class="lpin__bg" viewBox="0 0 44 46.0011" aria-hidden="true"><path d="M21.34 45.48c.25.31.43.52.66.52s.41-.21.66-.52c.18-.21.39-.46.67-.71.88-.77 1.63-.95 2.45-1.09C36.13 41.89 44 32.86 44 22 44 9.85 34.15 0 22 0S0 9.85 0 22c0 10.86 7.87 19.89 18.22 21.68.82.14 1.57.32 2.45 1.09.28.25.49.5.67.71Z"/></svg>`;
  const wrap = html => { const el = document.createElement("div"); el.className = "lpin-wrap"; el.innerHTML = html; return el; };

  const countMarkers = LOCATIONS.map(l => {
    const el = wrap(`<button type="button" class="lpin lpin--count">${BALLOON}<span class="lpin__n" aria-hidden="true"></span></button>`);
    el.firstChild.addEventListener("click", e => { e.stopPropagation(); L.selectLocation(l.id, "map"); });
    const mk = new maplibregl.Marker({ element: el, anchor: "bottom", offset: [0, -2], subpixelPositioning: true }).setLngLat([l.lng, l.lat]).addTo(map); // the tip lands on the geofence centre dot
    return { l, el, mk };
  });

  const memberMarkers = members.filter(onMap).map(m => {
    const av = m.photo ? `<span class="lpin__av"><img src="${m.photo}" alt="" width="40" height="40"></span>` : `<span class="lpin__av avatar avatar--40">${esc(initials(m.name))}</span>`;
    const where = m.loc ? locOf(m.loc).name : "away from locations";
    const el = wrap(`<button type="button" class="lpin" data-status="${m.status}" aria-label="${esc(m.name)}, ${m.status === "break" ? "on a break" : "clocked in"}, ${esc(where)}">${BALLOON}${av}</button>`);
    el.firstChild.addEventListener("click", e => { e.stopPropagation(); L.selectMember(m.id, "map"); });
    const mk = new maplibregl.Marker({ element: el, anchor: "bottom", subpixelPositioning: true }).setLngLat(posOf(m)).addTo(map);
    return { m, el, btn: el.firstChild, mk };
  });

  // Counts, which pins show at this zoom, and the selected pin.
  const paint = () => {
    const split = map.getZoom() >= SPLIT;
    countMarkers.forEach(({ l, el }) => {
      const n = members.filter(m => m.loc === l.id && onMap(m)).length;
      const btn = el.firstChild;
      btn.querySelector(".lpin__n").textContent = n;
      btn.setAttribute("aria-label", `${l.name}: ${n} member${n === 1 ? "" : "s"} clocked in or on a break. Show this location`);
      btn.setAttribute("aria-pressed", state.loc === l.id);
      el.hidden = split || n === 0;
    });
    memberMarkers.forEach(({ m, el, btn }) => {
      const sel = state.sel === m.id;
      btn.classList.toggle("is-selected", sel);
      btn.classList.toggle("lpin--sm", !!m.loc && !sel);
      btn.setAttribute("aria-pressed", sel);
      el.hidden = !!m.loc && !split && !sel;
    });
  };

  // ---------- Controls ----------
  const zin = document.getElementById("zoomIn"), zout = document.getElementById("zoomOut");
  zin.addEventListener("click", () => map.zoomIn({ duration: ms(250) }));
  zout.addEventListener("click", () => map.zoomOut({ duration: ms(250) }));
  const paintZoom = () => { zin.disabled = map.getZoom() >= map.getMaxZoom() - 0.05; zout.disabled = map.getZoom() <= map.getMinZoom() + 0.05; };
  const sw = document.getElementById("fenceSwitch");
  sw.addEventListener("change", () => L.set({ fences: sw.checked }, "map"));

  // ---------- State changes ----------
  L.subscribe((s, patch, origin) => {
    if ("fences" in patch) { showFences(s.fences); sw.checked = s.fences; }
    if ("loc" in patch && origin) {
      const l = locOf(s.loc);
      if (l) fitLocation(l); else fitAll(600);
    }
    if ("sel" in patch && s.sel && origin === "board") {
      const m = members.find(x => x.id === s.sel);
      if (m && onMap(m)) map.flyTo({ center: posOf(m), zoom: Math.max(map.getZoom(), MEMBER_ZOOM), duration: ms(700), essential: true });
    }
    paint();
  });

  map.on("zoom", () => { paint(); paintZoom(); });
  map.on("zoomend", paintZoom);
  map.on("load", () => {
    restyle(map); addFences(); fitAll(); paint(); paintZoom();
    // The compact attribution opens on load; keep it collapsed to its (i) button so it never covers the zoom controls.
    host.querySelector(".maplibregl-ctrl-attrib")?.classList.remove("maplibregl-compact-show");
  });
  map.on("click", () => { if (state.sel) L.set({ sel: null }, "map"); });
  paint();
  new ResizeObserver(() => map.resize()).observe(host);
}
