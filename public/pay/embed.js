(function () {
  'use strict';

  var MODAL_Z = 99999;

  function getOrigin() {
    var scripts = document.getElementsByTagName('script');
    for (var i = 0; i < scripts.length; i++) {
      var src = scripts[i].src;
      if (src && src.indexOf('/pay/embed.js') !== -1) {
        var url = new URL(src);
        return url.origin;
      }
    }
    return window.location.origin;
  }

  var HRI_ORIGIN = getOrigin();

  function createModal(merchantId, amount) {
    var overlay = document.createElement('div');
    overlay.id = 'hri-pay-overlay';
    overlay.style.cssText = [
      'position: fixed',
      'top: 0',
      'left: 0',
      'width: 100%',
      'height: 100%',
      'z-index: ' + MODAL_Z,
      'display: flex',
      'align-items: center',
      'justify-content: center',
      'background: rgba(0,0,0,0.85)',
      'backdrop-filter: blur(8px)',
      '-webkit-backdrop-filter: blur(8px)',
    ].join(';');

    var container = document.createElement('div');
    container.style.cssText = [
      'position: relative',
      'width: 100%',
      'max-width: 480px',
      'max-height: 90vh',
      'border: 1px solid #1e293b',
      'border-radius: 16px',
      'overflow: hidden',
      'box-shadow: 0 25px 60px rgba(0,0,0,0.8)',
    ].join(';');

    var closeBtn = document.createElement('button');
    closeBtn.innerHTML = '&times;';
    closeBtn.style.cssText = [
      'position: absolute',
      'top: 12px',
      'right: 12px',
      'z-index: 10',
      'background: rgba(30,41,59,0.8)',
      'border: 1px solid #334155',
      'color: #94a3b8',
      'width: 28px',
      'height: 28px',
      'border-radius: 50%',
      'cursor: pointer',
      'font-size: 16px',
      'line-height: 1',
      'display: flex',
      'align-items: center',
      'justify-content: center',
    ].join(';');

    var amountParam = amount ? '&amount=' + encodeURIComponent(amount) : '';
    var iframeSrc = HRI_ORIGIN + '/pay/' + encodeURIComponent(merchantId) + '?embed=true' + amountParam;

    var iframe = document.createElement('iframe');
    iframe.src = iframeSrc;
    iframe.style.cssText = [
      'width: 100%',
      'height: 700px',
      'max-height: 90vh',
      'border: none',
      'display: block',
      'background: #000',
    ].join(';');
    iframe.setAttribute('allow', 'payment');

    function closeModal() {
      document.body.removeChild(overlay);
      window.removeEventListener('message', messageHandler);
    }

    function messageHandler(event) {
      if (event.origin !== HRI_ORIGIN) return;
      var data = event.data;
      if (data && data.type === 'hri-payment-success') {
        closeModal();
      }
    }

    window.addEventListener('message', messageHandler);

    overlay.addEventListener('click', function (e) {
      if (e.target === overlay) closeModal();
    });

    closeBtn.addEventListener('click', closeModal);

    container.appendChild(closeBtn);
    container.appendChild(iframe);
    overlay.appendChild(container);
    document.body.appendChild(overlay);
  }

  function attachButtons() {
    var buttons = document.querySelectorAll('.hri-pay-button');
    for (var i = 0; i < buttons.length; i++) {
      (function (btn) {
        if (btn.dataset.hriAttached) return;
        btn.dataset.hriAttached = '1';

        btn.addEventListener('click', function (e) {
          e.preventDefault();
          var merchantId = btn.dataset.merchant;
          var amount = btn.dataset.amount;

          if (!merchantId) {
            console.error('[HighRiskIntel Pay] data-merchant attribute is required');
            return;
          }

          // Fire custom event on button when payment succeeds
          function onSuccess(event) {
            if (event.detail && event.detail.type === 'hri-payment-success') {
              var customEvent = new CustomEvent('hri-success', { detail: event.detail, bubbles: true });
              btn.dispatchEvent(customEvent);
            }
          }

          // Proxy message events to button
          function messageProxy(e) {
            if (e.origin !== HRI_ORIGIN) return;
            if (e.data && e.data.type === 'hri-payment-success') {
              var customEvent = new CustomEvent('hri-success', { detail: e.data, bubbles: true });
              btn.dispatchEvent(customEvent);
              window.removeEventListener('message', messageProxy);
            }
          }

          window.addEventListener('message', messageProxy);
          createModal(merchantId, amount || null);
        });
      })(buttons[i]);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', attachButtons);
  } else {
    attachButtons();
  }

  // Re-attach for dynamically added buttons
  if (window.MutationObserver) {
    var observer = new MutationObserver(function () {
      attachButtons();
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }
})();
