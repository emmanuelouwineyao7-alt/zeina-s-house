(function () {
  'use strict';
  const ZH = window.ZH;
  const { icon, whatsappGeneralLink } = ZH;

/** Page À propos. */


function setupAboutPage() {
  document.querySelectorAll('[data-about-icon]').forEach((element) => {
    element.innerHTML = icon(element.dataset.aboutIcon)
  })
  document.querySelector('[data-about-whatsapp]').href = whatsappGeneralLink()
}

  ZH.registerPage({
    render: setupAboutPage,
    mount() {},
  });
})();
