import React from "react";
import ReactDOM from "react-dom/client";
import { HashRouter } from "react-router-dom";
import App from "./App";
import "./index.css";
import { initTelegram } from "./lib/telegram";
import { api } from "./lib/api";

initTelegram();
// Авторизация по initData — fire-and-forget, UI не ждёт сеть.
void api.authTelegram();

// HashRouter: Telegram Mini App открывается с одного URL без серверного роутинга.
ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <HashRouter>
      <App />
    </HashRouter>
  </React.StrictMode>,
);
