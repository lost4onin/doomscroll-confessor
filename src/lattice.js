const SVG = "http://www.w3.org/2000/svg";
let drawn = 0;

function draw(name, attributes, ...children) {
  const node = document.createElementNS(SVG, name);
  for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
  node.append(...children);
  return node;
}

/** The screen between you and the priest: thin line work with one warm light behind it. */
export function lattice() {
  // Ids are document-wide, so two screens on one page must not share them.
  const id = `lattice-${++drawn}`;
  const line = { fill: "none", stroke: "#4a473f", "stroke-width": "1" };
  const pattern = draw(
    "pattern",
    { id, width: "44", height: "64", patternUnits: "userSpaceOnUse" },
    draw("path", {
      ...line,
      d: "M0 0C0 20 22 12 22 32S0 44 0 64M44 0C44 20 22 12 22 32S44 44 44 64",
    }),
    draw("circle", { ...line, cx: "22", cy: "32", r: "3.5" }),
    draw("circle", { ...line, cx: "0", cy: "0", r: "3.5" }),
    draw("circle", { ...line, cx: "44", cy: "0", r: "3.5" }),
    draw("circle", { ...line, cx: "0", cy: "64", r: "3.5" }),
    draw("circle", { ...line, cx: "44", cy: "64", r: "3.5" }),
  );
  const light = draw(
    "radialGradient",
    { id: `${id}-light` },
    draw("stop", { offset: "0", "stop-color": "#e9a54b", "stop-opacity": "0.85" }),
    draw("stop", { offset: "0.35", "stop-color": "#b8742a", "stop-opacity": "0.35" }),
    draw("stop", { offset: "1", "stop-color": "#0e0e0d", "stop-opacity": "0" }),
  );
  return draw(
    "svg",
    { class: "lattice", "aria-hidden": "true", width: "100%", height: "100%" },
    draw("defs", {}, pattern, light),
    draw("circle", { cx: "50%", cy: "42%", r: "38%", fill: `url(#${id}-light)` }),
    draw("rect", { width: "100%", height: "100%", fill: `url(#${id})` }),
  );
}
