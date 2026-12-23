# Loyainiti Design System

Canonical source for visual tokens, brand assets, and component previews. `web/` pulls from here.

## Files

| File | What it is | Used by |
| --- | --- | --- |
| `tokens.css` | CSS custom properties + semantic element styles (`.h1`, `.body`, `.num-xl`, etc.) | `web/` |
| `assets/logo.svg` | Full Loyainiti wordmark | `web/` |
| `assets/logo-mark.svg` | Just the mark (icon-only) | `web/` |
| `assets/stamp.svg` | Gold-foil loyalty stamp glyph (used in `LoyaltyStamp` component) | `web/` |
| `assets/iconography.md` | Notes on which Lucide icons map to which app concepts | `web/` |
| `components-preview/*.html` | 22 standalone HTML previews of every component (buttons, inputs, KPIs, loyalty stamp row, etc.) | designers, code-review |

## Sync ritual

`web/` keeps its own copy of these files. When anything in this folder changes:

```bash
# from repo root
cp design-system/tokens.css   web/src/design-system/
cp -r design-system/assets    web/src/design-system/
```

## Visual identity (cheat sheet)

- **Primary action**: `--action` / `colors.action` = `#C45A36` (terracotta-600)
- **Canvas**: `--bg-canvas` / `colors.bgCanvas` = `#FBF8F3` (warm cream)
- **Loyalty accent**: `--gold-500` / `colors.gold500` = `#D4A24A`
- **Text**: `--fg-1` / `colors.fg1` = `#1F1611` (espresso-900)
- **Display font**: Fraunces (variable serif, optical sizing) — large sizes only
- **Body font**: Inter Tight (Söhne substitute)
- **Numerals**: JetBrains Mono with tabular figures (`font-feature-settings: 'tnum' 1`)
- **Spacing base**: 4px. Scale: 4/8/12/16/20/24/32/48/64/80
- **Radii**: 4 / 8 / 12 / 16 / 20 / pill
- **Light mode only** — no dark theme by design

## Iconography

Lucide via `lucide-react`. See `assets/iconography.md` for the icon-to-concept mapping.
