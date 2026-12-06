// Supply the desktop action on pages with a supplemental header.
const desktop = matchMedia("(min-width: 1061px)");
let mounted;
function updateDesktopAction() {
  if (mounted) { mounted.remove(); mounted = null; }
  if (!desktop.matches) return;
  const actions = document.createElement("template");
  actions.innerHTML = "<div class=\"desktop-customer-actions\"><a class=\"desktop-primary-action\" href=\"https://www.actionaudiostorellc.com/estimate.html\">Get an estimate</a></div>";
  const group = actions.content.firstElementChild;
  const primary = group.querySelector(".desktop-primary-action");
  const host = document.querySelector(".desktop-action-slot");
  if (host) {
    host.append(group);
    mounted = group;
  } else {
    const header = document.createElement("header");
    header.className = "desktop-action-bar";
    const home = document.createElement("a");
    home.href = "index.html";
    home.textContent = "Action Audio";
    header.append(home, group);
    document.body.prepend(header);
    mounted = header;
  }
}
updateDesktopAction();
desktop.addEventListener("change", updateDesktopAction);
