/* S-Planner — authors.
 *
 * The one place the app's credits come from. Up to four names; replace the
 * placeholders and rebuild (`npm run build`). Leave a slot as '' to hide it.
 * The About page, the release header and index.html's <meta name="author">
 * all read this list.
 */
(function (global) {
  'use strict';
  var MAX = 4;
  var slots = [
    '[Author 1]',
    '[Author 2]',
    '[Author 3]',
    '[Author 4]'
  ];
  var list = [];
  for (var i = 0; i < slots.length && list.length < MAX; i++) {
    var name = String(slots[i] == null ? '' : slots[i]).trim();
    if (name) list.push(name);
  }
  global.APP_AUTHORS = list;
  /* "A", "A and B", "A, B and C": the joiner is passed in so i18n decides it. */
  global.formatAuthors = function (and) {
    if (list.length < 2) return list[0] || '';
    return list.slice(0, -1).join(', ') + ' ' + (and || 'and') + ' ' + list[list.length - 1];
  };
})(window);
