// DealSignal router: three hash routes, no server, no network. #/ is the board, #/deal/<id> is one deal's
// page, #/methodology is how the deals were found, checked and scored.

import { boardView, dealView, methodologyView } from "./views.js";

const app = document.getElementById("app");

function render() {
  const hash = location.hash || "#/";
  const dealMatch = hash.match(/^#\/deal\/(.+)$/);
  let view;
  if (dealMatch) view = dealView(decodeURIComponent(dealMatch[1]));
  else if (hash.startsWith("#/methodology")) view = methodologyView();
  else view = boardView();
  app.replaceChildren(view);
  for (const a of document.querySelectorAll("[data-nav]")) {
    a.classList.toggle("active", a.dataset.nav === (hash.startsWith("#/methodology") ? "methodology" : "board"));
  }
  window.scrollTo(0, 0);
}

window.addEventListener("hashchange", render);
render();
