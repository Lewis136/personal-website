(() => {
  "use strict";
  const explorer = document.querySelector(".score-explorer");
  const plot = explorer.querySelector(".plot");
  const note = explorer.querySelector(".score-note");
  const scores = [...document.querySelectorAll(".score-table tbody tr")].map(row => ({
    label: row.cells[0].textContent,
    value: Number(row.cells[1].textContent)
  }));
  if (scores.length < 2 || scores.some(s => !Number.isFinite(s.value) || s.value <= 0)) return;

  const values = scores.map(s => s.value);
  const max = Math.max(...values);
  const range = max - Math.min(...values) || 1;
  const y = score => (max - score.value) / range * 152;
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("viewBox", "0 0 100 152");
  svg.setAttribute("preserveAspectRatio", "none");
  const line = document.createElementNS(ns, "polyline");
  line.setAttribute("points", scores.map((s,i) => (i * 100 / (scores.length - 1)) + "," + y(s)).join(" "));
  line.setAttribute("fill", "none");
  line.setAttribute("stroke", "var(--gold)");
  line.setAttribute("stroke-width", "2");
  line.setAttribute("vector-effect", "non-scaling-stroke");
  svg.append(line);
  plot.append(svg);

  const buttons = scores.map((score, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.style.setProperty("--y", (30 + y(score)) + "px");
    button.setAttribute("aria-label", score.label + ", log-RMSE " + score.value.toFixed(5));
    const marker = document.createElement("span");
    marker.className = "value";
    marker.textContent = score.value.toFixed(5);
    const version = document.createElement("span");
    version.className = "version";
    version.textContent = score.label.split(" · ")[0];
    button.append(marker, version);
    button.addEventListener("click", () => select(index));
    button.addEventListener("keydown", event => {
      const next = {ArrowLeft: index-1, ArrowRight: index+1, Home: 0, End: scores.length-1}[event.key];
      if (next === undefined) return;
      event.preventDefault();
      if (buttons[next]) {
        buttons[next].focus({preventScroll: true});
        select(next);
      }
    });
    plot.append(button);
    return button;
  });
  function select(index) {
    buttons.forEach((button,i) => button.setAttribute("aria-pressed", String(i === index)));
    const title = document.createElement("strong");
    title.textContent = scores[index].label;
    const change = (base, relative) => {
      const delta = values[index] - base;
      if (!delta) return "unchanged";
      const amount = relative ? (Math.abs(delta) * 100 / base).toFixed(1) + "%" : Math.abs(delta).toFixed(5);
      return amount + (delta < 0 ? " lower" : " higher");
    };
    const summary = index === 0
      ? "We used Ridge as the starting point for all four comparisons."
      : "Log-RMSE was " + change(values[index - 1], false) + " than V" + index +
        " and " + change(values[0], true) + " than the baseline.";
    note.replaceChildren(title, summary);
  }
  select(scores.length - 1);
  explorer.hidden = false;
  const table = document.querySelector(".scores");
  table.open = false;
  let wasOpen;
  window.addEventListener("beforeprint", () => { wasOpen = table.open; table.open = true; });
  window.addEventListener("afterprint", () => { table.open = wasOpen; });
})();
