---
title: Themes
summary: Card faces and backs, tables and avatars, and how to make your own.
order: 35
group: Build
---
Players pick how the game looks under **Cards and table** (the palette button on the home screen and on every table); the player's side of it is in [Cards and table](../guide/cards-and-table.html) in the player guide. A choice has three parts, and each can be swapped on its own:

| Part | Class | What it covers |
| --- | --- | --- |
| Deck | `DeckTheme` | Card faces (`CardFaceStyle`) and the card back (`CardBackStyle`) |
| Table | `TableTheme` | The play surface and everything on it: text, seat boxes, highlights, empty slots, buttons, panels (`TableStyle`), plus a suggested avatar style |
| Avatars | `AvatarStyle` | The small picture beside each player's name |

The code lives in `packages/ftg_ui/lib/`:

```
game_theme.dart      Deck, table, registry, built-ins
faces.dart           Card faces and their layouts
backs.dart           Card backs: patterns, logo
avatars.dart         Initials, shapes, none
theme_settings.dart  The player's saved choice
```

The settings screen is `app/lib/ui/appearance_screen.dart`.

## Built-in themes
| Id | Kind | Look |
| --- | --- | --- |
| `folding-table` | Deck (default) | Chalk faces with Inter Tight indexes, standard red and black suits, Table Red back with a fine hatch |
| `folding-table-logo` | Deck | The same faces, with the Folding Table mark and wordmark on an Ink back |
| `classic` | Deck | Traditional pip layouts, framed court letters, ink lattice back with a small one-colour mark in two opposite corners (`PatternBack.cornerMark`) |
| `large-print` | Deck | Oversized rank and suit for small screens |
| `felt` | Table (default) | Felt green, chalk text, Table Red highlights, Ink buttons |
| `paper` | Table | Light, in Paper and Stone, with shape avatars |
| `ink` | Table | Dark, for low light |
| `initials`, `shapes`, `none` | Avatars | Initials on brand-coloured tiles, a shape per seat, or names only |

The defaults are the Folding Table theme: `folding-table` deck, `felt` table, avatars matching the table.

## How the app reads a theme
`FoldingTableApp` puts a `GameTheme` above every screen. Any widget can read the current choice:

```dart
final theme = GameTheme.of(context);
theme.face;   // CardFaceStyle
theme.back;   // CardBackStyle
theme.style;  // TableStyle
theme.avatars;
```

Use the shared widgets (`PlayingCardView`, `CardBackView`, `EmptySlot`, `slotView` in `packages/ftg_ui/lib/cards.dart`) rather than drawing cards yourself, and take table colours from `theme.style` rather than hard-coding them. Widgets with no `GameTheme` above them (tests, previews) get `GameThemes.fallback`, the Folding Table default.

## Rules every theme follows
- **Themes never change sizes.** A card is always `width` by `width / cardAspect` (0.7), seats and slots keep their size, and avatars fit inside the name line. Switching theme in the middle of a game must not move anything. `app/test/theme_test.dart` checks every deck, table and avatar combination against a live game, and checks every card at three widths.
- **Ids are forever.** A player's choice is saved by id. Rename the `name`, never the `id`. An unknown id falls back to the default.
- **Keep suits readable.** Standard red and black unless you are deliberately making a four-colour deck (`suitColors`). Suits are drawn with the bundled Card Suits font so they never turn into colour emoji.
- **Contrast.** Table text must be readable on the surface, and a back's `highlight` must stand out from its `border`, because a highlighted back (a stock you can draw from) swaps one for the other.
- **The mark.** If you draw the Folding Table mark, follow `assets/brand/README.md`: Table Red tabletop, legs in Ink or Paper, never red. `paintFoldingTableMark()` in `backs.dart` draws it on a 72 × 54 box.

## Make a deck
Most decks are a few lines: reuse a face and pick or tune a back.

```dart
import 'package:ftg_ui/game_theme.dart';

const feltStripesDeck = DeckTheme(
  id: 'felt-stripes',
  name: 'Felt stripes',
  description: 'Folding Table faces with a striped green back.',
  face: CardFaceStyle.foldingTable,
  back: PatternBack(
    background: Color(0xFF5A6B5F),
    ink: Color(0xFF6C7D71),
    pattern: BackPattern.stripes, // plain, hatch, lattice, stripes, dots
    spacing: 0.07,                // fraction of the card width
  ),
);
```

`CardFaceStyle` takes colours (`background`, `dimmedBackground`, `border`, `red`, `black`, `suitColors`), a `layout` (`corner`, `pips` or `largeIndex`), a corner `radius`, and the rank font (`rankFont`, `rankWeight`, `rankTracking`). Fonts must be bundled in `app/pubspec.yaml`.

### A back of your own
Subclass `CardBackStyle` and paint the area inside the frame. The base class draws the rounded card, the frame, the shadow and the label band.

```dart
import 'dart:math';

class SunburstBack extends CardBackStyle {
  const SunburstBack()
    : super(background: const Color(0xFF1F1E1C), highlight: const Color(0xFFA9554A));

  @override
  void paintBack(Canvas canvas, Size size) {
    final c = size.center(Offset.zero);
    final p = Paint()
      ..color = const Color(0xFF3A3834)
      ..strokeWidth = size.width * 0.02;
    for (var a = 0.0; a < 2 * pi; a += pi / 18) {
      canvas.drawLine(c, c + Offset(cos(a), sin(a)) * size.height, p);
    }
  }
}
```

To use an image, override `buildBack` instead and return a widget of exactly `width` by `width / 0.7`, for example a `Container` with a `DecorationImage` from a bundled asset. Draw the `label` when one is given (opponents' card counts) and a visible frame when `selectable` is true.

### Faces of your own
Subclass `CardFaceStyle` and override `buildFace(context, card, width)`. It returns what goes inside the card's outline; the outline, highlight and shadow come from `decoration()`. Use `suitColor(card.suit)`, `rankStyle()` and `suitStyle()` to stay consistent, and keep the rank and suit in the top-left corner, because hands are fanned and only the left edge of most cards shows.

## Make a table
A `TableTheme` is a `TableStyle` plus the avatars it suggests.

```dart
const walnutTable = TableTheme(
  id: 'walnut',
  name: 'Walnut',
  description: 'A warm wooden table.',
  avatars: InitialsAvatars.brand,
  style: TableStyle(
    brightness: Brightness.dark,
    background: Color(0xFF4A3426),
    surface: BoxDecoration(
      // Any decoration: a gradient, or an image from your assets.
      gradient: LinearGradient(colors: [Color(0xFF553C2C), Color(0xFF3F2C20)]),
    ),
    text: Colors.white,
    textMuted: Colors.white70,
    textFaint: Colors.white60,
    seat: Color(0x2E000000),
    seatActive: Color(0x59000000),
    seatActiveBorder: Color(0xFFFAF8F4),
    highlight: Color(0xFFD9897D),
    slot: Colors.white38,
    bar: Colors.black26,
    panel: Color(0xFFFAF8F4),
    onPanel: Color(0xFF1F1E1C),
    button: Color(0xFF1F1E1C),
    onButton: Color(0xFFF1EEE7),
    buttonHover: Color(0xFFA9554A),
  ),
);
```

The app bar, home screen and dialogs keep the brand theme; a table theme only changes the play area. Filled and icon buttons on the table take their colours from the style through `GameThemeData.tableMaterialTheme`.

## Make avatars
Subclass `AvatarStyle`. `build` gets the player's name, their seat number (stable for the whole game, so colours don't change) and a `size`; return a widget exactly `size` square. `AvatarStyle.pick()` chooses from a list consistently, and `AvatarStyle.initials()` gives up to two letters. Return `false` from `visible` to hide avatars altogether.

## Add it to the app
To ship a theme with Folding Table, add it to `builtInDecks`, `builtInTables` or `builtInAvatars` in `packages/ftg_ui/lib/game_theme.dart`. It then appears in **Cards and table**, and the theme tests cover it automatically (`packages/ftg_ui/test/theme_test.dart` and `app/test/theme_test.dart`).

In a fork or an embedding app you can register themes at start-up instead, before `runApp`:

```dart
GameThemes.registerDeck(feltStripesDeck);
GameThemes.registerTable(walnutTable);
GameThemes.registerAvatars('suits', MySuitAvatars());
```

Registering an existing id replaces that theme.

## Check it
```
cd app
flutter test test/theme_test.dart test/layout_test.dart
flutter run -d chrome
```

Open **Cards and table** for a preview of the whole table, then play a hand at portrait and landscape sizes. Look at small backs in the opponents' seats (about 21 px wide on phones), selected cards, dimmed cards, and the stock with its highlight.

Themes are part of the app and are released under the GPL-3.0-or-later like the rest of it. Credit any fonts or images you bundle in `CREDITS.md`.
