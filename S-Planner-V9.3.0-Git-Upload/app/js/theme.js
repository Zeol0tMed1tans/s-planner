/* S-Planner — the colour engine.
 *
 * V3.0 gives the interface a colour of the user's own, in four independent
 * ways, because "make it mine" means different things to different people:
 *
 *   1. PRESETS   — eight palettes chosen to stay legible in both themes.
 *   2. CUSTOM    — any colour at all, from the wheel, a hex code or sliders.
 *   3. GRADIENT  — a second colour, so buttons and the score tiles run from
 *                  one hue to another instead of sitting flat.
 *   4. SURFACE   — Paper (the printed-report look) or Glass (translucent
 *                  panes, larger radii, a lit top edge — the iOS 26 direction).
 *   5. FORM      — the shape of the shell itself, above all the left bar:
 *                  classic, rail, floating or accent-filled.
 *   6. PICTURES  — the user's own photographs behind the nav, the home banner
 *                  and the page. Uploaded by them, never drawn by us.
 *
 * Everything is derived from one hex, so a user can never pick a combination
 * that leaves unreadable text: --accent-ink, --accent-soft, --on-accent and the
 * background washes are all computed from the accent's own luminance.
 *
 * The chosen scheme lives in settings, which the store already syncs, so the
 * laptop and the phone look the same without any extra plumbing.
 */
(function (global) {
  'use strict';

  var Theme = {};

  /* Presets are ordered light-to-dark by feel. Each carries a partner colour
     for gradient mode; `hex2` is always a neighbour on the wheel, never a
     clashing hue. */
  Theme.PRESETS = [
    /* One hue, two stops — calm. Eleven palettes, no more: sunset, indigo+lime
       and red+cream were removed because they read as mud under glass. */
    { id: 'cobalt', hex: '#2447f0', hex2: '#6f4ff2', group: 'single', ground: '#f2f5fc', surface: '#fbfcff', surface2: '#edf1fb' },
    { id: 'ocean', hex: '#0b6bcb', hex2: '#22a7c4', group: 'single', ground: '#edf7fa', surface: '#f7fcff', surface2: '#e5f3f7' },
    { id: 'emerald', hex: '#0f7a52', hex2: '#3aa86a', group: 'single', ground: '#f0f7f2', surface: '#f9fdf9', surface2: '#e8f3ea' },
    { id: 'teal', hex: '#0e6f7a', hex2: '#2fa3a0', group: 'single', ground: '#eef6f5', surface: '#f7fcfb', surface2: '#e4f1ef' },
    { id: 'violet', hex: '#5b21b6', hex2: '#8f4fd8', group: 'single', ground: '#f4f1f9', surface: '#fcfaff', surface2: '#eee8f7' },
    { id: 'rose', hex: '#b4234b', hex2: '#d9557a', group: 'single', ground: '#faf1f3', surface: '#fff9fa', surface2: '#f7e8ec' },
    { id: 'graphite', hex: '#26303f', hex2: '#5b6b80', group: 'single', ground: '#eef0f3', surface: '#f8f9fb', surface2: '#e7eaee' },

    /* Two different colours — a duotone. These are deliberately far apart on
       the wheel, which is the point: blue into yellow, pink into teal. Choosing
       one switches the buttons to gradient mode by itself. */
    { id: 'blueyellow', hex: '#1d4ed8', hex2: '#f5b301', group: 'duo', ground: '#f3f6fb', surface: '#fffdf8', surface2: '#eef1f8' },
    { id: 'pinkteal', hex: '#d6336c', hex2: '#0f9b8e', group: 'duo', ground: '#f2f7f8', surface: '#fff9fc', surface2: '#eaf4f4' },
    { id: 'purpleorange', hex: '#5b21b6', hex2: '#e8590c', group: 'duo', ground: '#f7f4fa', surface: '#fffaf5', surface2: '#f2edf5' },
    { id: 'greenrose', hex: '#0f7a52', hex2: '#e0596f', group: 'duo', ground: '#f3f8f6', surface: '#fffafc', surface2: '#ebf3ef' }
  ];

  /* A form is a bigger decision than a colour: it changes the shape of the
     shell, and the left bar is the first thing anyone sees. Four forms:
       classic — the flat 244px panel with labels (the default)
       rail    — a narrow icon rail, for people who want the content wider
       float   — the same panel, detached: inset, rounded, lifted off the page
       solid   — the panel filled with the accent, white type on top */
  Theme.NAVS = ['classic', 'rail', 'float', 'solid'];
  /* How much glass the glass is. `clear` is nearly a window, `frosted` is the
     default (a heavy blur with a lit edge), `deep` is the darker, thicker
     pane. It is a property of the surface, not of a design, so switching
     design does not silently change it. */
  Theme.GLASS = ['clear', 'frosted', 'deep', 'prism', 'velvet', 'liquid', 'rim'];

  /* Where a picture of the user's own can go. `rail` is the right-hand column
     on a laptop — the cards float on it, so a picture there is visible in the
     gutters and through the card edges. */
  Theme.ART_SLOTS = ['sidebar', 'banner', 'backdrop', 'rail'];

  /* Built-in covers, in the liquid-glass spirit of iOS 26: light pooling in a
     pane rather than a flat fill. They are written with the accent tokens, so
     changing the palette changes the cover too — a green scheme gets a green
     cover without anyone choosing one.
     The user's own photograph always wins over these. */
  /* `bokeh` was retired from the picker because its white discs read as
     stains on narrow/mobile surfaces. Keep the id as a legacy alias below so
     existing saved settings continue to render, but never offer it again. */
  Theme.COVERS = ['liquid', 'aurora', 'mesh', 'deep', 'prism', 'silk', 'dunes', 'holo', 'ember', 'veil', 'quartz', 'ripple', 'horizon', 'topography', 'prismrain', 'velvet', 'cascade', 'mosaic', 'lumen', 'petals', 'spectral', 'glacier', 'nocturne', 'monet', 'opal', 'prairie', 'citrus', 'terra', 'none'];

  /* The same artwork goes in three very differently shaped places: a wide
     cover, a tall bar, and the whole page. A gradient written for a 3:1 cover
     puts all its light in the top-left corner, which on a 1000px-tall bar
     leaves nine tenths of it flat. So the geometry is per slot and only the
     palette is shared. */
  var ART_GEOM = {
    banner: { a: '110% 85% at 10% 4%', b: '85% 75% at 92% -4%', c: '60% 60% at 72% 96%' },
    sidebar: { a: '150% 62% at 4% -4%', b: '130% 54% at 104% 34%', c: '140% 60% at 40% 106%' },
    backdrop: { a: '95% 72% at 8% 0%', b: '85% 66% at 96% 6%', c: '80% 64% at 58% 104%' }
  };

  /* Every one of these is drawn from the two accent colours and nothing else,
     which is what makes a scheme change repaint the artwork too. They are
     deliberately saturated: a pale gradient behind a scrim turns to grey mud,
     and the whole point of choosing a picture is that you can see it. */
  Theme.artCss = function (id, slot) {
    var g = ART_GEOM[slot] || ART_GEOM.banner;
    /* Preserve old saved settings without reproducing the retired circles
       or exposing the galaxy reference image as a home-cover artwork. */
    if (id === 'bokeh') id = 'veil';
    if (id === 'milky') id = 'liquid';
    switch (id) {
      case 'aurora':
        return 'radial-gradient(' + g.a + ', color-mix(in srgb, var(--accent) 78%, transparent), transparent 62%),' +
          'radial-gradient(' + g.b + ', color-mix(in srgb, var(--accent2) 72%, transparent), transparent 60%),' +
          'radial-gradient(' + g.c + ', color-mix(in srgb, var(--accent) 52%, transparent), transparent 66%),' +
          'linear-gradient(160deg, color-mix(in srgb, var(--accent) 46%, #ffffff), color-mix(in srgb, var(--accent2) 38%, #ffffff))';
      case 'mesh':
        return 'conic-gradient(from 210deg at 30% 20%, color-mix(in srgb, var(--accent) 88%, #fff), color-mix(in srgb, var(--accent2) 80%, #fff) 38%, color-mix(in srgb, var(--accent) 72%, #000) 68%, color-mix(in srgb, var(--accent) 88%, #fff)),' +
          'radial-gradient(' + g.c + ', color-mix(in srgb, var(--accent2) 62%, transparent), transparent 62%)';
      case 'deep':
        return 'radial-gradient(' + g.a + ', color-mix(in srgb, var(--accent) 82%, transparent), transparent 60%),' +
          'radial-gradient(' + g.b + ', color-mix(in srgb, var(--accent2) 66%, transparent), transparent 58%),' +
          'linear-gradient(150deg, color-mix(in srgb, var(--accent) 70%, #0b0d13), color-mix(in srgb, var(--accent2) 40%, #0b0d13))';
      /* Angular, high-chroma bands. The loudest of the set. */
      case 'prism':
        return 'conic-gradient(from 196deg at 26% 10%, color-mix(in srgb, var(--accent) 94%, #fff), color-mix(in srgb, var(--accent2) 90%, #fff) 24%, color-mix(in srgb, var(--accent) 88%, #000) 50%, color-mix(in srgb, var(--accent2) 78%, #fff) 72%, color-mix(in srgb, var(--accent) 94%, #fff)),' +
          'radial-gradient(' + g.c + ', color-mix(in srgb, var(--accent2) 64%, transparent), transparent 64%)';
      /* A soft vertical drape — the calm one, made only from broad light pools. */
      case 'silk':
        return 'radial-gradient(' + g.a + ', color-mix(in srgb, var(--accent) 62%, #ffffff), transparent 68%),' +
          'radial-gradient(' + g.b + ', color-mix(in srgb, var(--accent2) 56%, #ffffff), transparent 66%),' +
          'linear-gradient(168deg, color-mix(in srgb, var(--accent) 34%, #ffffff), color-mix(in srgb, var(--accent2) 26%, #ffffff) 52%, color-mix(in srgb, var(--accent) 22%, #ffffff))';
      /* Aurora release additions: four more rooms for the same light. */
      case 'dunes':
        return 'repeating-linear-gradient(168deg, color-mix(in srgb, var(--accent) 58%, #fff) 0 18%, color-mix(in srgb, var(--accent2) 44%, #fff) 18% 36%, color-mix(in srgb, var(--accent) 34%, #fff) 36% 54%),' +
          'radial-gradient(' + g.a + ', color-mix(in srgb, var(--accent2) 56%, transparent), transparent 66%),' +
          'linear-gradient(150deg, color-mix(in srgb, var(--accent) 30%, #fff), color-mix(in srgb, var(--accent2) 22%, #fff))';
      /* V2: iridescent bands. Two conic gradients turning against each other
         read as oil-on-water, and because both are mixed from the accent pair
         the whole sheet changes colour with the scheme. */
      case 'holo':
        return 'conic-gradient(from 30deg at 22% 18%, color-mix(in srgb, var(--accent) 92%, #fff), color-mix(in srgb, var(--accent2) 86%, #fff) 18%, color-mix(in srgb, var(--accent) 70%, #0b0d13) 34%, color-mix(in srgb, var(--accent2) 88%, #fff) 52%, color-mix(in srgb, var(--accent) 94%, #fff) 70%, color-mix(in srgb, var(--accent2) 76%, #0b0d13) 86%, color-mix(in srgb, var(--accent) 92%, #fff)),' +
          'conic-gradient(from 210deg at 78% 82%, color-mix(in srgb, var(--accent2) 54%, transparent), transparent 26%, color-mix(in srgb, var(--accent) 48%, transparent) 54%, transparent 78%),' +
          'linear-gradient(150deg, color-mix(in srgb, var(--accent) 40%, #fff), color-mix(in srgb, var(--accent2) 34%, #fff))';
      /* V2: a warm core burning through a dark field. The one high-contrast
         cover in the set, for people who want the artwork to be the subject. */
      case 'ember':
        return 'radial-gradient(58% 44% at 50% 104%, color-mix(in srgb, var(--accent2) 96%, #fff), transparent 62%),' +
          'radial-gradient(74% 58% at 18% 8%, color-mix(in srgb, var(--accent) 62%, transparent), transparent 64%),' +
          'radial-gradient(60% 50% at 86% 22%, color-mix(in srgb, var(--accent2) 44%, transparent), transparent 60%),' +
          'linear-gradient(160deg, color-mix(in srgb, var(--accent) 30%, #0a0c12), color-mix(in srgb, var(--accent2) 20%, #0a0c12))';
      case 'veil':
        return 'linear-gradient(180deg, color-mix(in srgb, var(--accent) 16%, #fff), color-mix(in srgb, var(--accent2) 10%, #fff) 52%, color-mix(in srgb, var(--accent) 14%, #fff)),' +
          'radial-gradient(' + g.a + ', color-mix(in srgb, var(--accent) 34%, transparent), transparent 64%),' +
          'radial-gradient(' + g.b + ', color-mix(in srgb, var(--accent2) 30%, transparent), transparent 62%)';
      case 'quartz':
        return 'radial-gradient(' + g.a + ', color-mix(in srgb, var(--accent) 52%, #fff), transparent 64%),' +
          'radial-gradient(' + g.b + ', color-mix(in srgb, var(--accent2) 48%, #fff), transparent 62%),' +
          'linear-gradient(145deg, color-mix(in srgb, var(--accent) 24%, #f8fafc), color-mix(in srgb, var(--accent2) 20%, #eef1f7))';
      case 'ripple':
        return 'repeating-radial-gradient(ellipse at 82% 110%, transparent 0 7%, color-mix(in srgb, var(--accent2) 12%, transparent) 7.5% 8%, transparent 8.5% 15%),' +
          'radial-gradient(' + g.a + ', color-mix(in srgb, var(--accent) 44%, #fff), transparent 66%),' +
          'linear-gradient(155deg, color-mix(in srgb, var(--accent) 22%, #f7f9fc), color-mix(in srgb, var(--accent2) 24%, #edf1f7))';
      case 'horizon':
        return 'radial-gradient(90% 65% at 52% 54%, color-mix(in srgb, var(--accent2) 72%, #fff), transparent 58%),' +
          'linear-gradient(180deg, color-mix(in srgb, var(--accent) 44%, #dfe7f3), color-mix(in srgb, var(--accent2) 28%, #f6f2ed) 56%, color-mix(in srgb, var(--accent) 36%, #aab5c8))';
      case 'topography':
        return 'repeating-radial-gradient(ellipse at 12% 108%, transparent 0 9%, color-mix(in srgb, var(--accent) 14%, transparent) 9.5% 10%, transparent 10.5% 18%),' +
          'repeating-radial-gradient(ellipse at 105% -10%, transparent 0 12%, color-mix(in srgb, var(--accent2) 12%, transparent) 12.5% 13%, transparent 13.5% 23%),' +
          'linear-gradient(145deg, color-mix(in srgb, var(--accent) 18%, #f5f6f2), color-mix(in srgb, var(--accent2) 20%, #edf1f2))';
      case 'prismrain':
        return 'linear-gradient(116deg, transparent 0 18%, color-mix(in srgb, var(--accent) 26%, transparent) 18% 27%, transparent 27% 38%, color-mix(in srgb, var(--accent2) 24%, transparent) 38% 49%, transparent 49% 66%, color-mix(in srgb, var(--accent) 20%, transparent) 66% 76%, transparent 76%),' +
          'radial-gradient(' + g.a + ', color-mix(in srgb, var(--accent) 54%, #fff), transparent 60%),' +
          'linear-gradient(155deg, color-mix(in srgb, var(--accent) 20%, #f5f7fb), color-mix(in srgb, var(--accent2) 18%, #eef1f5))';
      case 'velvet':
        return 'conic-gradient(from 215deg at 28% 36%, color-mix(in srgb, var(--accent) 74%, #12131c), color-mix(in srgb, var(--accent2) 58%, #211827), color-mix(in srgb, var(--accent) 82%, #0d111c), color-mix(in srgb, var(--accent2) 68%, #1c1424), color-mix(in srgb, var(--accent) 74%, #12131c)),' +
          'radial-gradient(' + g.b + ', color-mix(in srgb, #fff 18%, transparent), transparent 52%)';
      case 'cascade':
        return 'linear-gradient(102deg, transparent 0 42%, color-mix(in srgb, #fff 32%, transparent) 42% 43%, transparent 43% 58%, color-mix(in srgb, #fff 20%, transparent) 58% 59%, transparent 59%),' +
          'radial-gradient(72% 90% at 18% 108%, color-mix(in srgb, var(--accent) 72%, #fff), transparent 64%),' +
          'radial-gradient(64% 78% at 92% -8%, color-mix(in srgb, var(--accent2) 62%, #fff), transparent 62%),' +
          'linear-gradient(155deg, color-mix(in srgb, var(--accent) 30%, #e9eef6), color-mix(in srgb, var(--accent2) 24%, #f7f3f5))';
      case 'mosaic':
        return 'repeating-linear-gradient(90deg, color-mix(in srgb, var(--accent) 16%, transparent) 0 1px, transparent 1px 34px),repeating-linear-gradient(0deg, color-mix(in srgb, var(--accent2) 14%, transparent) 0 1px, transparent 1px 34px),' +
          'radial-gradient(70% 64% at 12% 10%, color-mix(in srgb, var(--accent) 56%, #fff), transparent 64%),' +
          'radial-gradient(62% 58% at 90% 88%, color-mix(in srgb, var(--accent2) 52%, #fff), transparent 62%),' +
          'linear-gradient(135deg, color-mix(in srgb, var(--accent) 20%, #f4f6fa), color-mix(in srgb, var(--accent2) 18%, #f8f4f0))';
      case 'lumen':
        return 'radial-gradient(46% 58% at 52% 46%, color-mix(in srgb, #fff 80%, var(--accent2)), transparent 62%),' +
          'radial-gradient(82% 74% at 50% 50%, color-mix(in srgb, var(--accent2) 40%, transparent), transparent 70%),' +
          'linear-gradient(135deg, color-mix(in srgb, var(--accent) 68%, #111421), color-mix(in srgb, var(--accent2) 52%, #1d1726))';
      case 'petals':
        return 'radial-gradient(34% 42% at 22% 28%, color-mix(in srgb, var(--accent) 40%, transparent), transparent 72%),' +
          'radial-gradient(38% 46% at 76% 22%, color-mix(in srgb, var(--accent2) 36%, transparent), transparent 72%),' +
          'radial-gradient(44% 48% at 58% 86%, color-mix(in srgb, var(--accent) 32%, transparent), transparent 72%),' +
          'linear-gradient(145deg, color-mix(in srgb, var(--accent) 18%, #f7f5f6), color-mix(in srgb, var(--accent2) 16%, #f1f5f4))';
      case 'spectral':
        return 'radial-gradient(78% 78% at 4% 4%, color-mix(in srgb, var(--accent) 64%, #b9d8ff), transparent 62%),' +
          'radial-gradient(76% 72% at 94% 18%, color-mix(in srgb, var(--accent2) 56%, #e2c4ff), transparent 64%),' +
          'radial-gradient(62% 68% at 52% 108%, color-mix(in srgb, var(--accent) 34%, #b4f1dd), transparent 66%),' +
          'linear-gradient(145deg, color-mix(in srgb, var(--accent) 22%, #f2f5fb), color-mix(in srgb, var(--accent2) 18%, #f6f0fa))';
      case 'glacier':
        return 'radial-gradient(90% 70% at 12% -4%, color-mix(in srgb, var(--accent) 42%, #d7f2ff), transparent 64%),' +
          'radial-gradient(76% 62% at 96% 38%, color-mix(in srgb, var(--accent2) 38%, #d8e9f5), transparent 66%),' +
          'linear-gradient(165deg, color-mix(in srgb, var(--accent) 18%, #eef6fa), color-mix(in srgb, var(--accent2) 16%, #e7edf4))';
      case 'nocturne':
        return 'radial-gradient(82% 72% at 12% 4%, color-mix(in srgb, var(--accent) 58%, #11182b), transparent 64%),' +
          'radial-gradient(76% 64% at 94% 88%, color-mix(in srgb, var(--accent2) 44%, #171326), transparent 66%),' +
          'linear-gradient(150deg, color-mix(in srgb, var(--accent) 38%, #090e18), color-mix(in srgb, var(--accent2) 28%, #10101b))';
      case 'monet':
        return 'radial-gradient(38% 44% at 18% 22%, color-mix(in srgb, var(--accent) 32%, #e2edf8), transparent 72%),' +
          'radial-gradient(42% 48% at 78% 30%, color-mix(in srgb, var(--accent2) 30%, #f0e4f2), transparent 72%),' +
          'radial-gradient(48% 52% at 48% 92%, color-mix(in srgb, var(--accent) 24%, #e2f2e8), transparent 72%),' +
          'linear-gradient(145deg, color-mix(in srgb, var(--accent) 16%, #f5f6f2), color-mix(in srgb, var(--accent2) 14%, #f6f1f4))';
      case 'opal':
        return 'conic-gradient(from 210deg at 44% 40%, color-mix(in srgb, var(--accent) 28%, #edf4ff), color-mix(in srgb, var(--accent2) 26%, #f8e7fa) 34%, color-mix(in srgb, var(--accent) 22%, #e5f5ef) 62%, color-mix(in srgb, var(--accent2) 24%, #fff0df) 82%, color-mix(in srgb, var(--accent) 28%, #edf4ff)),' +
          'radial-gradient(70% 64% at 50% 50%, color-mix(in srgb, #fff 36%, transparent), transparent 68%)';
      case 'prairie':
        return 'radial-gradient(84% 68% at 8% 100%, color-mix(in srgb, var(--accent) 38%, #dcebd4), transparent 66%),' +
          'radial-gradient(70% 60% at 92% 4%, color-mix(in srgb, var(--accent2) 32%, #f3e7bd), transparent 64%),' +
          'linear-gradient(152deg, color-mix(in srgb, var(--accent) 18%, #f1f5e9), color-mix(in srgb, var(--accent2) 16%, #f5f0df))';
      case 'citrus':
        return 'radial-gradient(74% 68% at 12% 12%, color-mix(in srgb, var(--accent) 44%, #ffe5a8), transparent 62%),' +
          'radial-gradient(72% 64% at 94% 84%, color-mix(in srgb, var(--accent2) 36%, #ffc6a8), transparent 66%),' +
          'linear-gradient(145deg, color-mix(in srgb, var(--accent) 22%, #fff4dc), color-mix(in srgb, var(--accent2) 18%, #fff0e5))';
      case 'terra':
        return 'radial-gradient(82% 72% at 8% 96%, color-mix(in srgb, var(--accent) 40%, #d9b9a4), transparent 64%),' +
          'radial-gradient(72% 60% at 94% 4%, color-mix(in srgb, var(--accent2) 34%, #e4d3bf), transparent 66%),' +
          'linear-gradient(150deg, color-mix(in srgb, var(--accent) 20%, #f2e9df), color-mix(in srgb, var(--accent2) 18%, #eee5dc))';
      case 'none':
        return 'none';
      case 'liquid':
      default:
        return 'radial-gradient(' + g.a + ', color-mix(in srgb, var(--accent) 96%, #ffffff), transparent 60%),' +
          'radial-gradient(' + g.b + ', color-mix(in srgb, var(--accent2) 92%, #ffffff), transparent 62%),' +
          'radial-gradient(' + g.c + ', color-mix(in srgb, var(--accent) 82%, #0b0d13), transparent 64%),' +
          'linear-gradient(135deg, var(--accent), var(--accent2))';
    }
  };

  /* Kept as the old name: the home cover is the slot that calls it most. */
  Theme.coverCss = function (id) { return Theme.artCss(id, 'banner'); };

  /* Whole looks, not single knobs.
     The shell form, the surface and the artwork only work together: a picture
     behind the bar with a paper surface and labels is the look in the original
     screenshot, and that same picture under glass panes is a different design
     altogether. So each style is a bundle of those three.
     Colour is deliberately NOT part of a style. The accent stays whatever the
     user picked, and every built-in artwork is drawn from it — so tapping a
     style can never destroy a colour scheme, and tapping a colour can never
     destroy a style. */
  Theme.STYLES = [
    { id: 'artclassic', nav: 'classic', surface: 'paper',
      art: { sidebar: { preset: 'silk' }, banner: { preset: 'liquid' }, backdrop: null, rail: { preset: 'silk', dim: 0.5 } } },
    /* No page-wide artwork here on purpose. A glass pane shows whatever is
       behind it, so a saturated backdrop turns every card into a coloured
       slab — the glass stops being glass. The colour in this style comes from
       the bar and the cover, which are opaque and can carry it. */
    /* Almost nothing but frost. Glass over a saturated field stops reading as
       glass, and two rounds of feedback said the same thing: the colour has to
       come off this style. The cover keeps a whisper of it. */
    { id: 'halcyon', nav: 'float', surface: 'glass', glass: 'clear',
      art: { sidebar: { preset: 'quartz', dim: 0.48 }, banner: { preset: 'horizon' }, backdrop: { preset: 'prismrain', dim: 0.24 }, rail: { preset: 'ripple', dim: 0.22 } } },
    { id: 'artglass', nav: 'float', surface: 'glass', glass: 'frosted',
      art: { sidebar: { preset: 'silk', dim: 0.72 }, banner: { preset: 'quartz' }, backdrop: { preset: 'veil', dim: 0.1 }, rail: { preset: 'ripple', dim: 0.16 } } },
    { id: 'artdeep', nav: 'classic', surface: 'glass', glass: 'deep',
      art: { sidebar: null, banner: { preset: 'deep' }, backdrop: { preset: 'deep', dim: 0.26 }, rail: null } },
    { id: 'artsolid', nav: 'solid', surface: 'paper',
      art: { sidebar: null, banner: { preset: 'prism' }, backdrop: null } },
    { id: 'artrail', nav: 'rail', surface: 'paper',
      art: { sidebar: { preset: 'prism' }, banner: { preset: 'aurora' }, backdrop: null } },
    /* Three more glass looks, because "glass" is not one material:
       crystal  — clear panes, the page almost unfiltered behind them
       frost    — pale, heavy frost over a soft wash, the lightest of the set
       smoke    — a dark, thick pane, for people who work at night */
    { id: 'artcrystal', nav: 'rail', surface: 'glass', glass: 'clear',
      art: { sidebar: { preset: 'prism', dim: 0.45 }, banner: { preset: 'quartz' }, backdrop: null, rail: null } },
    { id: 'artfrost', nav: 'float', surface: 'glass', glass: 'frosted',
      art: { sidebar: { preset: 'veil', dim: 0.5 }, banner: { preset: 'silk' }, backdrop: null, rail: { preset: 'quartz', dim: 0.3 } } },
    { id: 'artsmoke', nav: 'classic', surface: 'glass', glass: 'deep',
      art: { sidebar: { preset: 'deep', dim: 0.4 }, banner: { preset: 'deep' }, backdrop: null, rail: null } },
    { id: 'atlas', nav: 'classic', surface: 'paper', art: {} }
  ];

  Theme.styleById = function (id) {
    for (var i = 0; i < Theme.STYLES.length; i++) {
      if (Theme.STYLES[i].id === id) return Theme.STYLES[i];
    }
    return null;
  };

  /* Apply a whole look. The artwork is replaced wholesale rather than merged:
     switching from a picture-heavy style back to the plain one has to take its
     pictures with it, or the old look bleeds through. */
  Theme.applyStyle = function (id) {
    var st = Theme.styleById(id);
    if (!st) return null;
    Theme.set({ nav: st.nav, surface: st.surface, glass: st.glass || 'frosted' });
    var art = {};
    Theme.ART_SLOTS.forEach(function (k) {
      var want = (st.art || {})[k];
      if (want && (want.preset || want.src)) {
        art[k] = Object.assign({ src: '', dim: 0.55 }, want);
      }
    });
    global.Store.setSettings({ art: art });
    Theme.art({ art: art });
    return st;
  };

  /* Which style is on screen right now — worked out from the actual state,
     not from a stored id, so it stays correct after someone adjusts the bar
     form or adds their own photograph by hand. */
  Theme.currentStyle = function () {
    var s = (global.Store && global.Store.settings) ? global.Store.settings() : {};
    var c = Theme.normalize(s.accent);
    var a = s.art || {};
    for (var i = 0; i < Theme.STYLES.length; i++) {
      var st = Theme.STYLES[i];
      if (st.nav !== c.nav || st.surface !== c.surface) continue;
      if ((st.glass || 'frosted') !== (c.glass || 'frosted')) continue;
      var ok = true;
      for (var j = 0; j < Theme.ART_SLOTS.length; j++) {
        var k = Theme.ART_SLOTS[j];
        var want = (st.art || {})[k] || null;
        var have = a[k] || null;
        if (!want && !have) continue;
        if (!want || !have) { ok = false; break; }
        if (want.src) { if (!have.src) { ok = false; break; } continue; }
        var wp = want.preset || '';
        var hp = have.src ? 'photo' : (have.preset || '');
        /* Old themes saved with bokeh still match their now-circle-free
           replacement style instead of appearing as an unknown custom look. */
        if (hp === 'bokeh') hp = 'veil';
        if (hp === 'milky') hp = 'liquid';
        if (hp !== wp) { ok = false; break; }
      }
      if (ok) return st;
    }
    return null;
  };

  Theme.DEFAULT = {
    preset: 'cobalt', hex: '#2447f0', hex2: '#6f4ff2', hex2Manual: false,
    mode: 'solid', surface: 'glass', nav: 'float'
  };

  var MODES = ['solid', 'gradient'];
  var SURFACES = ['paper', 'glass'];

  function clamp255(n) {
    n = Math.round(Number(n));
    if (isNaN(n)) return 0;
    return n < 0 ? 0 : (n > 255 ? 255 : n);
  }

  function rgbOf(hex) {
    var h = String(hex || '').trim().replace(/^#/, '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    if (!/^[0-9a-f]{6}$/i.test(h)) return null;
    return { r: parseInt(h.slice(0, 2), 16), g: parseInt(h.slice(2, 4), 16), b: parseInt(h.slice(4, 6), 16) };
  }

  function hexOf(rgb) {
    var s = '0123456789abcdef';
    return '#' + [rgb.r, rgb.g, rgb.b].map(function (v) {
      v = clamp255(v);
      return s[(v - v % 16) / 16] + s[v % 16];
    }).join('');
  }

  /* A custom primary gets a nearby, related companion instead of inheriting
     an unrelated colour from whichever preset was selected before it. */
  function companion(hex) {
    var c = rgbOf(hex);
    if (!c) return '#6f4ff2';
    var r = c.r / 255, g = c.g / 255, b = c.b / 255;
    var max = Math.max(r, g, b), min = Math.min(r, g, b), delta = max - min;
    var h = 0, l = (max + min) / 2, s = 0;
    if (delta) {
      s = delta / (1 - Math.abs(2 * l - 1));
      if (max === r) h = 60 * (((g - b) / delta) % 6);
      else if (max === g) h = 60 * ((b - r) / delta + 2);
      else h = 60 * ((r - g) / delta + 4);
      if (h < 0) h += 360;
    }
    h = s < 0.08 ? 218 : (h + 26) % 360;
    s = Math.max(0.16, Math.min(0.68, s * 0.82));
    l = Math.max(0.34, Math.min(0.76, l > 0.66 ? l - 0.09 : l + 0.09));
    var chroma = (1 - Math.abs(2 * l - 1)) * s;
    var x = chroma * (1 - Math.abs((h / 60) % 2 - 1));
    var m = l - chroma / 2, rr = 0, gg = 0, bb = 0;
    if (h < 60) { rr = chroma; gg = x; }
    else if (h < 120) { rr = x; gg = chroma; }
    else if (h < 180) { gg = chroma; bb = x; }
    else if (h < 240) { gg = x; bb = chroma; }
    else if (h < 300) { rr = x; bb = chroma; }
    else { rr = chroma; bb = x; }
    return hexOf({ r: (rr + m) * 255, g: (gg + m) * 255, b: (bb + m) * 255 });
  }

  /* Mix two colours: t = 0 returns a, t = 1 returns b. */
  function mix(a, b, t) {
    var x = rgbOf(a), y = rgbOf(b);
    if (!x || !y) return a;
    return hexOf({
      r: x.r + (y.r - x.r) * t,
      g: x.g + (y.g - x.g) * t,
      b: x.b + (y.b - x.b) * t
    });
  }

  /* WCAG relative luminance, used for contrast-safe text and filled controls. */
  function luminance(hex) {
    var c = rgbOf(hex);
    if (!c) return 1;
    var f = function (v) {
      v /= 255;
      return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    };
    return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b);
  }

  function contrastRatio(a, b) {
    var x = luminance(a), y = luminance(b);
    return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
  }

  /* Move the supplied colour the shortest distance toward a black/white
     endpoint until it meets the requested WCAG ratio against `other`. */
  function contrastAdjusted(hex, other, minimum, toward) {
    if (contrastRatio(hex, other) >= minimum) return hex;
    var lo = 0, hi = 1;
    for (var i = 0; i < 18; i++) {
      var mid = (lo + hi) / 2;
      if (contrastRatio(mix(hex, toward, mid), other) >= minimum) hi = mid;
      else lo = mid;
    }
    return mix(hex, toward, hi);
  }

  function colourDistance(a, b) {
    var x = rgbOf(a), y = rgbOf(b);
    if (!x || !y) return Infinity;
    var r = x.r - y.r, g = x.g - y.g, b0 = x.b - y.b;
    return r * r + g * g + b0 * b0;
  }

  /* Choose a shared foreground for two-stop fills, then adjust only the fill
     stops (not the user's actual palette) as little as possible. Check the
     rendered sRGB ramp at 41 points: enough headroom for the spaces between
     stops, without needlessly darkening a custom colour to hit 6:1 at each end. */
  function sampledGradientContrast(ink, first, second) {
    var minimum = Infinity;
    for (var i = 0; i <= 40; i++) {
      minimum = Math.min(minimum, contrastRatio(ink, mix(first, second, i / 40)));
    }
    return minimum;
  }

  function accessibleFills(a, b) {
    var choices = ['#101418', '#ffffff'];
    var minimum = 4.8;
    var best = null;
    choices.forEach(function (ink) {
      var toward = luminance(ink) > 0.5 ? '#000000' : '#ffffff';
      var first = contrastAdjusted(a, ink, minimum, toward);
      var second = contrastAdjusted(b, ink, minimum, toward);
      /* Endpoint contrast alone misses dips between contrasting gradient
         stops. Raise the shared endpoint target only as far as needed for a
         4.8:1 minimum along the complete sampled ramp. */
      if (sampledGradientContrast(ink, first, second) < minimum) {
        var lo = minimum, hi = 21;
        for (var i = 0; i < 18; i++) {
          var mid = (lo + hi) / 2;
          var f = contrastAdjusted(a, ink, mid, toward);
          var s = contrastAdjusted(b, ink, mid, toward);
          if (sampledGradientContrast(ink, f, s) >= minimum) hi = mid;
          else lo = mid;
        }
        first = contrastAdjusted(a, ink, hi, toward);
        second = contrastAdjusted(b, ink, hi, toward);
      }
      var cost = colourDistance(a, first) + colourDistance(b, second);
      if (!best || cost < best.cost) best = { ink: ink, first: first, second: second, cost: cost };
    });
    return best;
  }

  function rgba(hex, a) {
    var c = rgbOf(hex);
    if (!c) return 'rgba(0,0,0,' + a + ')';
    return 'rgba(' + c.r + ',' + c.g + ',' + c.b + ',' + a + ')';
  }

  Theme.luminance = luminance;
  Theme.contrastRatio = contrastRatio;
  Theme.mix = mix;
  Theme.rgba = rgba;
  Theme.companion = companion;

  /* Normalise whatever is stored into a config we can rely on. A settings
     object written by an older build has no `accent` at all, and a hand-edited
     one may have nonsense — both must come out valid. */
  Theme.normalize = function (raw) {
    var out = {
      preset: Theme.DEFAULT.preset, hex: Theme.DEFAULT.hex, hex2: Theme.DEFAULT.hex2, hex2Manual: false,
      mode: Theme.DEFAULT.mode, surface: Theme.DEFAULT.surface, nav: Theme.DEFAULT.nav,
      glass: 'clear', blur: 22, opacity: 34, saturation: 168, brightness: 103, radius: 26, reflection: 86, angle: 128, tint: 6, prism: 0, borderWidth: 1, depth: 58, grain: 0
    };
    if (!raw || typeof raw !== 'object') return out;

    if (typeof raw.preset === 'string') out.preset = raw.preset;
    var p = Theme.presetById(out.preset);
    /* A named preset owns its colours. Before this, a stored hex always won,
       so choosing a different preset changed nothing — the previous colour
       came straight back. Only a custom scheme may carry its own hex. */
    out.hex2Manual = raw.hex2Manual === true;
    if (p && out.preset !== 'custom') {
      out.hex = p.hex;
      if (out.hex2Manual && rgbOf(raw.hex2)) out.hex2 = String(raw.hex2).toLowerCase();
      else out.hex2 = p.hex2;
    } else {
      if (rgbOf(raw.hex)) out.hex = String(raw.hex).toLowerCase();
      if (rgbOf(raw.hex2)) out.hex2 = String(raw.hex2).toLowerCase();
      if (out.preset === 'custom' && !out.hex2Manual) out.hex2 = companion(out.hex);
    }
    if (MODES.indexOf(raw.mode) >= 0) out.mode = raw.mode;
    if (SURFACES.indexOf(raw.surface) >= 0) out.surface = raw.surface;
    if (Theme.NAVS.indexOf(raw.nav) >= 0) out.nav = raw.nav;
    if (Theme.GLASS.indexOf(raw.glass) >= 0) out.glass = raw.glass;
    function numeric(key, min, max, decimals) {
      if (raw[key] === undefined || raw[key] === null || raw[key] === '') return;
      var n = Number(raw[key]);
      if (isFinite(n)) {
        var clamped = Math.max(min, Math.min(max, n));
        out[key] = decimals ? Math.round(clamped * 10) / 10 : Math.round(clamped);
      }
    }
    numeric('blur', 0, 60); numeric('opacity', 0, 96);
    numeric('saturation', 50, 300); numeric('brightness', 60, 140);
    numeric('radius', 0, 44); numeric('reflection', 0, 100);
    numeric('angle', 0, 360); numeric('tint', 0, 100);
    numeric('prism', 0, 100); numeric('borderWidth', 0, 4, true);
    numeric('depth', 0, 100); numeric('grain', 0, 100);

    if (!rgbOf(out.hex2)) out.hex2 = mix(out.hex, '#ffffff', 0.32);
    return out;
  };

  Theme.presetById = function (id) {
    for (var i = 0; i < Theme.PRESETS.length; i++) {
      if (Theme.PRESETS[i].id === id) return Theme.PRESETS[i];
    }
    return null;
  };

  Theme.read = function () {
    var s = (global.Store && global.Store.settings) ? global.Store.settings() : null;
    return Theme.normalize(s && s.accent);
  };

  /* Write the derived tokens. `cfg` is optional so the settings screen can
     preview a scheme without committing it. */
  Theme.apply = function (cfg) {
    var c = Theme.normalize(cfg || Theme.read());
    var root = document.documentElement;
    var dark = root.getAttribute('data-theme') === 'dark';

    var accent = c.hex;
    var accent2 = c.hex2;

    /* Text that sits on filled controls has to work at both ends of a gradient.
       Pick the foreground that needs the least colour correction, then adjust
       only the rendered stops; the stored accent remains exactly user-chosen. */
    var fills = accessibleFills(accent, accent2);
    var onAccent = fills.ink;
    var fill1 = fills.first;
    var fill2 = fills.second;

    /* Accent ink is also used for links and labels on pale surfaces. Enforce
       readable contrast rather than applying a fixed 22% dark/light mix. */
    var ink = contrastAdjusted(accent, dark ? '#0b0d13' : '#ffffff', 4.5, dark ? '#ffffff' : '#000000');

    /* Soft is the accent barely there — a chip background, a selected row. */
    var soft = dark ? mix(accent, '#0b0d13', 0.78) : mix(accent, '#ffffff', 0.9);

    var grad = c.mode === 'gradient'
      ? 'linear-gradient(135deg in srgb, ' + fill1 + ' 0%, ' + fill2 + ' 100%)'
      : 'linear-gradient(135deg in srgb, ' + fill1 + ' 0%, ' + fill1 + ' 100%)';

    var set = function (name, value) { root.style.setProperty(name, value); };

    set('--accent', accent);
    set('--accent-ink', ink);
    set('--accent-soft', soft);
    set('--accent-fill-1', fill1);
    set('--accent-fill-2', fill2);
    set('--accent-grad', grad);
    set('--on-accent', onAccent);
    set('--primary', accent);
    set('--secondary', accent2);
    set('--accent-2', accent2);
    /* Alias. The covers and the glass panes were written against --accent2,
       which was never published, so every gradient that used the second
       colour computed to `none` and the surface fell back to grey. */
    set('--accent2', accent2);
    set('--lg-blur', c.blur + 'px');
    set('--blur-glass', c.blur + 'px');
    set('--lg-sat', String(c.saturation / 100));
    set('--lg-bright', String(c.brightness / 100));
    set('--lg-fill', c.opacity + '%');
    set('--lg-fill-top', Math.min(98, c.opacity + 15) + '%');
    set('--lg-radius', c.radius + 'px');
    set('--lg-radius-sm', Math.round(c.radius * 0.72) + 'px');
    set('--lg-radius-xs', Math.round(c.radius * 0.54) + 'px');
    set('--lg-reflect', String(c.reflection / 100));
    set('--lg-reflect-pct', c.reflection + '%');
    set('--lg-angle', c.angle + 'deg');
    set('--lg-tint', String(c.tint / 100));
    set('--lg-tint-pct', Math.round(c.tint * 0.78) + '%');
    set('--lg-prism', String(c.prism / 100));
    set('--lg-border-w', c.borderWidth + 'px');
    set('--lg-depth', String(c.depth / 100));
    set('--lg-grain', String(c.grain / 100));
    set('--lg-reflect-a', rgba(accent, dark ? 0.18 : 0.13));
    set('--lg-reflect-b', rgba(accent2, dark ? 0.14 : 0.10));
    set('--lg-highlight', dark ? 0.12 : 0.30);

    /* V8.9 Authentic Apple iOS 26 / iOS 27 Optical Liquid Glass Compiler:
       - Default (prism: 0, tint: 6, reflection: 86) delivers calm, crystal-clear Apple iOS 26/27
         Liquid Glass with ZERO gaudy neon rainbow and UNMISTAKABLE physical curved-glass specular
         reflection (crisp diagonal window-glint band + curved meniscus dome + bright pure-white
         beveled specular rim + subtle refractive dark underside thickness).
       - Iridescent prism ("炫彩") activates cleanly ONLY when Prism > 0% (free extreme customization!).
       - Pure standard rgba()/gradient/shadow/filter strings (zero WebView-dropped rgba(calc())). */
    var ac1 = rgbOf(accent) || { r: 36, g: 71, b: 240 };
    var ac2 = rgbOf(accent2) || { r: 111, g: 79, b: 242 };
    var op = c.opacity / 100;
    var ref = c.reflection / 100;
    var pr = c.prism / 100;
    var tn = c.tint / 100;
    var dp = c.depth / 100;
    var gr = c.grain / 100;
    var rad = c.angle * Math.PI / 180;
    var mixC = function (a, b, t) {
      return {
        r: clamp255(a.r + (b.r - a.r) * t),
        g: clamp255(a.g + (b.g - a.g) * t),
        b: clamp255(a.b + (b.b - a.b) * t)
      };
    };
    var fmtRgba = function (rgb, a) {
      return 'rgba(' + rgb.r + ',' + rgb.g + ',' + rgb.b + ',' + Math.max(0, Math.min(1, a)).toFixed(3) + ')';
    };
    var baseRgb = dark ? mixC({ r: 16, g: 22, b: 36 }, ac1, tn * 0.56) : mixC({ r: 255, g: 255, b: 255 }, ac1, tn * 0.54);
    var galRgb = mixC({ r: 14, g: 20, b: 34 }, ac1, tn * 0.50);
    var brdRgb = dark ? mixC({ r: 236, g: 242, b: 255 }, ac1, tn * 0.45) : mixC({ r: 255, g: 255, b: 255 }, ac1, tn * 0.52);
    var shRgb = dark ? { r: 2, g: 5, b: 14 } : mixC({ r: 15, g: 23, b: 42 }, ac1, 0.16);
    var lx = (50 - Math.sin(rad) * 44).toFixed(1);
    var ly = (50 - Math.cos(rad) * 44).toFixed(1);
    var ox = (50 + Math.sin(rad) * 44).toFixed(1);
    var oy = (50 + Math.cos(rad) * 44).toFixed(1);
    var bx = (-Math.sin(rad) * 2.0).toFixed(1);
    var by = (-Math.cos(rad) * 2.0).toFixed(1);
    var nbx = (Math.sin(rad) * 1.4).toFixed(1);
    var nby = (Math.cos(rad) * 1.4).toFixed(1);

    /* Unmistakable curved-glass specular window reflection streak + top meniscus sheen (100% pure crystal at prism=0) */
    var sheenLayers = [
      'linear-gradient(' + c.angle + 'deg,' +
        'rgba(255,255,255,' + ((dark ? 0.34 : 0.94) * ref).toFixed(3) + ') 0%,' +
        'rgba(255,255,255,' + ((dark ? 0.14 : 0.42) * ref).toFixed(3) + ') 9%,' +
        'rgba(255,255,255,0) 21%,' +
        'rgba(255,255,255,0) 31%,' +
        'rgba(255,255,255,' + ((dark ? 0.30 : 0.88) * ref).toFixed(3) + ') 36%,' +
        'rgba(255,255,255,' + ((dark ? 0.12 : 0.44) * ref).toFixed(3) + ') 41%,' +
        'rgba(255,255,255,0) 46%,' +
        (dark ? 'rgba(0,0,0,' + (0.14 * ref).toFixed(3) + ')' : 'rgba(18,30,58,' + (0.055 * ref).toFixed(3) + ')') + ' 51%,' +
        'rgba(255,255,255,0) 60%,' +
        'rgba(255,255,255,0) 84%,' +
        'rgba(255,255,255,' + ((dark ? 0.22 : 0.66) * ref).toFixed(3) + ') 100%)',
      'radial-gradient(108% 48% at ' + lx + '% ' + ly + '%,' +
        'rgba(255,255,255,' + ((dark ? 0.34 : 0.86) * ref).toFixed(3) + ') 0%,' +
        'rgba(255,255,255,' + ((dark ? 0.10 : 0.28) * ref).toFixed(3) + ') 34%,' +
        'rgba(255,255,255,0) 64%)'
    ];
    if (pr > 0.01) {
      sheenLayers.push(
        'radial-gradient(94% 60% at ' + lx + '% ' + ly + '%,' +
          'rgba(68,218,255,' + ((dark ? 0.46 : 0.50) * pr).toFixed(3) + ') 0%,' +
          'rgba(255,255,255,0) 64%)'
      );
      sheenLayers.push(
        'radial-gradient(88% 62% at ' + ox + '% ' + oy + '%,' +
          fmtRgba(ac2, (dark ? 0.48 : 0.44) * pr) + ' 0%,' +
          'rgba(218,122,255,' + ((dark ? 0.34 : 0.32) * pr).toFixed(3) + ') 32%,' +
          'rgba(255,255,255,0) 68%)'
      );
    }
    if (gr > 0.005) {
      sheenLayers.push('repeating-linear-gradient(135deg,rgba(255,255,255,' + ((dark ? 0.18 : 0.26) * gr).toFixed(3) + ') 0 1px,transparent 1px 3px)');
      sheenLayers.push('repeating-linear-gradient(45deg,' + (dark ? 'rgba(255,255,255,' + (0.12 * gr).toFixed(3) + ')' : 'rgba(18,28,60,' + (0.10 * gr).toFixed(3) + ')') + ' 0 1px,transparent 1px 3px)');
    }
    var cardSheen = sheenLayers.join(',');

    /* Full-pane optical curved-glass specular top-surface glaze (delicate over-surface catchlight that keeps text & swatches 100% crisp while letting --lg-card-sheen gleam boldly!) */
    var beforeLayers = [
      'linear-gradient(' + c.angle + 'deg,' +
        'rgba(255,255,255,' + ((dark ? 0.14 : 0.24) * ref).toFixed(3) + ') 0%,' +
        'rgba(255,255,255,' + ((dark ? 0.04 : 0.08) * ref).toFixed(3) + ') 8%,' +
        'rgba(255,255,255,0) 18%,' +
        'rgba(255,255,255,0) 30%,' +
        'rgba(255,255,255,' + ((dark ? 0.11 : 0.18) * ref).toFixed(3) + ') 34%,' +
        'rgba(255,255,255,' + ((dark ? 0.03 : 0.06) * ref).toFixed(3) + ') 38%,' +
        'rgba(255,255,255,0) 42%,' +
        'rgba(255,255,255,0) 88%,' +
        'rgba(255,255,255,' + ((dark ? 0.08 : 0.18) * ref).toFixed(3) + ') 100%)',
      'linear-gradient(180deg,' +
        'rgba(255,255,255,' + ((dark ? 0.14 : 0.34) * ref).toFixed(3) + ') 0%,' +
        'rgba(255,255,255,' + ((dark ? 0.03 : 0.07) * ref).toFixed(3) + ') 10%,' +
        'rgba(255,255,255,0) 24%)'
    ];
    if (pr > 0.01) {
      beforeLayers.push(
        'linear-gradient(' + c.angle + 'deg,' +
          'rgba(110,224,255,' + ((dark ? 0.16 : 0.22) * pr).toFixed(3) + ') 0%,' +
          'rgba(255,255,255,0) 24%,' +
          'rgba(255,255,255,0) 76%,' +
          'rgba(218,132,255,' + ((dark ? 0.16 : 0.20) * pr).toFixed(3) + ') 100%)'
      );
    }
    var cardBefore = beforeLayers.join(',');

    var brdAlpha = dark ? Math.min(0.92, 0.12 + 0.34 * ref + 0.34 * pr + 0.18 * tn) : Math.min(0.98, 0.28 + 0.52 * ref + 0.28 * pr + 0.14 * tn);
    var cardBorder = c.borderWidth + 'px solid ' + fmtRgba(brdRgb, c.borderWidth > 0 ? brdAlpha : 0);
    var depthShadow = '0 ' + (34 * dp).toFixed(1) + 'px ' + (68 * dp).toFixed(1) + 'px ' + (-18 * dp).toFixed(1) + 'px ' + fmtRgba(shRgb, (dark ? 0.84 : 0.26) * dp);
    var shadowParts = [
      'inset 0 2px 1px rgba(255,255,255,' + ((dark ? 0.58 : 0.98) * ref).toFixed(3) + ')',
      'inset ' + bx + 'px ' + by + 'px 1.5px rgba(255,255,255,' + ((dark ? 0.44 : 0.92) * ref).toFixed(3) + ')',
      'inset ' + nbx + 'px ' + nby + 'px 1.5px rgba(255,255,255,' + ((dark ? 0.20 : 0.50) * ref).toFixed(3) + ')',
      'inset 0 -1.5px 2px ' + fmtRgba(shRgb, (dark ? 0.54 : 0.14) * Math.max(0.35, dp)),
      '0 0 0 0.5px ' + (dark ? 'rgba(255,255,255,' + (0.08 + 0.10 * ref).toFixed(3) + ')' : 'rgba(15,23,42,' + (0.075 + 0.04 * dp).toFixed(3) + ')'),
      depthShadow
    ];
    if (pr > 0.01) {
      shadowParts.push('inset 2.5px 1.5px 0 rgba(56,216,255,' + ((dark ? 0.72 : 0.78) * pr).toFixed(3) + ')');
      shadowParts.push('inset -2.5px -1.5px 0 rgba(214,118,255,' + ((dark ? 0.66 : 0.70) * pr).toFixed(3) + ')');
      shadowParts.push('0 0 ' + (34 * pr).toFixed(1) + 'px ' + (-8 * pr).toFixed(1) + 'px ' + fmtRgba(mixC(ac1, { r: 76, g: 214, b: 255 }, 0.45), (dark ? 0.56 : 0.44) * pr));
    }
    var cardShadow = shadowParts.join(',');
    var cardFilter = 'blur(' + c.blur + 'px) saturate(' + (c.saturation / 100).toFixed(2) + ') brightness(' + (c.brightness / 100).toFixed(2) + ')';

    var rimGlass = c.glass === 'rim';
    // Inset offsets light the rounded bevel without putting a layer over the pane.
    // The slider's compass starts at the top and rotates clockwise.
    function rimShadow(width) {
      var x = -Math.sin(rad) * width;
      var y = Math.cos(rad) * width;
      return [
        'inset ' + x.toFixed(2) + 'px ' + y.toFixed(2) + 'px .8px ' +
          fmtRgba(mixC({ r: 255, g: 255, b: 255 }, ac1, 0.25 * pr), (dark ? 0.82 : 1) * ref),
        'inset ' + (-x * 0.65).toFixed(2) + 'px ' + (-y * 0.65).toFixed(2) + 'px .8px ' +
          fmtRgba(mixC({ r: 225, g: 239, b: 255 }, ac2, 0.35 * pr), (dark ? 0.24 : 0.40) * ref),
        'inset ' + (-x).toFixed(2) + 'px ' + (-y).toFixed(2) + 'px 2px ' +
          fmtRgba(shRgb, (dark ? 0.42 : 0.21) * dp * ref)
      ].join(',');
    }
    var rim = rimGlass ? rimShadow(1.5 + c.borderWidth * 0.5) : 'none';
    set('--lg-control-rim', rimGlass ? rimShadow(1.1) : 'none');

    set('--lg-card-bg', fmtRgba(baseRgb, op));
    set('--lg-card-sheen', rimGlass ? 'none' : cardSheen);
    set('--lg-card-before', rimGlass ? 'none' : cardBefore);
    set('--lg-card-border', rimGlass ? c.borderWidth + 'px solid ' + fmtRgba(brdRgb, dark ? 0.18 : 0.38) : cardBorder);
    set('--lg-card-shadow', rimGlass ? rim + ',' + depthShadow : cardShadow);
    set('--lg-card-filter', cardFilter);
    set('--lg-toast-bg', fmtRgba(baseRgb, Math.max(op, dark ? 0.36 : 0.38)));
    var galSheenParts = [
      'linear-gradient(' + c.angle + 'deg,' +
        'rgba(255,255,255,' + (0.34 * ref).toFixed(3) + ') 0%,' +
        'rgba(255,255,255,' + (0.12 * ref).toFixed(3) + ') 10%,' +
        'rgba(255,255,255,0) 24%,' +
        'rgba(255,255,255,' + (0.24 * ref).toFixed(3) + ') 35%,' +
        'rgba(255,255,255,0) 44%,' +
        'rgba(255,255,255,' + (0.18 * ref).toFixed(3) + ') 100%)',
      'radial-gradient(96% 52% at ' + lx + '% ' + ly + '%,' +
        'rgba(255,255,255,' + (0.28 * ref).toFixed(3) + ') 0%,' +
        'rgba(255,255,255,0) 64%)'
    ];
    if (pr > 0.01) {
      galSheenParts.push('radial-gradient(90% 60% at ' + lx + '% ' + ly + '%,rgba(68,218,255,' + (0.34 * pr).toFixed(3) + ') 0%,rgba(255,255,255,0) 68%)');
      galSheenParts.push('radial-gradient(88% 64% at ' + ox + '% ' + oy + '%,' + fmtRgba(ac2, 0.34 * pr) + ' 0%,rgba(218,122,255,' + (0.22 * pr).toFixed(3) + ') 34%,rgba(255,255,255,0) 68%)');
    }
    var galaxyDepthShadow = '0 ' + (30 * dp).toFixed(1) + 'px ' + (64 * dp).toFixed(1) + 'px ' + (-18 * dp).toFixed(1) + 'px rgba(0,0,0,' + (0.84 * dp).toFixed(3) + ')';
    var galShadowParts = [
      'inset 0 1.5px 0.5px rgba(255,255,255,' + (0.58 * ref).toFixed(3) + ')',
      'inset ' + bx + 'px ' + by + 'px 1px rgba(255,255,255,' + (0.40 * ref).toFixed(3) + ')',
      galaxyDepthShadow
    ];
    if (pr > 0.01) {
      galShadowParts.push('inset 2.5px 1.5px 0 rgba(56,216,255,' + (0.58 * pr).toFixed(3) + ')');
      galShadowParts.push('inset -2.5px -2px 0 rgba(214,118,255,' + (0.50 * pr).toFixed(3) + ')');
    }
    set('--lg-galaxy-bar-bg', fmtRgba(galRgb, Math.max(op * 0.86, 0.34)));
    set('--lg-galaxy-bar-sheen', rimGlass ? 'none' : galSheenParts.join(','));
    set('--lg-galaxy-bar-shadow', rimGlass ? rim + ',' + galaxyDepthShadow : galShadowParts.join(','));
    set('--lg-galaxy-bar-border', c.borderWidth + 'px solid ' + fmtRgba(mixC({ r: 226, g: 236, b: 255 }, ac1, tn * 0.44), c.borderWidth > 0 ? Math.min(0.88, 0.16 + 0.32 * ref + 0.30 * pr) : 0));
    set('--lg-task-bg', fmtRgba(baseRgb, Math.max(op * 0.72, dark ? 0.12 : 0.24)));
    set('--lg-task-border', Math.max(0.5, c.borderWidth * 0.85).toFixed(2) + 'px solid ' + fmtRgba(brdRgb, c.borderWidth > 0 ? Math.min(0.88, 0.18 + 0.38 * ref + 0.24 * pr) : 0));
    set('--lg-chip-shadow', 'inset 0 1.5px 0 rgba(255,255,255,' + ((dark ? 0.46 : 0.94) * ref).toFixed(3) + ')' + (pr > 0.01 ? ',inset 2px 0 0 rgba(76,214,255,' + (0.44 * pr).toFixed(3) + ')' : '') + ',0 ' + (8 * dp).toFixed(1) + 'px ' + (18 * dp).toFixed(1) + 'px -6px ' + fmtRgba(shRgb, 0.22 * Math.max(0.35, dp)));
    set('--lg-hover-border', fmtRgba(brdRgb, Math.min(1, (dark ? 0.32 : 0.72) + 0.28 * ref)));
    set('--glow-accent', '0 10px 30px -10px ' + rgba(accent, dark ? 0.55 : 0.45));

    /* Brand fills are also used beneath text, so use the same contrast-safe
       stops as primary buttons while keeping the exact accent for outlines,
       charts and decorative details. */
    set('--grad-brand', 'linear-gradient(135deg in srgb, ' + fill1 + ' 0%, ' + fill1 + ' 46%, ' + fill2 + ' 100%)');
    set('--grad-brand-soft', 'linear-gradient(135deg, ' + rgba(accent, 0.14) + ', ' + rgba(accent2, 0.14) + ')');
    set('--glow-brand', '0 10px 30px -12px ' + rgba(accent, dark ? 0.6 : 0.5));

    /* The page wash: three wide radial pools of the accent, very dilute. This
       is what stops the background reading as flat grey. */
    /* Glass panes are translucent, so the page behind them has to carry some
       colour or they read as flat white rectangles. */
    var wash = c.surface === 'glass' ? 1.75 : 1;
    /* The ground follows the form as well. A bar filled with the accent looks
       pasted on over a grey page, and a detached shell needs a slightly deeper
       ground to read as detached at all. */
    if (c.nav === 'solid') wash *= 1.5;
    else if (c.nav === 'float') wash *= 1.2;

    /* Glass needs a coloured ground to be glass at all. A 46%-white pane over
       a near-white page is simply a white pane, which is why the surface
       looked identical to paper in the first screenshots. The blobs below are
       strong and spread across the viewport so the blur has something to
       smear and the panes pick up a real tint. */
    if (c.surface === 'glass' && !dark) {
      /* Liquid glass, the Apple way: the pane is nearly colourless and the
         colour lives in the room behind it, soft and out of focus. The earlier
         version painted both accents at 0.6 straight onto the ground, which
         read as a paint spill rather than as light — too much colour, exactly
         as reported. These are wide, low-alpha pools instead: enough for the
         blur to bend, never enough to become a surface of its own. */
      set('--aurora-1', rgba(accent, 0.12));
      set('--aurora-2', rgba(accent2, 0.1));
      set('--aurora-3', rgba(mix(accent, '#ffffff', 0.55), 0.18));
      /* The ground is a near-neutral frosted field — cool grey with a trace of
         the accent — and the accent appears only as two very dilute pools at
         the corners. Anything stronger and the "glass" becomes a coloured
         surface, which is what felt overwhelming. */
      /* Two big neutral lights plus a trace of each accent. Glass needs
         something with tonal variation behind it or there is nothing to bend,
         and a uniformly white page makes every pane look like a white box.
         These stay grey on purpose — the colour belongs to the artwork. */
      set('--bg-grad',
        'radial-gradient(1250px 1000px at 6% -8%, color-mix(in srgb, var(--accent) 16%, #edf0f6), transparent 64%),' +
        'radial-gradient(1100px 900px at 96% 2%, color-mix(in srgb, var(--accent2) 12%, #f0edf4), transparent 62%),' +
        'radial-gradient(980px 880px at 76% 106%, color-mix(in srgb, var(--accent) 8%, #f6f3ef), transparent 60%),' +
        'linear-gradient(180deg, color-mix(in srgb, var(--accent) 7%, #f7f8fb) 0%, color-mix(in srgb, var(--accent2) 6%, #f0f1f5) 100%)');
    } else if (c.surface === 'glass' && dark) {
      set('--aurora-1', rgba(accent, 0.16));
      set('--aurora-2', rgba(accent2, 0.13));
      set('--aurora-3', rgba(mix(accent, '#ffffff', 0.2), 0.08));
      set('--bg-grad',
        'radial-gradient(1250px 1000px at 6% -8%, color-mix(in srgb, var(--accent) 18%, #121722), transparent 64%),' +
        'radial-gradient(1100px 900px at 96% 2%, color-mix(in srgb, var(--accent2) 14%, #171722), transparent 62%),' +
        'radial-gradient(980px 880px at 76% 106%, color-mix(in srgb, var(--accent) 10%, #19191f), transparent 60%),' +
        'linear-gradient(180deg, color-mix(in srgb, var(--accent) 7%, #11141b) 0%, color-mix(in srgb, var(--accent2) 6%, #0d0f14) 100%)');
    } else if (dark) {
      set('--aurora-1', rgba(accent, 0.22));
      set('--aurora-2', rgba(accent2, 0.18));
      set('--aurora-3', rgba(mix(accent, '#ffffff', 0.2), 0.08));
      set('--bg-grad',
        'radial-gradient(900px 620px at 12% -8%, ' + rgba(accent, 0.2 * wash) + ', transparent 62%),' +
        'radial-gradient(760px 520px at 92% 2%, ' + rgba(accent2, 0.16 * wash) + ', transparent 60%),' +
        'radial-gradient(900px 700px at 50% 108%, ' + rgba(accent, 0.1 * wash) + ', transparent 66%)');
    } else {
      set('--aurora-1', rgba(accent, 0.1 * wash));
      set('--aurora-2', rgba(accent2, 0.09 * wash));
      set('--aurora-3', rgba(mix(accent, '#ffffff', 0.55), 0.35));
      set('--bg-grad',
        'radial-gradient(900px 620px at 12% -8%, ' + rgba(accent, 0.09 * wash) + ', transparent 62%),' +
        'radial-gradient(760px 520px at 92% 2%, ' + rgba(accent2, 0.08 * wash) + ', transparent 60%),' +
        'radial-gradient(900px 700px at 50% 108%, ' + rgba(accent, 0.05 * wash) + ', transparent 66%)');
    }

    /* V7.1: a preset is a complete material palette, not a colour filter.
       Page ground, raised surfaces and secondary surfaces all change together,
       with dark-mode values derived for contrast rather than simple inversion. */
    var palette = Theme.presetById(c.preset) || {};
    /* V8.1.25 — a custom colour used to get a nearly-neutral grey room while
       every built-in preset carried a real tinted environment, so a custom
       scheme read as a flat filter. Custom now gets a proper tinted ground
       and matching secondary surfaces, derived from its own hex. */
    var isCustom = c.preset === 'custom';
    var ground = dark ? mix('#0b0d10', accent, 0.018) : (palette.ground || mix('#f4f5f7', accent, isCustom ? 0.075 : 0.025));
    var pane = dark ? mix('#121518', accent, 0.018) : (palette.surface || (isCustom ? mix('#ffffff', accent, 0.035) : '#ffffff'));
    var pane2 = dark ? mix('#191c20', accent, 0.022) : (palette.surface2 || mix(pane, accent, isCustom ? 0.06 : 0.035));
    set('--surface', pane);
    set('--surface-2', pane2);
    set('--surface-3', dark ? mix(pane2, accent, 0.035) : mix(pane2, accent, 0.035));
    set('--surface-raised', dark ? mix(pane, '#ffffff', 0.04) : pane);
    set('--surface-glass', rgba(pane, dark ? 0.78 : 0.64));
    set('--surface-glass-2', rgba(pane2, dark ? 0.88 : 0.78));
    set('--bg', ground);
    /* The glass branch above computes a distinct layered room for the panes.
       Do not overwrite it here with the generic palette wash. */
    if (c.surface !== 'glass') {
      set('--bg-grad',
        'radial-gradient(1050px 760px at 3% -6%, ' + rgba(accent, dark ? 0.16 : 0.075) + ', transparent 66%),' +
        'radial-gradient(900px 680px at 98% 4%, ' + rgba(accent2, dark ? 0.13 : 0.06) + ', transparent 64%),' +
        'linear-gradient(160deg, ' + ground + ', ' + mix(ground, accent2, dark ? 0.07 : 0.025) + ')');
    }

    root.setAttribute('data-surface', c.surface);
    root.setAttribute('data-accent-mode', c.mode);
    root.setAttribute('data-nav', c.nav || 'classic');
    root.setAttribute('data-glass', c.glass || 'frosted');

    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      var bg = dark ? '#0b0d13' : '#f5f4f0';
      meta.setAttribute('content', c.surface === 'glass' ? mix(bg, accent, dark ? 0.14 : 0.05) : bg);
      /* GNOME skin: the status bar matches the header bar. */
      if (root.getAttribute('data-skin') === 'gnome') meta.setAttribute('content', dark ? '#2e2e32' : '#ffffff');
    }

    Theme.current = c;
    return c;
  };

  /* ---------------------------------------------------------------- */
  /* Pictures the user adds themselves                                 */
  /* ---------------------------------------------------------------- */
  /* Each slot is a CSS custom property pair: the image and how strongly it
     shows through. Keeping the photograph out of the stylesheet means the
     layer exists once and the settings screen only swaps a variable — no
     rebuilding of the DOM when a picture is changed. */
  var ART_VARS = {
    sidebar: ['--nav-art', '--nav-dim'],
    banner: ['--cover-art', '--cover-dim'],
    backdrop: ['--page-art', '--page-dim'],
    rail: ['--rail-art', '--rail-dim']
  };

  /* Settings sync from other devices, so an art `src` is untrusted input:
     only an inline base64 image (what Forms.shrinkImage produces) is ever
     put into a CSS url(). A remote http(s) address would be a tracking
     beacon, and a quote could break out of url("…"). */
  Theme.safeArtSrc = function (src) {
    if (typeof src !== 'string') return '';
    return /^data:image\/[a-z0-9.+-]+;base64,[A-Za-z0-9+\/=]+$/i.test(src) ? src : '';
  };

  Theme.art = function (cfg) {
    var s = cfg && cfg.art !== undefined ? cfg : ((global.Store && global.Store.settings) ? global.Store.settings() : null);
    var a = (s && s.art) || {};
    var root = document.documentElement;
    var any = false;
    Theme.ART_SLOTS.forEach(function (k) {
      var v = a[k] || {};
      var pair = ART_VARS[k];
      var src = Theme.safeArtSrc(v.src);
      /* A photograph of the user's own always wins. */
      if (src) {
        root.style.setProperty(pair[0], 'url("' + src + '")');
        var dim = typeof v.dim === 'number' ? v.dim : 0.55;
        root.style.setProperty(pair[1], String(dim));
        root.setAttribute('data-art-' + k, 'photo');
        any = true;
        return;
      }
      /* Otherwise a built-in gradient, drawn from the palette. The home cover
         has one even on a fresh install, which is what makes a new account
         look finished instead of looking empty; the other two slots only
         appear when they are asked for. */
      var pid = v.preset || (k === 'banner' ? 'liquid' : '');
      if (pid && pid !== 'none') {
        root.style.setProperty(pair[0], Theme.artCss(pid, k));
        root.style.setProperty(pair[1], String(typeof v.dim === 'number' ? v.dim : 1));
        /* "preset" vs "photo" matters to the scrim: a gradient is a known
           colour field and can take a much lighter one than an unknown
           photograph can. */
        root.setAttribute('data-art-' + k, 'preset');
        any = true;
        return;
      }
      root.style.removeProperty(pair[0]);
      root.style.removeProperty(pair[1]);
      root.removeAttribute('data-art-' + k);
    });
    root.setAttribute('data-art', any ? 'on' : 'off');
    return a;
  };

  /* Write one slot and repaint just the layers. A slot with no `src` is
     deleted rather than stored empty, so clearing a picture really clears it. */
  Theme.setArt = function (slot, patch) {
    if (Theme.ART_SLOTS.indexOf(slot) < 0) return null;
    var s = (global.Store && global.Store.settings) ? global.Store.settings() : {};
    var art = Object.assign({}, s.art || {});
    var cur = Object.assign({ src: '', dim: 0.55 }, art[slot] || {});
    var next = Object.assign(cur, patch || {});
    if (!next.src && !next.preset) delete art[slot];
    else art[slot] = next;
    global.Store.setSettings({ art: art });
    Theme.art({ art: art });
    return art;
  };

  Theme.hasArt = function (slot) {
    var s = (global.Store && global.Store.settings) ? global.Store.settings() : {};
    var a = (s && s.art) || {};
    var v = a[slot];
    if (slot === 'banner') {
      if (!v) return true;                       // the default gradient cover
      if (Theme.safeArtSrc(v.src)) return true;
      return (v.preset || 'liquid') !== 'none';
    }
    if (!v) return false;
    if (Theme.safeArtSrc(v.src)) return true;
    return !!v.preset && v.preset !== 'none';
  };

  /* Which artwork id a slot is showing, for the settings thumbnails. */
  Theme.artIdOf = function (slot) {
    var s = (global.Store && global.Store.settings) ? global.Store.settings() : {};
    var v = ((s && s.art) || {})[slot] || {};
    if (Theme.safeArtSrc(v.src)) return 'photo';
    return v.preset || (slot === 'banner' ? 'liquid' : 'none');
  };

  /* Persist a patch and repaint. Returns the config that was written. */
  Theme.set = function (patch) {
    patch = Object.assign({}, patch || {});
    var current = Theme.read();
    /* A bare hex means the user is mixing their own colour. */
    if (patch.hex !== undefined && patch.preset === undefined) patch.preset = 'custom';
    if (patch.hex2 !== undefined) {
      /* Preset cards supply their own second colour; editing just the second
         picker explicitly unlinks it from the automatic custom companion. */
      patch.hex2Manual = !!(patch.preset === undefined || patch.preset === 'custom');
    } else if (patch.preset && patch.preset !== 'custom' && patch.preset !== current.preset) {
      patch.hex2Manual = false;
    }
    if (patch.preset === 'custom' && patch.hex !== undefined && patch.hex2 === undefined && !current.hex2Manual) {
      patch.hex2 = companion(patch.hex);
      patch.hex2Manual = false;
    }
    /* A duotone is only worth anything as a gradient. */
    if (patch.preset && patch.mode === undefined) {
      var p0 = Theme.presetById(patch.preset);
      if (p0 && p0.group === 'duo') patch.mode = 'gradient';
    }
    if (patch.glass && patch.blur === undefined) {
      var depths = {
        clear:   { blur: 22, opacity: 34, saturation: 168, brightness: 103, radius: 26, reflection: 86, angle: 128, tint: 6,  prism: 0,  borderWidth: 1,   depth: 58, grain: 0 },
        frosted: { blur: 36, opacity: 60, saturation: 145, brightness: 102, radius: 24, reflection: 58, angle: 132, tint: 8,  prism: 0,  borderWidth: 1,   depth: 52, grain: 24 },
        deep:    { blur: 42, opacity: 78, saturation: 155, brightness: 94,  radius: 26, reflection: 68, angle: 130, tint: 18, prism: 0,  borderWidth: 1,   depth: 74, grain: 8 },
        prism:   { blur: 20, opacity: 18, saturation: 235, brightness: 106, radius: 30, reflection: 98, angle: 120, tint: 24, prism: 96, borderWidth: 1.5, depth: 78, grain: 0 },
        velvet:  { blur: 40, opacity: 74, saturation: 122, brightness: 99,  radius: 20, reflection: 22, angle: 138, tint: 16, prism: 0,  borderWidth: 1,   depth: 44, grain: 52 },
        liquid:  { blur: 14, opacity: 14, saturation: 190, brightness: 105, radius: 32, reflection: 100,angle: 122, tint: 4,  prism: 12, borderWidth: 1.5, depth: 72, grain: 0 },
        rim:     { blur: 22, opacity: 36, saturation: 145, brightness: 100, radius: 26, reflection: 85, angle: 315, tint: 3, prism: 0, borderWidth: 1, depth: 48, grain: 0 }
      };
      patch = Object.assign({}, depths[patch.glass] || depths.frosted, patch);
    }
    var next = Theme.normalize(Object.assign({}, Theme.read(), patch));
    if (global.Store && global.Store.setSettings) global.Store.setSettings({ accent: next });
    Theme.apply(next);
    if (global.FolioHost && global.FolioHost.syncTheme) global.FolioHost.syncTheme();
    return next;
  };

  /* A one-line human name for the current scheme, for the settings summary. */
  Theme.label = function (cfg, t) {
    var c = Theme.normalize(cfg || Theme.read());
    var p = Theme.presetById(c.preset);
    if (!p) return t ? t('color_custom_name') : 'Custom';
    return t ? t('color_' + p.id) : p.id;
  };

  Theme.hexOf = hexOf;
  Theme.rgbOf = rgbOf;

  global.Theme = Theme;
})(window);
