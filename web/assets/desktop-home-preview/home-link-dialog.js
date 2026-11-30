// Shortcut editor shared by the home page and settings.
(function () {
  var L = {
    add: SL("homeLinkTitle"),
    edit: SL("homeLinkEdit"),
    cancel: SL("homeLinkCancel"),
    confirmAdd: SL("homeLinkOk"),
    confirmSave: SL("homeLinkSave"),
    fieldType: SL("homeLinkType"),
    fieldTitle: SL("homeLinkFieldTitle"),
    fieldUrl: SL("homeLinkFieldUrl"),
    titlePlaceholder: SL("homeLinkTitlePlaceholder"),
    urlPlaceholder: SL("homeLinkUrlPlaceholder"),
    reading: SL("vaultTabReading"),
    notes: SL("vaultTabNotes")
  };
  var kinds = [
    { key: "custom", label: SL("homeLinkTypeCustom"), href: "" },
    { key: "reading", label: L.reading, href: "sl://reading" },
    { key: "notes", label: L.notes, href: "sl://notes" }
  ];
  function kindFor(url) {
    var u = (url || "").trim().toLowerCase();
    for (var i = 0; i < kinds.length; i++) {
      if (kinds[i].href && u === kinds[i].href) { return kinds[i]; }
    }
    return kinds[0];
  }
  window.__slHomeLinkDialog = function (id, title, url) {
    var existing = document.getElementById("homelink-dialog");
    if (existing) { existing.remove(); }
    var isEdit = !!id;
    var overlay = document.createElement("div");
    overlay.id = "homelink-dialog";
    overlay.className = "dlg";
    var card = document.createElement("div");
    card.className = "dlg-card";
    card.setAttribute("role", "dialog");
    card.setAttribute("aria-modal", "true");
    card.innerHTML =
      "<p class='dlg-title'></p>"
      + "<p class='dlg-label'></p>"
      + "<select class='dlg-input dlg-select' id='homelink-kind'>"
      + "<option value='custom'></option><option value='reading'></option><option value='notes'></option>"
      + "</select>"
      + "<div class='dlg-group' id='homelink-custom'>"
      + "<p class='dlg-label'></p>"
      + "<input class='dlg-input' id='homelink-title' type='text' autocomplete='off'>"
      + "<p class='dlg-label'></p>"
      + "<input class='dlg-input' id='homelink-url' type='text' autocomplete='off' spellcheck='false'>"
      + "</div>"
      + "<div class='dlg-bar'><span class='spacer'></span>"
      + "<button type='button' class='dlg-link' data-act='cancel'></button>"
      + "<button type='button' class='dlg-primary' data-act='ok'></button></div>";
    var labels = card.querySelectorAll(".dlg-label");
    labels[0].textContent = L.fieldType;
    labels[1].textContent = L.fieldTitle;
    labels[2].textContent = L.fieldUrl;
    card.querySelector(".dlg-title").textContent = isEdit ? L.edit : L.add;
    card.querySelector("[data-act='cancel']").textContent = L.cancel;
    card.querySelector("[data-act='ok']").textContent = isEdit ? L.confirmSave : L.confirmAdd;
    var kindSelect = card.querySelector("#homelink-kind");
    var customGroup = card.querySelector("#homelink-custom");
    var options = kindSelect.options;
    for (var i = 0; i < kinds.length; i++) { options[i].textContent = kinds[i].label; }
    var titleInput = card.querySelector("#homelink-title");
    var urlInput = card.querySelector("#homelink-url");
    titleInput.placeholder = L.titlePlaceholder;
    urlInput.placeholder = L.urlPlaceholder;
    if (title) { titleInput.value = title; }
    if (url) { urlInput.value = url; }
    kindSelect.value = kindFor(url).key;
    function syncKind() {
      customGroup.hidden = kindSelect.value !== "custom";
    }
    syncKind();
    overlay.appendChild(card);
    document.body.appendChild(overlay);
    function close() { overlay.remove(); }
    function submit() {
      var kind = kinds[0];
      for (var i = 0; i < kinds.length; i++) {
        if (kinds[i].key === kindSelect.value) { kind = kinds[i]; }
      }
      var t = kind.label;
      var u = kind.href;
      if (kind.key === "custom") {
        t = titleInput.value.trim();
        u = urlInput.value.trim();
        if (!u) { return; }
      }
      var action = isEdit ? "homelink-edit:" + id + "|" : "addlink:";
      window.chrome.webview.postMessage(action + t + "|" + u);
      close();
    }
    kindSelect.addEventListener("change", syncKind);
    card.querySelector("[data-act='cancel']").addEventListener("click", close);
    card.querySelector("[data-act='ok']").addEventListener("click", submit);
    overlay.addEventListener("click", function (e) {
      if (e.target === overlay) { close(); }
    });
    card.addEventListener("keydown", function (e) {
      if (e.key === "Enter") { e.preventDefault(); submit(); }
      else if (e.key === "Escape") { close(); }
    });
    if (customGroup.hidden) {
      kindSelect.focus();
    } else {
      titleInput.focus();
      titleInput.select();
    }
  };
})();
