import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const checks = [];

function fail(message) {
  checks.push({ ok:false, message });
}
function pass(message) {
  checks.push({ ok:true, message });
}

const indexPath = path.join(root, "index.html");
const appPath = path.join(root, "src", "App.jsx");

const indexHtml = fs.readFileSync(indexPath, "utf8");
const appCode = fs.readFileSync(appPath, "utf8");

if (/<script[^>]+src=["']https?:\/\//i.test(indexHtml)) {
  fail("Script externe detecte dans index.html");
} else {
  pass("Aucun script externe dans index.html");
}

if (/\b(eval|Function)\s*\(/.test(appCode) || /setTimeout\s*\(\s*["'`]/.test(appCode)) {
  fail("Usage dangereux detecte (eval/new Function/setTimeout string)");
} else {
  pass("Aucun sink JS dangereux detecte");
}

if (/sessionStorage\.setItem\([^\n]*(mnemonic|privateKey)/i.test(appCode) || /localStorage\.setItem\([^\n]*(mnemonic|privateKey)/i.test(appCode)) {
  fail("Stockage persistant de secret detecte (mnemonic/privateKey)");
} else {
  pass("Aucun stockage persistant de mnemonic/privateKey detecte");
}

const failed = checks.filter(c => !c.ok);
for (const c of checks) {
  console.log(`${c.ok ? "OK" : "KO"} - ${c.message}`);
}

if (failed.length) {
  process.exit(1);
}
