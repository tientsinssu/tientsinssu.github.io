/* Interactive Plotly charts & appendix 16-day panel for Deribit BTC Options MM (matching /post/spx & /post/dh) */
document.addEventListener("DOMContentLoaded", () => {
  const DATA = window.DERIBIT_MM_DATA;
  const heroPlotEl = document.getElementById("hero-plot");
  if (!DATA || !heroPlotEl) return;

  const hasPlotly = typeof Plotly !== "undefined";

  const TAB_TITLES = {
    lag: "Median Option Repricing Lag L̂ Across 16 Full Sessions (Pre- vs. Post-Starbase)",
    queue: "12-Day OOS Daily PnL: Queue-Aware (Conservative) vs. Naive Touch-Fill",
    hedge: "12-Day OOS Delta Hedge Threshold Sweep (0.50 → 0.05 BTC)",
    fee: "12-Day OOS Option Fee Breakeven Counterfactual (3.0 → −0.5 bps)"
  };

  function shortDate(d) {
    const m = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const p = d.split("-");
    return `${m[Number(p[1]) - 1]} ${p[0].slice(2)}`;
  }

  function fmtUSD(v) {
    const abs = Math.abs(v).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    return v < 0 ? `−$${abs}` : `+$${abs}`;
  }

  function getTheme() {
    const dark = document.documentElement.classList.contains("dark");
    if (dark) {
      return {
        plot: "#22262E",
        grid: "#363B46",
        axis: "#585E6B",
        text: "#F2DFCE",
        muted: "#B8AA9D",
        accent: "#E86C94",
        teal: "#5CBCC6",
        positive: "#5CC492",
        ochre: "#E5A142",
        slate: "#948D86",
        zeroLine: "#666D7A",
        hoverBg: "#1E222A",
        hoverBorder: "#4D525C",
        fontSans: '"Public Sans", -apple-system, sans-serif',
        fontMono: '"JetBrains Mono", ui-monospace, monospace'
      };
    }
    return {
      plot: "#FFF9F3",
      grid: "#E8DDD2",
      axis: "#BEB3A9",
      text: "#33302E",
      muted: "#66605C",
      accent: "#990F3D",
      teal: "#0D7680",
      positive: "#1E7A56",
      ochre: "#B85D00",
      slate: "#7A726B",
      zeroLine: "#A3988E",
      hoverBg: "#FFF9F3",
      hoverBorder: "#B5A99E",
      fontSans: '"Public Sans", -apple-system, sans-serif',
      fontMono: '"JetBrains Mono", ui-monospace, monospace'
    };
  }

  let activeTab = "lag";
  const tabButtons = Array.from(document.querySelectorAll(".tab-btn"));

  function buildChartSpec(tab, isLightbox) {
    const THEME = getTheme();
    const layout = {
      paper_bgcolor: THEME.plot,
      plot_bgcolor: THEME.plot,
      font: { family: THEME.fontSans, size: isLightbox ? 13 : 11.5, color: THEME.text },
      margin: { l: 64, r: 24, t: 54, b: 54 },
      hovermode: "closest",
      hoverlabel: {
        bgcolor: THEME.hoverBg,
        bordercolor: THEME.hoverBorder,
        font: { family: THEME.fontMono, size: 11, color: THEME.text }
      },
      showlegend: true,
      legend: {
        orientation: "h",
        x: 0.5,
        xanchor: "center",
        y: 1.04,
        yanchor: "bottom",
        bgcolor: "rgba(0,0,0,0)",
        font: { size: isLightbox ? 12 : 11, color: THEME.muted }
      },
      shapes: [],
      annotations: []
    };

    const traces = [];

    if (tab === "lag") {
      const days = DATA.days;
      const groups = [
        { split: "Dev-Pre", label: "Dev (Pre-Starbase)", color: THEME.slate },
        { split: "OOS-Pre", label: "OOS (Pre-Starbase)", color: THEME.teal },
        { split: "OOS-Post", label: "OOS (Post-Starbase)", color: THEME.accent }
      ];

      groups.forEach((g) => {
        const sub = days.filter((d) => d.split === g.split);
        traces.push({
          type: "bar",
          name: g.label,
          x: sub.map((d) => shortDate(d.date)),
          y: sub.map((d) => d.lag),
          marker: { color: g.color },
          customdata: sub.map((d) => [d.date, d.expiry, d.dte.toFixed(1), d.events]),
          hovertemplate:
            "<b>%{customdata[0]}</b> (%{customdata[1]}, %{customdata[2]}d DTE)<br>" +
            "Median Lag L̂: %{y:.0f} ms<br>Jump Events: %{customdata[3]}<extra></extra>"
        });
      });

      layout.barmode = "overlay";
      layout.xaxis = {
        type: "category",
        categoryorder: "array",
        categoryarray: days.map((d) => shortDate(d.date)),
        linecolor: THEME.axis,
        tickangle: -30,
        tickfont: { family: THEME.fontMono, size: 10, color: THEME.muted }
      };
      layout.yaxis = {
        range: [0, 1480],
        ticksuffix: " ms",
        gridcolor: THEME.grid,
        linecolor: THEME.axis,
        tickfont: { family: THEME.fontMono, size: 10.5, color: THEME.muted },
        title: { text: "Median Quote Lag L̂ (ms)", font: { size: 11.5, color: THEME.muted } }
      };

      // Starbase launch divider between Jul 26 (index 11) and Aug 26 (index 12)
      layout.shapes.push({
        type: "line",
        xref: "x",
        yref: "paper",
        x0: 11.5,
        x1: 11.5,
        y0: 0,
        y1: 1,
        line: { color: THEME.accent, width: 1.4, dash: "dot" }
      });

      layout.annotations.push(
        {
          text: "Starbase launch →",
          xref: "x",
          yref: "paper",
          x: 11.5,
          y: 0.95,
          xanchor: "right",
          xshift: -8,
          showarrow: false,
          font: { family: THEME.fontMono, size: 10.5, color: THEME.accent }
        },
        {
          text: "Post median: 125 ms<br>(vs 325 ms Pre)",
          xref: "x",
          yref: "paper",
          x: 13.5,
          y: 0.72,
          xanchor: "center",
          showarrow: false,
          font: { family: THEME.fontMono, size: 10.2, color: THEME.accent }
        }
      );
    } else if (tab === "queue") {
      const oos = DATA.days.filter((d) => d.is_oos);
      const labels = oos.map((d) => shortDate(d.date));

      traces.push({
        type: "bar",
        name: "Queue-Aware (Cons)",
        x: labels,
        y: oos.map((d) => d.cons_pnl),
        marker: { color: THEME.teal },
        customdata: oos.map((d) => [d.date, d.dte.toFixed(1), d.cons_fills]),
        hovertemplate: "<b>%{customdata[0]} · Queue-Aware</b><br>PnL: $%{y:,.2f}<br>Fills: %{customdata[2]} (DTE %{customdata[1]}d)<extra></extra>"
      });

      traces.push({
        type: "bar",
        name: "Touch-Fill (Opt)",
        x: labels,
        y: oos.map((d) => d.opt_pnl),
        marker: { color: THEME.accent },
        customdata: oos.map((d) => [d.date, d.touch_bias, d.opt_fills]),
        hovertemplate: "<b>%{customdata[0]} · Touch-Fill</b><br>PnL: $%{y:,.2f}<br>Fills: %{customdata[2]}<br>Bias (Opt−Cons): $%{customdata[1]:,.2f}<extra></extra>"
      });

      layout.barmode = "group";
      layout.xaxis = {
        type: "category",
        linecolor: THEME.axis,
        tickangle: -28,
        tickfont: { family: THEME.fontMono, size: 10, color: THEME.muted }
      };
      layout.yaxis = {
        range: [-2650, 820],
        tickprefix: "$",
        gridcolor: THEME.grid,
        zeroline: true,
        zerolinecolor: THEME.zeroLine,
        linecolor: THEME.axis,
        tickfont: { family: THEME.fontMono, size: 10.5, color: THEME.muted },
        title: { text: "Daily Total MtM PnL (USD)", font: { size: 11.5, color: THEME.muted } }
      };

      layout.annotations.push(
        {
          text: "11/12 OOS days overstated · −$4,319 bias (p = 0.024)",
          xref: "paper",
          yref: "paper",
          x: 0.98,
          y: 0.05,
          xanchor: "right",
          yanchor: "bottom",
          showarrow: false,
          font: { family: THEME.fontMono, size: 10.5, color: THEME.accent }
        },
        {
          text: "Jul 26 outlier (+$451)",
          xref: "x",
          yref: "y",
          x: "Jul 26",
          y: 451.49,
          ax: 0,
          ay: -28,
          showarrow: true,
          arrowhead: 2,
          arrowsize: 0.8,
          arrowwidth: 1.1,
          arrowcolor: THEME.teal,
          font: { family: THEME.fontMono, size: 10, color: THEME.teal }
        }
      );
    } else if (tab === "hedge") {
      const h = DATA.robustness.hedge;
      const xs = h.map((r) => r.label);

      traces.push({
        type: "scatter",
        mode: "lines+markers",
        name: "Pre-Fee Alpha (Spread + Hedged Inv)",
        x: xs,
        y: h.map((r) => r.pre_fee_alpha),
        line: { color: THEME.positive, width: 2.6 },
        marker: { color: THEME.positive, size: 8, line: { color: THEME.plot, width: 1.3 } },
        customdata: h.map((r) => [r.hedges, r.inv_hedged]),
        hovertemplate: "<b>%{x} · Pre-Fee Alpha</b><br>Alpha: $%{y:+,.2f}<br>Hedged Inv: $%{customdata[1]:+,.2f} (%{customdata[0]} hedges)<extra></extra>"
      });

      traces.push({
        type: "scatter",
        mode: "lines+markers",
        name: "Net OOS PnL (Retail 3 bps Fees)",
        x: xs,
        y: h.map((r) => r.cum_pnl),
        line: { color: THEME.teal, width: 2.4, dash: "dash" },
        marker: { color: THEME.teal, size: 7.5, line: { color: THEME.plot, width: 1.3 } },
        customdata: h.map((r) => [r.mean_dd, r.perp_fees]),
        hovertemplate: "<b>%{x} · Net Retail PnL</b><br>Cum PnL: $%{y:+,.2f}<br>Mean Max DD: $%{customdata[0]:.2f}<br>Perp Fees: $%{customdata[1]:+,.2f}<extra></extra>"
      });

      layout.xaxis = {
        type: "category",
        linecolor: THEME.axis,
        tickfont: { family: THEME.fontMono, size: 11, color: THEME.text },
        title: { text: "Delta Hedge Rebalance Threshold (12-Day OOS)", font: { size: 11.5, color: THEME.muted } }
      };
      layout.yaxis = {
        range: [-1750, 920],
        tickprefix: "$",
        gridcolor: THEME.grid,
        zeroline: true,
        zerolinecolor: THEME.zeroLine,
        zerolinewidth: 1.3,
        linecolor: THEME.axis,
        tickfont: { family: THEME.fontMono, size: 10.5, color: THEME.muted },
        title: { text: "12-Day Cumulative USD", font: { size: 11.5, color: THEME.muted } }
      };

      layout.annotations.push({
        text: "0.05 BTC: pre-fee α flips +$592 (DD halved $265 → $126)",
        xref: "x",
        yref: "y",
        x: "0.05 BTC",
        y: 591.56,
        ax: -145,
        ay: -28,
        xanchor: "right",
        showarrow: true,
        arrowhead: 2,
        arrowsize: 0.85,
        arrowwidth: 1.2,
        arrowcolor: THEME.positive,
        font: { family: THEME.fontMono, size: 10.2, color: THEME.positive }
      });
    } else if (tab === "fee") {
      const fees = DATA.robustness.fee;
      const hBase = DATA.robustness.hedge[0]; // 0.50 BTC
      const hTight = DATA.robustness.hedge[3]; // 0.05 BTC
      const xs = fees.map((f) => f.label);

      const yBase = fees.map((f) => f.cum_pnl);
      const yTightStd = fees.map((f) => +(hTight.spread + hTight.inv_hedged + hTight.hedge_cost + f.opt_fees + hTight.perp_fees).toFixed(2));
      const yTightZeroPerp = fees.map((f) => +(hTight.spread + hTight.inv_hedged + hTight.hedge_cost + f.opt_fees).toFixed(2));

      traces.push({
        type: "scatter",
        mode: "lines+markers",
        name: "Baseline 0.50 BTC (std perp)",
        x: xs,
        y: yBase,
        line: { color: THEME.accent, width: 2.2, dash: "dash" },
        marker: { color: THEME.accent, size: 7, line: { color: THEME.plot, width: 1.2 } },
        hovertemplate: "<b>0.50 BTC · %{x} opt fee</b><br>12d OOS PnL: $%{y:+,.2f}<extra></extra>"
      });

      traces.push({
        type: "scatter",
        mode: "lines+markers",
        name: "0.05 BTC + std perp taker",
        x: xs,
        y: yTightStd,
        line: { color: THEME.teal, width: 2.4 },
        marker: { color: THEME.teal, size: 7.5, line: { color: THEME.plot, width: 1.2 } },
        hovertemplate: "<b>0.05 BTC (std perp) · %{x} opt fee</b><br>12d OOS PnL: $%{y:+,.2f}<extra></extra>"
      });

      traces.push({
        type: "scatter",
        mode: "lines+markers",
        name: "0.05 BTC + 0 bps perp maker",
        x: xs,
        y: yTightZeroPerp,
        line: { color: THEME.positive, width: 2.4, dash: "dot" },
        marker: { color: THEME.positive, size: 7.5, line: { color: THEME.plot, width: 1.2 } },
        hovertemplate: "<b>0.05 BTC (0 bps perp) · %{x} opt fee</b><br>12d OOS PnL: $%{y:+,.2f}<extra></extra>"
      });

      layout.xaxis = {
        type: "category",
        linecolor: THEME.axis,
        tickfont: { family: THEME.fontMono, size: 11, color: THEME.text },
        title: { text: "Option Fee Tier (with Deribit 12.5% Premium Cap)", font: { size: 11.5, color: THEME.muted } }
      };
      layout.yaxis = {
        range: [-1700, 960],
        tickprefix: "$",
        gridcolor: THEME.grid,
        zeroline: true,
        zerolinecolor: THEME.zeroLine,
        zerolinewidth: 1.4,
        linecolor: THEME.axis,
        tickfont: { family: THEME.fontMono, size: 10.5, color: THEME.muted },
        title: { text: "12-Day OOS Counterfactual PnL (USD)", font: { size: 11.5, color: THEME.muted } }
      };

      layout.annotations.push(
        {
          text: "Rebates alone stay −$542",
          xref: "x",
          yref: "y",
          x: "-0.5 bps",
          y: -541.96,
          ax: -96,
          ay: 36,
          xanchor: "right",
          showarrow: true,
          arrowhead: 2,
          arrowsize: 0.85,
          arrowwidth: 1.1,
          arrowcolor: THEME.accent,
          font: { family: THEME.fontMono, size: 10.2, color: THEME.accent }
        },
        {
          text: "0.05 BTC + 0 bps opt: +$82 (std) / +$568 (0 perp)",
          xref: "paper",
          yref: "paper",
          x: 0.02,
          y: 0.96,
          xanchor: "left",
          yanchor: "top",
          showarrow: false,
          font: { family: THEME.fontMono, size: 10.2, color: THEME.positive }
        }
      );
    }

    return { traces, layout };
  }

  function renderHeroChart() {
    ["lag", "queue", "hedge", "fee"].forEach((t) => {
      const cap = document.getElementById(`caption-${t}`);
      if (cap) cap.hidden = t !== activeTab;
    });
    if (!hasPlotly) return;
    const { traces, layout } = buildChartSpec(activeTab, false);
    Plotly.react(heroPlotEl, traces, layout, {
      responsive: true,
      displaylogo: false,
      modeBarButtonsToRemove: ["select2d", "lasso2d", "autoScale2d"]
    });
  }

  function activateTab(btn) {
    activeTab = btn.dataset.tab;
    tabButtons.forEach((b) => {
      const selected = b === btn;
      b.classList.toggle("is-active", selected);
      b.setAttribute("aria-selected", String(selected));
    });
    renderHeroChart();
  }

  tabButtons.forEach((btn, idx) => {
    btn.addEventListener("click", () => activateTab(btn));
    btn.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") {
        const next = tabButtons[(idx + 1) % tabButtons.length];
        next.focus();
        activateTab(next);
      } else if (e.key === "ArrowLeft") {
        const prev = tabButtons[(idx - 1 + tabButtons.length) % tabButtons.length];
        prev.focus();
        activateTab(prev);
      }
    });
  });

  renderHeroChart();

  // Appendix 16-Day Filterable & Sortable Panel Table
  const tbody = document.getElementById("panelTbody");
  const tfoot = document.getElementById("panelTfoot");
  const countLabel = document.getElementById("tableCountLabel");
  const filterBtns = Array.from(document.querySelectorAll("#tableFilters .lens-btn"));
  const sortHeaders = Array.from(document.querySelectorAll("#panelTable th.sortable"));

  let currentFilter = "all";
  let sortCol = "date";
  let sortAsc = true;

  function median(arr) {
    if (!arr.length) return 0;
    const s = arr.slice().sort((a, b) => a - b);
    const m = Math.floor(s.length / 2);
    return s.length % 2 ? s[m] : 0.5 * (s[m - 1] + s[m]);
  }

  function renderPanelTable() {
    if (!tbody || !tfoot) return;
    const rows = DATA.days.filter((d) => {
      if (currentFilter === "oos") return d.is_oos;
      if (currentFilter === "dev") return !d.is_oos;
      if (currentFilter === "pre") return d.regime === "Pre-Starbase";
      if (currentFilter === "post") return d.regime === "Post-Starbase";
      if (currentFilter === "short_dte") return d.dte <= 7.0;
      return true;
    });

    rows.sort((a, b) => {
      const va = a[sortCol];
      const vb = b[sortCol];
      if (typeof va === "string") return sortAsc ? va.localeCompare(vb) : vb.localeCompare(va);
      return sortAsc ? va - vb : vb - va;
    });

    if (countLabel) countLabel.textContent = `Showing ${rows.length} of ${DATA.days.length} days`;

    tbody.innerHTML = rows
      .map(
        (d) =>
          `<tr>` +
          `<td class="mono">${d.date}</td>` +
          `<td class="mono muted">${d.split}</td>` +
          `<td class="num mono">${d.dte.toFixed(1)}</td>` +
          `<td class="num mono">${d.rv_ann.toFixed(1)}</td>` +
          `<td class="num mono">${d.lag.toFixed(0)}</td>` +
          `<td class="num mono">${d.pi.toFixed(1)}%</td>` +
          `<td class="num mono">${d.hedged_m10.toFixed(3)}</td>` +
          `<td class="num mono ${d.cons_pnl >= 0 ? "txt-emerald" : "txt-amber"}">${fmtUSD(d.cons_pnl)}</td>` +
          `<td class="num mono ${d.opt_pnl >= 0 ? "txt-emerald" : "txt-amber"}">${fmtUSD(d.opt_pnl)}</td>` +
          `<td class="num mono">${fmtUSD(d.touch_bias)}</td>` +
          `</tr>`
      )
      .join("");

    const sumCons = rows.reduce((s, d) => s + d.cons_pnl, 0);
    const sumOpt = rows.reduce((s, d) => s + d.opt_pnl, 0);
    const sumBias = rows.reduce((s, d) => s + d.touch_bias, 0);
    const medLag = median(rows.map((d) => d.lag));
    const medPi = median(rows.map((d) => d.pi));
    const medM10 = median(rows.map((d) => d.hedged_m10));

    tfoot.innerHTML =
      `<tr>` +
      `<td>Summary (${rows.length}d)</td>` +
      `<td>Med / Sum</td>` +
      `<td class="num">—</td>` +
      `<td class="num">—</td>` +
      `<td class="num">${medLag.toFixed(0)}</td>` +
      `<td class="num">${medPi.toFixed(1)}%</td>` +
      `<td class="num">${medM10.toFixed(3)}</td>` +
      `<td class="num">${fmtUSD(sumCons)}</td>` +
      `<td class="num">${fmtUSD(sumOpt)}</td>` +
      `<td class="num">${fmtUSD(sumBias)}</td>` +
      `</tr>`;
  }

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      currentFilter = btn.dataset.filter;
      filterBtns.forEach((b) => b.classList.toggle("is-active", b === btn));
      renderPanelTable();
    });
  });

  sortHeaders.forEach((th) => {
    th.addEventListener("click", () => {
      const col = th.dataset.sort;
      if (sortCol === col) sortAsc = !sortAsc;
      else {
        sortCol = col;
        sortAsc = col === "date";
      }
      sortHeaders.forEach((h) => h.classList.toggle("is-sorted", h === th));
      renderPanelTable();
    });
  });

  renderPanelTable();

  // Lightbox Modal (race-condition-free Plotly promise sequencing)
  const lightbox = document.getElementById("lightbox");
  const lightboxPlot = document.getElementById("lightbox-plot");
  const lightboxTitle = document.getElementById("lightbox-title");
  const lightboxClose = document.getElementById("lightbox-close");
  const backdrop = lightbox ? lightbox.querySelector(".lightbox-backdrop") : null;
  const heroZoomBtn = document.getElementById("hero-zoom-btn");

  let lbPlotPromise = Promise.resolve();
  let lbSession = 0;

  function openLightbox() {
    if (!lightbox || !lightboxPlot || !hasPlotly) return;
    lightbox.hidden = false;
    const session = ++lbSession;
    if (lightboxTitle) lightboxTitle.textContent = TAB_TITLES[activeTab] || "";
    const { traces, layout } = buildChartSpec(activeTab, true);
    lbPlotPromise = lbPlotPromise
      .catch(() => {})
      .then(() => {
        if (session !== lbSession || lightbox.hidden) return;
        return Plotly.react(lightboxPlot, traces, layout, { responsive: true, displaylogo: false });
      })
      .catch(() => {});
    if (lightboxClose) lightboxClose.focus();
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.hidden = true;
    const session = ++lbSession;
    if (hasPlotly && lightboxPlot) {
      lbPlotPromise = lbPlotPromise
        .catch(() => {})
        .then(() => {
          if (session === lbSession && lightbox.hidden && lightboxPlot._fullLayout) {
            Plotly.purge(lightboxPlot);
          }
        })
        .catch(() => {});
    }
  }

  if (heroZoomBtn) heroZoomBtn.addEventListener("click", openLightbox);
  if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);
  if (backdrop) backdrop.addEventListener("click", closeLightbox);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && lightbox && !lightbox.hidden) closeLightbox();
  });

  document.querySelectorAll("[data-open-appendix]").forEach((link) => {
    link.addEventListener("click", () => {
      const drawer = document.querySelector("#appendix details");
      if (drawer) drawer.open = true;
    });
  });

  window.addEventListener("ft:themechange", () => {
    renderHeroChart();
    if (lightbox && !lightbox.hidden && hasPlotly && lightboxPlot) {
      const session = lbSession;
      const { traces, layout } = buildChartSpec(activeTab, true);
      lbPlotPromise = lbPlotPromise
        .catch(() => {})
        .then(() => {
          if (session !== lbSession || lightbox.hidden) return;
          return Plotly.react(lightboxPlot, traces, layout, { responsive: true, displaylogo: false });
        })
        .catch(() => {});
    }
  });
});
