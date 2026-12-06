(() => {
  const financingDialog = document.getElementById("acima-stores");
  document.querySelectorAll(".acima-trigger").forEach(button => {
    button.addEventListener("click", () => financingDialog?.showModal());
  });

  const key = "actionAudioCookieChoice.v1";
  const duration = 180 * 24 * 60 * 60 * 1000;
  let choice = null;
  let returnFocus = null;
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (saved && ["accepted", "denied"].includes(saved.value) && saved.expiresAt > Date.now()) choice = saved.value;
  } catch { /* The controls still work when browser storage is unavailable. */ }

  const call = document.createElement("a");
  call.className = "floating-call";
  call.href = "tel:8606676330";
  call.setAttribute("aria-label", "Call Action Audio in Wethersfield at (860) 667-6330");
  call.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M7 3H4a1 1 0 0 0-1 1c0 9.4 7.6 17 17 17a1 1 0 0 0 1-1v-3l-5-2-2 2a14 14 0 0 1-7-7l2-2-2-5Z"/></svg><span>Call store</span>';
  document.body.append(call);

  const notice = document.createElement("section");
  notice.className = "cookie-notice";
  notice.hidden = true;
  notice.setAttribute("aria-labelledby", "cookie-title");
  notice.innerHTML = '<h2 id="cookie-title">Your cookie choices.</h2><p>We use essential storage to remember your choice. No analytics or advertising cookies are currently used.</p><a href="/privacy.html#cookies">Privacy & cookies</a><div class="cookie-actions"><button type="button" data-cookie-choice="denied">Deny</button><button type="button" data-cookie-choice="accepted">Accept</button></div>';
  document.body.append(notice);

  function updateStatus() {
    document.querySelectorAll("[data-cookie-status]").forEach(element => {
      element.textContent = choice ? `Your current choice: optional cookies ${choice}.` : "You have not saved a cookie choice. Optional cookies are off.";
    });
  }
  function show(open) {
    notice.hidden = !open;
    call.hidden = open;
  }
  document.querySelectorAll("[data-cookie-settings]").forEach(button => button.addEventListener("click", () => {
    returnFocus = button;
    show(true);
    notice.querySelector("button").focus({ preventScroll: true });
  }));
  notice.querySelectorAll("[data-cookie-choice]").forEach(button => button.addEventListener("click", () => {
    choice = button.dataset.cookieChoice;
    try { localStorage.setItem(key, JSON.stringify({ value: choice, expiresAt: Date.now() + duration })); } catch { /* A blocked preference is retained for this page only. */ }
    show(false);
    updateStatus();
    if (returnFocus?.isConnected) returnFocus.focus({ preventScroll: true });
    else call.focus({ preventScroll: true });
    returnFocus = null;
  }));
  updateStatus();
  show(!choice);
  // There are no optional tracking scripts. A saved acceptance does not load any.
})();
function setupMobileNavigation() {
  const trigger = document.querySelector(".menu-toggle");
  if (!trigger) return;
  const dialog = document.createElement("dialog");
  // Row-top coordinates in CSS pixels, measured from the visible viewport.
  const rowPositions = [[667, 60], [750, 99], [812, 140], [844, 163], [932, 230]];
  function alignFirstMenuRow() {
    if (!dialog.open) return;
    const area = dialog.querySelector('.mobile-menu-scroll');
    const height = dialog.getBoundingClientRect().height;
    let top = rowPositions[0][1];
    for (let i = 1; i < rowPositions.length; i++) {
      const [low, start] = rowPositions[i - 1];
      const [high, end] = rowPositions[i];
      const fraction = Math.max(0, Math.min(1, (height - low) / (high - low)));
      top += fraction * (end - start);
    }
    const space = Math.max(0, top - area.getBoundingClientRect().top);
    area.style.setProperty('--menu-leading-space', space + 'px');
  }
  const rowObserver = new ResizeObserver(alignFirstMenuRow);
  rowObserver.observe(dialog);
  dialog.id = "mobile-menu";
  dialog.setAttribute("aria-label", "Main navigation");
  dialog.innerHTML = '<div class="mobile-menu-head"><button type="button" class="menu-close" aria-label="Close navigation"></button></div><div class="mobile-menu-scroll"><nav aria-label="Main navigation"></nav></div>';
  const close = dialog.querySelector(".menu-close");
  const logo = document.querySelector("header .logo");
  const menuLogo = logo.cloneNode(true);
  const links = dialog.querySelector("nav");
  close.before(menuLogo);
  for (const original of document.querySelectorAll("#navigation a")) {
    const link = original.cloneNode(true);
    if (link.pathname === location.pathname) link.setAttribute("aria-current", "page");
    links.append(link);
  }
  const estimate = links.querySelector(".mobile-estimate");
  if (estimate) {
    estimate.classList.add("menu-primary");
    links.append(estimate);
  }
  dialog.insertAdjacentHTML('beforeend', '<p class="menu-credit"><span>POWERED BY</span> <a href="https://reimagebs.com" target="_blank" rel="noopener noreferrer">REIMAGE</a></p>');
  document.body.append(dialog);
  let scrollPosition = 0;
  function dismiss() {
    if (!dialog.open) return;
    dialog.close();
    document.documentElement.classList.remove("menu-locked");
    trigger.setAttribute("aria-expanded", "false");
    trigger.focus({preventScroll:true});
    window.scrollTo({top:scrollPosition, behavior:"instant"});
  }
  trigger.addEventListener("click", event => {
    const rect = trigger.getBoundingClientRect();
    const brand = logo.getBoundingClientRect();
    dialog.style.setProperty("--close-x", rect.left + rect.width / 2 + "px");
    dialog.style.setProperty("--close-y", rect.top + rect.height / 2 + "px");
    dialog.style.setProperty("--logo-x", brand.left + "px");
    dialog.style.setProperty("--logo-y", brand.top + "px");
    dialog.style.setProperty("--logo-width", brand.width + "px");
    scrollPosition = window.scrollY;
    dialog.classList.toggle("keyboard-focus", event.detail === 0);
    document.documentElement.classList.add("menu-locked");
    trigger.setAttribute("aria-expanded", "true");
    dialog.showModal();
    alignFirstMenuRow();
    rowObserver.observe(dialog.querySelector('.mobile-menu-scroll'), {box: 'border-box'});
    dialog.querySelector('.mobile-menu-scroll').scrollTop = 0;
    close.focus({preventScroll:true});
  });
  close.addEventListener("click", dismiss);
  dialog.addEventListener("cancel", event => { event.preventDefault(); dismiss(); });
  dialog.addEventListener("click", event => { if (event.target.closest("a")) dismiss(); });
  dialog.addEventListener("pointerdown", () => dialog.classList.remove("keyboard-focus"));
  dialog.addEventListener("keydown", event => {
    if (event.key !== "Tab") return;
    dialog.classList.add("keyboard-focus");
    const controls = Array.from(dialog.querySelectorAll("a,button"));
    const current = controls.indexOf(document.activeElement);
    const direction = event.shiftKey ? -1 : 1;
    event.preventDefault();
    controls[(current + direction + controls.length) % controls.length].focus();
  });
  window.addEventListener("pagehide", dismiss);
  window.addEventListener("resize", () => { if (dialog.open && !trigger.getClientRects().length) dismiss(); });
}
setupMobileNavigation();
