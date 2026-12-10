(function () {
  'use strict';
  const ZH = window.ZH;
  const { icon } = ZH;
  const { getFavorites } = ZH.store;
  const { productCardHtml } = ZH.components;

/** Page d'accueil. */


function renderHome() {
  document.querySelector('[data-home-arrow]').innerHTML = icon('arrowRight')
  document.getElementById('home-favorites-grid').innerHTML = getFavorites()
    .map((product) => productCardHtml(product, { reveal: true }))
    .join('')
}

  ZH.registerPage({
    render: renderHome,
    mount() {},
  });
})();
