---
title: Roadmap
summary: What's done, and which version each next game and feature is planned for.
order: 70
group: Project
---
Each upcoming version of Folding Table ([foldingtablegames/cards](https://github.com/foldingtablegames/cards)) has a [milestone](https://github.com/foldingtablegames/cards/milestones) listing its issues, and a `develop/vX.Y.Z` branch where its work collects ([Branches and releases](releases.html) explains how). This page sums the plan up. Versions below 1.0 bump the minor number for new games and features.

## Done
- **Hosting** the room server yourself, with Docker Compose and Caddy or CapRover. See [Self-hosting](self-hosting.html).
- **Trick-taking family**: Spades, Bridge, Euchre, Oh Hell, Whist and Pinochle on a shared `TrickGame` base, and Hearts on its own.
- **Rummy family**: Rummy and Rummy 500 on a shared tap-to-select meld base; Canasta (two decks, 2s the only wild cards) and Kings Corner stand alone.
- **Gin Rummy** on the shared table, online, with house rules.
- **Texas Hold'em** with computer play styles, **Blackjack**, **Cribbage** with a pegging board, **Crazy Eights**, **Old Maid**, **Go Fish**, and **Solitaire**: Klondike, FreeCell and Spider.

## v0.2.1: fixes and polish
Already assembled and in release-candidate testing: the table fits the window, larger cards, the About screen and version label, the How to play links, dark mode, the one-step username and passkey dialog, keyboard-safe forms, Hold'em's Next hand pause and poker play styles.

## v0.3.0: Android app
The Android app from the `dev-android` branch (safe areas around system bars and the camera cutout, phones held upright, the F-Droid build flavor), the first F-Droid release, and a steadier table layout.

## v0.4.0: poker variants
Five-Card Draw, Omaha and Seven-Card Stud. `card_table_engine` only plays Hold'em, so these need a betting engine of our own: betting rounds and side pots shared by all three, with each variant setting how cards are dealt, drawn and shown. Five-Card Draw also needs a draw step where you pick cards to throw away, and Stud shows each player's face-up cards by their seat.

## v0.5.0: more Solitaire
Yukon, Pyramid and Golf solitaire, each with its own high-score table.

## v0.6.0: new card games
- **Acey Deucey**: bet that the next card falls between two posts.
- **Golf** (6-card): swap in low cards and pairs over nine holes.
- **Cheat** (I Doubt It): play cards face down and call out the liars.
- **Deuces** (Big Two), with a European rules option: a climbing game where 2s rank highest. Its plays are combinations (pairs, triples and five-card hands), so it needs a way to pick several cards at once, like Canasta's and Cheat's.
- **Speed** (Spit) *(lower priority, bigger job)*: a real-time game with no turns, so it needs a design for simultaneous moves alongside the turn-based `CardGame`, and server-side timing and conflict handling when two players play on the same pile. It may move to a later version.

## v0.7.0: engine work
- **Multiple decks** for Blackjack, with a choice of when the shoe is shuffled.
- **Hearts on `TrickGame`**, keeping passing, hearts broken, shooting the moon and scoring as they are.
- **48-card decks and a dice component**, and the games that need them: **Backgammon**, **Hanafuda** (Koi-Koi) and **Liar's Dice**. The engine only deals 52-card decks today.

## v0.8.0: tournaments
Knockout and Swiss brackets built on rooms and ratings: a server object that creates rooms for each round and records results, sit-and-go first, and brackets and standings in the app.

## Later
Ideas parked for later are collected in the [backburner issue](https://github.com/foldingtablegames/cards/issues?q=is%3Aissue+label%3Abackburner).
