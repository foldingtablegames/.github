---
title: Roadmap
summary: What's done, and which games and features come next.
order: 70
group: Project
---
The roadmap is tracked as issues labelled `roadmap` on [foldingtablegames/cards](https://github.com/foldingtablegames/cards/issues?q=is%3Aissue+label%3Aroadmap). This page sums it up.

1. **Hosting** the room server on your own machine (`deploy/`), so online play works. See [Self-hosting](self-hosting.html).
2. **Trick-taking family**: done (Spades, Bridge, Euchre, Oh Hell, Whist, Pinochle on a shared `TrickGame` base). Hearts could move onto it too.
3. **Rummy family**: done (Rummy, Rummy 500 on a shared tap-to-select meld base; Canasta and Kings Corner stand alone). Canasta uses two decks with 2s as the only wild cards, since the shared assets have no jokers.
4. **Gin Rummy online**: done. Its engine (`packages/gin_rummy`) runs on `CardGame`, so it uses the same table, rooms, quick match and ratings. House rules apply to games against the computer and hosted tables.
5. **Poker variants** on `card_table_engine`: Five-Card Draw, Omaha, Seven-Card Stud.
6. **More Solitaire variants** (Pyramid, Golf solitaire, Yukon). Cribbage is done, with a pegging board drawn above the table.
7. **New games, first wave**: Blackjack (done), Golf (6-card).
8. **New games, second wave**: Cheat (I Doubt It). Also Deuces (Big Two, a shedding game where 2s rank highest), Deuces with European rules, and Acey Deucey (In-Between, bet on whether the next card falls between two face-up cards).
9. **Tournaments**: knockout and Swiss brackets built on rooms and ratings.
10. **Speed (Spit)** *(lower priority, bigger job)*: a real-time game with its own fast mechanics (simultaneous play, no turns), so it needs server-side timing and conflict handling rather than the turn-based engine.
