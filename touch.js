// Some mobile browsers consume a long press before dispatching a click.
(() => {
  const panel = document.querySelector("#app");
  let press, last;
  panel.addEventListener("contextmenu", event => {
    if (event.target.closest("button, a, img")) event.preventDefault();
  });
  panel.addEventListener("pointerdown", event => {
    last = null;
    press = event.pointerType === "touch" && event.isPrimary && {
      button:event.target.closest("button"), x:event.clientX, y:event.clientY,
      id:event.pointerId, start:performance.now()
    };
  });
  panel.addEventListener("pointermove", event => {
    if (press && Math.hypot(event.clientX - press.x, event.clientY - press.y) > 10) press = null;
  });
  panel.addEventListener("pointercancel", () => { press = null; });
  panel.addEventListener("pointerup", event => {
    const held = press;
    press = null;
    if (!held || !held.button || held.id !== event.pointerId || performance.now() - held.start < 350 ||
        held.button.disabled || !held.button.contains(document.elementFromPoint(event.clientX,event.clientY))) return;
    held.button.click();
    last = {x:event.clientX, y:event.clientY, time:performance.now()};
  });
  panel.addEventListener("click", event => {
    if (last && event.isTrusted && event.detail && performance.now() - last.time < 700 &&
        Math.hypot(event.clientX-last.x,event.clientY-last.y) < 14) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  }, true);
})();
