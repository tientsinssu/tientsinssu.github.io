/* Interactive Plotly charts for China R2 Isovol-CN + Duration Overlay (matching /post/spx & /post/dh) */
document.addEventListener("DOMContentLoaded", () => {
  const DATA = window.REPO_DATA;
  const heroPlotEl = document.getElementById("hero-plot");
  if (!DATA || !heroPlotEl) return;

  const hasPlotly = typeof Plotly !== "undefined";

  const TAB_TITLES = {
    curves: "全样本 1,445 交易日累计净值与水下动态回撤（2021–2026）",
    stress: "极端压力情景日度累计收益解剖",
    attr: "全样本七项累计收益分解（2021–2026）"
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
        teal: "#5CBCC6",
        positive: "#5CC492",
        ochre: "#E5A142",
        slate: "#948D86",
        zeroLine: "#666D7A",
        hoverBg: "#1E222A",
        hoverBorder: "#4D525C",
        fontSans: '"Public Sans", -apple-system, "PingFang SC", sans-serif',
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
      fontSans: '"Public Sans", -apple-system, "PingFang SC", sans-serif',
      fontMono: '"JetBrains Mono", ui-monospace, monospace'
    };
  }

  let activeTab = "curves";
  let curveMode = "nav";     // "nav" | "dd"
  let stressMode = "scen_b"; // "scen_b" (2026 summer) | "scen_a" (2022 bond crash)

  const tabButtons = Array.from(document.querySelectorAll(".tab-btn"));
  const lensEl = document.getElementById("r2-lens");

  function syncLensControls() {
    if (!lensEl) return;
    if (activeTab === "curves") {
      lensEl.hidden = false;
      lensEl.innerHTML =
        `<button type="button" class="lens-btn${curveMode === "nav" ? " is-active" : ""}" data-sub="nav">累计净值</button>` +
        `<button type="button" class="lens-btn${curveMode === "dd" ? " is-active" : ""}" data-sub="dd">动态回撤</button>`;
    } else if (activeTab === "stress") {
      lensEl.hidden = false;
      lensEl.innerHTML =
        `<button type="button" class="lens-btn${stressMode === "scen_b" ? " is-active" : ""}" data-sub="scen_b">2026 股金共振</button>` +
        `<button type="button" class="lens-btn${stressMode === "scen_a" ? " is-active" : ""}" data-sub="scen_a">2022 债市赎回</button>`;
    } else {
      lensEl.hidden = true;
      lensEl.innerHTML = "";
    }

    lensEl.querySelectorAll(".lens-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (activeTab === "curves") curveMode = btn.dataset.sub;
        else if (activeTab === "stress") stressMode = btn.dataset.sub;
        syncLensControls();
        renderHeroChart();
      });
    });
  }

  function buildChartSpec(tab, isLightbox) {
    const THEME = getTheme();
    const layout = {
      paper_bgcolor: THEME.plot,
      plot_bgcolor: THEME.plot,
      font: { family: THEME.fontSans, size: isLightbox ? 13 : 11.5, color: THEME.text },
      margin: { l: 60, r: 22, t: 54, b: 46 },
      hovermode: "x unified",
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

    if (tab === "curves") {
      const ds = DATA.daily_series;
      // Stride 3 days for crisp fast rendering while preserving endpoints
      const idx = [];
      for (let i = 0; i < ds.dates.length; i += 3) idx.push(i);
      if (idx[idx.length - 1] !== ds.dates.length - 1) idx.push(ds.dates.length - 1);
      const dates = idx.map((i) => ds.dates[i]);

      const seriesMeta = [
        { key: "B0", name: "B0 固定基线", color: THEME.slate, width: 1.7, dash: "dash" },
        { key: "S1", name: "S1 波动率目标", color: THEME.ochre, width: 1.8, dash: "dot" },
        { key: "S3", name: "S3 原始杠杆期货", color: THEME.accent, width: 1.8, dash: "solid" },
        { key: "S2", name: "S2 Isovol-CN+TIPP", color: THEME.teal, width: 2.5, dash: "solid" }
      ];

      seriesMeta.forEach((s) => {
        const raw = curveMode === "nav" ? ds.nav[s.key] : ds.dd[s.key];
        const vals = idx.map((i) => (curveMode === "nav" ? raw[i] : -raw[i]));
        traces.push({
          type: "scatter",
          mode: "lines",
          x: dates,
          y: vals,
          name: s.name,
          line: { color: s.color, width: s.width, dash: s.dash },
          hovertemplate:
            curveMode === "nav"
              ? `${s.name}: %{y:.4f}<extra></extra>`
              : `${s.name}: %{y:.2f}%<extra></extra>`
        });
      });

      layout.xaxis = {
        gridcolor: THEME.grid,
        linecolor: THEME.axis,
        tickfont: { family: THEME.fontMono, size: 10.5, color: THEME.muted }
      };

      if (curveMode === "nav") {
        layout.yaxis = {
          range: [0.99, 1.20],
          gridcolor: THEME.grid,
          linecolor: THEME.axis,
          tickfont: { family: THEME.fontMono, size: 10.5, color: THEME.muted },
          title: { text: "单位累计净值", font: { size: 11.5, color: THEME.muted } }
        };
        layout.annotations.push({
          text: "S2 全期最大回撤 0.98% (B0 为 3.00%)",
          xref: "paper",
          yref: "paper",
          x: 0.02,
          y: 0.95,
          xanchor: "left",
          yanchor: "top",
          showarrow: false,
          font: { family: THEME.fontMono, size: 10.5, color: THEME.teal }
        });
      } else {
        layout.yaxis = {
          range: [-3.35, 0.25],
          ticksuffix: "%",
          gridcolor: THEME.grid,
          zeroline: true,
          zerolinecolor: THEME.zeroLine,
          linecolor: THEME.axis,
          tickfont: { family: THEME.fontMono, size: 10.5, color: THEME.muted },
          title: { text: "水下动态回撤 (%)", font: { size: 11.5, color: THEME.muted } }
        };
        layout.shapes.push({
          type: "line",
          xref: "paper",
          yref: "y",
          x0: 0,
          x1: 1,
          y0: -1.2,
          y1: -1.2,
          line: { color: THEME.accent, width: 1.3, dash: "dot" }
        });
        layout.annotations.push({
          text: "TIPP 硬止损线 (−1.20%) · S2 全程零触及",
          xref: "paper",
          yref: "y",
          x: 0.02,
          y: -1.36,
          xanchor: "left",
          yanchor: "top",
          showarrow: false,
          font: { family: THEME.fontMono, size: 10.5, color: THEME.accent }
        });
      }
    } else if (tab === "stress") {
      const scen = stressMode === "scen_b" ? DATA.scenario_b : DATA.scenario_a;
      const dates = scen.series.dates;
      const seriesMeta = [
        { key: "B0", name: "B0 固定基线", color: THEME.slate, width: 1.8, dash: "dash" },
        { key: "S1", name: "S1 波动率目标", color: THEME.ochre, width: 1.8, dash: "dot" },
        { key: "S3", name: "S3 原始杠杆期货", color: THEME.accent, width: 1.9, dash: "solid" },
        { key: "S2", name: "S2 Isovol-CN+TIPP", color: THEME.teal, width: 2.5, dash: "solid" }
      ];

      seriesMeta.forEach((s) => {
        traces.push({
          type: "scatter",
          mode: "lines",
          x: dates,
          y: scen.series.ret_pct[s.key],
          name: s.name,
          line: { color: s.color, width: s.width, dash: s.dash },
          hovertemplate: `${s.name}: %{y:+.2f}%<extra></extra>`
        });
      });

      layout.xaxis = {
        gridcolor: THEME.grid,
        linecolor: THEME.axis,
        tickfont: { family: THEME.fontMono, size: 10.5, color: THEME.muted },
        title: {
          text: stressMode === "scen_b" ? "2026 下半年股金共振窗口（128 交易日）" : "2022 年末债市赎回窗口（44 交易日）",
          font: { size: 11.5, color: THEME.muted }
        }
      };
      layout.yaxis = {
        range: stressMode === "scen_b" ? [-2.15, 0.95] : [-0.25, 1.45],
        ticksuffix: "%",
        gridcolor: THEME.grid,
        zeroline: true,
        zerolinecolor: THEME.zeroLine,
        linecolor: THEME.axis,
        tickfont: { family: THEME.fontMono, size: 10.5, color: THEME.muted },
        title: { text: "区间累计收益 (%)", font: { size: 11.5, color: THEME.muted } }
      };

      layout.annotations.push({
        text:
          stressMode === "scen_b"
            ? "S2 区间回撤 0.19% (+0.21%) vs B0 回撤 2.42% (−1.38%)"
            : "S3 期货项误判拖累 −16 bps (回撤 0.41% vs S2 0.16%)",
        xref: "paper",
        yref: "paper",
        x: 0.02,
        y: stressMode === "scen_b" ? 0.06 : 0.95,
        xanchor: "left",
        yanchor: stressMode === "scen_b" ? "bottom" : "top",
        showarrow: false,
        font: { family: THEME.fontMono, size: 10.5, color: stressMode === "scen_b" ? THEME.teal : THEME.accent }
      });
    } else if (tab === "attr") {
      const attrs = DATA.full_attribution;
      const names = ["B0", "S1", "S2", "S3"];
      const components = [
        { field: "pnl_bond", label: "短融底仓", color: THEME.teal },
        { field: "pnl_gold", label: "黄金增强", color: THEME.ochre },
        { field: "pnl_cash", label: "现金工具", color: THEME.positive },
        { field: "pnl_eq", label: "沪深 300", color: THEME.slate },
        { field: "pnl_repo", label: "FR007 融资", color: THEME.accent },
        { field: "pnl_fut", label: "国债期货", color: "#6F5AA8" },
        { field: "pnl_cost", label: "摩擦成本", color: "#A06D5E" }
      ];

      components.forEach((c) => {
        traces.push({
          type: "bar",
          name: c.label,
          x: names,
          y: attrs.map((a) => +(a[c.field] * 100).toFixed(2)),
          marker: { color: c.color },
          hovertemplate: `<b>%{x} · ${c.label}</b>: %{y:+.2f}%<extra></extra>`
        });
      });

      layout.barmode = "relative";
      layout.hovermode = "closest";
      layout.margin = { l: 58, r: 22, t: 54, b: 46 };
      layout.xaxis = {
        linecolor: THEME.axis,
        tickfont: { family: THEME.fontMono, size: 11.5, color: THEME.text }
      };
      layout.yaxis = {
        range: [-5.5, 24.5],
        ticksuffix: "%",
        gridcolor: THEME.grid,
        zeroline: true,
        zerolinecolor: THEME.zeroLine,
        linecolor: THEME.axis,
        tickfont: { family: THEME.fontMono, size: 10.5, color: THEME.muted },
        title: { text: "全期累计收益贡献 (%)", font: { size: 11.5, color: THEME.muted } }
      };
      layout.annotations.push({
        text: "S3 期货净贡献 −0.34% · 融资少付但总收益低于 S2",
        xref: "paper",
        yref: "paper",
        x: 0.98,
        y: 0.95,
        xanchor: "right",
        yanchor: "top",
        showarrow: false,
        font: { family: THEME.fontMono, size: 10.5, color: THEME.accent }
      });
    }

    return { traces, layout };
  }

  function renderHeroChart() {
    ["curves", "stress", "attr"].forEach((t) => {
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
    syncLensControls();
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

  syncLensControls();
  renderHeroChart();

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
