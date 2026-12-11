// Dashboard chart widgets: Tracked hours, Top 10 projects, Top 10 activities.
// dashboard.js owns the data and publishes it on window.JBDashboard; this module renders
// each widget body into its <section> shell with portals from a single React root.
import { useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { createRoot } from "react-dom/client";
import { createPortal } from "react-dom";
import { useParentSize } from "@visx/responsive";
import { scaleBand, scaleLinear, scaleOrdinal } from "@visx/scale";
import { Group } from "@visx/group";
import { BarStack, BarRounded } from "@visx/shape";
import { GridRows } from "@visx/grid";
import { AxisLeft, AxisBottom } from "@visx/axis";
import { useTooltip } from "@visx/tooltip";

// ---------- Formatting ----------
const fmtH = hours => {
  const t = Math.round(hours * 60);
  return { h: Math.floor(t / 60).toLocaleString("en-US"), m: t % 60 };
};
const fmtHText = hours => { const { h, m } = fmtH(hours); return `${h}h ${m}m`; };
const yLabel = v => (v >= 1 ? `${+v.toFixed(1)}h` : v === 0 ? "0h" : `${Math.round(v * 60)}m`);

function Hm({ hours }) {
  const { h, m } = fmtH(hours);
  return <>{h}h<small>{m}m</small></>;
}
const Icon = ({ id }) => <svg className="i" aria-hidden="true"><use href={`#i-${id}`} /></svg>;

// ---------- Tracked hours ----------
const SERIES = [
  { key: "worked", label: "Worked", color: "var(--green)", value: c => c.worked - c.over },
  { key: "brk", label: "Break", color: "var(--yellow)", value: c => c.brk },
  { key: "over", label: "Overtime", color: "var(--red)", value: c => c.over },
];
const colorOf = scaleOrdinal({ domain: SERIES.map(s => s.key), range: SERIES.map(s => s.color) });

const PLOT_H = 220;
const MARGIN = { top: 8, left: 44, bottom: 28 };
const SEG_GAP = 2;
const MIN_SEG_H = 2;
// Axis label type and colour live in dashboard.css (.chart__tick), so they follow the tokens.
const tickText = { className: "chart__tick" };

// Centred above the point, kept inside the viewport and below the top bar.
function ChartTip({ x, y, children }) {
  const ref = useRef(null);
  const [pos, setPos] = useState(null);
  useLayoutEffect(() => {
    const t = ref.current.getBoundingClientRect();
    const left = Math.min(Math.max(8, x - t.width / 2), innerWidth - t.width - 8);
    let top = y - t.height - 8;
    if (top < 68) top = y + 8;
    setPos({ left, top });
  }, [x, y, children]);
  return (
    <div ref={ref} className="tooltip tooltip--chart" role="tooltip"
      style={pos ?? { left: 0, top: 0, visibility: "hidden" }}>{children}</div>
  );
}

function HoursChart({ width, cols, ticks, top, period, version }) {
  const { tooltipOpen, tooltipData, tooltipLeft, tooltipTop, showTooltip, hideTooltip } = useTooltip();

  const innerW = Math.max(0, width - MARGIN.left);
  const x = scaleBand({ domain: cols.map((_, i) => i), range: [0, innerW], paddingInner: Math.min(0.3, 2 / Math.max(1, innerW / cols.length)) });
  const y = scaleLinear({ domain: [0, top], range: [PLOT_H, 0] });
  const barW = x.bandwidth() * 0.6;
  const dense = cols.length > 20;
  const series = period === "day" ? SERIES.slice(0, 2) : SERIES;
  const stackData = cols.map((c, i) => ({ i, ...Object.fromEntries(SERIES.map(s => [s.key, s.value(c)])) }));

  // Fixed positioning from the column's screen box: the dashboard scrolls inside an inner container.
  const reveal = (i, target) => {
    const r = target.getBoundingClientRect();
    showTooltip({ tooltipData: cols[i], tooltipLeft: r.left + r.width / 2, tooltipTop: r.top + y(cols[i].worked + cols[i].brk) });
  };

  return (
    <div className="chart">
      <svg width={width} height={MARGIN.top + PLOT_H + MARGIN.bottom} className="chart__svg">
        <Group left={MARGIN.left} top={MARGIN.top}>
          <GridRows scale={y} width={innerW} tickValues={ticks} stroke="var(--surface-200)" shapeRendering="crispEdges" />

          {/* Hover/focus targets, one per column, behind the bars */}
          {cols.map((c, i) => (
            <rect key={i} className="chart__col" x={x(i)} y={0} width={x.bandwidth()} height={PLOT_H} rx={4}
              tabIndex={0} role="img"
              aria-label={`${c.title}: worked ${fmtHText(c.worked)}, breaks ${fmtHText(c.brk)}, overtime ${fmtHText(c.over)}`}
              onMouseEnter={e => reveal(i, e.currentTarget)} onFocus={e => reveal(i, e.currentTarget)}
              onMouseLeave={hideTooltip} onBlur={hideTooltip} />
          ))}

          <BarStack data={stackData} keys={SERIES.map(s => s.key)} x={d => d.i} xScale={x} yScale={y} color={colorOf}>
            {stacks => cols.map((_, i) => (
              // Regroup BarStack's series-major output by column so each column grows from the baseline as one.
              <g key={`${version}-${i}`} className="chart__stack" style={{ animationDelay: `${i * 18}ms` }} pointerEvents="none">
                {stacks.filter(s => series.some(x => x.key === s.key)).map(stack => {
                  const bar = stack.bars[i];
                  if (bar.height <= 0.01) return null;
                  // Any non-zero segment stays visible, even when its share is under a pixel.
                  const gap = stack.index > 0 ? SEG_GAP : 0;
                  const h = Math.max(MIN_SEG_H, bar.height - gap);
                  const top = bar.y + bar.height - gap - h; // anchor the bottom edge so a clamped segment grows upward, keeping the gap
                  return (
                    <BarRounded key={stack.key} className={`hseg hseg--${stack.key}`} all radius={Math.min(2, h / 2)}
                      x={bar.x + (bar.width - barW) / 2} y={top} width={barW} height={h} fill={bar.color} />
                  );
                })}
              </g>
            ))}
          </BarStack>

          <AxisLeft scale={y} tickValues={ticks} tickFormat={yLabel} hideAxisLine hideTicks left={-8}
            tickLabelProps={() => ({ ...tickText, textAnchor: "end", dy: "0.33em" })} />
          <AxisBottom scale={x} top={PLOT_H} hideAxisLine hideTicks tickValues={x.domain()}
            tickFormat={i => (dense && i % 2 ? "" : cols[i].label)}
            tickLabelProps={i => ({ ...tickText, textAnchor: "middle", dy: "0.5em",
              ...(cols[i]?.today ? { className: "chart__tick is-today" } : {}) })} />
        </Group>
      </svg>

      {tooltipOpen && tooltipData && createPortal(
        <ChartTip x={tooltipLeft} y={tooltipTop}>
          <b>{tooltipData.title}</b>
          {series.map(s => ({ s, t: fmtHText(s.key === "worked" ? tooltipData.worked : tooltipData[s.key]) }))
            .filter(({ t }) => t !== fmtHText(0))
            .map(({ s, t }) => (
              <span key={s.key}><i style={{ background: s.color }} />{s.label} {t}</span>
            ))}
        </ChartTip>, document.body)}
    </div>
  );
}

function HoursWidget({ data, period, version }) {
  const { parentRef, width } = useParentSize({ debounceTime: 0 });
  const tot = data.cols.reduce((a, c) => ({ w: a.w + c.worked, b: a.b + c.brk, o: a.o + c.over }), { w: 0, b: 0, o: 0 });
  const stats = [
    ["worked", "hours-worked", "Worked hours", tot.w],
    ["break", "hours-break", "Break hours", tot.b],
    ["over", "hours-overtime", "Overtime hours", tot.o],
  ];
  return (
    <div className="hours__body">
      <dl className="stats">
        {stats.map(([cls, ic, label, v]) => (
          <div key={cls} className={`stat stat--${cls}`}>
            <span className="stat__icon"><Icon id={ic} /></span>
            <div><dt>{label}</dt><dd><Hm hours={v} /></dd></div>
          </div>
        ))}
      </dl>
      <div ref={parentRef} className="chart-wrap">
        {width > 0 && <HoursChart width={width} {...data} period={period} version={version} />}
      </div>
    </div>
  );
}

// ---------- Top 10 breakdown ----------
// Each row: name inside the bar, percentage to the right of it, duration (small, muted) below it.
const BAR_H = 32;
const HRS_GAP = 4;
const HRS_H = 12;
const ROW_GAP = 16;  // from the duration line to the next bar
const ROW_H = BAR_H + HRS_GAP + HRS_H + ROW_GAP;
const PAD = 12;       // name inset inside the bar
const PCT_ROOM = 64;  // column for the percentage ("100.0%")
// Optical centring: on the alphabetic baseline, half the cap/digit height (~0.73em in the UI font) centres the text in the bar.
const TEXT_DY = "0.365em";
// Measures the name exactly as drawn: a hidden SVG <text class="bar__label"> picks up the same font and weight.
let labelProbe;
const labelWidth = str => {
  if (!labelProbe) {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("aria-hidden", "true");
    svg.style.cssText = "position:absolute;width:0;height:0;overflow:hidden;visibility:hidden";
    labelProbe = document.createElementNS("http://www.w3.org/2000/svg", "text");
    labelProbe.setAttribute("class", "bar__label");
    svg.appendChild(labelProbe);
    document.body.appendChild(svg);
  }
  labelProbe.textContent = str;
  return labelProbe.getComputedTextLength();
};
// The longest prefix of the name that fits `max` px with an ellipsis; "" when not even one letter fits.
const truncate = (str, max) => {
  if (labelWidth(str) <= max) return str;
  let lo = 0, hi = str.length - 1;
  while (lo < hi) {
    const mid = Math.ceil((lo + hi) / 2);
    if (labelWidth(str.slice(0, mid).trimEnd() + "…") <= max) lo = mid; else hi = mid - 1;
  }
  return lo ? str.slice(0, lo).trimEnd() + "…" : "";
};

// Top 10 projects: every bar in Ink. Activities keep their own colours.
const MONO_FILL = "var(--ink)";

function BreakdownBars({ width, rows, total, version, mono }) {
  const { tooltipOpen, tooltipData, tooltipLeft, tooltipTop, showTooltip, hideTooltip } = useTooltip();
  const barMax = width - PCT_ROOM;
  const x = scaleLinear({ domain: [0, rows[0].hrs], range: [0, barMax] });
  const y = scaleBand({ domain: rows.map(r => r.id), range: [0, rows.length * ROW_H] });
  return (
    <svg width={width} height={rows.length * ROW_H - ROW_GAP} className="bars__svg" role="list">
      {rows.map((r, i) => {
        const pct = (r.hrs / total) * 100;
        const pctText = `${pct.toFixed(1)}%`;
        const hrsText = fmtHText(r.hrs);
        // Bars keep their true length (a pill at the least); a name wider than its bar is truncated with an ellipsis
        // and shown in full in a tooltip on hover.
        const fillW = Math.max(x(r.hrs), BAR_H);
        const label = truncate(r.name, fillW - PAD * 2);
        const cut = label !== r.name;
        const reveal = e => { const b = e.currentTarget.getBoundingClientRect(); showTooltip({ tooltipData: r.name, tooltipLeft: b.left + fillW / 2, tooltipTop: b.top }); };
        return (
          <Group key={r.id} top={y(r.id)} role="listitem" aria-label={`${r.name}: ${pctText}, ${hrsText}`}
            onMouseEnter={cut ? reveal : undefined} onMouseLeave={cut ? hideTooltip : undefined}>
            <BarRounded key={version} all radius={BAR_H / 2} x={0} y={0} width={fillW} height={BAR_H} fill={mono ? MONO_FILL : r.color}
              className={mono ? "bar__fill bar__fill--mono" : "bar__fill"} style={{ animationDelay: `${i * 30}ms` }} />
            {label && <text x={PAD} y={BAR_H / 2} dy={TEXT_DY} className="bar__label" aria-hidden="true">{label}</text>}
            <text x={width} y={BAR_H / 2} dy={TEXT_DY} className="bar__pct" textAnchor="end" aria-hidden="true">{pctText}</text>
            <text x={PAD} y={BAR_H + HRS_GAP + HRS_H / 2} className="bar__hrs" aria-hidden="true">{hrsText}</text>
          </Group>
        );
      })}
      {tooltipOpen && tooltipData && createPortal(<ChartTip x={tooltipLeft} y={tooltipTop}>{tooltipData}</ChartTip>, document.body)}
    </svg>
  );
}

function BreakdownWidget({ data, version, mono }) {
  const { parentRef, width } = useParentSize({ debounceTime: 0 });
  return (
    <>
      <div ref={parentRef}>
        {!data.rows.length
          ? <p className="empty"><strong>No tracked time in this period</strong>Hours appear here once members clock in.</p>
          : width > 0 && <BreakdownBars width={width} {...data} version={version} mono={mono} />}
      </div>
    </>
  );
}

// ---------- Root ----------
function Widgets() {
  const snap = useSyncExternalStore(window.JBDashboard.subscribe, window.JBDashboard.getSnapshot);
  const [slots] = useState(() => ({
    hours: document.getElementById("hoursMount"),
    projects: document.getElementById("projMount"),
    activities: document.getElementById("actMount"),
  }));
  if (!snap) return null;
  return (
    <>
      {createPortal(<HoursWidget data={snap.hours} period={snap.period} version={snap.version} />, slots.hours)}
      {createPortal(<BreakdownWidget data={snap.projects} version={snap.version} mono />, slots.projects)}
      {createPortal(<BreakdownWidget data={snap.activities} version={snap.version} />, slots.activities)}
    </>
  );
}

// This module can run more than once per document (Vite HMR re-executes it; SPA navigation reloads it
// with a fresh URL). Unmount the previous root first, or both would portal a chart into the same slot.
window.__jbWidgetsRoot?.unmount();
window.__jbWidgetsHost?.remove();
const host = document.createElement("div");
host.hidden = true;
document.body.append(host);
const root = createRoot(host);
window.__jbWidgetsRoot = root;
window.__jbWidgetsHost = host;
root.render(<Widgets />);
