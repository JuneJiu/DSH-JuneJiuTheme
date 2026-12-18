/**
 * June Nine (六月玖) — a sakura theme for the Harness Web client.
 *
 * The character: white hair, cat ears, amber eyes, a pink-and-white floral
 * kimono with a ruffled apron. The palette below is lifted from that artwork:
 * sakura pink for anything brand-coloured, a warm plum neutral ramp instead of
 * the stock blue-grey one, and the original amber kept for warning states
 * because it is already the colour of her eyes.
 *
 * Three extension points carry the theme:
 *
 *   ctx.theme.overrideTokens(id, tokens)
 *     Owned by `@deepseek-ai/dsh-client-ui-theme`. Stacks a token layer over
 *     whichever built-in palette is active. Every value carries its own light
 *     and dark variant, so the Appearance switcher keeps working — the user
 *     picks light/dark/system, this theme only decides what those two palettes
 *     are made of.
 *
 *   a plugin-owned stylesheet
 *     Carries the parts a token cannot express: the character artwork, the
 *     sakura wash, the tinted macOS sidebar, the sidebar face, the favicon.
 *
 *   ctx.slots.register
 *     Claims the hero brand mark, which nothing else occupies.
 *
 * Because colour aliases in the design platform resolve statics through var(),
 * overriding the static ramps recolours the whole product coherently rather
 * than needing a rule per component.
 *
 * This file is a build input: `node build.mjs` substitutes the __*_URI__
 * placeholders with base64 data URIs and writes the installable `client.js`.
 */

window.__ModuleLoader__.load({
  id: '@local/june-nine-theme',
  factory(require) {
    const React = require('react');
    const h = React.createElement;

    /** Layer identity for the token override; matches the package name. */
    const SOURCE = '@local/june-nine-theme';
    /** Marks the document while the theme is mounted, scoping every rule below. */
    const FLAG = 'jnTheme';
    /** data URI of the canvas artwork, used by the CSS layer. */
    const BACKDROP_URI = '__BACKDROP_URI__';
    /** data URI of the head crop, used by the slot components. */
    const AVATAR_URI = '__AVATAR_URI__';
    /** data URI of the 64px head crop, used as the favicon. */
    const FAVICON_URI = '__FAVICON_URI__';
    /** data URI of the chibi banner at the top of the settings panel. */
    const PANEL_ART_URI = '__PANEL_ART_URI__';
    /** data URI of the chibi pinned to the window's lower-left corner. */
    const MASCOT_URI = '__MASCOT_URI__';
    /** data URI of the folder artwork, used by the folder-icon rules. */
    const FOLDER_URI = '__FOLDER_URI__';
    /** data URI of the folder artwork tuned for the night canvas. */
    const FOLDER_DARK_URI = '__FOLDER_DARK_URI__';

    //#region palette
    /**
     * The theme as a flat table of `[token, light, dark]` rows.
     *
     * The static ramps are mode-independent in the design platform — one value
     * serves both palettes and the aliases pick the ramp step that suits the
     * scheme — so most rows repeat their value. Only genuinely scheme-specific
     * values (hairline borders, hover veils, the canvas) differ.
     */
    const TOKEN_ROWS = [
      /* ── neutral ramp: warm plum instead of blue-grey ──────────────────
         Used for every surface in dark mode and for text, hairlines, menus
         and code blocks in light mode. Step 500+ carries light-mode
         secondary text; 800+ carries dark-mode surfaces and light-mode
         inverted fills. */
      ['--dsw-static-neutral-bluish-00', '#FFFFFF', '#FFFFFF'],
      ['--dsw-static-neutral-bluish-50', '#FDF7F9', '#FDF7F9'],
      ['--dsw-static-neutral-bluish-60', '#FBF2F5', '#FBF2F5'],
      ['--dsw-static-neutral-bluish-75', '#F8ECEF', '#F8ECEF'],
      ['--dsw-static-neutral-bluish-100', '#F5E4E9', '#F5E4E9'],
      ['--dsw-static-neutral-bluish-150', '#F1DCE2', '#F1DCE2'],
      ['--dsw-static-neutral-bluish-200', '#EBD2DA', '#EBD2DA'],
      ['--dsw-static-neutral-bluish-300', '#DCBEC8', '#DCBEC8'],
      ['--dsw-static-neutral-bluish-400', '#C0A4AE', '#C0A4AE'],
      ['--dsw-static-neutral-bluish-500', '#A68B95', '#A68B95'],
      ['--dsw-static-neutral-bluish-600', '#8B727C', '#8B727C'],
      ['--dsw-static-neutral-bluish-700', '#6C5660', '#6C5660'],
      ['--dsw-static-neutral-bluish-750', '#57434C', '#57434C'],
      ['--dsw-static-neutral-bluish-800', '#45333B', '#45333B'],
      ['--dsw-static-neutral-bluish-850', '#372830', '#372830'],
      ['--dsw-static-neutral-bluish-875', '#2E2128', '#2E2128'],
      ['--dsw-static-neutral-bluish-900', '#261B21', '#261B21'],
      ['--dsw-static-neutral-bluish-950', '#1C1418', '#1C1418'],
      ['--dsw-static-neutral-bluish-1000', '#130D10', '#130D10'],

      /* ── sakura ramp: replaces the brand blue ──────────────────────────
         Drives primary buttons, links, the focus ring, the "deep diving"
         activity text and document selection. */
      ['--dsw-static-deepseek-50', '#FFF2F6', '#FFF2F6'],
      ['--dsw-static-deepseek-100', '#FFE4ED', '#FFE4ED'],
      ['--dsw-static-deepseek-200', '#FFD2E0', '#FFD2E0'],
      ['--dsw-static-deepseek-300', '#FFBBD0', '#FFBBD0'],
      ['--dsw-static-deepseek-400', '#FF9CBB', '#FF9CBB'],
      ['--dsw-static-deepseek-450', '#FA88AC', '#FA88AC'],
      ['--dsw-static-deepseek-500', '#E96A93', '#E96A93'],
      ['--dsw-static-deepseek-600', '#CE5379', '#CE5379'],
      ['--dsw-static-deepseek-700-delete', '#AE4062', '#AE4062'],
      ['--dsw-static-deepseek-800', '#8A3350', '#8A3350'],
      ['--dsw-static-deepseek-900', '#5A2135', '#5A2135'],

      /* ── rose ramp: replaces blue ─────────────────────────────────────
         Document selection and the plum "primary bluish" heading tone. */
      ['--dsw-static-blue-50', '#FFF2F6', '#FFF2F6'],
      ['--dsw-static-blue-50p', '#FFEDF3', '#FFEDF3'],
      ['--dsw-static-blue-75', '#FFE6EF', '#FFE6EF'],
      ['--dsw-static-blue-100', '#FFD9E6', '#FFD9E6'],
      ['--dsw-static-blue-300', '#FFB4CD', '#FFB4CD'],
      ['--dsw-static-blue-400', '#FF93B7', '#FF93B7'],
      ['--dsw-static-blue-450', '#FB81A8', '#FB81A8'],
      ['--dsw-static-blue-500', '#EF6A96', '#EF6A96'],
      ['--dsw-static-blue-600', '#D0507A', '#D0507A'],
      ['--dsw-static-blue-800', '#93324F', '#93324F'],
      ['--dsw-static-blue-900', '#5C1F33', '#5C1F33'],
      ['--dsw-static-blue-950', '#3A1420', '#3A1420'],

      /* ── plain neutral ramp: warm too ─────────────────────────────────
         Scrollbars, inline code, idle dots. */
      ['--dsw-static-neutral-00', '#FFFFFF', '#FFFFFF'],
      ['--dsw-static-neutral-50', '#FDF8F8', '#FDF8F8'],
      ['--dsw-static-neutral-100', '#F8F0F1', '#F8F0F1'],
      ['--dsw-static-neutral-150', '#F3E8EA', '#F3E8EA'],
      ['--dsw-static-neutral-200', '#ECDFE2', '#ECDFE2'],
      ['--dsw-static-neutral-250', '#E3D4D8', '#E3D4D8'],
      ['--dsw-static-neutral-300', '#D7C3C9', '#D7C3C9'],
      ['--dsw-static-neutral-400', '#B69DA4', '#B69DA4'],
      ['--dsw-static-neutral-500', '#99828A', '#99828A'],
      ['--dsw-static-neutral-550', '#806A72', '#806A72'],
      ['--dsw-static-neutral-600', '#6C585F', '#6C585F'],
      ['--dsw-static-neutral-700', '#4F3F45', '#4F3F45'],
      ['--dsw-static-neutral-800', '#3B2D33', '#3B2D33'],
      ['--dsw-static-neutral-850', '#2C2126', '#2C2126'],
      ['--dsw-static-neutral-900', '#1D1619', '#1D1619'],
      ['--dsw-static-neutral-1000', '#130D0F', '#130D0F'],

      /* ── the canvas ──────────────────────────────────────────────────
         A whisper of pink in light mode rather than pure white. */
      ['--dsw-alias-bg-base', '#FFFCFD', '#1C1418'],
      ['--dsw-alias-bg-layer-1', '#FFFFFF', '#2E2128'],
      ['--dsw-alias-bg-layer-2', '#FFFFFF', '#372830'],
      ['--dsw-alias-bg-layer-3', '#FFFFFF', '#45333B'],

      /* ── hairlines: plum in light, blush in dark ─────────────────────
         These are literal rgba values in the design platform, so they need
         explicit rows. */
      ['--dsw-alias-border-l1', '#5A2C3D0F', '#FFD6E30F'],
      ['--dsw-alias-border-l2', '#5A2C3D1A', '#FFD6E31F'],
      ['--dsw-alias-border-l2-darkmode-thin', '#5A2C3D1A', '#FFD6E30F'],
      ['--dsw-alias-border-l3', '#5A2C3D24', '#FFD6E32B'],
      ['--dsw-alias-border-l4', '#5A2C3D2E', '#FFD6E33D'],
      ['--dsw-alias-border-inverted', '#0000', '#FFD6E30F'],
      ['--dsw-alias-border-inverted2', '#0000', '#FFD6E314'],

      /* ── interaction veils ───────────────────────────────────────────
         Stock values are a blue-tinged grey; these are rose. */
      ['--dsw-alias-interactive-bg-hover', '#B85C8212', '#FFA8C71C'],
      ['--dsw-alias-interactive-bg-active', '#B85C821F', '#FFA8C72E'],
      ['--dsw-alias-interactive-bg-hover-accent', '#E96A9326', '#FFA8C740'],
      ['--dsw-alias-bg-skeleton', '#5A2C3D0D', '#FFD6E314'],
      ['--dsw-alias-bg-mask-drop', '#FFF8FAB3', '#2E2128B3'],

      /* ── selection, shimmer, brand accents ───────────────────────────── */
      ['--dsw-alias-bg-document-selection',
        'color-mix(in srgb, #EF6A96 32%, transparent)',
        'color-mix(in srgb, #FF9CBB 34%, transparent)'],
      ['--dsw-alias-label-shimmer',
        'color-mix(in srgb, #130D10 30%, transparent)',
        'color-mix(in srgb, #FFFFFF 45%, transparent)'],
      ['--dsw-alias-brand-primary-new-colorprimary-new-color', '#E96A93', '#FA88AC'],

      /* ── onboarding accent ───────────────────────────────────────────
         Only reachable on a fresh profile, kept in-palette for completeness. */
      ['--dsw-alias-onboarding-accent', '#E96A93', '#FA88AC'],
      ['--dsw-gradient-onboarding-blue-stops',
        '#E96A93 18.75%, #FF9CBB 51.78%, #FFD2E0 86.252%, #E96A93',
        '#E96A93 18.75%, #FF9CBB 51.78%, #FFD2E0 86.252%, #E96A93'],
      ['--dsw-gradient-onboarding-violet-stops',
        '#C86FA8 33.102%, #F3A8CE 50.954%, #FFE1EF 85.326%, #C86FA8',
        '#C86FA8 33.102%, #F3A8CE 50.954%, #FFE1EF 85.326%, #C86FA8'],
      ['--dsw-gradient-onboarding-cyan-stops',
        '#D98BB0 21.154%, #F7BBD5 50.954%, #FFF0F6 85.326%, #D98BB0',
        '#D98BB0 21.154%, #F7BBD5 50.954%, #FFF0F6 85.326%, #D98BB0'],

      /* ── reasoning fade ──────────────────────────────────────────────
         The gradient is painted over the canvas, so it must be the canvas. */
      ['--dsw-linear-gradient-think',
        'linear-gradient(180deg, #FFFCFD 20.19%, #FFFCFD00 100%)',
        'linear-gradient(180deg, #1C1418 20.19%, #1C141800 100%)'],
      ['--dsw-linear-think-select',
        'linear-gradient(180deg, #F8ECEF 20.19%, #F8ECEF00 100%)',
        'linear-gradient(180deg, #2E2128 20.19%, #2E212800 100%)'],
    ];

    /** The same rows keyed for the theme service, which wants `{ light, dark }`. */
    const TOKENS = {};
    for (let i = 0; i < TOKEN_ROWS.length; i += 1) {
      const row = TOKEN_ROWS[i];
      TOKENS[row[0]] = { light: row[1], dark: row[2] };
    }
    //#endregion

    //#region canvas settings
    /**
     * The canvas presentation the user owns from the settings panel.
     *
     * Every value lands on `document.documentElement` as a custom property, so
     * the stylesheet stays declarative and the panel only writes variables. They
     * are applied at mount as well, before the panel is ever opened, so a stored
     * choice survives a reload without a flash of the defaults.
     */
    const CANVAS_STORAGE_KEY = 'june-nine:canvas';

    /** Defaults; the stylesheet repeats them as var() fallbacks. */
    const CANVAS_DEFAULTS = Object.freeze({
      enabled: true,
      opacity: 18,
      opacityDark: 12,
      focusX: 62,
      focusY: 50,
      fit: 'fill',
      cornerWidth: 94,
      costCurrency: 'auto',
      glass: 42,
    });

    /**
     * Clamp a candidate into a range, preferring the fallback over NaN.
     * @param value - candidate from storage or an input.
     * @param min - lower bound.
     * @param max - upper bound.
     * @param fallback - used when the candidate is not finite.
     * @returns the clamped number.
     */
    function clampNumber(value, min, max, fallback) {
      const n = typeof value === 'number' ? value : Number.parseFloat(value);
      if (!Number.isFinite(n)) return fallback;
      return Math.min(max, Math.max(min, n));
    }

    /**
     * Coerce a stored blob into a complete configuration. A single unreadable
     * field falls back on its own rather than discarding the whole set.
     * @param raw - whatever came out of storage.
     * @returns a full configuration.
     */
    function normalizeCanvas(raw) {
      const input = raw !== null && typeof raw === 'object' ? raw : {};
      return {
        enabled: typeof input.enabled === 'boolean' ? input.enabled : CANVAS_DEFAULTS.enabled,
        opacity: clampNumber(input.opacity, 0, 100, CANVAS_DEFAULTS.opacity),
        opacityDark: clampNumber(input.opacityDark, 0, 100, CANVAS_DEFAULTS.opacityDark),
        focusX: clampNumber(input.focusX, 0, 100, CANVAS_DEFAULTS.focusX),
        focusY: clampNumber(input.focusY, 0, 100, CANVAS_DEFAULTS.focusY),
        fit: input.fit === 'corner' ? 'corner' : 'fill',
        cornerWidth: clampNumber(input.cornerWidth, 20, 100, CANVAS_DEFAULTS.cornerWidth),
        costCurrency: ['auto', 'cny', 'usd'].includes(input.costCurrency)
          ? input.costCurrency
          : CANVAS_DEFAULTS.costCurrency,
        glass: clampNumber(input.glass, 0, 100, CANVAS_DEFAULTS.glass),
      };
    }

    /**
     * Read the stored configuration.
     * @returns the stored values, or the defaults when nothing usable is stored.
     */
    function readCanvas() {
      try {
        const raw = window.localStorage.getItem(CANVAS_STORAGE_KEY);
        return raw === null ? { ...CANVAS_DEFAULTS } : normalizeCanvas(JSON.parse(raw));
      } catch {
        return { ...CANVAS_DEFAULTS };
      }
    }

    /**
     * Persist a configuration. Storage being unavailable must not stop the panel
     * from working for the current page.
     * @param config - normalized configuration.
     */
    function writeCanvas(config) {
      try {
        window.localStorage.setItem(CANVAS_STORAGE_KEY, JSON.stringify(config));
      } catch {
        /* Private mode or a full quota. */
      }
    }

    /** Where the floating widget was last left. */
    const MASCOT_STORAGE_KEY = 'june-nine:mascot';

    /**
     * Read the stored widget position.
     * @returns `{ x, y }` in viewport pixels, or null when nothing usable is stored.
     */
    function readMascotPosition() {
      try {
        const raw = window.localStorage.getItem(MASCOT_STORAGE_KEY);
        if (raw === null) return null;
        const parsed = JSON.parse(raw);
        if (Number.isFinite(parsed?.x) && Number.isFinite(parsed?.y)) {
          return { x: parsed.x, y: parsed.y };
        }
      } catch {
        /* Fall through to the default spot. */
      }
      return null;
    }

    /**
     * Persist the widget position.
     * @param position - `{ x, y }` in viewport pixels.
     */
    function writeMascotPosition(position) {
      try {
        window.localStorage.setItem(MASCOT_STORAGE_KEY, JSON.stringify(position));
      } catch {
        /* Storage unavailable: the widget still drags for this page. */
      }
    }

    /** Components that draw from the canvas configuration. */
    const canvasListeners = new Set();

    /**
     * Tell everyone that the configuration changed.
     * @param config - the new configuration.
     */
    function publishCanvas(config) {
      for (const listener of [...canvasListeners]) listener(config);
    }

    /** The custom properties the stylesheet reads, so they can be cleaned up. */
    const CANVAS_PROPERTIES = [
      '--jn-veil-light',
      '--jn-veil-dark',
      '--jn-focus-x',
      '--jn-focus-y',
      '--jn-size',
      '--jn-canvas-image',
      '--jn-glass-opacity',
    ];

    /**
     * Publish a configuration as custom properties on the document root.
     * @param config - normalized configuration.
     */
    function applyCanvas(config) {
      const style = document.documentElement.style;
      style.setProperty('--jn-veil-light', (100 - config.opacity) + '%');
      style.setProperty('--jn-veil-dark', (100 - config.opacityDark) + '%');
      style.setProperty('--jn-focus-x', config.focusX + '%');
      style.setProperty('--jn-focus-y', config.focusY + '%');
      style.setProperty(
        '--jn-size',
        config.fit === 'corner' ? 'min(' + config.cornerWidth + '%, 1120px) auto' : 'cover',
      );
      style.setProperty('--jn-canvas-image', config.enabled ? 'var(--jn-backdrop)' : 'none');
      /* One knob for every glass surface; the rules read it with their own floor. */
      style.setProperty('--jn-glass-opacity', config.glass + '%');
    }
    //#endregion

    //#region keyring
    /**
     * A few API keys, switchable from the widget.
     *
     * The stored copy is a convenience, not the source of truth: selecting a key
     * hands it to the app's own credential store through `remote.credentials.set`,
     * which is exactly what the model settings page does. That means the app —
     * not this theme — owns the credential, and the copy kept here exists only so
     * the menu can offer it again later.
     */
    const KEYRING_STORAGE_KEY = 'june-nine:keys';
    const KEY_CURRENT_STORAGE_KEY = 'june-nine:key';

    /** Provider route whose typed key the settings page stores under this ref. */
    const CREDENTIAL_REF = 'DEEPSEEK_API_KEY';

    /**
     * Read the stored keyring.
     * @returns an array of `{ label, key }`.
     */
    function readKeyring() {
      try {
        const raw = window.localStorage.getItem(KEYRING_STORAGE_KEY);
        const parsed = raw === null ? [] : JSON.parse(raw);
        if (!Array.isArray(parsed)) return [];
        return parsed
          .filter((item) => typeof item?.label === 'string' && typeof item?.key === 'string')
          .map((item) => ({ label: item.label, key: item.key }));
      } catch {
        return [];
      }
    }

    /**
     * Store the keyring, and remember which label is active.
     * @param list - `{ label, key }` entries.
     * @param current - label of the key just applied.
     */
    function writeKeyring(list, current) {
      try {
        window.localStorage.setItem(KEYRING_STORAGE_KEY, JSON.stringify(list));
        if (current !== undefined) window.localStorage.setItem(KEY_CURRENT_STORAGE_KEY, current);
      } catch {
        /* Storage unavailable: the menu still works for this page. */
      }
    }

    /** Label of the key last applied from the menu. */
    function readCurrentKeyLabel() {
      try {
        return window.localStorage.getItem(KEY_CURRENT_STORAGE_KEY);
      } catch {
        return null;
      }
    }

    /**
     * Hand a key to the app's credential store.
     * @param ctx - this plugin's client context.
     * @param key - the key to store.
     * @returns whether the app accepted it.
     */
    async function applyApiKey(ctx, key) {
      const credentials = ctx.remote?.credentials;
      if (typeof credentials?.set !== 'function') return false;
      const result = await credentials.set(CREDENTIAL_REF, key);
      return result?.ok === true;
    }
    //#endregion

    //#region cost estimate
    /**
     * Published per-1M-token prices, in USD, from the DeepSeek pricing page.
     *
     * Two models, two bands: off-peak is exactly half of peak, and peak is
     * 01:00-04:00 and 06:00-10:00 UTC on weekdays. Chinese public holidays are
     * excluded from peak in the published rules; those cannot be derived from a
     * clock, so a holiday is priced as peak — the estimate errs high, never low.
     */
    const PRICING = {
      'deepseek-flash': {
        hit: { peak: 0.006, offPeak: 0.003 },
        miss: { peak: 0.3, offPeak: 0.15 },
        output: { peak: 1.2, offPeak: 0.6 },
      },
      'deepseek-v4-pro': {
        hit: { peak: 0.044, offPeak: 0.022 },
        miss: { peak: 1.32, offPeak: 0.66 },
        output: { peak: 3.96, offPeak: 1.98 },
      },
    };

    /** Model used when the session does not name one this table knows. */
    const DEFAULT_MODEL = 'deepseek-flash';

    /**
     * Whether a moment falls in a peak billing band.
     * @param at - milliseconds since the epoch.
     * @returns true inside peak hours on a weekday.
     */
    function isPeak(at) {
      const date = new Date(at);
      const day = date.getUTCDay();
      if (day === 0 || day === 6) return false;
      const hour = date.getUTCHours();
      return (hour >= 1 && hour < 4) || (hour >= 6 && hour < 10);
    }

    /**
     * Estimate what a session's tokens cost at the published rates.
     * @param usage - `{ uncachedInputTokens, outputTokens, cacheReadTokens, cacheWriteTokens }`.
     * @param model - model id from the session, or a fallback.
     * @param at - milliseconds since the epoch, for the peak/off-peak band.
     * @returns the estimate, or null when there is nothing billable.
     */
    function estimateCost(usage, model, at) {
      const table = PRICING[model] ?? PRICING[DEFAULT_MODEL];
      if (table === undefined) return null;
      const hit = Number(usage?.cacheReadTokens) || 0;
      const miss = (Number(usage?.uncachedInputTokens) || 0) + (Number(usage?.cacheWriteTokens) || 0);
      const output = Number(usage?.outputTokens) || 0;
      if (hit + miss + output === 0) return null;
      const at_ = (band) => (hit * table.hit[band] + miss * table.miss[band] + output * table.output[band]) / 1e6;
      /* Both bands are reported so the bubble can show the range the same tokens
         cost depending on the hour, instead of a number that silently flips. */
      return {
        offPeak: at_('offPeak'),
        peak: at_('peak'),
        hit,
        miss,
        output,
        peakNow: isPeak(at),
        model: PRICING[model] === undefined ? DEFAULT_MODEL : model,
      };
    }

    /**
     * Compact token count: 1234 -> 1.2K, 12345678 -> 12.3M.
     * @param value - token count.
     * @returns display text.
     */
    function shortTokens(value) {
      if (value >= 1e9) return (value / 1e9).toFixed(2) + 'B';
      if (value >= 1e6) return (value / 1e6).toFixed(1) + 'M';
      if (value >= 1e3) return (value / 1e3).toFixed(1) + 'K';
      return String(value);
    }

    //#endregion

    //#region stylesheet
    /**
     * Everything a token cannot carry.
     *
     * `[class*="centerCol"]` and friends read the CSS-module class *suffix*,
     * which the frame's stylesheet keeps stable while hashing only the prefix,
     * so the artwork lands on the frame columns without depending on a build
     * hash. If a future frame drops those names the artwork disappears and the
     * palette below is unaffected.
     */
    const CSS = `
html[data-jn-theme] {
  --jn-backdrop: url("${BACKDROP_URI}");
  --jn-avatar: url("${AVATAR_URI}");
  --jn-folder: url("${FOLDER_URI}");
  --jn-folder-dark: url("${FOLDER_DARK_URI}");
}

/* ── ambient sakura: the chat canvas ─────────────────────────────────────
   Painter order inside one background stack is top-to-bottom, so the corner
   blooms sit above the veil that dims the artwork, which in turn sits above
   the artwork itself. The veil is mixed from the canvas token, so it tracks
   whichever palette is active instead of being two hard-coded values.

   The two amounts differ because the artwork is bright: the light canvas needs
   it almost gone to keep text crisp, while the night canvas has to press it
   down further or the picture reads as a light-mode surface. Both numbers are
   the artwork's opacity, inverted. */
/* The window keeps the app's own fill. The artwork moves into the sidebar pane
   instead, so the chat area is left completely default. */
html[data-jn-theme] #root [class*="frame"] {
  --jn-veil: var(--jn-veil-light, 92%);
  /* No frame padding: the chat area stays flush with the window on every edge,
     exactly as the app lays it out. Only the sidebar floats, by its own margin. */
  box-sizing: border-box;
  padding: 0;
  gap: 0;
}

/* Every pane is the same material: translucent, blurred, one continuous radius.
   macOS 26-style superellipses are not available to CSS here, so a plain 18px
   radius is the closest honest approximation. */
html[data-jn-theme] #root [class*="frame"] > [class*="sidebarCol"],
html[data-jn-theme] #root [class*="frame"] > [class*="rightbarCol"] {
  --jn-glass-fill: color-mix(in srgb, var(--dsw-alias-bg-base) var(--jn-glass-opacity, 42%), transparent);
  --jn-glass-edge: color-mix(in srgb, var(--dsw-alias-state-business-primary) 26%, transparent);
  --jn-glass-top: color-mix(in srgb, #ffffff 74%, transparent);
  --jn-glass-bottom: color-mix(in srgb, #000000 6%, transparent);
  margin: 10px 0 10px 10px;
  border-radius: 18px;
  background-color: var(--jn-glass-fill);
  background-image: none;
  -webkit-backdrop-filter: blur(28px) saturate(170%);
  backdrop-filter: blur(28px) saturate(170%);
  border: 1px solid var(--jn-glass-edge);
  box-shadow:
    inset 0 1px 0 var(--jn-glass-top),
    inset 0 -1px 0 var(--jn-glass-bottom),
    0 18px 40px -26px #00000040;
  overflow: hidden;
}

/* The theme's artwork lives on the chat column, as it did before the glass
   experiment; the sidebar is the only pane that floats. */
html[data-jn-theme] #root [class*="centerCol"] {
  --jn-veil: var(--jn-veil-light, 82%);
  background-color: var(--dsw-alias-bg-base);
  background-image:
    linear-gradient(
      color-mix(in srgb, var(--dsw-alias-bg-base) var(--jn-veil), transparent),
      color-mix(in srgb, var(--dsw-alias-bg-base) var(--jn-veil), transparent)),
    var(--jn-canvas-image, var(--jn-backdrop));
  background-repeat: no-repeat;
  background-position: center, var(--jn-focus-x, 62%) var(--jn-focus-y, 50%);
  background-size: auto, var(--jn-size, cover);
}

html[data-jn-theme] body[data-ds-dark-theme] #root [class*="centerCol"] {
  --jn-veil: var(--jn-veil-dark, 88%);
}

/* The conversation panel paints the canvas colour across the whole column, which
   would hide the artwork behind it. Only that one fill goes; cards, code blocks
   and controls keep their own. */
html[data-jn-theme] #root [class*="centerCol"] [class$="_root"] {
  background-color: transparent;
}

/* The conversation panel inside the column paints the canvas colour itself, so
   it has to give that up for the artwork underneath to be seen. Only the
   panel's own fill goes: cards, code blocks and controls keep theirs.
   Scoped to the centre column on purpose — the right column's occupant was not
   reachable for verification, and blanking a surface nobody looked at is the
   wrong direction to guess in. */

/* ── the right column takes only the bloom: the figure would be cropped to a
   sliver there, and duplicating her beside herself reads as a mistake. */
html[data-jn-theme] #root [class*="rightbarCol"] {
  background-color: var(--dsw-alias-bg-base);
  background-image:
    radial-gradient(140% 70% at 100% 100%,
      color-mix(in srgb, #FF8CBE 20%, transparent),
      color-mix(in srgb, #FF8CBE 0%, transparent) 66%);
  background-repeat: no-repeat;
}

/* ── the translucent macOS sidebar ───────────────────────────────────────
   The frame tints it blue-violet over native vibrancy; this is the same
   construction in sakura with a lavender base. */
html[data-jn-theme][data-platform="darwin"] #root [class*="sidebarCol"] {
  background:
    linear-gradient(to bottom,
      #FF8FBE1F, #FF8FBE00 38%, #C86FA800 66%, #C86FA817),
    color-mix(in srgb,
      color-mix(in srgb, var(--dsw-specific-sidebar-fill) 97%, #FF8FBE) 44%,
      transparent);
}

/* ── the character ───────────────────────────────────────────────────────
   The face the hero slot renders. */
html[data-jn-theme] .jn-face {
  display: block;
  width: 100%;
  height: 100%;
  border-radius: 50%;
  object-fit: cover;
  object-position: 50% 46%;
  background: linear-gradient(155deg, #FFE4ED, #FFBBD0);
  box-shadow:
    0 0 0 1px color-mix(in srgb, var(--dsw-alias-state-business-primary) 42%, transparent),
    0 1px 4px color-mix(in srgb, var(--dsw-alias-state-business-primary) 30%, transparent);
}

/* The sidebar's mark is a single-occupant slot and the official brand bundle
   claims it at load, so a second registration is dropped — the slot core keeps
   the first entry per cell. Rather than fight for the cell, the theme paints
   her onto the host the brand row already owns and hides the artwork inside it.
   The same treatment covers the collapsed rail. */
html[data-jn-theme] [class*="brandMark"],
html[data-jn-theme] [class*="railMark"] {
  background-image: var(--jn-avatar);
  background-position: 50% 42%;
  background-repeat: no-repeat;
  background-size: cover;
  border-radius: 50%;
  box-shadow: 0 0 0 1px color-mix(in srgb, var(--dsw-alias-state-business-primary) 42%, transparent);
}

html[data-jn-theme] [class*="brandMark"] > *,
html[data-jn-theme] [class*="railMark"] > * {
  visibility: hidden;
}

/* ── the cost line inside the balance bubble ───────────────────────────── */
html[data-jn-theme] .jn-bubble-line {
  display: block;
}

html[data-jn-theme] .jn-bubble-cost {
  margin-top: 1px;
  color: var(--dsw-alias-label-tertiary);
  font-size: 11px;
}

/* ── archived-session housekeeping ─────────────────────────────────────── */
html[data-jn-theme] .jn-archive {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-top: 10px;
  padding-top: 10px;
  border-top: 1px solid var(--dsw-alias-border-l2);
  font-size: 12px;
}

html[data-jn-theme] .jn-archive-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
}

html[data-jn-theme] .jn-archive-meta {
  color: var(--dsw-alias-label-tertiary);
  font-size: 11px;
  font-variant-numeric: tabular-nums;
}

html[data-jn-theme] .jn-archive-list {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

html[data-jn-theme] .jn-archive-item {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
  color: var(--dsw-alias-label-secondary);
}

html[data-jn-theme] .jn-archive-name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

html[data-jn-theme] .jn-archive-note {
  color: var(--dsw-alias-label-tertiary);
  font-size: 11px;
  line-height: 16px;
}

html[data-jn-theme] .jn-archive-actions {
  display: flex;
  gap: 8px;
}

html[data-jn-theme] .jn-archive-delete,
html[data-jn-theme] .jn-archive-danger,
html[data-jn-theme] .jn-archive-cancel {
  align-self: flex-start;
  padding: 3px 10px;
  border-radius: 8px;
  border: 1px solid var(--dsw-alias-border-l3);
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  font: inherit;
  font-size: 12px;
  cursor: pointer;
}

html[data-jn-theme] .jn-archive-delete:hover,
html[data-jn-theme] .jn-archive-cancel:hover {
  background: var(--dsw-alias-interactive-bg-hover);
}

html[data-jn-theme] .jn-archive-danger {
  border-color: var(--dsw-alias-state-error-primary, #d33);
  color: var(--dsw-alias-state-error-primary, #d33);
}

/* ── the fish ──────────────────────────────────────────────────────────── */
html[data-jn-theme] .jn-fish-toggle {
  position: fixed;
  top: 8px;
  z-index: 41;
  width: 30px;
  height: 30px;
  padding: 0;
  border-radius: 10px;
  border: 1px solid var(--dsw-alias-border-l2);
  background: color-mix(in srgb, var(--dsw-alias-bg-base) 70%, transparent);
  font-size: 16px;
  line-height: 1;
  cursor: pointer;
  box-shadow: 0 4px 12px -8px #00000040;
}

html[data-jn-theme] .jn-fish-toggle:hover {
  border-color: var(--dsw-alias-state-business-primary);
  transform: translateY(-1px);
}

html[data-jn-theme] .jn-fish {
  position: fixed;
  top: 48px;
  z-index: 41;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: 330px;
  height: 380px;
  padding: 10px;
  border: 1px solid var(--jn-glass-edge, var(--dsw-alias-border-l2));
  border-radius: 16px;
  background: var(--jn-glass-fill, var(--dsw-alias-bg-base));
  -webkit-backdrop-filter: blur(22px) saturate(160%);
  backdrop-filter: blur(22px) saturate(160%);
  box-shadow:
    inset 0 1px 0 var(--jn-glass-top, transparent),
    0 20px 44px -22px #0000004d;
  font-size: 13px;
  line-height: 19px;
}

html[data-jn-theme] .jn-fish[hidden] {
  display: none;
}

html[data-jn-theme] .jn-fish-log {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8px;
  overflow: auto;
  padding: 2px;
}

html[data-jn-theme] .jn-fish-hint {
  color: var(--dsw-alias-label-tertiary);
  font-size: 12px;
}

html[data-jn-theme] .jn-fish-line {
  max-width: 86%;
  padding: 6px 9px;
  border-radius: 12px;
  white-space: pre-wrap;
  word-break: break-word;
}

html[data-jn-theme] .jn-fish-line[data-role="user"] {
  align-self: flex-end;
  background: color-mix(in srgb, var(--dsw-alias-state-business-primary) 16%, transparent);
  border: 1px solid color-mix(in srgb, var(--dsw-alias-state-business-primary) 30%, transparent);
}

html[data-jn-theme] .jn-fish-line[data-role="fish"] {
  align-self: flex-start;
  background: color-mix(in srgb, #3f7fd6 12%, transparent);
  border: 1px solid color-mix(in srgb, #3f7fd6 26%, transparent);
}

html[data-jn-theme] .jn-fish-line[data-state="pending"] {
  opacity: 0.6;
}

html[data-jn-theme] .jn-fish-line[data-state="failed"] {
  color: var(--dsw-alias-state-error-primary, #d33);
}

html[data-jn-theme] .jn-fish-form {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

/* ── liquid glass ────────────────────────────────────────────────────────
   One material for the three surfaces the widget owns: a blurred, tinted slab
   with a specular top edge and a soft drop shadow. The variables are declared
   on the surfaces themselves rather than on the root element, because the base
   colour token is set on the body: a colour-mix evaluated above it would be
   invalid at computed-value time and drop the whole background. */
html[data-jn-theme] .jn-bubble,
html[data-jn-theme] .jn-keys,
html[data-jn-theme] .jn-ask {
  --jn-glass-fill: color-mix(in srgb, var(--dsw-alias-bg-base) var(--jn-glass-opacity, 42%), transparent);
  --jn-glass-edge: color-mix(in srgb, var(--dsw-alias-state-business-primary) 26%, transparent);
  --jn-glass-top: color-mix(in srgb, #ffffff 74%, transparent);
  --jn-glass-bottom: color-mix(in srgb, #000000 6%, transparent);
  --jn-glass-shadow: 0 16px 36px -16px #00000040;
  background: var(--jn-glass-fill);
  border: 1px solid var(--jn-glass-edge);
  -webkit-backdrop-filter: blur(20px) saturate(180%);
  backdrop-filter: blur(20px) saturate(180%);
  box-shadow:
    inset 0 1px 0 var(--jn-glass-top),
    inset 0 -1px 0 var(--jn-glass-bottom),
    var(--jn-glass-shadow);
}

html[data-jn-theme] body[data-ds-dark-theme] .jn-bubble,
html[data-jn-theme] body[data-ds-dark-theme] .jn-keys,
html[data-jn-theme] body[data-ds-dark-theme] .jn-ask {
  --jn-glass-fill: color-mix(in srgb, var(--dsw-alias-bg-base) var(--jn-glass-opacity, 42%), transparent);
  --jn-glass-edge: color-mix(in srgb, #ffffff 18%, transparent);
  --jn-glass-top: color-mix(in srgb, #ffffff 22%, transparent);
  --jn-glass-bottom: color-mix(in srgb, #000000 18%, transparent);
  --jn-glass-shadow: 0 16px 36px -16px #00000070;
}

/* ── the breathing ring, on the illustration only ────────────────────────
   Shown while a turn is running. The bubble is deliberately excluded: a speech
   bubble that pulses competes with its own text. */
@keyframes jn-breathe {
  0%,
  100% {
    box-shadow:
      0 0 0 1px var(--dsw-alias-border-l2),
      0 12px 28px -10px #00000045,
      0 0 2px 0 color-mix(in srgb, var(--dsw-alias-state-business-primary) 20%, transparent);
  }
  50% {
    box-shadow:
      0 0 0 2px color-mix(in srgb, var(--dsw-alias-state-business-primary) 85%, transparent),
      0 12px 28px -10px #00000045,
      0 0 30px 7px color-mix(in srgb, var(--dsw-alias-state-business-primary) 65%, transparent);
  }
}

html[data-jn-theme] .jn-float[data-busy] .jn-float-art {
  animation: jn-breathe 2.4s ease-in-out infinite;
}

/* Respect a reduced-motion preference with a steady ring instead of a pulse. */
@media (prefers-reduced-motion: reduce) {
  html[data-jn-theme] .jn-float[data-busy] .jn-float-art {
    animation: none;
    box-shadow:
      0 0 0 2px color-mix(in srgb, var(--dsw-alias-state-business-primary) 70%, transparent),
      0 12px 28px -10px #00000045;
  }
}

/* ── the key menu under the bubble ─────────────────────────────────────── */
html[data-jn-theme] .jn-keys-toggle {
  pointer-events: auto;
  flex: none;
  margin-left: auto;
  padding: 0 1px;
  line-height: 1;
  border: none;
  background: transparent;
  color: var(--dsw-alias-label-tertiary);
  font: inherit;
  cursor: pointer;
}

html[data-jn-theme] .jn-keys-toggle:hover {
  color: var(--dsw-alias-state-business-primary);
}

html[data-jn-theme] .jn-keys {
  pointer-events: auto;
  display: flex;
  flex-direction: column;
  gap: 2px;
  box-sizing: border-box;
  width: 168px;
  margin-top: -4px;
  padding: 6px;
  border-radius: 14px;
  font-size: 12px;
}

html[data-jn-theme] .jn-keys[hidden] {
  display: none;
}

html[data-jn-theme] .jn-keys-title {
  padding: 2px 4px;
  color: var(--dsw-alias-label-tertiary);
  font-size: 11px;
}

html[data-jn-theme] .jn-keys-row {
  padding: 4px 6px;
  border: none;
  border-radius: 8px;
  background: transparent;
  color: var(--dsw-alias-label-primary);
  font: inherit;
  text-align: left;
  cursor: pointer;
}

html[data-jn-theme] .jn-keys-row:hover {
  background: var(--dsw-alias-interactive-bg-hover);
}

html[data-jn-theme] .jn-keys-row[data-on] {
  color: var(--dsw-alias-state-business-primary);
}

html[data-jn-theme] .jn-keys-row[data-state="fail"] {
  color: var(--dsw-alias-state-error-primary, #d33);
}

html[data-jn-theme] .jn-keys-form {
  display: flex;
  gap: 4px;
  align-items: center;
  margin-top: 4px;
  padding-top: 6px;
  border-top: 1px solid var(--dsw-alias-border-l2);
}

html[data-jn-theme] .jn-keys-input {
  min-width: 0;
  flex: 1;
  padding: 3px 6px;
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: 7px;
  background: var(--dsw-alias-bg-l1);
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 11px;
}

html[data-jn-theme] .jn-keys-secret {
  flex: 1.4;
}

html[data-jn-theme] .jn-keys-save {
  padding: 3px 8px;
  border: 1px solid var(--dsw-alias-state-business-primary);
  border-radius: 7px;
  background: transparent;
  color: var(--dsw-alias-state-business-primary);
  font: inherit;
  font-size: 11px;
  cursor: pointer;
}

/* ── the one-shot question panel ───────────────────────────────────────── */
html[data-jn-theme] .jn-ask {
  pointer-events: auto;
  display: flex;
  flex-direction: column;
  gap: 6px;
  box-sizing: border-box;
  width: 248px;
  margin-top: -4px;
  padding: 8px;
  border-radius: 16px;
  font-size: 12px;
  line-height: 17px;
}

html[data-jn-theme] .jn-ask[hidden] {
  display: none;
}

html[data-jn-theme] .jn-ask-form {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

html[data-jn-theme] .jn-ask-input {
  box-sizing: border-box;
  width: 100%;
  resize: vertical;
  padding: 5px 7px;
  border: 1px solid var(--jn-glass-edge, var(--dsw-alias-border-l2));
  border-radius: 10px;
  background: color-mix(in srgb, var(--dsw-alias-bg-base) 35%, transparent);
  color: var(--dsw-alias-label-primary);
  font: inherit;
}

html[data-jn-theme] .jn-ask-input:focus {
  outline: none;
  border-color: var(--dsw-alias-state-business-primary);
}

html[data-jn-theme] .jn-ask-send {
  align-self: flex-end;
  padding: 3px 12px;
  border: 1px solid var(--dsw-alias-state-business-primary);
  border-radius: 8px;
  background: transparent;
  color: var(--dsw-alias-state-business-primary);
  font: inherit;
  cursor: pointer;
}

html[data-jn-theme] .jn-ask-send[disabled] {
  opacity: 0.5;
  cursor: default;
}

html[data-jn-theme] .jn-ask-question {
  color: var(--dsw-alias-label-tertiary);
  font-size: 11px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

html[data-jn-theme] .jn-ask-answer {
  max-height: 180px;
  overflow: auto;
  padding: 6px 7px;
  border-radius: 8px;
  background: var(--dsw-alias-bg-l1);
  color: var(--dsw-alias-label-primary);
  white-space: pre-wrap;
  word-break: break-word;
}

html[data-jn-theme] .jn-ask-answer[data-state="failed"] {
  color: var(--dsw-alias-state-error-primary, #d33);
}

html[data-jn-theme] .jn-ask-answer[data-state="pending"] {
  color: var(--dsw-alias-label-tertiary);
}

/* ── the floating mascot ─────────────────────────────────────────────────
   A widget pinned to the lower-left of the window: a speech bubble above the
   chibi. It floats, but it is inert — no pointer events anywhere in it — so it
   can sit over the frame without ever eating a click meant for the app.
   The bubble carries the account's remaining balance. */
html[data-jn-theme] .jn-float {
  /* Positioned by script: the widget is draggable and its spot is remembered,
     so no CSS anchor is allowed to fight the stored coordinates. */
  position: fixed;
  left: 296px;
  top: 150px;
  z-index: 40;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 8px;
  pointer-events: none;
  user-select: none;
}

html[data-jn-theme] .jn-float-art {
  width: 112px;
  height: 112px;
  border-radius: 18px;
  object-fit: cover;
  /* Only the chibi is interactive: it is the drag handle. The bubble stays
     inert so it can never swallow a click meant for the app underneath. */
  pointer-events: auto;
  cursor: grab;
  touch-action: none;
  box-shadow:
    0 0 0 1px var(--dsw-alias-border-l2),
    0 12px 28px -10px #00000045;
}

html[data-jn-theme] .jn-float-art:active,
html[data-jn-theme] .jn-float-art.jn-dragging {
  cursor: grabbing;
}

html[data-jn-theme] .jn-bubble {
  position: relative;
  box-sizing: border-box;
  width: 112px;
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 7px 9px;
  border-radius: 14px;
  color: var(--dsw-alias-label-primary);
  font-size: 12px;
  line-height: 17px;
}

html[data-jn-theme] .jn-bubble-row {
  display: flex;
  align-items: baseline;
  gap: 6px;
  min-width: 0;
}

html[data-jn-theme] .jn-bubble-balance {
  font-size: 12px;
  font-weight: 500;
}

html[data-jn-theme] .jn-bubble-value {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}

html[data-jn-theme] .jn-bubble-cost {
  color: var(--dsw-alias-label-secondary);
  font-size: 11px;
}

/* The tail points down at the chibi, so the bubble reads as speech. */
html[data-jn-theme] .jn-bubble::after {
  content: '';
  position: absolute;
  left: 16px;
  bottom: -5px;
  width: 8px;
  height: 8px;
  background: inherit;
  border-right: 1px solid var(--jn-glass-edge, var(--dsw-alias-border-l2));
  border-bottom: 1px solid var(--jn-glass-edge, var(--dsw-alias-border-l2));
  border-bottom-right-radius: 2px;
  transform: rotate(45deg);
}

/* Selecting text leaves a petal-pink wash rather than the system blue. */
html[data-jn-theme] ::selection {
  background: color-mix(in srgb, #EF6A96 26%, transparent);
}

/* ── the folder icon ─────────────────────────────────────────────────────
   Every folder the product draws — a workspace in the sidebar, the workspace
   chip over the hero, a directory in the Files tree, the Files tab, and the
   Files entry on the right column's start page — becomes her peeking out of
   one. The originals are stroked or filled glyphs whose paint comes from
   currentColor or explicit fills, so the drawing inside each host is blanked
   by making that paint transparent and the host paints the artwork instead.

   Hosts are matched on the CSS-module class *stem* (_folder, which survives
   the per-build hash and any trailing module-local suffix) or on a stable data
   attribute, never on a whole hashed class name. */
html[data-jn-theme] [class*="projectRow"] [class*="_folder"],
html[data-jn-theme] svg[class*="_folder"],
html[data-jn-theme] [data-files-entry="directory"] > button > svg,
html[data-jn-theme] [data-sidebar-right-guide-entry="files"] svg {
  --jn-folder-art: var(--jn-folder);
  background-image: var(--jn-folder-art);
  background-position: center;
  background-repeat: no-repeat;
  background-size: contain;
}

/* The artwork's outline is near-black, which is what makes it read as a
   sticker on a light canvas and what erases it on a dark one. The night
   palette gets a copy whose outline was pushed to a mid rose: still darker
   than the fill, so the folder's own lines survive, and clearly lighter than
   the canvas it sits on. */
html[data-jn-theme] body[data-ds-dark-theme] [class*="projectRow"] [class*="_folder"],
html[data-jn-theme] body[data-ds-dark-theme] svg[class*="_folder"],
html[data-jn-theme] body[data-ds-dark-theme] [data-files-entry="directory"] > button > svg,
html[data-jn-theme] body[data-ds-dark-theme] [data-sidebar-right-guide-entry="files"] svg {
  --jn-folder-art: var(--jn-folder-dark);
}

html[data-jn-theme] [class*="projectRow"] [class*="_folder"] *,
html[data-jn-theme] svg[class*="_folder"] *,
html[data-jn-theme] [data-files-entry="directory"] > button > svg *,
html[data-jn-theme] [data-sidebar-right-guide-entry="files"] svg * {
  fill: transparent;
  stroke: transparent;
}

/* The app tells the open workspace apart by tinting its folder. One artwork
   has no tint to change, so the idle row is dimmed instead and the active one
   keeps full strength. On the night canvas a filled glyph goes muddy long
   before a stroked one does, so it keeps more of its strength there. */
html[data-jn-theme] [class*="projectRow"] [class$="_folder"] {
  opacity: 0.62;
}

html[data-jn-theme] body[data-ds-dark-theme] [class*="projectRow"] [class$="_folder"] {
  opacity: 0.8;
}
`;
    //#endregion

    //#region components
    /**
     * The character's head, sized by whichever host surface asked for it.
     * @param props - host-supplied presentation, including an optional class.
     * @returns the framed avatar.
     */
    function JuneNineFace({ size, className }) {
      const px = typeof size === 'number' ? size : 24;
      return h('img', {
        className: className === undefined ? 'jn-face' : 'jn-face ' + className,
        src: AVATAR_URI,
        alt: '',
        width: px,
        height: px,
        draggable: false,
        'aria-hidden': 'true',
        style: { width: px, height: px },
      });
    }
    //#endregion

    //#region settings panel
    /**
     * Copy for the panel, picked from the document language. Deliberately local
     * rather than routed through the Client locale service: a theme that fails to
     * register a dictionary would take the whole panel down with it, and this
     * block only ever shows four labels.
     */
    const COPY = {
      zh: {
        title: '主题画布',
        enabled: '显示背景图',
        opacity: '浅色可见度',
        opacityDark: '深色可见度',
        focusX: '取景位置',
        fit: '显示方式',
        fitFill: '铺满',
        fitCorner: '右下角',
        cornerWidth: '角落宽度',
        glass: '玻璃浓度',
        costCurrency: '费用币种',
        currencyAuto: '自动',
        reset: '恢复默认',
        archiveTitle: '已归档会话',
        archiveEmpty: '没有已归档的会话。',
        archiveMore: '还有',
        archiveDelete: '删除已归档会话',
        archiveConfirm: '确认删除',
        archiveCancel: '取消',
        archiveDone: '已删除',
        archiveSkipped: '跳过',
        archiveFailed: '删除失败',
        archiveUnavailable: '读不到会话注册表。',
        archiveHint: '删除会把会话目录移到 ~/.dsh/sessions-trash/，可以手动恢复。',
        balance: '余额',
        sessionCost: '本会话',
        askTitle: '临时问答',
        askPlaceholder: '问点什么…（回车发送，Shift+回车换行）',
        askSend: '发送',
        askHint: '单次问答：不带历史，也不进会话上下文',
        askFailed: '没答上来',
        fishTitle: '大肥鱼',
        fishHint: '蓝色大肥鱼在这儿。它不干活，就陪你聊两句，而且记得你。',
        fishPlaceholder: '跟鱼说点什么…（回车发送）',
        fishFailed: '鱼没听见',
        signedOut: '未登录',
        apiKeys: '切换 API key',
        keyLabel: '备注',
        keySave: '保存',
        switchedTo: '已切换到',
      },
      en: {
        title: 'Theme canvas',
        enabled: 'Show artwork',
        opacity: 'Visibility, light',
        opacityDark: 'Visibility, dark',
        focusX: 'Framing',
        fit: 'Layout',
        fitFill: 'Fill',
        fitCorner: 'Corner',
        cornerWidth: 'Corner width',
        glass: 'Glass density',
        costCurrency: 'Cost currency',
        currencyAuto: 'Auto',
        reset: 'Reset',
        archiveTitle: 'Archived sessions',
        archiveEmpty: 'No archived sessions.',
        archiveMore: 'and',
        archiveDelete: 'Delete archived sessions',
        archiveConfirm: 'Confirm delete',
        archiveCancel: 'Cancel',
        archiveDone: 'Deleted',
        archiveSkipped: 'skipped',
        archiveFailed: 'Delete failed',
        archiveUnavailable: 'Cannot read the session registry.',
        archiveHint: 'Deleting moves the session folders to ~/.dsh/sessions-trash/ so they can be restored by hand.',
        balance: 'Balance',
        sessionCost: 'Session',
        askTitle: 'Quick question',
        askPlaceholder: 'Ask anything… (Enter sends, Shift+Enter breaks a line)',
        askSend: 'Send',
        askHint: 'One-shot: no history, never enters the session context',
        askFailed: 'No answer',
        fishTitle: 'Big Blue Fish',
        fishHint: 'The big blue fish is here. It does not do work — it chats, and it remembers you.',
        fishPlaceholder: 'Say something to the fish… (Enter sends)',
        fishFailed: 'The fish did not hear',
        signedOut: 'Signed out',
        apiKeys: 'Switch API key',
        keyLabel: 'Label',
        keySave: 'Save',
        switchedTo: 'Switched to',
      },
    };

    /** Whether the surrounding interface is Chinese. */
    function prefersChinese() {
      const lang = document.documentElement.lang || navigator.language || 'zh';
      return String(lang).toLowerCase().indexOf('zh') === 0;
    }

    /** Stylesheet for the panel, mounted with it so unmounting removes it. */
    const PANEL_CSS = `
.jn-theme {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 2px 0 4px;
  font-size: 13px;
  line-height: 20px;
  color: var(--dsw-alias-label-secondary);
}
.jn-art {
  /* The whole illustration, not a strip of it: a square box over a square
     source, so nothing is cropped away — which is what 「显示不全」 was about. */
  display: block;
  width: 260px;
  height: 260px;
  max-width: 100%;
  margin: 0 auto 2px;
  border-radius: 16px;
  object-fit: cover;
  box-shadow:
    0 0 0 1px var(--dsw-alias-border-l2),
    0 6px 18px -8px #0000002e;
}
.jn-title {
  font-weight: 500;
  color: var(--dsw-alias-label-primary);
}
.jn-row {
  display: grid;
  grid-template-columns: 104px minmax(0, 1fr) 44px;
  align-items: center;
  gap: 10px;
}
.jn-check {
  grid-template-columns: auto minmax(0, 1fr);
  justify-content: start;
}
.jn-check input {
  accent-color: var(--dsw-alias-state-business-primary);
}
.jn-range {
  width: 100%;
  height: 14px;
  margin: 0;
  -webkit-appearance: none;
  appearance: none;
  background: transparent;
  cursor: pointer;
}
.jn-range::-webkit-slider-runnable-track {
  height: 4px;
  border-radius: 999px;
  background: var(--dsw-alias-border-l2);
}
.jn-range::-webkit-slider-thumb {
  -webkit-appearance: none;
  width: 14px;
  height: 14px;
  margin-top: -5px;
  border-radius: 50%;
  background: var(--dsw-alias-state-business-primary);
  box-shadow: 0 1px 3px #00000026;
}
.jn-range::-moz-range-track {
  height: 4px;
  border-radius: 999px;
  background: var(--dsw-alias-border-l2);
}
.jn-range::-moz-range-thumb {
  width: 14px;
  height: 14px;
  border: none;
  border-radius: 50%;
  background: var(--dsw-alias-state-business-primary);
}
.jn-value {
  text-align: right;
  font-variant-numeric: tabular-nums;
  color: var(--dsw-alias-label-tertiary);
}
.jn-seg {
  display: flex;
  gap: 6px;
  grid-column: 2 / -1;
}
.jn-seg button,
.jn-reset {
  padding: 3px 10px;
  border: 1px solid var(--dsw-alias-border-l3);
  border-radius: var(--dsw-radius-sm, 8px);
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  font: inherit;
  cursor: pointer;
}
.jn-seg button[data-on] {
  border-color: var(--dsw-alias-state-business-primary);
  color: var(--dsw-alias-state-business-primary);
  background: var(--dsw-alias-interactive-bg-hover-accent);
}
.jn-reset {
  align-self: flex-start;
}
.jn-reset:hover,
.jn-seg button:hover {
  background: var(--dsw-alias-interactive-bg-hover);
}
`;

    /**
     * One labelled slider row.
     * @param props - `t`, current config, the key it edits, its bounds, and the
     * value suffix.
     * @returns the row.
     */
    function NumberRow({ t, label, value, min, max, suffix, onChange }) {
      return h('div', { className: 'jn-row' },
        h('span', { className: 'jn-label' }, t),
        h('input', {
          className: 'jn-range',
          type: 'range',
          min,
          max,
          step: 1,
          value,
          'aria-label': t,
          onChange: (event) => onChange(Number.parseInt(event.target.value, 10)),
        }),
        h('span', { className: 'jn-value' }, String(value) + suffix),
      );
    }

    /** Human-readable size for the archive list. */
    function shortBytes(bytes) {
      if (bytes >= 1e9) return (bytes / 1e9).toFixed(1) + ' GB';
      if (bytes >= 1e6) return (bytes / 1e6).toFixed(1) + ' MB';
      if (bytes >= 1e3) return (bytes / 1e3).toFixed(1) + ' KB';
      return bytes + ' B';
    }

    /**
     * Archived-session housekeeping.
     *
     * The list is read from the Host (it owns the registry and the session
     * directories). Deleting needs two clicks on purpose: the first arms, the
     * second confirms — this is the one destructive control in the bundle.
     * @param props - `t` from the panel.
     * @returns the section.
     */
    function ArchiveSection({ t }) {
      const [state, setState] = React.useState({ loading: true, count: 0, totalBytes: 0, sessions: [] });
      const [armed, setArmed] = React.useState(false);
      const [busy, setBusy] = React.useState(false);
      const [note, setNote] = React.useState(null);

      const load = () => {
        fetch('/june-nine/archived', { cache: 'no-store' })
          .then((response) => (response.ok ? response.json() : null))
          .then((body) => {
            setState(body === null ? { loading: false, count: 0, totalBytes: 0, sessions: [], failed: true } : { loading: false, ...body });
          })
          .catch(() => setState({ loading: false, count: 0, totalBytes: 0, sessions: [], failed: true }));
      };

      React.useEffect(() => {
        load();
      }, []);

      const remove = async () => {
        setBusy(true);
        setNote(null);
        try {
          const response = await fetch('/june-nine/archived/delete', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ ids: state.sessions.map((session) => session.id) }),
          });
          const body = await response.json();
          const moved = Array.isArray(body?.deleted) ? body.deleted.length : 0;
          const skipped = Array.isArray(body?.skipped) ? body.skipped.length : 0;
          setNote(body?.ok === true ? t('archiveDone') + ' ' + moved + (skipped > 0 ? ' · ' + t('archiveSkipped') + ' ' + skipped : '') : t('archiveFailed') + ' (' + String(body?.error ?? response.status) + ')');
        } catch {
          setNote(t('archiveFailed') + ' (unreachable)');
        } finally {
          setBusy(false);
          setArmed(false);
          load();
        }
      };

      const preview = state.sessions.slice(0, 4);
      return h('div', { className: 'jn-archive' },
        h('div', { className: 'jn-archive-head' },
          h('span', { className: 'jn-title' }, t('archiveTitle')),
          h('span', { className: 'jn-archive-meta' },
            state.loading ? '…' : state.count + ' · ' + shortBytes(state.totalBytes)),
        ),
        state.failed === true
          ? h('div', { className: 'jn-archive-note' }, t('archiveUnavailable'))
          : state.count === 0
            ? h('div', { className: 'jn-archive-note' }, t('archiveEmpty'))
            : h('div', { className: 'jn-archive-list' },
              ...preview.map((session) =>
                h('div', { className: 'jn-archive-item', key: session.id },
                  h('span', { className: 'jn-archive-name' }, session.workspace ?? session.id),
                  h('span', { className: 'jn-archive-meta' }, shortBytes(session.bytes)),
                )),
              state.count > preview.length
                ? h('div', { className: 'jn-archive-note' }, t('archiveMore') + ' ' + (state.count - preview.length))
                : null,
            ),
        state.count > 0
          ? armed
            ? h('div', { className: 'jn-archive-actions' },
              h('button', {
                type: 'button',
                className: 'jn-archive-danger',
                disabled: busy,
                onClick: remove,
              }, busy ? '…' : t('archiveConfirm') + ' ' + state.count),
              h('button', {
                type: 'button',
                className: 'jn-archive-cancel',
                disabled: busy,
                onClick: () => setArmed(false),
              }, t('archiveCancel')),
            )
            : h('button', {
              type: 'button',
              className: 'jn-archive-delete',
              onClick: () => setArmed(true),
            }, t('archiveDelete'))
          : null,
        h('div', { className: 'jn-archive-note' }, t('archiveHint')),
        note === null ? null : h('div', { className: 'jn-archive-note' }, note),
      );
    }

    /**
     * The canvas controls, rendered into the General settings section.
     * @returns the panel.
     */
    function JuneNinePanel() {
      const [config, setConfig] = React.useState(readCanvas);
      const dict = prefersChinese() ? COPY.zh : COPY.en;
      const t = (key) => dict[key] || key;

      /** Adopt a change: state, storage and the document all move together. */
      const update = (patch) => {
        const next = { ...config, ...patch };
        setConfig(next);
        writeCanvas(next);
        applyCanvas(next);
        publishCanvas(next);
      };

      return h('div', { className: 'jn-theme' },
        h('style', null, PANEL_CSS),
        h('span', { className: 'jn-title' }, t('title')),
        /* The illustration belongs to this section, so it sits under its own
           heading rather than above it — otherwise it reads as part of the row
           before it. */
        h('img', { className: 'jn-art', src: PANEL_ART_URI, alt: '', draggable: false }),
        h('label', { className: 'jn-row jn-check' },
          h('input', {
            type: 'checkbox',
            checked: config.enabled,
            onChange: (event) => update({ enabled: event.target.checked }),
          }),
          h('span', null, t('enabled')),
        ),
        h(NumberRow, {
          t: t('opacity'),
          value: config.opacity,
          min: 0,
          max: 100,
          suffix: '%',
          onChange: (value) => update({ opacity: value }),
        }),
        h(NumberRow, {
          t: t('opacityDark'),
          value: config.opacityDark,
          min: 0,
          max: 100,
          suffix: '%',
          onChange: (value) => update({ opacityDark: value }),
        }),
        h(NumberRow, {
          t: t('focusX'),
          value: config.focusX,
          min: 0,
          max: 100,
          suffix: '%',
          onChange: (value) => update({ focusX: value }),
        }),
        h('div', { className: 'jn-row' },
          h('span', { className: 'jn-label' }, t('fit')),
          h('div', { className: 'jn-seg' },
            h('button', {
              type: 'button',
              'data-on': config.fit === 'fill' ? '' : undefined,
              onClick: () => update({ fit: 'fill' }),
            }, t('fitFill')),
            h('button', {
              type: 'button',
              'data-on': config.fit === 'corner' ? '' : undefined,
              onClick: () => update({ fit: 'corner' }),
            }, t('fitCorner')),
          ),
        ),
        h(NumberRow, {
          t: t('glass'),
          value: config.glass,
          min: 0,
          max: 100,
          suffix: '%',
          onChange: (value) => update({ glass: value }),
        }),
        h('div', { className: 'jn-row' },
          h('span', { className: 'jn-label' }, t('costCurrency')),
          h('div', { className: 'jn-seg' },
            ...[['auto', t('currencyAuto')], ['cny', '\u00a5'], ['usd', '$']].map(([value, label]) =>
              h('button', {
                type: 'button',
                key: value,
                'data-on': config.costCurrency === value ? '' : undefined,
                onClick: () => update({ costCurrency: value }),
              }, label)),
          ),
        ),
        config.fit === 'corner'
          ? h(NumberRow, {
            t: t('cornerWidth'),
            value: config.cornerWidth,
            min: 20,
            max: 100,
            suffix: '%',
            onChange: (value) => update({ cornerWidth: value }),
          })
          : null,
        h('button', {
          className: 'jn-reset',
          type: 'button',
          onClick: () => {
            const next = { ...CANVAS_DEFAULTS };
            setConfig(next);
            writeCanvas(next);
            applyCanvas(next);
            publishCanvas(next);
          },
        }, t('reset')),
        h(ArchiveSection, { t }),
      );
    }
    //#endregion

    //#region cost entry
    /**
     * The session's cost estimate, shared between the slot that can read the
     * projection and the floating widget that draws it.
     *
     * The dock is the only place with `useProjection`, and it renders nothing
     * visible here: it publishes, and the bubble subscribes. Keeping the reader
     * and the painter apart is what lets the number live on the widget while the
     * data still follows the open session.
     */
    const costState = { text: null, short: null, detail: '', busy: false, listeners: new Set() };

    /**
     * Publish a new estimate to whatever is drawing it.
     * @param next - `{ text, detail }`, or null to clear.
     */
    function publishCost(next) {
      costState.text = next?.text ?? null;
      costState.short = next?.short ?? null;
      costState.detail = next?.detail ?? '';
      for (const listener of [...costState.listeners]) listener(costState);
    }

    /** Cached USD→CNY rate; the cost range is shown in yuan when one is known. */
    const RATE_STORAGE_KEY = 'june-nine:rate';
    const RATE_TTL_MS = 12 * 60 * 60 * 1000;
    const RATE_ENDPOINT = 'https://open.er-api.com/v6/latest/USD';

    /** Read the stored rate, if it is still shaped like a rate. */
    function readCachedRate() {
      try {
        const raw = window.localStorage.getItem(RATE_STORAGE_KEY);
        if (raw === null) return null;
        const parsed = JSON.parse(raw);
        if (Number.isFinite(parsed?.usdToCny) && parsed.usdToCny > 0 && Number.isFinite(parsed?.at)) {
          return { usdToCny: parsed.usdToCny, at: parsed.at };
        }
      } catch {
        /* Fall through. */
      }
      return null;
    }

    /** Store a rate for the next twelve hours. */
    function writeCachedRate(rate) {
      try {
        window.localStorage.setItem(RATE_STORAGE_KEY, JSON.stringify(rate));
      } catch {
        /* Storage unavailable: the rate still applies to this page. */
      }
    }

    /**
     * The current USD→CNY rate, from cache while fresh.
     * @returns `{ usdToCny, at }`, or the last cached one, or null when neither exists.
     */
    async function refreshRate() {
      const cached = readCachedRate();
      if (cached !== null && Date.now() - cached.at < RATE_TTL_MS) return cached;
      try {
        const response = await fetch(RATE_ENDPOINT, { cache: 'no-store' });
        if (!response.ok) return cached;
        const body = await response.json();
        const value = Number(body?.rates?.CNY);
        if (!Number.isFinite(value) || value <= 0) return cached;
        const next = { usdToCny: value, at: Date.now() };
        writeCachedRate(next);
        return next;
      } catch {
        /* Offline: the cached rate, however old, beats no number at all. */
        return cached;
      }
    }

    /**
     * Publish whether a turn is in flight, so the widget can breathe.
     * @param busy - true while the session is running.
     */
    function publishBusy(busy) {
      if (costState.busy === busy) return;
      costState.busy = busy;
      for (const listener of [...costState.listeners]) listener(costState);
    }

    /** Money with enough decimals to stay honest below ten cents. */
    function money(value) {
      return '$' + value.toFixed(value < 0.1 ? 3 : 2);
    }

    /**
     * Session-scoped reader. Renders nothing; publishes the estimate.
     * @returns null.
     */
    function JuneNineCost({ useProjection, useSession, sessionId, useSessionStatus }) {
      const usage = useProjection('tokenUsage');
      const model = (() => {
        try {
          return useSession((snapshot) => snapshot?.view?.model ?? snapshot?.model) ?? DEFAULT_MODEL;
        } catch {
          return DEFAULT_MODEL;
        }
      })();
      const estimate = estimateCost(usage, model, Date.now());
      /* A turn is in flight exactly while the newest message node has no outcome
         yet — that is the same test the transcript uses to show 「正在运行」. The
         composer phase turned out to be the input mode (`plain`), and the status
         map reported `running` for sessions that were plainly idle, so neither
         is trusted here. */
      const chat = (() => {
        try {
          return useChat((state) => state);
        } catch {
          return undefined;
        }
      })();
      /* One turn in flight is exactly what the session status reports, and it is
         the same flag the sidebar row and the composer's stop button read. The
         earlier attempt used the newest transcript node's missing `outcome`,
         which never fired: `chat.nodes` is a collection keyed internally, not a
         map over `chat.order`. */
      const statusRunning = (() => {
        try {
          return useSessionStatus((map) => (sessionId === undefined ? undefined : map.get(sessionId)?.running)) === true;
        } catch {
          return false;
        }
      })();
      const busy = statusRunning;
      React.useEffect(() => {
        publishBusy(busy);
      }, [busy]);
      const [canvas, setCanvas] = React.useState(readCanvas);
      React.useEffect(() => {
        canvasListeners.add(setCanvas);
        return () => canvasListeners.delete(setCanvas);
      }, []);

      const [rate, setRate] = React.useState(readCachedRate);
      React.useEffect(() => {
        let alive = true;
        refreshRate().then((next) => {
          if (alive && next !== null) setRate(next);
        });
        return () => {
          alive = false;
        };
      }, []);

      React.useEffect(() => {
        if (estimate === null) {
          publishCost(null);
          return;
        }
        /* Yuan when a rate is known, dollars otherwise: the published prices are
           USD, so the converted figure always carries the rate it used. */
        /* `auto` means yuan whenever a rate is known; the explicit choices pin it.
           A pinned yuan with no rate still falls back to dollars rather than
           inventing a conversion. */
        const wantCny = canvas.costCurrency !== 'usd';
        const converted = rate === null || !wantCny
          ? null
          : (usd) => '\u00a5' + (usd * rate.usdToCny).toFixed(2);
        const show = (usd) => (converted === null ? money(usd) : converted(usd));
        const low = show(estimate.offPeak);
        const high = show(estimate.peak);
        publishCost({
          text: low + '\u2013' + high,
          /* The bubble is as wide as the chibi, so the range drops the repeated
             symbol: ≈¥8.08–16.16 instead of ≈¥8.08–¥16.16. */
          short: '\u2248' + low + '\u2013' + high.replace(/^[\u00a5$]/, ''),
          detail: [
            '未命中输入 ' + shortTokens(estimate.miss),
            '缓存命中 ' + shortTokens(estimate.hit),
            '输出 ' + shortTokens(estimate.output),
            estimate.model,
            '谷价 ' + show(estimate.offPeak) + ' / 峰价 ' + show(estimate.peak),
            '当前' + (estimate.peakNow ? '峰时' : '谷时'),
            rate === null
              ? '按官方价目估算（USD）'
              : '按官方价目估算 · 汇率 ' + rate.usdToCny.toFixed(4) +
                '（' + Math.round((Date.now() - rate.at) / 3600000) + ' 小时前）',
          ].join(' · '),
        });
      }, [estimate === null ? null : [estimate.miss, estimate.hit, estimate.output, estimate.model].join(','), rate, canvas.costCurrency]);
      return null;
    }
    //#endregion

    //#region the fish
    /**
     * The big blue fish: a companion chat that is deliberately outside every
     * session. It has no tools, no transcript in the sidebar, and its memory
     * lives in a Host-side file — the page only ever sends one message.
     */
    function createFishWindow() {
      const dict = prefersChinese() ? COPY.zh : COPY.en;
      const panel = document.createElement('div');
      panel.className = 'jn-fish';
      panel.hidden = true;

      const log = document.createElement('div');
      log.className = 'jn-fish-log';
      const hint = document.createElement('div');
      hint.className = 'jn-fish-hint';
      hint.textContent = dict.fishHint;
      log.append(hint);

      const form = document.createElement('div');
      form.className = 'jn-fish-form';
      const input = document.createElement('textarea');
      input.className = 'jn-ask-input';
      input.rows = 2;
      input.placeholder = dict.fishPlaceholder;
      input.setAttribute('aria-label', dict.fishTitle);
      const send = document.createElement('button');
      send.type = 'button';
      send.className = 'jn-ask-send';
      send.textContent = dict.askSend;
      form.append(input, send);
      panel.append(log, form);

      /** Append one bubble to the transcript. */
      const say = (role, text) => {
        const line = document.createElement('div');
        line.className = 'jn-fish-line';
        line.dataset.role = role;
        line.textContent = text;
        log.append(line);
        log.scrollTop = log.scrollHeight;
        return line;
      };

      const submit = async () => {
        const text = input.value.trim();
        if (text === '' || send.disabled) return;
        hint.remove();
        input.value = '';
        say('user', text);
        const pending = say('fish', '…');
        pending.dataset.state = 'pending';
        send.disabled = true;
        try {
          const response = await fetch('/june-nine/fish', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ message: text }),
          });
          const body = await response.json();
          if (body?.ok === true) {
            pending.textContent = body.reply;
            delete pending.dataset.state;
          } else {
            pending.dataset.state = 'failed';
            pending.textContent = dict.fishFailed + ' (' + String(body?.error ?? response.status) + ')';
          }
        } catch {
          pending.dataset.state = 'failed';
          pending.textContent = dict.fishFailed + ' (unreachable)';
        } finally {
          send.disabled = false;
          log.scrollTop = log.scrollHeight;
        }
      };

      send.addEventListener('click', submit);
      input.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' && !event.shiftKey) {
          event.preventDefault();
          submit();
        }
      });

      return { panel, show: () => { panel.hidden = false; input.focus(); }, hide: () => { panel.hidden = true; } };
    }

    /**
     * Pin the fish button to the top-left of the chat canvas and own its window.
     * @param ctx - this plugin's client context.
     * @returns a disposer.
     */
    function installFish(ctx) {
      return ctx.effect(() => {
        const dict = prefersChinese() ? COPY.zh : COPY.en;
        const fish = createFishWindow();

        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'jn-fish-toggle';
        button.title = dict.fishTitle;
        button.setAttribute('aria-label', dict.fishTitle);
        button.textContent = '\ud83d\udc1f';
        button.addEventListener('click', () => {
          if (fish.panel.hidden) fish.show();
          else fish.hide();
        });

        document.body.append(button, fish.panel);

        /** Keep the button at the canvas's top-left corner. */
        const sync = () => {
          const column = document.querySelector('#root [class*="centerCol"]');
          const left = column === null ? 296 : column.getBoundingClientRect().left;
          button.style.left = Math.round(left) + 6 + 'px';
          fish.panel.style.left = Math.round(left) + 6 + 'px';
        };
        sync();
        window.addEventListener('resize', sync);

        return () => {
          window.removeEventListener('resize', sync);
          button.remove();
          fish.panel.remove();
        };
      }, 'june-nine: fish window');
    }
    //#endregion

    //#region install

    /**
     * Mount the theme into its stylesheet for exactly the plugin lifetime.
     * @param ctx - this plugin's client context.
     * @returns the style element's disposer.
     */
    function installStyles(ctx) {
      return ctx.effect(() => {
        const tag = document.createElement('style');
        tag.dataset.plugin = SOURCE;
        tag.dataset.pluginCss = SOURCE + '/june-nine.css';
        tag.textContent = CSS;
        document.head.appendChild(tag);
        return () => {
          tag.remove();
        };
      }, 'june-nine: theme stylesheet');
    }

    /**
     * Swap the shell's favicon for the character and restore it on unmount.
     * The built-in links carry `media` queries, so they are muted rather than
     * removed and their original attribute is put back verbatim.
     * @returns the restore function.
     */
    function installFavicon() {
      const owned = Array.prototype.slice.call(
        document.head.querySelectorAll('link[rel~="icon"]'),
      );
      const prior = owned.map((link) => link.getAttribute('media'));
      for (let i = 0; i < owned.length; i += 1) owned[i].setAttribute('media', 'not all');
      const mine = document.createElement('link');
      mine.rel = 'icon';
      mine.type = 'image/png';
      mine.href = FAVICON_URI;
      document.head.appendChild(mine);
      return () => {
        mine.remove();
        for (let i = 0; i < owned.length; i += 1) {
          if (prior[i] === null) owned[i].removeAttribute('media');
          else owned[i].setAttribute('media', prior[i]);
        }
      };
    }

    /**
     * Read the account's remaining balance, formatted for the bubble.
     *
     * Goes through the same remote the account settings page uses. Every step is
     * treated as optional: a plugin running while signed out, or on a build where
     * the account namespace is absent, must render a dash rather than throw.
     * @param ctx - this plugin's client context.
     * @returns formatted balance text, or null when it cannot be read.
     */
    async function readBalance(ctx, fresh = false) {
      /* Preferred path: the Host holds the API key and answers over a loopback
         route, so the page never sees the credential. */
      try {
        const response = await fetch(
          '/june-nine/balance' + (fresh ? '?fresh=1' : ''),
          { cache: 'no-store' },
        );
        if (response.ok) {
          const body = await response.json();
          if (typeof body?.text === 'string' && body.text !== '') {
            return { text: body.text, state: 'ready' };
          }
          /* `no-key` means there is nothing to read this way; anything else is a
             real answer (unreachable, http-401, ...) worth reporting as-is. */
          if (body?.state !== 'no-key') return { text: null, state: String(body?.state ?? 'unknown') };
        }
      } catch {
        /* Host half without the route: fall through to the account remote. */
      }

      /* Fallback: a signed-in platform account, read through the same remote the
         account settings page uses. */
      const account = ctx.remote?.account;
      if (typeof account?.getBalance !== 'function') return { text: null, state: 'no-service' };
      const snapshot = ctx.locale?.getSnapshot?.();
      /* Exactly one argument: the generated client throws when arity differs.
         `version` only fills the x-client-version header, so the literal the
         account settings page hardcodes is the honest value here too. */
      const result = await account.getBalance({
        version: '0.2.0-rc.2',
        locale: snapshot?.active ?? 'zh-CN',
        timezoneOffsetSeconds: -(new Date()).getTimezoneOffset() * 60,
      });
      if (result?.ok !== true) return { text: null, state: 'refused' };
      const detail = result.value;
      /* Signed out is ok:true with null; a platform failure is { status: 'failed' }.
         Neither is a zero balance, so neither may render as one. */
      if (detail === null) return { text: null, state: 'signed-out' };
      if (detail?.status !== 'ready') return { text: null, state: 'failed' };
      const wallets = Array.isArray(detail.value) ? detail.value : [];
      const wallet = wallets.find((item) => item?.currency === 'CNY') ?? wallets[0];
      if (wallet === undefined) return { text: null, state: 'empty' };
      return { text: formatBalance(wallet), state: 'ready' };
    }

    /**
     * Format one wallet the way the account settings page does: two decimals,
     * a floor rather than a round, and a marker for crumbs below one cent.
     * @param wallet - `{ currency, balance }` with a decimal string balance.
     * @returns display text, or null when the amount is unreadable.
     */
    function formatBalance(wallet) {
      const symbol = wallet.currency === 'CNY' ? '\u00a5' : '$';
      const amount = Number.parseFloat(String(wallet.balance));
      if (!Number.isFinite(amount)) return null;
      if (amount === 0) return symbol + '0.00';
      if (amount < 0) return '-' + symbol + (amount > -0.01 ? '0.01' : Math.abs(amount).toFixed(2));
      if (amount < 0.01) return '<' + symbol + '0.01';
      return symbol + (Math.floor(amount * 100) / 100).toFixed(2);
    }

    /**
     * Build the one-shot question panel.
     *
     * No transcript is stored and no history is sent: each question is its own
     * request, which is what keeps it out of the session's context. The panel
     * shows the last exchange only, and forgets it when closed.
     * @param onOpen - called when the panel becomes visible.
     * @returns the panel element.
     */
    function createAskPanel(onOpen) {
      const dict = prefersChinese() ? COPY.zh : COPY.en;
      const panel = document.createElement('div');
      panel.className = 'jn-ask';
      panel.hidden = true;

      const form = document.createElement('div');
      form.className = 'jn-ask-form';
      const input = document.createElement('textarea');
      input.className = 'jn-ask-input';
      input.rows = 2;
      input.placeholder = dict.askPlaceholder;
      input.setAttribute('aria-label', dict.askTitle);
      const send = document.createElement('button');
      send.type = 'button';
      send.className = 'jn-ask-send';
      send.textContent = dict.askSend;
      form.append(input, send);

      const question = document.createElement('div');
      question.className = 'jn-ask-question';
      question.hidden = true;
      const answer = document.createElement('div');
      answer.className = 'jn-ask-answer';
      answer.textContent = dict.askHint;

      const submit = async () => {
        const text = input.value.trim();
        if (text === '') return;
        question.textContent = text;
        question.hidden = false;
        answer.dataset.state = 'pending';
        answer.textContent = '\u2026';
        send.disabled = true;
        try {
          const response = await fetch('/june-nine/ask', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ question: text }),
          });
          /* A missing route (older Host) answers 404 with no JSON body, so the
             status is checked before parsing — otherwise it reads as a network
             failure and hides the real cause. */
          if (!response.ok) {
            answer.dataset.state = 'failed';
            answer.textContent = dict.askFailed + ' (http-' + String(response.status) + ')';
            return;
          }
          const body = await response.json();
          if (body?.ok === true) {
            answer.dataset.state = 'ready';
            answer.textContent = body.text;
            input.value = '';
          } else {
            answer.dataset.state = 'failed';
            answer.textContent = dict.askFailed + ' (' + String(body?.error ?? response.status) + ')';
          }
        } catch {
          answer.dataset.state = 'failed';
          answer.textContent = dict.askFailed + ' (unreachable)';
        } finally {
          send.disabled = false;
        }
      };

      send.addEventListener('click', submit);
      input.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' && !event.shiftKey) {
          event.preventDefault();
          submit();
        }
      });

      panel.append(form, question, answer);
      const show = () => {
        panel.hidden = false;
        onOpen();
        input.focus();
      };
      return { panel, show, hide: () => { panel.hidden = true; } };
    }

    /**
     * Build the key menu that hangs under the bubble.
     *
     * Rendered imperatively with the rest of the widget. Every switch goes
     * through the app's credential store; this menu only remembers the labels.
     * @param ctx - this plugin's client context.
     * @param onApplied - called after a successful switch.
     * @returns the menu element and a disposer.
     */
    function createKeyMenu(ctx, onApplied) {
      const dict = prefersChinese() ? COPY.zh : COPY.en;
      const menu = document.createElement('div');
      menu.className = 'jn-keys';
      menu.hidden = true;

      /** Rebuild the list from storage. */
      const render = () => {
        const ring = readKeyring();
        const current = readCurrentKeyLabel();
        menu.textContent = '';
        const title = document.createElement('div');
        title.className = 'jn-keys-title';
        title.textContent = dict.apiKeys;
        menu.append(title);

        for (const entry of ring) {
          const row = document.createElement('button');
          row.type = 'button';
          row.className = 'jn-keys-row';
          row.dataset.on = entry.label === current ? '' : undefined;
          row.textContent = entry.label;
          row.addEventListener('click', async () => {
            const ok = await applyApiKey(ctx, entry.key);
            row.dataset.state = ok ? 'ok' : 'fail';
            if (ok) {
              writeKeyring(readKeyring(), entry.label);
              onApplied(entry.label);
              render();
            }
          });
          menu.append(row);
        }

        const form = document.createElement('div');
        form.className = 'jn-keys-form';
        const labelInput = document.createElement('input');
        labelInput.className = 'jn-keys-input';
        labelInput.placeholder = dict.keyLabel;
        labelInput.setAttribute('aria-label', dict.keyLabel);
        const keyInput = document.createElement('input');
        keyInput.className = 'jn-keys-input jn-keys-secret';
        keyInput.placeholder = 'sk-…';
        keyInput.setAttribute('aria-label', 'key');
        const save = document.createElement('button');
        save.type = 'button';
        save.className = 'jn-keys-save';
        save.textContent = dict.keySave;
        save.addEventListener('click', () => {
          const label = labelInput.value.trim();
          const key = keyInput.value.trim();
          if (label === '' || key === '') return;
          const ring2 = readKeyring().filter((item) => item.label !== label);
          ring2.push({ label, key });
          writeKeyring(ring2, readCurrentKeyLabel() ?? undefined);
          labelInput.value = '';
          keyInput.value = '';
          render();
        });
        form.append(labelInput, keyInput, save);
        menu.append(form);
      };

      return { menu, render };
    }

    /**
     * Install the floating mascot and its balance bubble.
     *
     * Built imperatively rather than through a slot: it floats over the frame and
     * owns no layout, and a decoration must not be able to break a slot consumer.
     * The balance is polled; a failed read leaves the last good text in place and
     * a first failure shows a dash.
     * @param ctx - this plugin's client context.
     */
    function installMascot(ctx) {
      return ctx.effect(() => {
        const dict = prefersChinese() ? COPY.zh : COPY.en;
        const wrap = document.createElement('div');
        wrap.className = 'jn-float';
        wrap.setAttribute('aria-hidden', 'true');

        const bubble = document.createElement('div');
        bubble.className = 'jn-bubble';

        /* Two aligned rows, label left and value right: the previous version
           stacked loose strings and read as a paragraph rather than a readout. */
        const balanceRow = document.createElement('div');
        balanceRow.className = 'jn-bubble-row';
        const balanceLine = document.createElement('span');
        balanceLine.className = 'jn-bubble-value jn-bubble-balance';
        balanceLine.textContent = '\u2014';
        balanceLine.setAttribute('title', dict.balance);
        balanceRow.append(balanceLine);

        const costRow = document.createElement('div');
        costRow.className = 'jn-bubble-row';
        costRow.hidden = true;
        const costLine = document.createElement('span');
        costLine.className = 'jn-bubble-value jn-bubble-cost';
        costRow.append(costLine);

        bubble.append(balanceRow, costRow);

        /** Draw whatever the cost reader last published. */
        const renderCost = (state) => {
          costLine.textContent = state.short ?? state.text ?? '';
          costLine.setAttribute('title', state.text ?? '');
          costRow.hidden = state.text === null;
          /* The glow lives on the illustration, never on the bubble: this
             attribute only feeds that rule. */
          wrap.toggleAttribute('data-busy', state.busy === true);
          bubble.title = state.detail;
        };
        costState.listeners.add(renderCost);
        renderCost(costState);

        const art = document.createElement('img');
        art.className = 'jn-float-art';
        art.src = MASCOT_URI;
        art.alt = '';
        art.draggable = false;

        let keyMenu;
        const ask = createAskPanel(() => {
          keyMenu.menu.hidden = true;
        });
        keyMenu = createKeyMenu(ctx, (label) => {
          balanceLine.textContent = dict.switchedTo + ' ' + label;
          /* Forced: the point of switching is to see that account's balance, not
             the previous one for another two minutes. */
          refresh(true);
        });
        keyMenu.render();

        const keyButton = document.createElement('button');
        keyButton.type = 'button';
        keyButton.className = 'jn-keys-toggle';
        keyButton.title = dict.apiKeys;
        keyButton.setAttribute('aria-label', dict.apiKeys);
        keyButton.textContent = '\u26bf';
        keyButton.addEventListener('click', () => {
          keyMenu.menu.hidden = !keyMenu.menu.hidden;
          if (!keyMenu.menu.hidden) keyMenu.render();
        });
        const askButton = document.createElement('button');
        askButton.type = 'button';
        askButton.className = 'jn-keys-toggle';
        askButton.title = dict.askTitle;
        askButton.setAttribute('aria-label', dict.askTitle);
        askButton.textContent = '?';
        askButton.addEventListener('click', () => {
          keyMenu.menu.hidden = true;
          if (ask.panel.hidden) ask.show();
          else ask.hide();
        });

        balanceRow.append(askButton, keyButton);

        wrap.append(bubble, keyMenu.menu, ask.panel, art);
        document.body.appendChild(wrap);

        let disposed = false;
        let timer;
        let resizeObserver;
        let drag;

        /** Width/height of the widget, with sane fallbacks before layout. */
        const size = () => ({
          width: wrap.offsetWidth || 112,
          height: wrap.offsetHeight || 158,
        });

        /**
         * Keep a position inside the viewport.
         * @param position - candidate `{ x, y }`.
         * @returns the clamped position.
         */
        const clamp = (position) => {
          const { width, height } = size();
          const margin = 8;
          return {
            x: Math.min(Math.max(margin, position.x), Math.max(margin, window.innerWidth - width - margin)),
            y: Math.min(Math.max(margin, position.y), Math.max(margin, window.innerHeight - height - margin)),
          };
        };

        /**
         * Move the widget to a position.
         * @param position - `{ x, y }` in viewport pixels.
         * @returns the position actually used.
         */
        const place = (position) => {
          const used = clamp(position);
          wrap.style.left = used.x + 'px';
          wrap.style.top = used.y + 'px';
          return used;
        };

        /** The spot it settles in on first run: the chat canvas, above the composer. */
        const defaultPosition = () => {
          const column = document.querySelector('#root [class*="centerCol"]');
          const left = column === null ? 296 : column.getBoundingClientRect().left;
          return { x: left + 16, y: window.innerHeight - 150 - size().height };
        };

        const stored = readMascotPosition();
        let position = place(stored ?? defaultPosition());

        /* The sidebar can be resized or collapsed; without a stored position the
           widget keeps riding the canvas edge. */
        const sync = () => {
          const column = document.querySelector('#root [class*="centerCol"]');
          if (column !== null && resizeObserver === undefined && typeof ResizeObserver === 'function') {
            resizeObserver = new ResizeObserver(() => {
              if (readMascotPosition() === null) position = place(defaultPosition());
            });
            resizeObserver.observe(column);
          }
          position = place(position);
        };
        sync();
        const onResize = () => sync();
        window.addEventListener('resize', onResize);

        /** Start dragging from wherever the pointer grabbed the chibi. */
        const onPointerDown = (event) => {
          if (event.button !== 0) return;
          const rect = wrap.getBoundingClientRect();
          drag = { dx: event.clientX - rect.left, dy: event.clientY - rect.top };
          try {
            art.setPointerCapture(event.pointerId);
          } catch {
            /* Capture is a nicety; dragging must survive without it. */
          }
          art.classList.add('jn-dragging');
          event.preventDefault();
        };

        const onPointerMove = (event) => {
          if (drag === undefined) return;
          position = place({ x: event.clientX - drag.dx, y: event.clientY - drag.dy });
        };

        /** Drop the widget where the pointer left it and remember that spot. */
        const onPointerUp = (event) => {
          if (drag === undefined) return;
          drag = undefined;
          art.classList.remove('jn-dragging');
          try {
            art.releasePointerCapture(event.pointerId);
          } catch {
            /* Already released, or never captured. */
          }
          writeMascotPosition({ x: Math.round(position.x), y: Math.round(position.y) });
          position = place(position);
        };

        /** Double-click forgets the spot and goes back to the canvas corner. */
        const onDoubleClick = () => {
          try {
            window.localStorage.removeItem(MASCOT_STORAGE_KEY);
          } catch {
            /* Ignore. */
          }
          position = place(defaultPosition());
        };

        /**
         * Refresh the bubble once. A failed or signed-out read leaves a dash and,
         * once a balance has been seen, keeps the last good number rather than
         * flashing a placeholder every poll.
         */
        const refresh = async (force = false) => {
          let outcome = { text: null, state: 'error' };
          try {
            outcome = await readBalance(ctx, force);
          } catch (error) {
            outcome = { text: null, state: 'error: ' + String(error?.message ?? error) };
          }
          if (disposed) return;
          /* The state rides on the element so a support question ("why a dash?")
             can be answered from devtools instead of a guess. */
          bubble.dataset.state = outcome.state;
          if (outcome.text !== null) {
            balanceLine.textContent = outcome.text;
            bubble.dataset.seen = 'true';
          } else if (outcome.state === 'signed-out') {
            /* Not an error and not a zero: say so, so a dash is never mistaken
               for an empty wallet. */
            balanceLine.textContent = dict.signedOut;
          } else if (bubble.dataset.seen !== 'true') {
            balanceLine.textContent = '\u2014';
          }
          schedule();
        };

        art.addEventListener('pointerdown', onPointerDown);
        art.addEventListener('pointermove', onPointerMove);
        art.addEventListener('pointerup', onPointerUp);
        art.addEventListener('pointercancel', onPointerUp);
        art.addEventListener('dblclick', onDoubleClick);

        refresh();
        /* Retry quickly while there is no number (the Host may still be coming
           up, or the key may be missing) and slowly once one is on screen: a
           live balance is not worth a request every minute. */
        const schedule = () => {
          window.clearTimeout(timer);
          timer = window.setTimeout(
            () => void refresh(),
            bubble.dataset.state === 'ready' ? 300000 : 20000,
          );
        };
        /* Re-read when the window comes back: this is a live platform call, so it
           is refreshed on attention rather than on a tight timer. */
        const onVisible = () => {
          if (document.visibilityState === 'visible') refresh();
        };
        document.addEventListener('visibilitychange', onVisible);

        return () => {
          disposed = true;
          window.clearTimeout(timer);
          window.removeEventListener('resize', onResize);
          document.removeEventListener('visibilitychange', onVisible);
          resizeObserver?.disconnect();
          art.removeEventListener('pointerdown', onPointerDown);
          art.removeEventListener('pointermove', onPointerMove);
          art.removeEventListener('pointerup', onPointerUp);
          art.removeEventListener('pointercancel', onPointerUp);
          art.removeEventListener('dblclick', onDoubleClick);
          costState.listeners.delete(renderCost);
          wrap.remove();
        };
      }, 'june-nine: floating mascot');
    }

    /**
     * Client plugin body: paint, then claim the one slot that owns a face.
     * @param ctx - this plugin's client context.
     */
    function apply(ctx) {
      ctx.effect(() => {
        document.documentElement.dataset[FLAG] = 'sakura';
        return () => {
          delete document.documentElement.dataset[FLAG];
        };
      }, 'june-nine: document flag');

      installStyles(ctx);
      ctx.effect(installFavicon, 'june-nine: favicon');
      installMascot(ctx);
      installFish(ctx);

      /* Publish the stored canvas choices before anything renders, and take the
         properties back if the plugin is unloaded so the canvas reverts to the
         stylesheet defaults rather than keeping a dead override. */
      ctx.effect(() => {
        applyCanvas(readCanvas());
        return () => {
          for (const name of CANVAS_PROPERTIES) {
            document.documentElement.style.removeProperty(name);
          }
        };
      }, 'june-nine: canvas settings');

      ctx.effect(
        () => ctx.theme.overrideTokens(SOURCE, TOKENS),
        'june-nine: token layer',
      );

      /* Only the hero mark is free: the sidebar's belongs to the official brand
         bundle, and the theme paints that one from CSS instead. */
      ctx.slots.inject('conversation.hero.brand.mark', () =>
        ctx.slots.register(
          { name: 'conversation.hero.brand.mark', id: 'june-nine-face' },
          JuneNineFace,
        ),
      );

      /* The canvas controls belong beside the Appearance row, so the settings
         panel is where a user already looks for theme knobs. Registration is
         wrapped: a rejected row must cost the panel, not the whole theme. */
      /* The cost strip rides the composer dock, which is session-scoped: opening
         another project re-renders it with that project's numbers. */
      ctx.slots.inject('conversation.composer.dock', () => {
        try {
          return ctx.slots.register(
            { name: 'conversation.composer.dock', id: 'june-nine-cost', order: 40 },
            JuneNineCost,
          );
        } catch (error) {
          console.warn('june-nine: cost entry was refused:', error);
          return undefined;
        }
      });

      ctx.slots.inject('settings.general.item', () => {
        try {
          return ctx.slots.register(
            { name: 'settings.general.item', id: 'june-nine-canvas', order: 12 },
            JuneNinePanel,
          );
        } catch (error) {
          console.warn('june-nine: canvas settings row was refused:', error);
          return undefined;
        }
      });
    }
    //#endregion

    return {
      /* Service grants live here, not in package.json. `remote.account` is a
         service of its own, mounted with the account namespace: `remote` alone
         grants the parent, `remote.account` grants the nested one, and accessing
         either without declaring it throws. Declaring the nested service also
         parks this plugin until the namespace is up, which is exactly when a
         balance can be asked for. */
      inject: ['slots', 'theme', 'locale', 'remote', 'remote.account', 'remote.credentials'],
      apply,
    };
  },
});
