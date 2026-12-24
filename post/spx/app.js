/* Interactive FT-themed Plotly charts & lightbox for SPX / VIX Joint Smile Calibration */
document.addEventListener("DOMContentLoaded", () => {
  const DATA = window.CALIBRATION_DATA || null;
  const hasPlotly = typeof Plotly !== "undefined" && DATA !== null;

  function getTheme() {
    const dark = document.documentElement.classList.contains("dark");
    if (dark) {
      return {
        paper: "rgba(0,0,0,0)",
        plot: "#22262E",
        grid: "#383D48",
        minorGrid: "#2D323C",
        axis: "#5D6472",
        text: "#F2DFCE",
        muted: "#B8AA9D",
        teal: "#5CBCC6",
        tealBand: "rgba(92, 188, 198, 0.78)",
        accent: "#E86C94",
        accentDot: "rgba(232, 108, 148, 0.45)",
        positive: "#5CC492",
        ochre: "#E5A142",
        ochreFill: "rgba(229, 161, 66, 0.12)",
        ochreLine: "rgba(229, 161, 66, 0.42)",
        ochreBoxBg: "rgba(30, 34, 42, 0.94)",
        slate: "#8F97A6",
        slateDark: "#C5CCD6",
        curve: "#F7EBDF",
        shade: "rgba(92, 196, 146, 0.11)",
        shadeBorder: "rgba(92, 196, 146, 0.30)",
        extrap: "rgba(184, 170, 157, 0.09)",
        barBorder: "#22262E",
        hoverBg: "#1E222A",
        hoverBorder: "#4D525C",
        hoverText: "#F2DFCE",
        fontSans: '"Public Sans", -apple-system, "PingFang SC", sans-serif',
        fontMono: '"JetBrains Mono", ui-monospace, monospace'
      };
    }
    return {
      paper: "rgba(0,0,0,0)",
      plot: "#FFF9F3",
      grid: "#E4D8CC",
      minorGrid: "#EFE6DC",
      axis: "#B5A99E",
      text: "#33302E",
      muted: "#66605C",
      teal: "#0D7680",
      tealBand: "rgba(13, 118, 128, 0.74)",
      accent: "#990F3D",
      accentDot: "rgba(153, 15, 61, 0.42)",
      positive: "#1E7A56",
      ochre: "#B85D00",
      ochreFill: "rgba(184, 93, 0, 0.08)",
      ochreLine: "rgba(184, 93, 0, 0.34)",
      ochreBoxBg: "rgba(255, 249, 243, 0.94)",
      slate: "#8C847D",
      slateDark: "#57524E",
      curve: "#1E1B18",
      shade: "rgba(30, 122, 86, 0.09)",
      shadeBorder: "rgba(30, 122, 86, 0.28)",
      extrap: "rgba(102, 96, 92, 0.08)",
      barBorder: "#FFF9F3",
      hoverBg: "#FFF9F3",
      hoverBorder: "#B5A99E",
      hoverText: "#33302E",
      fontSans: '"Public Sans", -apple-system, "PingFang SC", sans-serif',
      fontMono: '"JetBrains Mono", ui-monospace, monospace'
    };
  }

  const CHAIN_LABELS = {
    SPXW: "SPXW (5d expiry)",
    VIX: "VIX (5d expiry)",
    SPX: "SPX (35d expiry)"
  };

  const TAB_TITLES = {
    smile: "Figure 1 · Full-Chain Implied Volatility Smile (Market Bid–Ask vs Calibrated Model)",
    oos: "Figure 2 · Out-of-Sample Holdout Residuals (216-Strike Anchored vs 48-Node Baseline)",
    bands: "Figure 3 · Projected Newton Dual Trajectories (Point-Target Equality vs Bid–Ask Intervals)",
    residuals: "Figure 4 · Full-Chain Half-Spread Residuals (In-Domain vs Outside-Domain)"
  };

  const FALLBACK_IMAGES = {
    smile: { src: "./assets/smile_iv.png", alt: "Implied volatility smile across SPXW, VIX, and SPX" },
    oos: { src: "./assets/oos_holdout.png", alt: "Out-of-sample holdout residual histogram" },
    bands: { src: "./assets/beta_eq_vs_interval.png", alt: "Equality vs interval dual multiplier norms" },
    residuals: { src: "./assets/fit_main.png", alt: "Full-chain in-sample residual histogram" }
  };

  let activeTab = "smile";
  let activeChain = "SPXW";

  const heroPlotEl = document.getElementById("hero-plot");
  const fallbackImg = document.getElementById("hero-fallback-img");
  const chainLensEl = document.getElementById("chain-lens");
  const tabButtons = Array.from(document.querySelectorAll(".tab-btn"));
  const lensButtons = Array.from(document.querySelectorAll("#chain-lens .lens-btn"));

  function updateLensButtons() {
    lensButtons.forEach((b) => {
      b.classList.toggle("is-active", b.dataset.chain === activeChain);
    });
  }
  updateLensButtons();

  function buildSmileTraces(root, chainData, xaxis, yaxis, showLegend, single, THEME) {
    const q = chainData.quotes;
    const lx = [];
    const ly = [];
    const mx = [];
    const my = [];
    const mcustom = [];

    for (let i = 0; i < q.strike.length; i++) {
      const s = q.strike[i];
      const b = q.bid_iv[i];
      const a = q.ask_iv[i];
      const m = q.model_iv[i];
      if (b == null || a == null) continue;
      lx.push(s, s, null);
      ly.push(b, a, null);
      mx.push(s);
      my.push(0.5 * (b + a));
      mcustom.push([
        root,
        q.type[i],
        b.toFixed(2),
        a.toFixed(2),
        m != null ? `${m.toFixed(2)}%` : "off-support",
        q.in_domain[i] ? "in-domain" : "outside domain"
      ]);
    }

    return [
      {
        type: "scatter",
        mode: "lines",
        x: lx,
        y: ly,
        xaxis,
        yaxis,
        name: "market bid–ask band",
        legendgroup: "bidask",
        showlegend: showLegend,
        line: { color: THEME.tealBand, width: single ? 2.4 : 1.7 },
        hoverinfo: "skip"
      },
      {
        type: "scatter",
        mode: "markers",
        x: mx,
        y: my,
        customdata: mcustom,
        xaxis,
        yaxis,
        name: "market bid–ask band",
        legendgroup: "bidask",
        showlegend: false,
        marker: { size: 9, opacity: 0, color: THEME.teal },
        hovertemplate:
          "<b>%{customdata[0]} %{x:,.0f} (%{customdata[1]})</b> · %{customdata[5]}<br>" +
          "Model IV: <b>%{customdata[4]}</b><br>" +
          "Bid–Ask:  %{customdata[2]}% – %{customdata[3]}%<extra></extra>"
      },
      {
        type: "scatter",
        mode: "lines",
        x: chainData.curve.strike,
        y: chainData.curve.iv,
        xaxis,
        yaxis,
        name: "calibrated model",
        legendgroup: "model",
        showlegend: showLegend,
        line: { color: THEME.curve, width: single ? 2.1 : 1.5 },
        connectgaps: false,
        hovertemplate: `<b>${root} Model</b><br>Strike: %{x:,.1f}<br>IV: %{y:.2f}%<extra></extra>`
      }
    ];
  }

  function buildStepHistCoords(bins, counts) {
    const x = [bins[0]];
    const y = [0];
    for (let i = 0; i < counts.length; i++) {
      x.push(bins[i], bins[i + 1]);
      y.push(counts[i], counts[i]);
    }
    x.push(bins[bins.length - 1]);
    y.push(0);
    return { x, y };
  }

  function buildChartSpec(tab, chainFilter, isLightbox = false) {
    const THEME = getTheme();
    const roots = chainFilter === "ALL" ? ["SPXW", "VIX", "SPX"] : [chainFilter];
    const single = roots.length === 1;

    const layout = {
      paper_bgcolor: THEME.paper,
      plot_bgcolor: THEME.plot,
      font: { family: THEME.fontSans, color: THEME.muted, size: isLightbox ? 12.5 : 11.5 },
      hovermode: "closest",
      hoverlabel: {
        bgcolor: THEME.hoverBg,
        bordercolor: THEME.hoverBorder,
        font: { family: THEME.fontMono, size: 11.5, color: THEME.hoverText }
      },
      margin: single
        ? { l: 58, r: 20, t: 54, b: 48 }
        : { l: 48, r: 14, t: 58, b: 42 },
      legend: {
        orientation: "h",
        x: 0.5,
        xanchor: "center",
        y: 1.11,
        yanchor: "bottom",
        bgcolor: "rgba(0,0,0,0)",
        font: { size: 11, color: THEME.text }
      },
      annotations: [],
      shapes: []
    };

    const traces = [];

    if (tab === "smile") {
      roots.forEach((root, idx) => {
        const d = DATA.smile_iv[root];
        const xid = idx === 0 ? "x" : `x${idx + 1}`;
        const yid = idx === 0 ? "y" : `y${idx + 1}`;
        const xaxis = idx === 0 ? "xaxis" : `xaxis${idx + 1}`;
        const yaxis = idx === 0 ? "yaxis" : `yaxis${idx + 1}`;
        const domainSpan = single
          ? [0, 1]
          : idx === 0
            ? [0, 0.295]
            : idx === 1
              ? [0.352, 0.648]
              : [0.705, 1];

        traces.push(...buildSmileTraces(root, d, xid, yid, idx === 0, single, THEME));

        layout[xaxis] = {
          domain: domainSpan,
          range: d.xlim,
          gridcolor: THEME.grid,
          zeroline: false,
          linecolor: THEME.axis,
          tickfont: { family: THEME.fontMono, size: single ? 11 : 9.5, color: THEME.muted },
          title: single ? { text: `${CHAIN_LABELS[root]} Strike`, font: { size: 11.5, color: THEME.muted } } : undefined
        };
        layout[yaxis] = {
          anchor: xid,
          range: d.ylim,
          gridcolor: THEME.grid,
          zeroline: false,
          linecolor: THEME.axis,
          tickfont: { family: THEME.fontMono, size: single ? 11 : 9.5, color: THEME.muted },
          title: idx === 0 ? { text: "Black Implied Vol (%)", font: { size: 11.5, color: THEME.muted } } : undefined
        };

        if (d.xlim[0] < d.domain[0]) {
          layout.shapes.push({
            type: "rect",
            xref: xid,
            yref: yid,
            x0: d.xlim[0],
            x1: d.domain[0],
            y0: 0,
            y1: d.ylim[1],
            fillcolor: THEME.extrap,
            line: { width: 0 },
            layer: "below"
          });
        }
        if (d.domain[1] < d.xlim[1]) {
          layout.shapes.push({
            type: "rect",
            xref: xid,
            yref: yid,
            x0: d.domain[1],
            x1: d.xlim[1],
            y0: 0,
            y1: d.ylim[1],
            fillcolor: THEME.extrap,
            line: { width: 0 },
            layer: "below"
          });
        }

        if (root === "VIX") {
          layout.shapes.push({
            type: "rect",
            xref: xid,
            yref: yid,
            x0: 35,
            x1: 38,
            y0: 0,
            y1: d.ylim[1],
            fillcolor: THEME.ochreFill,
            line: { color: THEME.ochreLine, width: 1, dash: "dot" },
            layer: "below"
          });
          layout.annotations.push({
            text: single
              ? "Raw mid butterfly arb<br>strikes 35/36/38 (+1.34e-3)"
              : "Mid arb 35–38<br>(+1.34e-3)",
            xref: xid,
            yref: yid,
            x: 36.5,
            y: 278,
            ax: single ? -92 : -28,
            ay: single ? 84 : 74,
            showarrow: true,
            arrowhead: 2,
            arrowsize: 0.8,
            arrowwidth: 1.1,
            arrowcolor: THEME.ochre,
            align: "left",
            bgcolor: THEME.ochreBoxBg,
            bordercolor: THEME.ochreLine,
            borderwidth: 1,
            borderpad: 4,
            font: { family: THEME.fontMono, size: single ? 10 : 8.5, color: THEME.ochre }
          });
        }

        layout.annotations.push({
          text: single
            ? `<b>${CHAIN_LABELS[root]}</b> <span style="color:${THEME.muted}">(${d.omitted} zero-OTM-bid quotes omitted)</span>`
            : `<b>${root}</b>`,
          xref: "paper",
          yref: "paper",
          x: 0.5 * (domainSpan[0] + domainSpan[1]),
          y: 1.02,
          xanchor: "center",
          yanchor: "bottom",
          showarrow: false,
          font: { size: single ? 12 : 11, color: THEME.text }
        });
      });
    } else if (tab === "oos") {
      const bins = DATA.oos_holdout.bins;
      roots.forEach((root, idx) => {
        const d = DATA.oos_holdout.chains[root];
        const xid = idx === 0 ? "x" : `x${idx + 1}`;
        const yid = idx === 0 ? "y" : `y${idx + 1}`;
        const xaxis = idx === 0 ? "xaxis" : `xaxis${idx + 1}`;
        const yaxis = idx === 0 ? "yaxis" : `yaxis${idx + 1}`;
        const domainSpan = single
          ? [0, 1]
          : idx === 0
            ? [0, 0.295]
            : idx === 1
              ? [0.352, 0.648]
              : [0.705, 1];

        const baseStep = buildStepHistCoords(bins, d.base_counts);
        const aStep = buildStepHistCoords(bins, d.a_counts);

        traces.push({
          type: "scatter",
          mode: "lines",
          x: baseStep.x,
          y: baseStep.y,
          xaxis: xid,
          yaxis: yid,
          name: "48-node baseline grid",
          legendgroup: "base",
          showlegend: idx === 0,
          line: { color: THEME.slate, width: 1.8, dash: "dash" },
          hovertemplate: `<b>${root} 48-node baseline</b><br>(model−mid)/hs: %{x:.2f}<br>Quotes: %{y}<extra></extra>`
        });

        traces.push({
          type: "scatter",
          mode: "lines",
          x: aStep.x,
          y: aStep.y,
          xaxis: xid,
          yaxis: yid,
          name: "216-strike anchored grid",
          legendgroup: "anchored",
          showlegend: idx === 0,
          line: { color: THEME.teal, width: 2.3 },
          hovertemplate: `<b>${root} Anchored grid</b><br>(model−mid)/hs: %{x:.2f}<br>Quotes: %{y}<extra></extra>`
        });

        const yMax = Math.max(...d.base_counts, ...d.a_counts) * 1.4;
        layout[xaxis] = {
          domain: domainSpan,
          range: [-3.0, 8.5],
          gridcolor: THEME.grid,
          zeroline: false,
          linecolor: THEME.axis,
          tickfont: { family: THEME.fontMono, size: single ? 11 : 9.5, color: THEME.muted },
          title: single ? { text: "(model − mid) / half-spread  (shaded: inside bid–ask)", font: { size: 11.5, color: THEME.muted } } : undefined
        };
        layout[yaxis] = {
          anchor: xid,
          range: [0, yMax],
          gridcolor: THEME.grid,
          zeroline: false,
          linecolor: THEME.axis,
          tickfont: { family: THEME.fontMono, size: single ? 11 : 9.5, color: THEME.muted },
          title: idx === 0 ? { text: "Uncalibrated Quotes", font: { size: 11.5, color: THEME.muted } } : undefined
        };

        layout.shapes.push({
          type: "rect",
          xref: xid,
          yref: yid,
          x0: -1,
          x1: 1,
          y0: 0,
          y1: yMax,
          fillcolor: THEME.shade,
          line: { color: THEME.shadeBorder, width: 1 },
          layer: "below"
        });

        layout.annotations.push({
          text: single
            ? `<b>${CHAIN_LABELS[root]}</b> <span style="color:${THEME.muted}">(${d.n_unselected} uncalibrated quotes)</span>`
            : `<b>${root}</b> (${d.n_unselected})`,
          xref: "paper",
          yref: "paper",
          x: 0.5 * (domainSpan[0] + domainSpan[1]),
          y: 1.02,
          xanchor: "center",
          yanchor: "bottom",
          showarrow: false,
          font: { size: single ? 12 : 11, color: THEME.text }
        });

        layout.annotations.push({
          text:
            `<span style="color:${THEME.muted}">48-node:  med ${d.base_stats.median.toFixed(2)}, ≤1: ${d.base_stats.pct_le_1}%, max ${d.base_stats.max.toFixed(2)}</span><br>` +
            `<span style="color:${THEME.teal}">Anchored: med ${d.a_stats.median.toFixed(2)}, ≤1: ${d.a_stats.pct_le_1}%, max ${d.a_stats.max.toFixed(2)}</span>`,
          xref: xid,
          yref: yid,
          x: 8.2,
          y: yMax * 0.95,
          xanchor: "right",
          yanchor: "top",
          align: "right",
          showarrow: false,
          font: { family: THEME.fontMono, size: single ? 11 : 8.5 }
        });
      });
    } else if (tab === "bands") {
      const n = DATA.newton_comp;
      traces.push({
        type: "scatter",
        mode: "lines",
        x: n.eq.iter,
        y: n.eq.max_abs_beta,
        name: "equality dual (arbitrage-free point targets)",
        line: { color: THEME.accent, width: 2.0, dash: "dash" },
        hovertemplate: "<b>Equality dual (point targets)</b><br>Newton iter: %{x:,}<br>max|β|: %{y:,.1f}<extra></extra>"
      });
      traces.push({
        type: "scatter",
        mode: "markers",
        x: [n.eq.kkt_iter],
        y: [n.eq.kkt_beta],
        showlegend: false,
        marker: { color: THEME.accent, size: 8, line: { color: THEME.plot, width: 1.4 } },
        hovertemplate: `<b>Equality KKT reached</b><br>Iter: ${n.eq.kkt_iter.toLocaleString()}<br>max|β|: ${n.eq.kkt_beta.toLocaleString()}<extra></extra>`
      });
      traces.push({
        type: "scatter",
        mode: "lines",
        x: n.interval.iter,
        y: n.interval.max_abs_beta,
        name: "interval dual (bid–ask bands)",
        line: { color: THEME.teal, width: 2.6 },
        hovertemplate: "<b>Interval dual (bid–ask bands)</b><br>Newton iter: %{x:,}<br>max|β|: %{y:,.1f}<extra></extra>"
      });
      traces.push({
        type: "scatter",
        mode: "markers",
        x: [n.interval.kkt_iter],
        y: [n.interval.kkt_beta],
        showlegend: false,
        marker: { color: THEME.teal, size: 8.5, line: { color: THEME.plot, width: 1.4 } },
        hovertemplate: `<b>Interval KKT reached</b><br>Iter: ${n.interval.kkt_iter}<br>max|β|: ${n.interval.kkt_beta.toLocaleString()}<extra></extra>`
      });

      layout.xaxis = {
        type: "log",
        range: [0, 4.05],
        tickvals: [1, 10, 100, 1000, 10000],
        ticktext: ["1", "10", "100", "1k", "10k"],
        gridcolor: THEME.grid,
        minor: { showgrid: true, gridcolor: THEME.minorGrid },
        linecolor: THEME.axis,
        tickfont: { family: THEME.fontMono, size: 11, color: THEME.muted },
        title: { text: "Projected Newton iteration (97-row core benchmark)", font: { size: 11.5, color: THEME.muted } }
      };
      layout.yaxis = {
        type: "log",
        range: [1.0, 6.12],
        tickvals: [10, 100, 1000, 10000, 100000, 1000000],
        ticktext: ["10", "100", "1k", "10k", "100k", "1M"],
        gridcolor: THEME.grid,
        minor: { showgrid: true, gridcolor: THEME.minorGrid },
        linecolor: THEME.axis,
        tickfont: { family: THEME.fontMono, size: 11, color: THEME.muted },
        title: { text: "max |β|", font: { size: 11.5, color: THEME.muted } }
      };
      layout.margin = { l: 60, r: 20, t: 54, b: 48 };
      layout.shapes.push(
        {
          type: "line",
          xref: "paper",
          yref: "y",
          x0: 0,
          x1: 1,
          y0: n.eq.kkt_beta,
          y1: n.eq.kkt_beta,
          line: { color: THEME.accentDot, width: 1.2, dash: "dot" }
        },
        {
          type: "line",
          xref: "paper",
          yref: "y",
          x0: 0,
          x1: 1,
          y0: n.interval.kkt_beta,
          y1: n.interval.kkt_beta,
          line: { color: THEME.tealBand, width: 1.2, dash: "dot" }
        }
      );
      layout.annotations.push(
        {
          text: "Equality KKT (witness): max|β| = 4.76e5 · 7,513 iters",
          xref: "paper",
          yref: "y",
          x: 0.02,
          y: Math.log10(n.eq.kkt_beta) + 0.14,
          xanchor: "left",
          showarrow: false,
          font: { family: THEME.fontMono, size: 10.5, color: THEME.accent }
        },
        {
          text: "Interval KKT: max|β| = 6,661 · 157 iters",
          xref: "paper",
          yref: "y",
          x: 0.98,
          y: Math.log10(n.interval.kkt_beta) - 0.18,
          xanchor: "right",
          showarrow: false,
          font: { family: THEME.fontMono, size: 10.5, color: THEME.teal }
        }
      );
    } else if (tab === "residuals") {
      const bins = DATA.fit_main.bins;
      const mids = bins.slice(0, -1).map((v, i) => 0.5 * (v + bins[i + 1]));
      roots.forEach((root, idx) => {
        const d = DATA.fit_main.chains[root];
        const xid = idx === 0 ? "x" : `x${idx + 1}`;
        const yid = idx === 0 ? "y" : `y${idx + 1}`;
        const xaxis = idx === 0 ? "xaxis" : `xaxis${idx + 1}`;
        const yaxis = idx === 0 ? "yaxis" : `yaxis${idx + 1}`;
        const domainSpan = single
          ? [0, 1]
          : idx === 0
            ? [0, 0.295]
            : idx === 1
              ? [0.352, 0.648]
              : [0.705, 1];

        traces.push({
          type: "bar",
          x: mids,
          y: d.in_counts,
          xaxis: xid,
          yaxis: yid,
          name: "in-domain (calibrated)",
          legendgroup: "in",
          showlegend: idx === 0,
          marker: { color: THEME.teal, line: { color: THEME.barBorder, width: 0.6 } },
          hovertemplate: `<b>${root} in-domain</b><br>(model−mid)/hs: %{x:.2f}<br>Quotes: %{y}<extra></extra>`
        });

        traces.push({
          type: "bar",
          x: mids,
          y: d.out_counts,
          xaxis: xid,
          yaxis: yid,
          name: "outside domain (uncalibrated)",
          legendgroup: "out",
          showlegend: idx === 0,
          marker: { color: THEME.slate, line: { color: THEME.barBorder, width: 0.6 } },
          hovertemplate: `<b>${root} outside domain</b><br>(model−mid)/hs: %{x:.2f}<br>Quotes: %{y}<extra></extra>`
        });

        const tot = d.in_counts.map((v, i) => v + d.out_counts[i]);
        const yMax = Math.max(...tot) * 1.4;
        layout.barmode = "stack";
        layout[xaxis] = {
          domain: domainSpan,
          range: [-2.25, 2.25],
          gridcolor: THEME.grid,
          zeroline: false,
          linecolor: THEME.axis,
          tickfont: { family: THEME.fontMono, size: single ? 11 : 9.5, color: THEME.muted },
          title: single ? { text: "(model − mid) / half-spread  (shaded: inside bid–ask)", font: { size: 11.5, color: THEME.muted } } : undefined
        };
        layout[yaxis] = {
          anchor: xid,
          range: [0, yMax],
          gridcolor: THEME.grid,
          zeroline: false,
          linecolor: THEME.axis,
          tickfont: { family: THEME.fontMono, size: single ? 11 : 9.5, color: THEME.muted },
          title: idx === 0 ? { text: "Valid Quotes", font: { size: 11.5, color: THEME.muted } } : undefined
        };
        layout.shapes.push({
          type: "rect",
          xref: xid,
          yref: yid,
          x0: -1,
          x1: 1,
          y0: 0,
          y1: yMax,
          fillcolor: THEME.shade,
          line: { color: THEME.shadeBorder, width: 1 },
          layer: "below"
        });
        layout.annotations.push({
          text: single
            ? `<b>${CHAIN_LABELS[root]}</b> <span style="color:${THEME.muted}">(${d.n_total} valid quotes)</span>`
            : `<b>${root}</b> (${d.n_total})`,
          xref: "paper",
          yref: "paper",
          x: 0.5 * (domainSpan[0] + domainSpan[1]),
          y: 1.02,
          xanchor: "center",
          yanchor: "bottom",
          showarrow: false,
          font: { size: single ? 12 : 11, color: THEME.text }
        });
        layout.annotations.push({
          text:
            `<span style="color:${THEME.teal}">in (${d.in_stats.n}): med ${d.in_stats.median.toFixed(2)}, max ${d.in_stats.max.toFixed(2)}</span><br>` +
            `<span style="color:${THEME.muted}">out (${d.out_stats.n}): med ${d.out_stats.median.toFixed(2)}, max ${d.out_stats.max.toFixed(2)}</span>`,
          xref: xid,
          yref: yid,
          x: -2.15,
          y: yMax * 0.95,
          xanchor: "left",
          yanchor: "top",
          align: "left",
          showarrow: false,
          font: { family: THEME.fontMono, size: single ? 11 : 8.5 }
        });
      });
    }

    return { traces, layout };
  }

  function renderHeroChart() {
    ["smile", "oos", "bands", "residuals"].forEach((t) => {
      const cap = document.getElementById(`caption-${t}`);
      if (cap) cap.hidden = t !== activeTab;
    });
    if (chainLensEl) {
      chainLensEl.hidden = activeTab === "bands";
    }

    if (!hasPlotly) {
      heroPlotEl.hidden = true;
      fallbackImg.hidden = false;
      fallbackImg.src = FALLBACK_IMAGES[activeTab].src;
      fallbackImg.alt = FALLBACK_IMAGES[activeTab].alt;
      return;
    }

    heroPlotEl.hidden = false;
    fallbackImg.hidden = true;
    const { traces, layout } = buildChartSpec(activeTab, activeChain, false);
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
      activeChain = btn.dataset.chain;
      updateLensButtons();
      renderHeroChart();
    });
  });

  renderHeroChart();

  // Lightbox Modal for full-screen interactive plot inspection
  const lightbox = document.getElementById("lightbox");
  const lightboxPlot = document.getElementById("lightbox-plot");
  const lightboxTitle = document.getElementById("lightbox-title");
  const lightboxClose = document.getElementById("lightbox-close");
  const backdrop = lightbox ? lightbox.querySelector(".lightbox-backdrop") : null;
  const heroZoomBtn = document.getElementById("hero-zoom-btn");

  let lbPlotPromise = Promise.resolve();
  let lbSession = 0;

  function openLightbox() {
    if (!lightbox || !lightboxPlot) return;
    lightbox.hidden = false;
    const session = ++lbSession;
    if (lightboxTitle) lightboxTitle.textContent = TAB_TITLES[activeTab] || "";
    if (hasPlotly) {
      const { traces, layout } = buildChartSpec(activeTab, activeChain, true);
      lbPlotPromise = lbPlotPromise
        .catch(() => {})
        .then(() => {
          if (session !== lbSession || lightbox.hidden) return;
          return Plotly.react(lightboxPlot, traces, layout, { responsive: true, displaylogo: false });
        })
        .catch(() => {});
    } else {
      const fb = FALLBACK_IMAGES[activeTab];
      lightboxPlot.innerHTML = `<img src="${fb.src}" alt="${fb.alt}" style="width:100%;height:100%;object-fit:contain;border-radius:4px;padding:12px;" />`;
    }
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
    } else if (lightboxPlot) {
      lightboxPlot.innerHTML = "";
    }
  }

  if (heroZoomBtn) heroZoomBtn.addEventListener("click", openLightbox);
  if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);
  if (backdrop) backdrop.addEventListener("click", closeLightbox);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && lightbox && !lightbox.hidden) closeLightbox();
  });

  // Live re-theme Plotly charts when the site light/dark toggle switches
  window.addEventListener("ft:themechange", () => {
    renderHeroChart();
    if (lightbox && !lightbox.hidden && hasPlotly && lightboxPlot) {
      const session = lbSession;
      const { traces, layout } = buildChartSpec(activeTab, activeChain, true);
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
