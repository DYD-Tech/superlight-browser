(() => {
  const url = new URL(location.href);
  const route = url.pathname.split("/").pop() || "index.html";
  // Static hosts may serve /privacy and /privacy.en without the .html suffix.
  const file = route.endsWith(".html") ? route : route + ".html";
  const english = file.endsWith(".en.html");
  let preference = url.searchParams.get("lang");
  try { if (preference === "zh" || preference === "en") localStorage.setItem("superlight-site-language", preference); else preference = localStorage.getItem("superlight-site-language"); } catch {}
  // Only redirect when the visitor has explicitly selected English.
  if (!document.documentElement.hasAttribute("data-not-found") && !english && preference === "en") {
    url.pathname = url.pathname.replace(/[^/]*$/, file.replace(".html", ".en.html"));
    location.replace(url.href);
    return;
  }
  document.addEventListener("DOMContentLoaded", () => {
    document.addEventListener("click", event => {
      document.querySelectorAll(".language-picker[open]").forEach(picker => {
        if (!picker.contains(event.target)) picker.open = false;
      });
    });
    document.addEventListener("keydown", event => {
      if (event.key === "Escape") document.querySelectorAll(".language-picker[open]").forEach(picker => {
        picker.open = false;
        picker.querySelector("summary").focus();
      });
    });
    document.querySelectorAll("[data-language]").forEach(link => {
      link.addEventListener("click", () => {
        try { localStorage.setItem("superlight-site-language", link.dataset.language); } catch {}
      });
    });
  });
})();
