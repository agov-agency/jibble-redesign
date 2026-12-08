/* Shared icon sprite: one source for every page. Loaded as the first element in <body>;
   icons are used as <svg class="i"><use href="#i-name"/></svg>. 20x20 grid, 1.5 stroke (set by svg.i in tokens.css).
   Add new icons here, never inline in a page. Browse them at /system/#/primitives/icons. */
(function () {
  var sprite = '<svg id="ds-icons" width="0" height="0" style="position:absolute" aria-hidden="true"><defs>' +
    '<symbol id="i-arrow-left" viewBox="0 0 20 20"><path d="M16 10H4M8.5 5.5 4 10l4.5 4.5"/></symbol>' +
    '<symbol id="i-arrow-right" viewBox="0 0 20 20"><path d="M4 10h12M11.5 5.5 16 10l-4.5 4.5"/></symbol>' +
    '<symbol id="i-browser" viewBox="0 0 20 20"><rect x="3" y="4" width="14" height="12" rx="1.5"/><path d="M3 7.5h14M5.5 5.8h.01M7.5 5.8h.01"/></symbol>' +
    '<symbol id="i-calendar" viewBox="0 0 20 20"><rect x="3.5" y="4.5" width="13" height="12" rx="1.5"/><path d="M3.5 8.5h13M7 3v3M13 3v3"/></symbol>' +
    '<symbol id="i-calendar-fill" viewBox="0 0 20 20"><rect x="3.5" y="4.5" width="13" height="12" rx="1.5" fill="currentColor"/><path d="M7 3v3M13 3v3"/><path d="M5.5 8.5h9" style="stroke:var(--surface)"/></symbol>' +
    '<symbol id="i-case" viewBox="0 0 20 20"><rect x="3" y="6.5" width="14" height="10" rx="1.5"/><path d="M7.5 6.5V5a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v1.5M3 10.5h14"/></symbol>' +
    '<symbol id="i-case-fill" viewBox="0 0 20 20"><rect x="3" y="6.5" width="14" height="10" rx="1.5" fill="currentColor"/><path d="M7.5 6.5V5a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v1.5"/><path d="M5 10.5h10" style="stroke:var(--surface)"/></symbol>' +
    '<symbol id="i-check" viewBox="0 0 20 20"><path d="m5 10.5 3 3 7-7"/></symbol>' +
    '<symbol id="i-chevron-down" viewBox="0 0 20 20"><path d="M6 8l4 4 4-4"/></symbol>' +
    '<symbol id="i-chevron-left" viewBox="0 0 20 20"><path d="M12 5l-5 5 5 5"/></symbol>' +
    '<symbol id="i-chevron-right" viewBox="0 0 20 20"><path d="M8 5l5 5-5 5"/></symbol>' +
    '<symbol id="i-chevron-up" viewBox="0 0 20 20"><path d="M6 12l4-4 4 4"/></symbol>' +
    '<symbol id="i-clock" viewBox="0 0 20 20"><circle cx="10" cy="10" r="7"/><path d="M10 6v4l2.5 2"/></symbol>' +
    '<symbol id="i-clock-fill" viewBox="0 0 20 20"><circle cx="10" cy="10" r="7" fill="currentColor"/><path d="M10 6.5v3.5l2.5 2" style="stroke:var(--surface)"/></symbol>' +
    '<symbol id="i-coffee" viewBox="0 0 20 20"><path d="M4 8h10v4a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4z"/><path d="M14 9h1a2 2 0 0 1 0 4h-1M7 3.5c0 1 1 1 1 2M10 3.5c0 1 1 1 1 2"/></symbol>' +
    '<symbol id="i-collapse" viewBox="0 0 16 16"><path fill="currentColor" stroke="none" fill-rule="evenodd" clip-rule="evenodd" d="M1.5 3C1.5 2.17155 2.17158 1.5 3 1.5H13C13.8284 1.5 14.5 2.17156 14.5 3V13C14.5 13.8284 13.8284 14.5 13 14.5H3C2.17157 14.5 1.5 13.8284 1.5 13V3ZM3 2.5C2.72385 2.5 2.5 2.72385 2.5 3V13C2.5 13.2761 2.72386 13.5 3 13.5H13C13.2762 13.5 13.5 13.2761 13.5 13V3C13.5 2.72384 13.2762 2.5 13 2.5H3ZM6.31311 7.64645L8.97978 4.97978L9.68689 5.68689L7.87377 7.5H12V8.5H7.87377L9.68689 10.3131L8.97978 11.0202L6.31311 8.35355C6.21935 8.25979 6.16667 8.13261 6.16667 8C6.16667 7.86739 6.21935 7.74022 6.31311 7.64645ZM5.16667 5.33333V10.6667H4.16667V5.33333H5.16667Z"/></symbol>' +
    '<symbol id="i-dashboard" viewBox="0 0 20 20"><rect x="3" y="3" width="5.5" height="5.5" rx="1"/><rect x="11.5" y="3" width="5.5" height="5.5" rx="1"/><rect x="3" y="11.5" width="5.5" height="5.5" rx="1"/><rect x="11.5" y="11.5" width="5.5" height="5.5" rx="1"/></symbol>' +
    '<symbol id="i-dashboard-fill" viewBox="0 0 20 20" fill="currentColor"><rect x="3" y="3" width="5.5" height="5.5" rx="1"/><rect x="11.5" y="3" width="5.5" height="5.5" rx="1"/><rect x="3" y="11.5" width="5.5" height="5.5" rx="1"/><rect x="11.5" y="11.5" width="5.5" height="5.5" rx="1"/></symbol>' +
    '<symbol id="i-dots" viewBox="0 0 20 20"><circle cx="5" cy="10" r=".9" fill="currentColor"/><circle cx="10" cy="10" r=".9" fill="currentColor"/><circle cx="15" cy="10" r=".9" fill="currentColor"/></symbol>' +
    '<symbol id="i-download" viewBox="0 0 20 20"><path d="M10 3.5v9M6.5 9 10 12.5 13.5 9M4 15.5h12"/></symbol>' +
    '<symbol id="i-download-fill" viewBox="0 0 20 20"><path d="M10 3.5v5.5"/><path d="M6.5 9h7L10 12.8z" fill="currentColor"/><path d="M4 15.5h12"/></symbol>' +
    '<symbol id="i-eye" viewBox="0 0 20 20"><path d="M2.5 10s2.7-5 7.5-5 7.5 5 7.5 5-2.7 5-7.5 5-7.5-5-7.5-5z"/><circle cx="10" cy="10" r="2.25"/></symbol>' +
    '<symbol id="i-eye-off" viewBox="0 0 20 20"><path d="M8 5.3A7.6 7.6 0 0 1 10 5c4.8 0 7.5 5 7.5 5a12.6 12.6 0 0 1-2.1 2.7M12 14.7a7.6 7.6 0 0 1-2 .3c-4.8 0-7.5-5-7.5-5a12.6 12.6 0 0 1 2.1-2.7M3.5 3.5l13 13"/></symbol>' +
    '<symbol id="i-face" viewBox="0 0 20 20"><path d="M3.5 7V5a1.5 1.5 0 0 1 1.5-1.5h2M13 3.5h2A1.5 1.5 0 0 1 16.5 5v2M16.5 13v2a1.5 1.5 0 0 1-1.5 1.5h-2M7 16.5H5A1.5 1.5 0 0 1 3.5 15v-2"/><path d="M7.5 8.5v.5M12.5 8.5v.5M7.8 12.3c1.3 1 3.1 1 4.4 0"/></symbol>' +
    '<symbol id="i-flag" viewBox="0 0 20 20"><path d="M5 17V3.5M5 4h9l-2 3.5 2 3.5H5"/></symbol>' +
    '<symbol id="i-globe" viewBox="0 0 20 20"><circle cx="10" cy="10" r="7"/><path d="M3 10h14M10 3c2 2.2 2.8 4.5 2.8 7s-.8 4.8-2.8 7c-2-2.2-2.8-4.5-2.8-7S8 5.2 10 3z"/></symbol>' +
    '<symbol id="i-hand" viewBox="0 0 20 20"><path d="M7 10V4.8a1.2 1.2 0 0 1 2.4 0V9M9.4 9V3.7a1.2 1.2 0 0 1 2.4 0V9M11.8 9V4.8a1.2 1.2 0 0 1 2.4 0V12a5 5 0 0 1-5 5h-.5a4.6 4.6 0 0 1-3.9-2.2L3.6 12a1.2 1.2 0 0 1 2-1.3L7 12.5"/></symbol>' +
    '<symbol id="i-history" viewBox="0 0 20 20"><path d="M3.5 10a6.5 6.5 0 1 0 2-4.7L3.5 7.2"/><path d="M3.5 4v3.2h3.2M10 7v3.2l2.2 1.4"/></symbol>' +
    '<symbol id="i-image" viewBox="0 0 20 20"><rect x="3" y="4" width="14" height="12" rx="1.5"/><circle cx="7.5" cy="8" r="1.3"/><path d="M3.5 14l4-3.5 3 2.5 2.5-2 3.5 3"/></symbol>' +
    '<symbol id="i-info" viewBox="0 0 20 20"><circle cx="10" cy="10" r="7"/><path d="M10 9v4.5M10 6.5v.01"/></symbol>' +
    '<symbol id="i-invoice" viewBox="0 0 20 20"><path d="M5 3h7l3 3v11H5z"/><path d="M12 3v3h3M8 10h4M8 13h2.5"/></symbol>' +
    '<symbol id="i-invoice-fill" viewBox="0 0 20 20"><path d="M5 3h7l3 3v11H5z" fill="currentColor"/><path d="M12.2 4.2V6h1.8M8 10h4M8 13h2.5" style="stroke:var(--surface)"/></symbol>' +
    '<symbol id="i-kiosk" viewBox="0 0 20 20"><rect x="4" y="3" width="12" height="10" rx="1.5"/><path d="M10 13v4M7 17h6"/></symbol>' +
    '<symbol id="i-login" viewBox="0 0 20 20"><path d="M11 4h4a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1h-4"/><path d="M3.5 10H12M8.5 6.5 12 10l-3.5 3.5"/></symbol>' +
    '<symbol id="i-logout" viewBox="0 0 20 20"><path d="M9 4H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h4"/><path d="M8 10h8.5M13 6.5l3.5 3.5-3.5 3.5"/></symbol>' +
    '<symbol id="i-member-board" viewBox="0 0 16 16"><path fill="currentColor" stroke="none" fill-rule="evenodd" clip-rule="evenodd" d="M8 1.83333C6.80338 1.83333 5.83333 2.80338 5.83333 4C5.83333 5.19662 6.80338 6.16667 8 6.16667C9.19662 6.16667 10.1667 5.19662 10.1667 4C10.1667 2.80338 9.19662 1.83333 8 1.83333ZM4.83333 4C4.83333 2.2511 6.2511 0.833333 8 0.833333C9.7489 0.833333 11.1667 2.2511 11.1667 4C11.1667 5.7489 9.7489 7.16667 8 7.16667C6.2511 7.16667 4.83333 5.7489 4.83333 4ZM1.5 14.6667C1.5 11.0768 4.41016 8.16667 8 8.16667C11.5898 8.16667 14.5 11.0768 14.5 14.6667H13.5C13.5 11.6291 11.0376 9.16667 8 9.16667C4.96244 9.16667 2.5 11.6291 2.5 14.6667H1.5ZM6.95762 10.7627C7.11659 10.6746 7.31086 10.6797 7.465 10.776L10.665 12.776C10.8112 12.8674 10.9 13.0276 10.9 13.2C10.9 13.3724 10.8112 13.5326 10.665 13.624L7.465 15.624C7.31087 15.7203 7.11659 15.7254 6.95762 15.6373C6.79864 15.5492 6.7 15.3818 6.7 15.2V11.2C6.7 11.0182 6.79864 10.8508 6.95762 10.7627ZM7.7 12.1021V14.2979L9.4566 13.2L7.7 12.1021Z"/></symbol>' +
    '<symbol id="i-monitor" viewBox="0 0 20 20"><rect x="3" y="4" width="14" height="9.5" rx="1.5"/><path d="M7.5 16.5h5M10 13.5v3M6.5 10l2-2 1.5 1.5 3-3"/></symbol>' +
    '<symbol id="i-monitor-fill" viewBox="0 0 20 20"><rect x="3" y="4" width="14" height="9.5" rx="1.5" fill="currentColor"/><path d="M7.5 16.5h5M10 13.5v3"/><path d="M6.5 10l2-2 1.5 1.5 3-3" style="stroke:var(--surface)"/></symbol>' +
    '<symbol id="i-moon" viewBox="0 0 20 20"><path d="M15.5 12.2A6 6 0 0 1 7.8 4.5a6 6 0 1 0 7.7 7.7z"/></symbol>' +
    '<symbol id="i-org" viewBox="0 0 20 20"><path d="M4 17V5.5L10 3l6 2.5V17"/><path d="M2.5 17h15M8 8h1M11 8h1M8 11h1M11 11h1M9 17v-3h2v3"/></symbol>' +
    '<symbol id="i-org-fill" viewBox="0 0 20 20"><path d="M4 17V5.5L10 3l6 2.5V17z" fill="currentColor"/><path d="M2.5 17h15"/><path d="M8 8h1M11 8h1M8 11h1M11 11h1M9 16v-2h2v2" style="stroke:var(--surface)"/></symbol>' +
    '<symbol id="i-palm" viewBox="0 0 20 20"><path d="M10 9.5c-.4 3 .1 5.6 1.2 7.5M10 9.5C8.6 6.6 5.6 5.6 3 6.8c2.5.2 4.8 1.2 7 2.7zM10 9.5c1.4-2.9 4.4-3.9 7-2.7-2.5.2-4.8 1.2-7 2.7zM10 9.5C9.4 6.3 7.2 4.4 4.5 4c1.9 1.4 3.9 3.3 5.5 5.5zM10 9.5c.6-3.2 2.8-5.1 5.5-5.5-1.9 1.4-3.9 3.3-5.5 5.5z"/></symbol>' +
    '<symbol id="i-pause" viewBox="0 0 20 20"><path d="M7.5 4.5v11M12.5 4.5v11"/></symbol>' +
    '<symbol id="i-pencil" viewBox="0 0 20 20"><path d="M12.5 4.5l3 3L7 16H4v-3z"/><path d="M11 6l3 3"/></symbol>' +
    '<symbol id="i-people" viewBox="0 0 20 20"><circle cx="8" cy="7" r="2.75"/><path d="M3 16c.6-2.6 2.6-4 5-4s4.4 1.4 5 4"/><path d="M12.5 4.5a2.75 2.75 0 0 1 0 5M14.5 12.3c1.3.6 2.2 1.9 2.5 3.7"/></symbol>' +
    '<symbol id="i-people-fill" viewBox="0 0 20 20"><circle cx="8" cy="7" r="2.75" fill="currentColor"/><path d="M3 16c.6-2.6 2.6-4 5-4s4.4 1.4 5 4z" fill="currentColor"/><path d="M12.5 4.5a2.75 2.75 0 0 1 0 5M14.5 12.3c1.3.6 2.2 1.9 2.5 3.7"/></symbol>' +
    '<symbol id="i-person" viewBox="0 0 20 20"><circle cx="10" cy="7.5" r="3"/><path d="M4.5 16.5c.8-3 2.9-4.5 5.5-4.5s4.7 1.5 5.5 4.5"/></symbol>' +
    '<symbol id="i-phone" viewBox="0 0 20 20"><rect x="6" y="3" width="8" height="14" rx="1.5"/><path d="M9 14.5h2"/></symbol>' +
    '<symbol id="i-pin" viewBox="0 0 20 20"><path d="M10 17.5s5.5-5 5.5-9.25a5.5 5.5 0 0 0-11 0C4.5 12.5 10 17.5 10 17.5Z"/><circle cx="10" cy="8.25" r="2"/></symbol>' +
    '<symbol id="i-pin-fill" viewBox="0 0 20 20"><path d="M10 17.5s5.5-5 5.5-9.25a5.5 5.5 0 0 0-11 0C4.5 12.5 10 17.5 10 17.5Z" fill="currentColor"/><circle cx="10" cy="8.25" r="1.75" style="fill:var(--surface);stroke:none"/></symbol>' +
    '<symbol id="i-play" viewBox="0 0 20 20"><path d="M7 5.2v9.6a.6.6 0 0 0 .9.5l7.6-4.8a.6.6 0 0 0 0-1L7.9 4.7a.6.6 0 0 0-.9.5z" fill="currentColor" stroke="none"/></symbol>' +
    '<symbol id="i-plug" viewBox="0 0 20 20"><path d="M7.5 3v3.5M12.5 3v3.5M5.5 6.5h9v3a4.5 4.5 0 0 1-9 0z"/><path d="M10 14v3"/></symbol>' +
    '<symbol id="i-plug-fill" viewBox="0 0 20 20"><path d="M7.5 3v3.5M12.5 3v3.5"/><path d="M5.5 6.5h9v3a4.5 4.5 0 0 1-9 0z" fill="currentColor"/><path d="M10 14v3"/></symbol>' +
    '<symbol id="i-plus" viewBox="0 0 20 20"><path d="M10 4.5v11M4.5 10h11"/></symbol>' +
    '<symbol id="i-receipt" viewBox="0 0 20 20"><path d="M5 3h10v14l-2-1.2-1.7 1.2L10 15.8 8.7 17 7 15.8 5 17z"/><path d="M8 7h4M8 10h4"/></symbol>' +
    '<symbol id="i-replay" viewBox="0 0 20 20"><path d="M4.5 10a5.5 5.5 0 1 0 1.8-4.1M4.5 4v3.5H8"/></symbol>' +
    '<symbol id="i-report" viewBox="0 0 20 20"><rect x="4.5" y="4" width="11" height="13" rx="1.5"/><path d="M7.5 4V3h5v1M7.5 9h5M7.5 12h3.5"/></symbol>' +
    '<symbol id="i-report-fill" viewBox="0 0 20 20"><rect x="4.5" y="4" width="11" height="13" rx="1.5" fill="currentColor"/><path d="M7.5 4V3h5v1"/><path d="M7.5 9h5M7.5 12h3.5" style="stroke:var(--surface)"/></symbol>' +
    '<symbol id="i-search" viewBox="0 0 20 20"><circle cx="9" cy="9" r="5"/><path d="m16 16-3.5-3.5"/></symbol>' +
    '<symbol id="i-sort" viewBox="0 0 20 20"><path d="M7 8l3-3 3 3M7 12l3 3 3-3"/></symbol>' +
    '<symbol id="i-spark" viewBox="0 0 20 20"><path d="M10 3.5l1.6 4.2 4.4 1.3-4.4 1.3L10 14.5l-1.6-4.2L4 9l4.4-1.3z"/><path d="M15.5 13.5l.6 1.4 1.4.6-1.4.6-.6 1.4-.6-1.4-1.4-.6 1.4-.6z"/></symbol>' +
    '<symbol id="i-spark-fill" viewBox="0 0 20 20"><path d="M10 3.5l1.6 4.2 4.4 1.3-4.4 1.3L10 14.5l-1.6-4.2L4 9l4.4-1.3z" fill="currentColor"/><path d="M15.5 13.5l.6 1.4 1.4.6-1.4.6-.6 1.4-.6-1.4-1.4-.6 1.4-.6z" fill="currentColor"/></symbol>' +
    '<symbol id="i-stop" viewBox="0 0 20 20"><rect x="5.5" y="5.5" width="9" height="9" rx="1.5" fill="currentColor" stroke="none"/></symbol>' +
    '<symbol id="i-sun" viewBox="0 0 20 20"><circle cx="10" cy="10" r="3.5"/><path d="M10 2.5v1.5M10 16v1.5M2.5 10H4M16 10h1.5M4.7 4.7l1 1M14.3 14.3l1 1M4.7 15.3l1-1M14.3 5.7l1-1"/></symbol>' +
    '<symbol id="i-switch" viewBox="0 0 20 20"><path d="M4 7h11M12 4l3 3-3 3M16 13H5M8 10l-3 3 3 3"/></symbol>' +
    '<symbol id="i-tag" viewBox="0 0 20 20"><path d="M3.5 3.5h6l7 7-6 6-7-7z"/><circle cx="7" cy="7" r="1"/></symbol>' +
    '<symbol id="i-tag-fill" viewBox="0 0 20 20"><path d="M3.5 3.5h6l7 7-6 6-7-7z" fill="currentColor"/><circle cx="7" cy="7" r="1.25" style="fill:var(--surface);stroke:none"/></symbol>' +
    '<symbol id="i-timetrack" viewBox="0 0 20 20"><path d="M11 17H5V3h7l3 3v3.5"/><circle cx="14" cy="14" r="3"/><path d="M14 12.6V14l.9.9"/></symbol>' +
    '<symbol id="i-timetrack-fill" viewBox="0 0 20 20"><path d="M5 3h7l3 3v11H5z" fill="currentColor"/><circle cx="14" cy="14" r="4.25" style="fill:var(--surface);stroke:none"/><circle cx="14" cy="14" r="3" fill="currentColor"/><path d="M14 12.6V14l.9.9" style="stroke:var(--surface)"/></symbol>' +
    '<symbol id="i-trash" viewBox="0 0 20 20"><path d="M4 6h12M8 6V4.5h4V6M5.5 6l.8 10h7.4l.8-10"/><path d="M8.5 9v4.5M11.5 9v4.5"/></symbol>' +
    '<symbol id="i-umbrella" viewBox="0 0 20 20"><path d="M3 10a7 7 0 0 1 14 0zM10 10v5.5a1.5 1.5 0 0 1-3 0M10 3v.5"/></symbol>' +
    '<symbol id="i-widgets" viewBox="0 0 20 20"><rect x="3.5" y="3.5" width="5" height="5" rx="1"/><rect x="11.5" y="3.5" width="5" height="5" rx="1"/><rect x="3.5" y="11.5" width="5" height="5" rx="1"/><path d="M14 11.5v5M11.5 14h5"/></symbol>' +
    '<symbol id="i-wifi-off" viewBox="0 0 20 20"><path d="M3 3l14 14M10 15.5h.01M7.5 12.8a3.6 3.6 0 0 1 4.6-.2M4.8 10.1a7.4 7.4 0 0 1 3.2-1.8M12.2 8.4a7.4 7.4 0 0 1 3 1.7M2.3 7.3a11 11 0 0 1 3.2-2M9 4.5a11 11 0 0 1 8.7 2.8"/></symbol>' +
    '<symbol id="i-x" viewBox="0 0 20 20"><path d="M5.5 5.5l9 9M14.5 5.5l-9 9"/></symbol>' +
    '<symbol id="i-x-circle" viewBox="0 0 20 20"><circle cx="10" cy="10" r="6.5"/><path d="m7.75 7.75 4.5 4.5M12.25 7.75l-4.5 4.5"/></symbol>' +
    '</defs></svg>';
  document.body.insertAdjacentHTML("afterbegin", sprite);
})();
