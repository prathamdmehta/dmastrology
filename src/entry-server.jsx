// Used only at build time: renders each page to plain HTML so search engines
// see the full content without having to run JavaScript.
import React from "react";
import { renderToString } from "react-dom/server";
import App from "./App.jsx";
export { ROUTES, SITE } from "./routes.js";

export function render(path) {
  return renderToString(
    <React.StrictMode>
      <App path={path} />
    </React.StrictMode>
  );
}
