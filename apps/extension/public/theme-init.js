(function () {
  var guard = /(?:^|\/)guard\.html$/.test(location.pathname);
  var tamper = false;
  if (guard) {
    try {
      tamper = new URLSearchParams(location.search).get("reason") === "extensions_tamper";
    } catch (e) {}
  }
  var mode = "auto";
  try {
    mode = localStorage.getItem("aegis.theme") || "auto";
  } catch (e) {}
  var hour = new Date().getHours();
  var night = hour >= 23 || hour < 6;
  var dark = guard
    ? tamper || night || mode === "dark" || (mode !== "light" && night)
    : mode === "dark" || (mode !== "light" && night);
  document.documentElement.dataset.theme = dark ? "dark" : "light";
})();
