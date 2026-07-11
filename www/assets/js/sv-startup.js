(function(){
  console.log('BOOT 1');

  function hideSplash(){
    try {
      var el = document.getElementById('splash');
      if (el) el.classList.add('hide');
    } catch(e) {}
  }
  setTimeout(function(){ console.log('BOOT 3S'); hideSplash(); }, 3000);
  setTimeout(function(){ console.log('BOOT 6S'); hideSplash(); }, 6000);
  console.log('BOOT 2');

  function showLoadingStatus(msg) {
    try {
      var el = document.getElementById('svLoadingText');
      if (el) el.textContent = msg;
    } catch(e) {}
  }

  function loadScript(src) {
    return new Promise(function(resolve, reject) {
      var s = document.createElement('script');
      s.src = src;
      s.onload = resolve;
      s.onerror = function() {
        console.error('Failed to load:', src);
        reject(new Error('Failed to load ' + src));
      };
      document.body.appendChild(s);
    });
  }

  function bootApp() {
    console.log('BOOT 3');
    showLoadingStatus('Loading fragrance data...');
    loadScript('assets/data/perfumes.js?v=3.1.309')
      .then(function() {
        console.log('BOOT 4');
        showLoadingStatus('Starting app...');
        return loadScript('assets/js/sv-core.js?v=3.1.309');
      })
      .then(function() {
        showLoadingStatus('Loading collection...');
        return loadScript('assets/js/sv-collection-service.js?v=3.1.309');
      })
      .then(function() {
        showLoadingStatus('Applying build 306 fixes...');
        return loadScript('assets/js/sv-update-306.js?v=3.1.309');
      })
      .then(function() {
        console.log('BOOT 5');
        showLoadingStatus('Loading weather...');
        return loadScript('assets/js/sv-weather.js?v=3.1.309');
      })
      .then(function() {
        showLoadingStatus('Loading scanner...');
        return loadScript('assets/js/features/scan-bottle.js?v=3.1.309');
      })
      .then(function() {
        return loadScript('assets/js/sv-scanner-source-manager.js?v=3.1.322');
      })
      .then(function() {
        console.log('BOOT 6');
        showLoadingStatus('');
      })
      .catch(function(err) {
        console.error('Scent Viking boot error:', err);
        hideSplash();
      });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function() {
      setTimeout(bootApp, 80);
    });
  } else {
    setTimeout(bootApp, 80);
  }

  window.addEventListener('error', function(e){
    try { console.error('Scent Viking runtime error:', e && (e.error || e.message)); } catch(_) {}
    setTimeout(hideSplash, 50);
  });
})();
