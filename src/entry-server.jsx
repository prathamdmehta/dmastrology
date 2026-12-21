// Used only at build time: renders the app to plain HTML so search engines
// see the full page content without having to run JavaScript.
import React from "react";
import { renderToString } from "react-dom/server";
import App from "./App.jsx";

export function render() {
  return renderToString(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
}
