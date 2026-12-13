(() => {
  "use strict";
  const article = document.querySelector(".field-guide");
  if (!article) return;
  const calc = article.querySelector("[data-measure]");
  const fmt = n => n.toLocaleString("en-GB", { maximumFractionDigits: 2 });
  if (calc) {
    const fields = [...calc.querySelectorAll("input")];
    const result = calc.querySelector("output");
    const refresh = () => {
      if (fields.some(f => !f.validity.valid || !Number.isFinite(f.valueAsNumber))) {
        result.textContent = calc.dataset.measure === "loaf"
          ? "Enter both capacities in mL, using positive values up to 100,000."
          : "Enter positive whole rows and columns (up to 100), a positive diameter and non-negative gaps and margins in mm (up to 1,000).";
        return;
      }
      const values = fields.map(f => f.valueAsNumber);
      if (calc.dataset.measure === "loaf") {
        const [base, other] = values;
        const difference = other - base;
        if (difference === 0) {
          result.textContent = "Both tins have the same measured capacity.";
          return;
        }
        const pct = Math.abs(difference / base) * 100;
        result.textContent = "The replacement holds " + fmt(Math.abs(difference)) + " mL " +
          (difference > 0 ? "more" : "less") + " (" + (pct < 0.01 ? "under 0.01" : fmt(pct)) + "% " +
          (difference > 0 ? "larger" : "smaller") + " than the reference).";
      } else {
        const [across, down, diameter, gap, margin] = values;
        const span = n => n * diameter + (n - 1) * gap + 2 * margin;
        result.textContent = fmt(across * down) + (across * down === 1 ? " cookie" : " cookies") + " in straight rows need a flat base of at least " +
          fmt(span(across)) + " × " + fmt(span(down)) + " mm.";
      }
    };
    calc.addEventListener("input", refresh);
    calc.querySelector("button").hidden = false;
    calc.querySelector("button").addEventListener("click", () => {
      fields.forEach(f => { f.value = f.defaultValue; });
      refresh();
    });
    refresh();
  }
  const record = article.querySelector(".worksheet");
  if (record) {
    const headings = record.querySelectorAll("thead th");
    const fields = [];
    record.querySelectorAll("tbody tr").forEach(row => {
      row.querySelectorAll("td").forEach((cell, i) => {
        const field = document.createElement("textarea");
        field.className = "record-field";
        field.rows = 2;
        field.setAttribute("aria-label", headings[i + 1].textContent + ", " + row.querySelector("th").textContent);
        const print = document.createElement("span");
        print.className = "print-notes";
        print.setAttribute("aria-hidden", "true");
        cell.replaceChildren(field,print);
        fields.push([field,print]);
      });
    });
    const copyToPrint = () => fields.forEach(([field,print]) => { print.textContent = field.value; });
    window.addEventListener("beforeprint", copyToPrint);
    window.addEventListener("afterprint", () => document.body.classList.remove("sheet-only"));
    const printButton = record.querySelector("button");
    printButton.hidden = false;
    printButton.addEventListener("click", () => {
      copyToPrint();
      document.body.classList.add("sheet-only");
      try { window.print(); } finally { document.body.classList.remove("sheet-only"); }
    });
  }
})();
