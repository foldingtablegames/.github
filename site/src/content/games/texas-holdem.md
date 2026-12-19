---
title: Texas Hold'em
family: Poker
players: 2–9
rated: Individual
summary: No-limit poker. Two hole cards, five on the board.
order: 160
---
## Format
No-limit Texas Hold'em played as a **sit-and-go**: everyone starts with **1,000 chips**, blinds start at **10/20** and **double every 10 hands**. The game ends when one player has every chip (or after 200 hands, when the biggest stack wins).

## A hand
1. The two players left of the dealer post the **small blind** and **big blind**.
2. Everyone gets two private **hole cards**. A round of betting starts left of the big blind.
3. **The flop**: three shared cards are dealt face up. Betting round.
4. **The turn**: a fourth shared card. Betting round.
5. **The river**: a fifth shared card. Final betting round.
6. **Showdown**: the best five-card hand from your two hole cards and the five on the board wins the pot.

## Betting
On your turn you can **fold**, **check** (if nobody has bet), **call** the current bet, or **raise**. In no-limit you can bet any amount up to everything you have (**all in**). When an all-in player can't match a bet, **side pots** are made automatically.

## Hand ranks
From best to worst: royal flush, straight flush, four of a kind, full house, flush, straight, three of a kind, two pair, one pair, high card.

## Under the hood
Betting, side pots, the showdown and the hand evaluator come from the open-source [card_table_engine](https://pub.dev/packages/card_table_engine) package (MIT), which also powers the Monte Carlo computer players.
