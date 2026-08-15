/**
 * ui-wallpaper-manager (client) — 设置面板里的「壁纸管理器」卡片。
 * 功能:选择本地图片作壁纸、调节面板不透明度 / 深色遮罩 / 浅色遮罩、
 * 开关与还原。参数与壁纸经 host API 持久化,重启/换端口不丢失。
 */
window.__ModuleLoader__.load({
	id: "dsh-wallpaper-manager",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;
		let react = require("react");
		let react_jsx_runtime = require("react/jsx-runtime");
		

		const API = "/api/wallpaper";
		const NS = "wallpaperManager";
		const zh = { title: "壁纸管理器", expand: "展开", collapse: "收起" };
		const en = { title: "Wallpaper Manager", expand: "Expand", collapse: "Collapse" };
		const STYLE_ID = "ui-wallpaper-manager/theme.css";

		// ---------- 样式生成 ----------

		function buildCss(panel) {
			const p = Math.max(5, Math.min(100, Math.round(panel))) / 100;
			const light = [
				"body[data-dsh-wallpaper]{",
				`--dsw-alias-bg-base:rgba(255,255,255,${p})`,
				`--dsw-alias-bg-layer-1:rgba(255,255,255,${p})`,
				`--dsw-alias-bg-layer-2:rgba(255,255,255,${Math.min(1, p + 0.05)})`,
				`--dsw-alias-bg-layer-3:rgba(255,255,255,${Math.min(1, p + 0.08)})`,
				"--dsw-alias-bg-mask-1:rgba(15,23,42,.08)",
				"--dsw-alias-bg-mask-2:rgba(15,23,42,.05)",
				"--dsw-alias-bg-mask-3:rgba(15,23,42,.14)",
				"--dsw-alias-bg-mask-photo:rgba(15,23,42,.30)",
				`--dsw-alias-bg-module-platform:rgba(255,255,255,${Math.min(1, p + 0.05)})`,
				`--dsw-alias-bg-multi-select:rgba(219,229,242,${Math.min(1, p + 0.15)})`,
				`--dsw-alias-bg-overlay:rgba(252,253,255,${Math.min(1, p + 0.17)})`,
				"--dsw-alias-bg-skeleton:rgba(15,23,42,.08)",
				"--dsw-specific-sidebar-fill:rgba(255,255,255,.10)",
				"--dsw-alias-label-primary:#1b2733",
				"--dsw-alias-label-secondary:#3d4c5c",
				"--dsw-alias-label-tertiary:#5f7080",
				"--dsw-alias-label-caption:#71828f",
				"--dsw-alias-label-dimmed:#8a98a4",
				"--dsw-alias-label-primary-dimmed:#33506e",
				"--dsw-alias-label-primary-foreground:#ffffff",
				"--dsw-alias-label-primary-inverted:#ffffff",
				"--dsw-alias-border-l1:rgba(15,23,42,.10)",
				"--dsw-alias-border-l2:rgba(15,23,42,.14)",
				"--dsw-alias-border-l3:rgba(15,23,42,.20)",
				"--dsw-alias-border-l4:rgba(15,23,42,.26)",
				"--dsw-alias-interactive-bg-hover:rgba(15,23,42,.07)",
				"--dsw-alias-interactive-bg-active:rgba(15,23,42,.10)",
				"--dsw-alias-scrollbar-bg-l1:rgba(15,23,42,.22)",
				"--dsw-alias-scrollbar-bg-l2:rgba(15,23,42,.16)",
				"--dsw-alias-scrollbar-hover-l1:rgba(15,23,42,.36)",
				"--dsw-alias-scrollbar-hover-l2:rgba(15,23,42,.28)",
				"}"
			].join(";");
			const dark = [
				"body[data-dsh-wallpaper][data-ds-dark-theme]{",
				`--dsw-alias-bg-base:rgba(13,17,23,${p})`,
				`--dsw-alias-bg-layer-1:rgba(17,22,30,${p})`,
				`--dsw-alias-bg-layer-2:rgba(21,27,36,${Math.min(1, p + 0.05)})`,
				`--dsw-alias-bg-layer-3:rgba(24,31,41,${Math.min(1, p + 0.08)})`,
				"--dsw-alias-bg-mask-1:rgba(0,0,0,.72)",
				"--dsw-alias-bg-mask-2:rgba(0,0,0,.50)",
				"--dsw-alias-bg-mask-3:rgba(0,0,0,.85)",
				"--dsw-alias-bg-mask-photo:rgba(0,0,0,.55)",
				`--dsw-alias-bg-module-platform:rgba(20,26,35,${Math.min(1, p + 0.05)})`,
				`--dsw-alias-bg-multi-select:rgba(40,52,70,${Math.min(1, p + 0.15)})`,
				`--dsw-alias-bg-overlay:rgba(15,19,26,${Math.min(1, p + 0.17)})`,
				"--dsw-alias-bg-skeleton:rgba(255,255,255,.07)",
				"--dsw-specific-sidebar-fill:rgba(17,22,30,.10)",
				"--dsw-alias-label-primary:#e8edf3",
				"--dsw-alias-label-secondary:#b6c2cf",
				"--dsw-alias-label-tertiary:#8b99a8",
				"--dsw-alias-label-caption:#7d8b9b",
				"--dsw-alias-label-dimmed:#5d6b7b",
				"--dsw-alias-label-primary-dimmed:#a9bad0",
				"--dsw-alias-label-primary-foreground:#0d1117",
				"--dsw-alias-label-primary-inverted:#0d1117",
				"--dsw-alias-border-l1:rgba(255,255,255,.10)",
				"--dsw-alias-border-l2:rgba(255,255,255,.14)",
				"--dsw-alias-border-l3:rgba(255,255,255,.20)",
				"--dsw-alias-border-l4:rgba(255,255,255,.26)",
				"--dsw-alias-interactive-bg-hover:rgba(255,255,255,.08)",
				"--dsw-alias-interactive-bg-active:rgba(255,255,255,.12)",
				"--dsw-alias-scrollbar-bg-l1:rgba(255,255,255,.26)",
				"--dsw-alias-scrollbar-bg-l2:rgba(255,255,255,.18)",
				"--dsw-alias-scrollbar-hover-l1:rgba(255,255,255,.42)",
				"--dsw-alias-scrollbar-hover-l2:rgba(255,255,255,.32)",
				"}"
			].join(";");
			return light + dark;
		}

		function applyBackdrop(dataURL, config) {
			const body = document.body;
			const enabled = config.enabled !== false && dataURL;
			if (!enabled) {
				delete body.dataset.dshWallpaper;
				for (const prop of ["background-image", "background-position", "background-size", "background-attachment", "background-repeat"]) {
					body.style.removeProperty(prop);
				}
				const tag = document.querySelector("style[data-plugin-css=" + JSON.stringify(STYLE_ID) + "]");
				if (tag) tag.remove();
				return;
			}
			body.dataset.dshWallpaper = "";
			const scrim = body.dataset.dsDarkTheme !== undefined
				? `rgba(0,0,0,${(config.scrimDark ?? 55) / 100})`
				: `rgba(255,255,255,${(config.scrimLight ?? 42) / 100})`;
			let tag = document.querySelector("style[data-plugin-css=" + JSON.stringify(STYLE_ID) + "]");
			if (!tag) {
				tag = document.createElement("style");
				tag.dataset.plugin = "ui-wallpaper-manager";
				tag.dataset.pluginCss = STYLE_ID;
				document.head.appendChild(tag);
			}
			tag.textContent = buildCss(config.panel ?? 80);
			body.style.setProperty("background-image", `linear-gradient(${scrim}, ${scrim}), url("${dataURL}")`);
			body.style.setProperty("background-position", "center");
			body.style.setProperty("background-size", "cover");
			body.style.setProperty("background-attachment", "scroll");
			body.style.setProperty("background-repeat", "no-repeat");
		}

		// ---------- 组件 ----------

		const inputStyle = {
			flex: 1,
			minWidth: 0,
			background: "var(--dsw-alias-bg-layer-2)",
			border: "1px solid var(--dsw-alias-border-l2)",
			borderRadius: 8,
			color: "var(--dsw-alias-label-primary)",
			padding: "8px 10px",
			font: "inherit"
		};
		const btnStyle = {
			background: "var(--dsw-alias-button-primary-fill, var(--dsw-alias-brand-primary))",
			border: 0,
			borderRadius: 8,
			color: "var(--dsw-alias-label-primary-foreground, #fff)",
			padding: "8px 14px",
			cursor: "pointer",
			font: "inherit"
		};
		const rowStyle = { display: "flex", gap: 8, alignItems: "center", padding: "6px 0" };
		const labelStyle = { fontSize: 12, color: "var(--dsw-alias-label-secondary)", width: 110, flexShrink: 0 };
		const rangeStyle = { flex: 1 };
		const hintStyle = { fontSize: 12, color: "var(--dsw-alias-label-tertiary)", padding: "4px 0" };

		function WallpaperManager() {
			const [open, setOpen] = react.useState(false);
			const [path, setPath] = react.useState("");
			const [dataURL, setDataURL] = react.useState(null);
			const [name, setName] = react.useState("");
			const [enabled, setEnabled] = react.useState(true);
			const [panel, setPanel] = react.useState(80);
			const [scrimDark, setScrimDark] = react.useState(55);
			const [scrimLight, setScrimLight] = react.useState(42);
			const [status, setStatus] = react.useState("");
			const [busy, setBusy] = react.useState(false);
			const config = { enabled, panel, scrimDark, scrimLight };

			react.useEffect(() => {
				fetch(API + "/current")
					.then((r) => r.json())
					.then((j) => {
						if (j.ok) {
							if (j.dataURL) setDataURL(j.dataURL);
							if (j.name) setName(j.name);
							if (j.path) setPath(j.path);
							const c = j.config || {};
							if (c.enabled != null) setEnabled(c.enabled);
							if (typeof c.panel === "number") setPanel(c.panel);
							if (typeof c.scrimDark === "number") setScrimDark(c.scrimDark);
							if (typeof c.scrimLight === "number") setScrimLight(c.scrimLight);
						}
					})
					.catch(() => {});
			}, []);

			react.useEffect(() => {
				applyBackdrop(dataURL, config);
				fetch(API + "/config", {
					method: "POST",
					headers: { "content-type": "application/json" },
					body: JSON.stringify({ config })
				}).catch(() => {});
			}, [dataURL, enabled, panel, scrimDark, scrimLight]);

			react.useEffect(() => {
				const observer = new MutationObserver(() => applyBackdrop(dataURL, config));
				observer.observe(document.body, { attributes: true, attributeFilter: ["data-ds-dark-theme"] });
				return () => observer.disconnect();
			}, [dataURL, enabled, panel, scrimDark, scrimLight]);

			const applyWallpaper = async () => {
				setBusy(true);
				setStatus("");
				try {
					const r = await fetch(API + "/set", {
						method: "POST",
						headers: { "content-type": "application/json" },
						body: JSON.stringify({ path: path.trim() })
					});
					const j = await r.json();
					if (j.ok) {
						setDataURL(j.dataURL);
						setName(j.name);
						setStatus("已应用: " + j.name);
					} else {
						setStatus("失败: " + (j.error || "未知错误"));
					}
				} catch (e) {
					setStatus("请求失败: " + e.message);
				}
				setBusy(false);
			};

			const resetAll = async () => {
				setPath("");
				setDataURL(null);
				setName("");
				setEnabled(true);
				setPanel(80);
				setScrimDark(55);
				setScrimLight(42);
				setStatus("已还原默认");
			};

			const Slider = ({ label, value, min, max, onChange }) =>
				react_jsx_runtime.jsxs("div", {
					style: { display: "flex", gap: 8, alignItems: "center", padding: "6px 0" },
					children: [
						react_jsx_runtime.jsx("span", { style: { fontSize: 12, color: "var(--dsw-alias-label-secondary)", width: 110, flexShrink: 0 }, children: label }),
						react_jsx_runtime.jsx("input", {
							type: "range",
							min: String(min),
							max: String(max),
							step: "1",
							value: String(value),
							style: { flex: 1 },
							onChange: (e) => onChange(Number(e.target.value))
						}),
						react_jsx_runtime.jsx("span", { style: { fontSize: 12, color: "var(--dsw-alias-label-tertiary)", width: 34, textAlign: "right" }, children: String(value) })
					]
				});

			const btnStyle = {
				background: "var(--dsw-alias-button-primary-fill, var(--dsw-alias-brand-primary))",
				border: 0,
				borderRadius: 8,
				color: "var(--dsw-alias-label-primary-foreground, #fff)",
				padding: "8px 14px",
				cursor: "pointer",
				font: "inherit"
			};
			const rowStyle = { display: "flex", gap: 8, alignItems: "center", padding: "6px 0" };
			const labelStyle = { fontSize: 12, color: "var(--dsw-alias-label-secondary)", width: 110, flexShrink: 0 };
			const hintStyle = { fontSize: 12, color: "var(--dsw-alias-label-tertiary)", padding: "4px 0" };
			const inputStyle = {
				flex: 1, minWidth: 0,
				background: "var(--dsw-alias-bg-layer-2)",
				border: "1px solid var(--dsw-alias-border-l2)",
				borderRadius: 8,
				color: "var(--dsw-alias-label-primary)",
				padding: "8px 10px",
				font: "inherit"
			};

			return react_jsx_runtime.jsxs("li", {
				style: {
					border: "1px solid var(--dsw-alias-border-l2)",
					background: "var(--dsw-alias-bg-layer-3)",
					borderRadius: 12,
					listStyle: "none",
					marginBottom: 8
				},
				children: [
					react_jsx_runtime.jsx("button", {
						type: "button",
						style: {
							appearance: "none", width: "100%", color: "inherit", font: "inherit",
							textAlign: "left", cursor: "pointer", background: "none", border: 0,
							borderRadius: 12, display: "flex", alignItems: "center",
							justifyContent: "space-between", padding: "14px 16px"
						},
						onClick: () => setOpen(!open),
						children: [
							react_jsx_runtime.jsx("span", { style: { fontWeight: 600 }, children: "壁纸管理器" }),
							react_jsx_runtime.jsx("span", { style: { fontSize: 12, color: "var(--dsw-alias-label-tertiary)" }, children: open ? "收起 ▲" : "展开 ▼" })
						]
					}),
					open ? react_jsx_runtime.jsxs("div", {
						style: { padding: "0 16px 14px", display: "flex", flexDirection: "column", gap: 4 },
						children: [
							react_jsx_runtime.jsxs("div", {
								style: rowStyle,
								children: [
									react_jsx_runtime.jsx("input", {
										placeholder: "壁纸图片绝对路径,如 C:\Users\me\Pictures\a.jpg",
										value: path,
										onChange: (e) => setPath(e.target.value),
										style: inputStyle
									}),
									react_jsx_runtime.jsx("button", { onClick: applyWallpaper, disabled: busy, style: btnStyle, children: busy ? "处理中…" : "应用壁纸" })
								]
							}),
							react_jsx_runtime.jsx("div", { style: hintStyle, children: name ? "当前: " + name : "未设置壁纸(可先用路径应用一张)" }),
							react_jsx_runtime.jsxs("div", {
								style: rowStyle,
								children: [
									react_jsx_runtime.jsx("span", { style: labelStyle, children: "启用壁纸" }),
									react_jsx_runtime.jsx("input", {
										type: "checkbox",
										checked: enabled,
										onChange: (e) => setEnabled(e.target.checked)
									})
								]
							}),
							react_jsx_runtime.jsx(Slider, { label: "面板不透明度", value: panel, min: 5, max: 100, onChange: setPanel }),
							react_jsx_runtime.jsx(Slider, { label: "深色遮罩", value: scrimDark, min: 0, max: 100, onChange: setScrimDark }),
							react_jsx_runtime.jsx(Slider, { label: "浅色遮罩", value: scrimLight, min: 0, max: 100, onChange: setScrimLight }),
							react_jsx_runtime.jsx("div", {
								style: rowStyle,
								children: react_jsx_runtime.jsx("button", {
									onClick: resetAll,
									style: { ...btnStyle, background: "var(--dsw-alias-interactive-bg-active)", color: "var(--dsw-alias-label-primary)" },
									children: "还原默认"
								})
							}),
							status ? react_jsx_runtime.jsx("div", { style: { ...hintStyle, color: "var(--dsw-alias-state-warn-primary)" }, children: status }) : null
						]
					}) : null
				]
			});
		}

// ---------- 注册 ----------

		function apply(ctx) {
			

			
			
			
			if (ctx.locale) ctx.effect(() => ctx.locale.register(NS, { zh, en }), "wallpaper-manager: dictionaries");
			
			ctx.slots.inject("settings.plugin.item", function* () {
				yield ctx.slots.register({
					name: "settings.plugin.item",
					id: "wallpaper-manager",
					order: 111,
					locale: NS,
					inject: () => ({})
				}, WallpaperManager);
			});
		}

		exports.apply = apply;
		exports.inject = ["slots", "locale"];
		return module.exports;
	}
});
