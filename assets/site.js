// The few behaviours every page shares: the menu on a narrow screen, the copy buttons, and the
// documentation menu folding away on a phone. No framework; the page works without this file.
(function () {
  var header = document.querySelector('header.top');
  var toggle = document.querySelector('.menu-toggle');
  if (header && toggle) {
    toggle.addEventListener('click', function () {
      var open = header.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    header.querySelectorAll('.links a').forEach(function (link) {
      link.addEventListener('click', function () {
        header.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  document.querySelectorAll('[data-copy]').forEach(function (button) {
    button.addEventListener('click', function () {
      var text = document.querySelector(button.dataset.copy).textContent.trim();
      navigator.clipboard.writeText(text).then(function () {
        var was = button.textContent;
        button.textContent = 'Copied';
        setTimeout(function () { button.textContent = was; }, 1400);
      });
    });
  });

  // Rendered open, so the menu is there without script; folded on a phone, where it would
  // otherwise stand between the reader and every page they open.
  var docnav = document.querySelector('details.docnav');
  if (docnav && window.matchMedia('(max-width: 899px)').matches) docnav.removeAttribute('open');
})();
