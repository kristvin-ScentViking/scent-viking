/* Scent Viking 3.1.309 targeted guards */
(function(){
  "use strict";

  var VERSION = "3.1.309";
  var profilePromise = null;
  var scannerPromise = null;
  var previousShow = null;

  function showScreen(id){
    try {
      document.querySelectorAll(".screen").forEach(function(screen){
        screen.classList.remove("active");
        screen.style.display = "none";
      });
      var target = document.getElementById(id) || document.getElementById("home");
      if (target) {
        target.classList.add("active");
        target.style.display = "block";
      }
      window.scrollTo(0, 0);
    } catch(e) {}
  }

  function loadProfile(){
    if (typeof window.svRenderProfile === "function") return Promise.resolve();
    if (profilePromise) return profilePromise;
    profilePromise = new Promise(function(resolve, reject){
      var existing = document.querySelector('script[data-sv-feature="stats"],script[src*="features/scent-profile.js"]');
      if (existing && existing.__svLoaded) { resolve(); return; }
      var script = existing || document.createElement("script");
      script.src = "assets/js/features/scent-profile.js?v=" + VERSION;
      script.async = false;
      script.defer = false;
      script.setAttribute("data-sv-feature", "stats");
      script.onload = function(){ script.__svLoaded = true; resolve(); };
      script.onerror = function(){ reject(new Error("Could not load scent profile")); };
      if (!existing) document.head.appendChild(script);
    });
    return profilePromise;
  }

  function openProfile(event){
    if (event) {
      event.preventDefault();
      event.stopPropagation();
      if (event.stopImmediatePropagation) event.stopImmediatePropagation();
    }
    showScreen("stats");
    try { history.pushState({ screen:"stats", svScreen:"stats", sv306:true }, "", location.pathname + location.search + "#stats"); } catch(e) {}
    return loadProfile().then(function(){
      if (typeof window.svRenderProfile === "function") window.svRenderProfile();
    }).catch(function(err){
      console.error("[SV 3.1.309] profile load failed", err);
      var el = document.getElementById("svProfileContent");
      if (el) el.innerHTML = '<div class="svProfileEmpty"><div class="svProfileEmptyTitle">Could not load My Scent Profile.</div><div class="svProfileEmptyText">Go back and try again.</div></div>';
    });
  }

  function patchButtons(){
    try {
      document.querySelectorAll('button[onclick="show(\'stats\')"]').forEach(function(button){
        button.setAttribute("onclick", "svOpenProfile(event)");
        button.setAttribute("data-sv-open-profile", "");
      });
      document.querySelectorAll('button[onclick="svScanBottle()"]').forEach(function(button){
        button.setAttribute("onclick", "svOpenScanBottle(event)");
        button.setAttribute("data-sv-open-scanner", "");
      });
    } catch(e) {}
  }

  function loadScanner(){
    if (typeof window.svScanBottle === "function") return Promise.resolve();
    if (scannerPromise) return scannerPromise;
    scannerPromise = new Promise(function(resolve, reject){
      var existing = document.querySelector('script[src*="features/scan-bottle.js"]');
      if (existing && existing.__svLoaded) { resolve(); return; }
      var script = existing || document.createElement("script");
      script.src = "assets/js/features/scan-bottle.js?v=" + VERSION;
      script.async = false;
      script.defer = false;
      script.onload = function(){ script.__svLoaded = true; resolve(); };
      script.onerror = function(){ reject(new Error("Could not load bottle scanner")); };
      if (!existing) document.head.appendChild(script);
    });
    return scannerPromise;
  }

  function openScanner(event){
    if (event) {
      event.preventDefault();
      event.stopPropagation();
      if (event.stopImmediatePropagation) event.stopImmediatePropagation();
    }
    loadScanner().then(function(){
      if (typeof window.svScanBottle === "function") window.svScanBottle();
    }).catch(function(err){
      console.error("[SV 3.1.309] scanner load failed", err);
      alert("Bottle scanner could not load. Please refresh and try again.");
    });
  }

  function wrapShow(){
    if (typeof window.show !== "function" || window.show.__sv306ProfileWrapped) return;
    previousShow = window.show;
    var wrapped = function(id){
      if (id === "stats") return openProfile();
      if (previousShow && previousShow !== wrapped) return previousShow.apply(this, arguments);
      return showScreen(id || "home");
    };
    wrapped.__sv306ProfileWrapped = true;
    window.show = wrapped;
  }

  document.addEventListener("click", function(event){
    var button = event.target && event.target.closest ? event.target.closest('button[onclick="show(\'stats\')"],button[onclick="svOpenProfile()"],button[onclick="svOpenProfile(event)"],[data-sv-open-profile]') : null;
    if (!button) return;
    openProfile(event);
  }, true);

  document.addEventListener("click", function(event){
    var button = event.target && event.target.closest ? event.target.closest('button[onclick="svScanBottle()"],button[onclick="svOpenScanBottle(event)"],[data-sv-open-scanner]') : null;
    if (!button) return;
    openScanner(event);
  }, true);

  window.svOpenProfile = openProfile;
  window.svOpenScanBottle = openScanner;
  window.sv306ShowScreen = showScreen;

  function start(){
    patchButtons();
    wrapShow();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
  setTimeout(start, 500);
  setTimeout(start, 1500);
  setTimeout(start, 3000);
})();
