"""One-off migration: replace raw CSS values that exactly equal a design token with var(--token).
Property-aware, value-for-value, so computed styles stay identical. Prints what it could not map.
Usage: python3 tools/migrate-tokens.py [--dry]"""
import re, sys
from collections import Counter

FILES = ["shared/shell.css", "shared/components.css", "dashboard/dashboard.css", "timesheets/timesheets.css", "timeoff/timeoff.css"]
DRY = "--dry" in sys.argv

FONT_SIZE = {"12px": "--text-xs", "14px": "--text-sm", "16px": "--text-md", "20px": "--text-lg", "24px": "--text-xl", "28px": "--text-2xl", "48px": "--text-3xl"}
WEIGHT = {"300": "--weight-light", "400": "--weight-regular", "500": "--weight-medium"}
SPACE = {"2px": "--space-0-5", "4px": "--space-1", "6px": "--space-1-5", "8px": "--space-2", "10px": "--space-2-5", "12px": "--space-3", "14px": "--space-3-5", "16px": "--space-4",
         "20px": "--space-5", "24px": "--space-6", "32px": "--space-8", "40px": "--space-10", "48px": "--space-12", "56px": "--space-14"}
RADIUS = {"2px": "--radius-xs", "4px": "--radius", "6px": "--radius-md", "8px": "--radius-lg", "12px": "--radius-card", "50%": "--radius-round", "999px": "--radius-pill"}
Z = {"1": "--z-raised", "5": "--z-dropdown-local", "10": "--z-menu", "20": "--z-topbar", "30": "--z-sidebar", "40": "--z-popover",
     "60": "--z-overlay", "70": "--z-scrim", "80": "--z-drawer", "90": "--z-toast", "95": "--z-tooltip"}
DUR = {".1s": "--dur-instant", "100ms": "--dur-instant", ".15s": "--dur-fast", "150ms": "--dur-fast", ".18s": "--dur-base", "180ms": "--dur-base",
       ".24s": "--dur-slow", "240ms": "--dur-slow", ".5s": "--dur-chart", "500ms": "--dur-chart"}
EASE = {"cubic-bezier(.16, 1, .3, 1)": "--ease-emphasized", "cubic-bezier(.2, .8, .2, 1)": "--ease-out"}
SHADOW = {
    "0 1px 2px #07071714, 0 0 0 1px #0707170A": "--shadow-raised",
    "0 2px 6px #07071714, 0 12px 32px #0707171F": "--shadow-pop",
    "0 0 3px #0000000D, 0 16px 40px #00000020": "--shadow-panel",
    "0 0 3px #0000000D, 0 8px 24px #0000000A": "--shadow-pop",
}
COLOR = {"#07071740": "--scrim"}

stats, left = Counter(), Counter()
v = lambda t: f"var({t})"

def each_token(value, table, kind, pattern=r"(?<![\w.#-])(-?[\d.]+(?:px|%)?)(?![\w.%])"):
    def sub(m):
        raw = m.group(1)
        if raw in table:
            stats[kind] += 1
            return v(table[raw])
        if raw not in ("0", "0px", "auto") and not raw.startswith("-"):
            left[f"{kind} {raw}"] += 1
        return raw
    return re.sub(pattern, sub, value)

def map_value(prop, value):
    val = value.strip()
    if prop == "font-size":
        if val in FONT_SIZE: stats["font-size"] += 1; return v(FONT_SIZE[val])
        if re.fullmatch(r"[\d.]+px", val): left[f"font-size {val}"] += 1
        return value
    if prop == "font-weight":
        if val in WEIGHT: stats["font-weight"] += 1; return v(WEIGHT[val])
        if val.isdigit(): left[f"font-weight {val}"] += 1
        return value
    if prop == "z-index":
        if val in Z: stats["z-index"] += 1; return v(Z[val])
        if val not in ("0", "auto"): left[f"z-index {val}"] += 1
        return value
    if prop in ("gap", "row-gap", "column-gap") or prop.startswith("padding") or prop.startswith("margin"):
        return each_token(value, SPACE, "space")
    if prop.startswith("border") and prop.endswith("radius"):
        return each_token(value, RADIUS, "radius")
    if prop == "box-shadow":
        if val in SHADOW: stats["shadow"] += 1; return v(SHADOW[val])
        if "#" in val: left[f"box-shadow {val}"] += 1
        return value
    if prop in ("background", "background-color"):
        for hexv, tok in COLOR.items():
            if hexv in value: stats["color"] += 1; value = value.replace(hexv, v(tok))
        return value
    if prop in ("transition", "animation", "transition-duration", "animation-duration", "transition-timing-function", "animation-timing-function"):
        for raw, tok in EASE.items():
            if raw in value: stats["easing"] += value.count(raw); value = value.replace(raw, v(tok))
        def dsub(m):
            raw = m.group(1)
            if raw in DUR: stats["duration"] += 1; return v(DUR[raw])
            left[f"duration {raw}"] += 1
            return raw
        value = re.sub(r"(?<![\w.(-])(\.\d+s|\d+ms|\d*\.\d+s)(?![\w])", dsub, value)
        return value
    return value

PROPS = r"font-size|font-weight|z-index|gap|row-gap|column-gap|padding(?:-[a-z]+)?|margin(?:-[a-z]+)?|border(?:-[a-z]+)*-radius|box-shadow|background(?:-color)?|transition(?:-[a-z]+)*|animation(?:-[a-z]+)*"
DECL = re.compile(rf"(?<=[{{;\s])({PROPS})(\s*:\s*)([^;{{}}]+)")

for path in FILES:
    src = open(path).read()
    out = DECL.sub(lambda m: m.group(1) + m.group(2) + map_value(m.group(1), m.group(3)), src)
    if out != src and not DRY:
        open(path, "w").write(out)

print("Replaced:", dict(stats), "total", sum(stats.values()))
print("Left as raw values (off-scale, need a decision):")
for k, n in sorted(left.items(), key=lambda x: -x[1]):
    print(f"  {n:3d}  {k}")
