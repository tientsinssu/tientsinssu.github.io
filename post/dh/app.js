/* Interactive Plotly charts for Autocallable Deep Hedging Audit (matching /post/spx architecture) */
document.addEventListener("DOMContentLoaded", () => {
  const heroPlotEl = document.getElementById("hero-plot");
  if (!heroPlotEl) return;

  const hasPlotly = typeof Plotly !== "undefined";

  const REPO_DATA = {
    drift: {
      x: [-20, -10, 0, 10, 20],
      sampleDrift: -2.99,
      byLimit: {
        "0.1": {
          passive: [5.0513, 6.1266, 7.2019, 8.2772, 9.3525],
          cplus: [-2.0677, 2.5475, 7.1627, 11.7779, 16.3932],
          alwaysShort: [-2.1847, 2.4865, 7.1578, 11.8290, 16.5002],
          es1Passive: [314.27, 314.33, 314.38, 314.44, 314.50],
          es1Cplus: [314.47, 320.52, 326.58, 332.67, 338.77],
          es1AlwaysShort: [312.30, 320.10, 327.91, 335.73, 343.57],
          yRange: [-5.5, 20.5]
        },
        "0.2": {
          passive: [3.6551, 5.4467, 7.2383, 9.0299, 10.8215],
          cplus: [-11.2520, -2.0217, 7.2086, 16.4389, 25.6692],
          alwaysShort: [-11.4872, -2.1448, 7.1976, 16.5400, 25.8825],
          es1Passive: [315.62, 316.05, 316.47, 316.91, 317.43],
          es1Cplus: [315.96, 328.11, 340.28, 352.46, 364.63],
          es1AlwaysShort: [311.47, 327.10, 342.74, 358.49, 374.25],
          yRange: [-17, 32]
        },
        "0.5": {
          passive: [3.1346, 5.1924, 7.2503, 9.3082, 11.3660],
          cplus: [-39.2167, -15.9441, 7.3286, 30.6012, 53.8739],
          alwaysShort: [-39.3948, -16.0387, 7.3173, 30.6733, 54.0293],
          es1Passive: [319.60, 317.98, 316.36, 314.75, 313.20],
          es1Cplus: [313.11, 349.57, 386.23, 423.17, 460.21],
          es1AlwaysShort: [309.43, 348.61, 388.08, 427.82, 467.55],
          yRange: [-48, 66]
        }
      }
    },

    borrow: {
      x: [0, 2, 5],
      byLimit: {
        "0.1": {
          passive: [32.9905, 33.3162, 33.8048],
          cplus: [32.3021, 33.0200, 34.0969],
          alwaysShort: [32.2990, 33.0174, 34.0950],
          es1Passive: [106.38, 106.77, 107.36],
          es1Cplus: [109.27, 110.01, 111.11],
          es1AlwaysShort: [109.20, 109.93, 111.04],
          yRange: [31.9, 34.7],
          crossX: 3.51,
          crossY: 33.56
        },
        "0.2": {
          passive: [32.7998, 33.2740, 33.9853],
          cplus: [31.2718, 32.7077, 34.8615],
          alwaysShort: [31.2657, 32.7024, 34.8576],
          es1Passive: [109.24, 109.81, 110.68],
          es1Cplus: [117.68, 119.14, 121.33],
          es1AlwaysShort: [117.54, 118.99, 121.20],
          yRange: [30.5, 36.0],
          crossX: 3.18,
          crossY: 33.55
        },
        "0.5": {
          passive: [32.6962, 33.2394, 34.0542],
          cplus: [28.1716, 31.7622, 37.1482],
          alwaysShort: [28.1657, 31.7576, 37.1455],
          es1Passive: [109.41, 110.02, 110.94],
          es1Cplus: [142.68, 146.33, 151.83],
          es1AlwaysShort: [142.63, 146.25, 151.73],
          yRange: [26.8, 39.2],
          crossX: 2.97,
          crossY: 33.50
        }
      }
    },

    cv: [
      { limit: "L = 0.5", meanBp: -1.549, ciLow: -3.423, ciHigh: 0.417, winRate: "8.88%", cOos: "0.4156%", bOos: "0.4311%" },
      { limit: "L = 0.2", meanBp: -0.022, ciLow: -0.131, ciHigh: 0.085, winRate: "1.96%", cOos: "4.4470%", bOos: "4.4472%" },
      { limit: "L = 0.1", meanBp: -0.054, ciLow: -0.172, ciHigh: 0.065, winRate: "1.04%", cOos: "5.7825%", bOos: "5.7830%" }
    ]
  };

  const TAB_TITLES = {
    drift: "Counterfactual Delta P&L Drift Sweep (5,000 Paths · Single-Seed)",
    borrow: "Desk-Rule Short-Borrow Sensitivity (5,000 Paths · Single-Seed)",
    cv: "5-Fold Cross-Validation Out-of-Sample Δ(Full MLP − Base MLP)"
  };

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
        accentBand: "rgba(232, 108, 148, 0.42)",
        accentSoft: "rgba(232, 108, 148, 0.72)",
        teal: "#5CBCC6",
        tealSoft: "rgba(92, 188, 198, 0.55)",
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
      accentBand: "rgba(153, 15, 61, 0.36)",
      accentSoft: "rgba(153, 15, 61, 0.68)",
      teal: "#0D7680",
      tealSoft: "rgba(13, 118, 128, 0.55)",
      slate: "#7A726B",
      zeroLine: "#A3988E",
      hoverBg: "#FFF9F3",
      hoverBorder: "#B5A99E",
      fontSans: '"Public Sans", -apple-system, sans-serif',
      fontMono: '"JetBrains Mono", ui-monospace, monospace'
    };
  }

  let activeTab = "drift";
  let activeLimit = "0.5";

  const tabButtons = Array.from(document.querySelectorAll(".tab-btn"));
  const lensButtons = Array.from(document.querySelectorAll("#limit-lens .lens-btn"));
  const limitLensEl = document.getElementById("limit-lens");

  function buildChartSpec(tab, limit, isLightbox) {
    const THEME = getTheme();
    const layout = {
      paper_bgcolor: THEME.plot,
      plot_bgcolor: THEME.plot,
      font: { family: THEME.fontSans, size: isLightbox ? 13 : 11.5, color: THEME.text },
      margin: { l: 62, r: 24, t: 54, b: 48 },
      hovermode: "closest",
      hoverlabel: {
        bgcolor: THEME.hoverBg,
        bordercolor: THEME.hoverBorder,
        font: { family: THEME.fontMono, size: 11.5, color: THEME.text }
      },
      showlegend: tab !== "cv",
      legend: {
        orientation: "h",
        x: 0.5,
        xanchor: "center",
        y: 1.04,
        yanchor: "bottom",
        bgcolor: "rgba(0,0,0,0)",
        font: { size: isLightbox ? 12.5 : 11, color: THEME.muted }
      },
      shapes: [],
      annotations: []
    };

    const traces = [];

    if (tab === "drift") {
      const d = REPO_DATA.drift.byLimit[limit];
      const xs = REPO_DATA.drift.x;

      traces.push({
        type: "scatter",
        mode: "lines+markers",
        x: xs,
        y: d.alwaysShort,
        name: "Constant −L (D ≡ −L)",
        line: { color: THEME.accentBand, width: 5.5 },
        marker: { color: THEME.accent, size: 7.5, line: { color: THEME.plot, width: 1.2 } },
        customdata: d.es1AlwaysShort,
        hovertemplate: "<b>Constant −L</b><br>Drift: %{x:+}% p.a.<br>Mean Cost: %{y:.3f}%<br>1% ES: %{customdata:.1f}%<extra></extra>"
      });

      traces.push({
        type: "scatter",
        mode: "lines+markers",
        x: xs,
        y: d.cplus,
        name: "Deep Hedging (Full MLP)",
        line: { color: THEME.teal, width: 2.2 },
        marker: { color: THEME.teal, size: 5.5, line: { color: THEME.plot, width: 1.0 } },
        customdata: d.es1Cplus,
        hovertemplate: "<b>Deep Hedging (Full MLP)</b><br>Drift: %{x:+}% p.a.<br>Mean Cost: %{y:.3f}%<br>1% ES: %{customdata:.1f}%<extra></extra>"
      });

      traces.push({
        type: "scatter",
        mode: "lines+markers",
        x: xs,
        y: d.passive,
        name: "Passive (clipped Delta)",
        line: { color: THEME.slate, width: 2.0, dash: "dash" },
        marker: { color: THEME.slate, size: 5.5, line: { color: THEME.plot, width: 1.0 } },
        customdata: d.es1Passive,
        hovertemplate: "<b>Passive (clipped Delta)</b><br>Drift: %{x:+}% p.a.<br>Mean Cost: %{y:.3f}%<br>1% ES: %{customdata:.1f}%<extra></extra>"
      });

      layout.xaxis = {
        range: [-22, 22],
        tickvals: [-20, -10, 0, 10, 20],
        ticktext: ["−20%", "−10%", "0%", "+10%", "+20%"],
        gridcolor: THEME.grid,
        zeroline: true,
        zerolinecolor: THEME.zeroLine,
        zerolinewidth: 1.2,
        linecolor: THEME.axis,
        tickfont: { family: THEME.fontMono, size: 11, color: THEME.muted },
        title: { text: `Annualized Drift Shock (% p.a.) · Risk Limit L = ${limit}`, font: { size: 11.5, color: THEME.muted } }
      };

      layout.yaxis = {
        range: d.yRange,
        gridcolor: THEME.grid,
        zeroline: true,
        zerolinecolor: THEME.zeroLine,
        zerolinewidth: 1,
        linecolor: THEME.axis,
        ticksuffix: "%",
        tickfont: { family: THEME.fontMono, size: 11, color: THEME.muted },
        title: { text: "Mean Replication Cost E[C] (%)", font: { size: 11.5, color: THEME.muted } }
      };

      // Vertical sample-drift reference line
      layout.shapes.push({
        type: "line",
        xref: "x",
        yref: "paper",
        x0: REPO_DATA.drift.sampleDrift,
        x1: REPO_DATA.drift.sampleDrift,
        y0: 0,
        y1: 1,
        line: { color: THEME.tealSoft, width: 1.2, dash: "dot" }
      });

      layout.annotations.push(
        {
          text: "sample −2.99% p.a.",
          xref: "x",
          yref: "paper",
          x: REPO_DATA.drift.sampleDrift,
          y: 0.96,
          xanchor: "right",
          xshift: -7,
          showarrow: false,
          font: { family: THEME.fontMono, size: 10.5, color: THEME.teal }
        },
        {
          text: `Zero drift: edge vanishes (${d.cplus[2].toFixed(2)}% vs ${d.passive[2].toFixed(2)}%)`,
          xref: "x",
          yref: "y",
          x: 0,
          y: d.cplus[2],
          ax: 76,
          ay: 46,
          xanchor: "left",
          showarrow: true,
          arrowhead: 2,
          arrowsize: 0.85,
          arrowwidth: 1.2,
          arrowcolor: THEME.accent,
          font: { family: THEME.fontMono, size: 10.5, color: THEME.accent }
        }
      );
    } else if (tab === "borrow") {
      const d = REPO_DATA.borrow.byLimit[limit];
      const xs = REPO_DATA.borrow.x;

      traces.push({
        type: "scatter",
        mode: "lines+markers",
        x: xs,
        y: d.alwaysShort,
        name: "Constant −L (D ≡ −L)",
        line: { color: THEME.accentBand, width: 5.5 },
        marker: { color: THEME.accent, size: 7.5, line: { color: THEME.plot, width: 1.2 } },
        customdata: d.es1AlwaysShort,
        hovertemplate: "<b>Constant −L</b><br>Borrow: %{x}% p.a.<br>Desk Cost: %{y:.3f}%<br>1% ES: %{customdata:.1f}%<extra></extra>"
      });

      traces.push({
        type: "scatter",
        mode: "lines+markers",
        x: xs,
        y: d.cplus,
        name: "Deep Hedging (Full MLP)",
        line: { color: THEME.teal, width: 2.2 },
        marker: { color: THEME.teal, size: 5.5, line: { color: THEME.plot, width: 1.0 } },
        customdata: d.es1Cplus,
        hovertemplate: "<b>Deep Hedging (Full MLP)</b><br>Borrow: %{x}% p.a.<br>Desk Cost: %{y:.3f}%<br>1% ES: %{customdata:.1f}%<extra></extra>"
      });

      traces.push({
        type: "scatter",
        mode: "lines+markers",
        x: xs,
        y: d.passive,
        name: "Passive (clipped Delta)",
        line: { color: THEME.slate, width: 2.0, dash: "dash" },
        marker: { color: THEME.slate, size: 5.5, line: { color: THEME.plot, width: 1.0 } },
        customdata: d.es1Passive,
        hovertemplate: "<b>Passive (clipped Delta)</b><br>Borrow: %{x}% p.a.<br>Desk Cost: %{y:.3f}%<br>1% ES: %{customdata:.1f}%<extra></extra>"
      });

      layout.xaxis = {
        range: [-0.35, 5.45],
        tickvals: [0, 2, 5],
        ticktext: ["0% p.a.", "2% p.a.", "5% p.a."],
        gridcolor: THEME.grid,
        zeroline: false,
        linecolor: THEME.axis,
        tickfont: { family: THEME.fontMono, size: 11, color: THEME.muted },
        title: { text: `Short Borrow Rate (% p.a., Desk Profile) · Risk Limit L = ${limit}`, font: { size: 11.5, color: THEME.muted } }
      };

      layout.yaxis = {
        range: d.yRange,
        gridcolor: THEME.grid,
        zeroline: false,
        linecolor: THEME.axis,
        ticksuffix: "%",
        tickfont: { family: THEME.fontMono, size: 11, color: THEME.muted },
        title: { text: "Mean Desk Cost E[C] (%)", font: { size: 11.5, color: THEME.muted } }
      };

      layout.shapes.push({
        type: "line",
        xref: "x",
        yref: "paper",
        x0: d.crossX,
        x1: d.crossX,
        y0: 0,
        y1: 1,
        line: { color: THEME.accentSoft, width: 1.2, dash: "dot" }
      });

      layout.annotations.push({
        text: `Reverses above ${d.crossX.toFixed(1)}% borrow`,
        xref: "x",
        yref: "y",
        x: d.crossX,
        y: d.crossY,
        ax: -78,
        ay: -46,
        xanchor: "right",
        showarrow: true,
        arrowhead: 2,
        arrowsize: 0.85,
        arrowwidth: 1.2,
        arrowcolor: THEME.accent,
        font: { family: THEME.fontMono, size: 10.5, color: THEME.accent }
      });
    } else if (tab === "cv") {
      const rows = REPO_DATA.cv;
      traces.push({
        type: "scatter",
        mode: "markers",
        x: rows.map((r) => r.meanBp),
        y: rows.map((r) => r.limit),
        error_x: {
          type: "data",
          symmetric: false,
          array: rows.map((r) => r.ciHigh - r.meanBp),
          arrayminus: rows.map((r) => r.meanBp - r.ciLow),
          color: THEME.teal,
          thickness: 2.2,
          width: 6
        },
        marker: { color: THEME.teal, size: 8.5, line: { color: THEME.plot, width: 1.5 } },
        customdata: rows.map((r) => [r.bOos, r.cOos, r.ciLow.toFixed(3), r.ciHigh.toFixed(3), r.winRate]),
        hovertemplate:
          "<b>%{y} · 5-Fold CV OOS</b><br>" +
          "Base MLP: %{customdata[0]}<br>" +
          "Full MLP: %{customdata[1]}<br>" +
          "Δ(Full − Base): %{x:.3f} bp<br>" +
          "95% CI: [%{customdata[2]}, +%{customdata[3]}] bp<br>" +
          "Path Win Rate: %{customdata[4]}<extra></extra>"
      });

      layout.margin = { l: 74, r: 26, t: 44, b: 52 };
      layout.xaxis = {
        range: [-4.0, 1.35],
        dtick: 1,
        ticksuffix: " bp",
        gridcolor: THEME.grid,
        zeroline: false,
        linecolor: THEME.axis,
        tickfont: { family: THEME.fontMono, size: 11, color: THEME.muted },
        title: { text: "OOS paired difference Δ(Full MLP − Base MLP) in bp · negative favors Full MLP", font: { size: 11.5, color: THEME.muted } }
      };
      layout.yaxis = {
        type: "category",
        range: [-0.72, 2.48],
        gridcolor: THEME.grid,
        linecolor: THEME.axis,
        tickfont: { family: THEME.fontMono, size: 11.5, color: THEME.text }
      };

      layout.shapes.push({
        type: "line",
        xref: "x",
        yref: "paper",
        x0: 0,
        x1: 0,
        y0: 0,
        y1: 1,
        line: { color: THEME.accent, width: 1.5, dash: "dash" }
      });

      rows.forEach((r) => {
        const nearZero = r.meanBp > -0.5;
        layout.annotations.push({
          text: `${r.meanBp.toFixed(2)} bp [${r.ciLow.toFixed(2)}, +${r.ciHigh.toFixed(2)}]`,
          xref: "x",
          yref: "y",
          x: nearZero ? -0.22 : r.meanBp,
          y: r.limit,
          xanchor: nearZero ? "right" : "center",
          yshift: 18,
          showarrow: false,
          font: { family: THEME.fontMono, size: 10.5, color: THEME.muted }
        });
      });

      layout.annotations.push(
        {
          text: "No difference (0 bp)",
          xref: "x",
          yref: "paper",
          x: 0,
          y: 1.03,
          xanchor: "center",
          yanchor: "bottom",
          showarrow: false,
          font: { family: THEME.fontMono, size: 10.5, color: THEME.accent }
        },
        {
          text: "OOS avg Δ = −0.54 bp · All 95% CIs span 0",
          xref: "paper",
          yref: "paper",
          x: 0.02,
          y: 0.03,
          xanchor: "left",
          yanchor: "bottom",
          showarrow: false,
          font: { family: THEME.fontMono, size: 10.5, color: THEME.accent }
        }
      );
    }

    return { traces, layout };
  }

  function renderHeroChart() {
    ["drift", "borrow", "cv"].forEach((t) => {
      const cap = document.getElementById(`caption-${t}`);
      if (cap) cap.hidden = t !== activeTab;
    });
    if (limitLensEl) {
      limitLensEl.hidden = activeTab === "cv";
    }
    if (!hasPlotly) return;

    const { traces, layout } = buildChartSpec(activeTab, activeLimit, false);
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

  lensButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      activeLimit = btn.dataset.limit;
      lensButtons.forEach((b) => b.classList.toggle("is-active", b === btn));
      renderHeroChart();
    });
  });

  renderHeroChart();

  // Lightbox Modal with race-condition-free Plotly promise sequencing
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
    const { traces, layout } = buildChartSpec(activeTab, activeLimit, true);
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
      const { traces, layout } = buildChartSpec(activeTab, activeLimit, true);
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
