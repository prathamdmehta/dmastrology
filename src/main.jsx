import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'

const container = document.getElementById('root')
const app = (
  <React.StrictMode>
    <App />
  </React.StrictMode>
)

// In production the HTML is pre-rendered, so React attaches to it (hydrate).
// In `npm run dev` the root is empty, so it renders normally.
if (container.hasChildNodes()) {
  ReactDOM.hydrateRoot(container, app)
} else {
  ReactDOM.createRoot(container).render(app)
}
