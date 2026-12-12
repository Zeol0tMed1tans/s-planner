// Playwright queries this selector again after app re-renders, just as it
// does for role locators. A title also identifies icon-only planner buttons.
function controlEngine() {
  function all(root, text) {
    const [selector, label, occurrence] = JSON.parse(text);
    const nodes = [...root.querySelectorAll(selector)].filter(n => n.checkVisibility({ checkVisibilityCSS: true }) &&
      !n.closest('[inert],[aria-hidden=true]') && !n.disabled && n.getAttribute('aria-disabled') !== 'true');
    if (label === undefined) return nodes;
    return nodes.filter(n => (n.getAttribute('aria-label') || n.title || n.textContent.trim().replace(/\s+/g,' ').slice(0,80) || n.id || n.className) === label).slice(occurrence, occurrence+1);
  }
  return { queryAll: all, query(root, text) { return all(root, text)[0]; } };
}
module.exports = controlEngine;
