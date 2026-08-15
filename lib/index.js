/**
 * ui-wallpaper-manager (host) — 壁纸管理器服务端。
 * API:
 *   GET  /api/wallpaper/current  读取当前壁纸与参数(启动时恢复)
 *   POST /api/wallpaper/set      {path} 读取本地图片 → dataURL,写入缓存
 *   POST /api/wallpaper/config   {config} 保存面板/遮罩参数
 * 数据缓存于 $HOME/.dsh/wallpaper-cache.json,端口变化/重启不丢失。
 */
import { readFileSync, writeFileSync, existsSync, mkdirSync, statSync } from "node:fs";
import { homedir } from "node:os";
import { join, isAbsolute, extname, basename } from "node:path";

const name = "ui-wallpaper-manager";
const inject = ["webServer"];
const API_PREFIX = "/api/wallpaper";
const CACHE_PATH = join(homedir(), ".dsh", "wallpaper-cache.json");
const MAX_BYTES = 20 * 1024 * 1024; // 20MB 上限
const EXT_OK = new Set([".png", ".jpg", ".jpeg", ".webp", ".gif", ".bmp"]);

function json(res, status, body) {
  res.writeHead(status, { "content-type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(body));
}

function requireMethod(req, res, method) {
  if (req.method === method) return true;
  json(res, 405, { ok: false, error: "method-not-allowed" });
  return false;
}

function isSameOriginRequest(req) {
  const site = req.headers["sec-fetch-site"];
  if (site === "cross-site") return false;
  const origin = req.headers.origin;
  if (!origin) return true; // curl / 无浏览器上下文
  try {
    return new URL(origin).host === (req.headers.host || "");
  } catch {
    return false;
  }
}

function requireSameOrigin(req, res) {
  if (isSameOriginRequest(req)) return true;
  json(res, 403, { ok: false, error: "cross-site-request-rejected" });
  return false;
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on("data", (chunk) => {
      size += chunk.length;
      if (size > 64 * 1024) {
        reject(new Error("body-too-large"));
        queueMicrotask(() => req.destroy());
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => {
      if (chunks.length === 0) return resolve({});
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString("utf8")));
      } catch {
        reject(new Error("invalid-json"));
      }
    });
  });
}

function readCache() {
  try {
    if (!existsSync(CACHE_PATH)) return null;
    const raw = JSON.parse(readFileSync(CACHE_PATH, "utf8"));
    if (typeof raw !== "object" || raw === null || typeof raw.dataURL !== "string") return null;
    return raw;
  } catch {
    return null;
  }
}

function writeCache(entry) {
  mkdirSync(join(homedir(), ".dsh"), { recursive: true });
  writeFileSync(CACHE_PATH, JSON.stringify(entry), "utf8");
}

/** 读取图片文件并转成 data URL。路径必须是本机绝对路径。 */
function loadImage(path) {
  if (typeof path !== "string" || path === "" || !isAbsolute(path)) {
    throw new Error("invalid-path: 请填写绝对路径");
  }
  if (!existsSync(path)) throw new Error("not-found: 文件不存在");
  const st = statSync(path);
  if (!st.isFile()) throw new Error("not-file: 不是文件");
  if (st.size > MAX_BYTES) throw new Error("too-large: 图片超过 20MB");
  const ext = extname(path).toLowerCase();
  if (!EXT_OK.has(ext)) throw new Error(`unsupported: 不支持 ${ext || "该"} 格式(png/jpg/webp/gif/bmp)`);
  const dataURL = `data:image/${ext === ".jpg" ? "jpeg" : ext.slice(1)};base64,${readFileSync(path).toString("base64")}`;
  return { path, dataURL, name: basename(path), bytes: st.size };
}

function apply(ctx) {
  try {
    ctx.effect(() => {
      const disposers = [];
      disposers.push(
        ctx.webServer.register({
          kind: "exact",
          path: `${API_PREFIX}/set`,
          handler: (req, res) => {
            if (!requireMethod(req, res, "POST")) return Promise.resolve();
            if (!requireSameOrigin(req, res)) return Promise.resolve();
            return readJsonBody(req).then(
              (body) => {
                const entry = loadImage(body?.path);
                writeCache({ ...(readCache() || { config: {} }), ...entry });
                json(res, 200, { ok: true, dataURL: entry.dataURL, name: entry.name });
              },
              (error) => json(res, 400, { ok: false, error: error instanceof Error ? error.message : String(error) })
            );
          }
        })
      );
      disposers.push(
        ctx.webServer.register({
          kind: "exact",
          path: `${API_PREFIX}/config`,
          handler: (req, res) => {
            if (!requireMethod(req, res, "POST")) return Promise.resolve();
            if (!requireSameOrigin(req, res)) return Promise.resolve();
            return readJsonBody(req).then(
              (body) => {
                const cached = readCache() || {};
                writeCache({ ...cached, config: body?.config || {} });
                json(res, 200, { ok: true });
              },
              () => json(res, 400, { ok: false, error: "invalid-config" })
            );
          }
        })
      );
      disposers.push(
        ctx.webServer.register({
          kind: "exact",
          path: `${API_PREFIX}/current`,
          handler: (req, res) => {
            if (!requireMethod(req, res, "GET")) return Promise.resolve();
            if (!requireSameOrigin(req, res)) return Promise.resolve();
            const c = readCache();
            json(res, 200, c ? { ok: true, path: c.path, name: c.name, dataURL: c.dataURL, config: c.config || {} } : { ok: false });
            return Promise.resolve();
          }
        })
      );
      return () => {
        for (const d of disposers) d();
      };
    }, "ui-wallpaper-manager: routes");
  } catch (error) {
    console.error("[ui-wallpaper-manager] failed:", error);
  }
}

export { apply, inject, name };
