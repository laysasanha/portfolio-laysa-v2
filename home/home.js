(function () {
  "use strict";
  var links = [].slice.call(document.querySelectorAll(".menu a"));
  if (!("IntersectionObserver" in window)) return;
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      links.forEach(function (a) { a.classList.toggle("on", a.getAttribute("href") === "#" + e.target.id); });
    });
  }, { rootMargin: "-40% 0px -55% 0px" });
  ["trabalhos", "playground", "sobre", "contato"].forEach(function (id) { var s = document.getElementById(id); if (s) io.observe(s); });
})();
