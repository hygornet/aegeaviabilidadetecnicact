(function () {
  "use strict";

  var SESSION_KEY = "aegea_unidade";
  var LEGACY_STORAGE_KEY = "aegea_unidade_selecionada";

  var units = {
    corsan: {
      route: "/corsan/",
      legacyValue: "corsan"
    },
    aguasdopara: {
      route: "/aguasdopara/",
      legacyValue: "aguas do para"
    },
    guariroba: {
      route: "/guariroba/",
      legacyValue: "aguas de guariroba"
    },
    manaus: {
      route: "/aguasdemanaus/",
      legacyValue: "aguas de manaus"
    },
    prolagos: {
      route: "/prolagos/",
      legacyValue: "prolagos"
    }
  };

  function normalize(value) {
    return String(value || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "");
  }

  function inferUnitKey(card) {
    var explicitKey = normalize(card.getAttribute("data-unit-key"));
    if (units[explicitKey]) return explicitKey;

    var source = normalize([
      card.getAttribute("data-unit-domain"),
      card.getAttribute("data-unit-name")
    ].join(" "));

    if (source.indexOf("corsan") > -1) return "corsan";
    if (source.indexOf("aguasdopara") > -1 || source.indexOf("aguaspara") > -1) return "aguasdopara";
    if (source.indexOf("guariroba") > -1) return "guariroba";
    if (source.indexOf("manaus") > -1) return "manaus";
    if (source.indexOf("prolagos") > -1) return "prolagos";

    return "";
  }

  function saveUnitContext(unitKey) {
  var unit = units[unitKey];
  if (!unit) return;

  /*
   * Contexto da sessão atual.
   */
  try {
    sessionStorage.setItem(
      SESSION_KEY,
      unitKey
    );
  } catch (e) {}

  /*
   * Compatibilidade com códigos antigos.
   */
  try {
    localStorage.setItem(
      LEGACY_STORAGE_KEY,
      unit.legacyValue
    );
  } catch (e) {}

  /*
   * Disponibiliza a unidade para o Liquid
   * na próxima página carregada.
   */
  try {
    document.cookie =
      "aegea_unidade=" +
      encodeURIComponent(unitKey) +
      "; path=/" +
      "; max-age=31536000" +
      "; SameSite=Lax";
  } catch (e) {}
}

  function hideMainPageNavigationItems() {
    var hiddenTokens = ["criarsolicitacao", "minhassolicitacoes"];
    var links = Array.prototype.slice.call(
      document.querySelectorAll(".aegea-main-nav .aegea-main-link, .aegea-main-nav .dropdown-item")
    );

    links.forEach(function (link) {
      var label = normalize(link.getAttribute("aria-label") || link.textContent);
      var href = normalize(link.getAttribute("href"));
      var shouldHide = hiddenTokens.some(function (token) {
        return label.indexOf(token) > -1 || href.indexOf(token) > -1;
      });

      if (!shouldHide) return;

      var item = link.closest ? link.closest("li") : null;
      if (!item) return;

      item.hidden = true;
      item.setAttribute("data-pagina-principal-hidden-link", "true");
    });
  }

  function prepareUnitCards() {
    var cards = Array.prototype.slice.call(document.querySelectorAll("[data-unit-card]"));

    cards.forEach(function (card) {
      var unitKey = inferUnitKey(card);
      var unit = units[unitKey];

      if (!unit) {
        card.classList.add("is-unavailable");
        card.setAttribute("aria-disabled", "true");
        card.setAttribute("href", "#");
        return;
      }

      card.classList.remove("is-unavailable");
      card.removeAttribute("aria-disabled");
      card.setAttribute("href", unit.route);
      card.setAttribute("data-resolved-unit", unitKey);

      card.addEventListener("click", function () {
        saveUnitContext(unitKey);
      });
    });
  }

  function initPaginaPrincipal() {
    hideMainPageNavigationItems();
    prepareUnitCards();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initPaginaPrincipal);
  } else {
    initPaginaPrincipal();
  }
})();
