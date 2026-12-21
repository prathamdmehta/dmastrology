// Injects the server-rendered HTML into dist/index.html after `vite build`.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const templatePath = path.join(root, "dist/index.html");
const { render } = await import(pathToFileURL(path.join(root, "dist-ssr/entry-server.js")).href);

const template = fs.readFileSync(templatePath, "utf8");
if (!template.includes("<!--app-html-->")) {
  throw new Error("Placeholder <!--app-html--> not found in dist/index.html");
}
fs.writeFileSync(templatePath, template.replace("<!--app-html-->", render()));
fs.rmSync(path.join(root, "dist-ssr"), { recursive: true, force: true });
console.log("Pre-rendered dist/index.html");
