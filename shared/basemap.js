/* Shared basemap for every MapLibre map (Dashboard Locations widget, Live locations).
   Soft "interface map" look: warm off-white land, pale blue water, light green parks, white roads. */
export const BASEMAP_STYLE = "https://tiles.openfreemap.org/styles/liberty";

const C = { land: "#f5f3ee", water: "#aad8ee", park: "#d3e9bd", wood: "#dcebc8", road: "#ffffff", casing: "#e1ddd3", label: "#6f6f6f", halo: "#f5f3ee" }; /* ds-allow: basemap palette for MapLibre tiles, not UI chrome */

export function restyle(map) {
  for (const l of map.getStyle().layers) {
    const id = l.id, set = (k, v) => map.setPaintProperty(id, k, v);
    try {
      if (id === "natural_earth" || id === "building-3d" || id.startsWith("poi") || id === "airport") map.setLayoutProperty(id, "visibility", "none");
      else if (id === "background") set("background-color", C.land);
      else if (id === "water") set("fill-color", C.water);
      else if (id.startsWith("waterway")) set("line-color", C.water);
      else if (id === "park" || id === "landcover_grass" || id === "landuse_pitch") set("fill-color", C.park);
      else if (id === "landcover_wood") set("fill-color", C.wood);
      else if (id === "park_outline" || id.startsWith("boundary")) map.setLayoutProperty(id, "visibility", "none");
      else if (id.startsWith("landuse_") || id.startsWith("landcover_") || id === "aeroway_fill") set("fill-color", C.land);
      else if (id === "building") set("fill-color", "#ebe8e0"); /* ds-allow: basemap palette for MapLibre tiles, not UI chrome */
      else if (l.type === "line" && /casing/.test(id)) set("line-color", C.casing);
      else if (l.type === "line" && /^(road|bridge|tunnel)_(motorway|trunk|secondary|minor|link|street|service|path)/.test(id)) set("line-color", C.road);
      else if (l.type === "line" && /rail|aeroway/.test(id)) set("line-color", "#e6e3da"); /* ds-allow: basemap palette for MapLibre tiles, not UI chrome */
      else if (l.type === "symbol") { set("text-color", C.label); set("text-halo-color", C.halo); set("text-halo-width", 1.5); }
    } catch { /* layer has no such property */ }
  }
  map.setPaintProperty("water_name_point_label", "text-color", "#5f9bb8"); /* ds-allow: basemap palette for MapLibre tiles, not UI chrome */
}
