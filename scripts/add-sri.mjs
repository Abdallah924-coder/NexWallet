import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const distDir = path.resolve("dist");
const indexPath = path.join(distDir, "index.html");

if (!fs.existsSync(indexPath)) {
  console.error("dist/index.html introuvable. Lance d'abord la build.");
  process.exit(1);
}

function sriFor(filePath) {
  const data = fs.readFileSync(filePath);
  const hash = crypto.createHash("sha384").update(data).digest("base64");
  return `sha384-${hash}`;
}

function addIntegrityToTag(tag, integrity) {
  let out = tag;
  if (/\sintegrity=/.test(out)) {
    out = out.replace(/\sintegrity="[^"]*"/, ` integrity="${integrity}"`);
  } else {
    out = out.replace(/>$/, ` integrity="${integrity}">`);
  }
  out = out.replace(/\scrossorigin(?:="[^"]*")?/g, "");
  out = out.replace(/>$/, ' crossorigin="anonymous">');
  return out;
}

function resolveAssetPath(raw) {
  if (!raw || /^https?:\/\//.test(raw) || raw.startsWith("data:")) return null;
  const clean = raw.split("?")[0].split("#")[0];
  const rel = clean.startsWith("/") ? clean.slice(1) : clean;
  return path.join(distDir, rel);
}

let html = fs.readFileSync(indexPath, "utf8");

html = html.replace(/<script\b[^>]*\ssrc="([^"]+)"[^>]*>/g, (tag, src) => {
  const assetPath = resolveAssetPath(src);
  if (!assetPath || !fs.existsSync(assetPath)) return tag;
  return addIntegrityToTag(tag, sriFor(assetPath));
});

html = html.replace(/<link\b[^>]*\srel="stylesheet"[^>]*\shref="([^"]+)"[^>]*>/g, (tag, href) => {
  const assetPath = resolveAssetPath(href);
  if (!assetPath || !fs.existsSync(assetPath)) return tag;
  return addIntegrityToTag(tag, sriFor(assetPath));
});

fs.writeFileSync(indexPath, html);
console.log("SRI ajouté à dist/index.html");
