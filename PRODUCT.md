# willowPoint product

<!-- impeccable:product-schema 1 -->

## Platform

android

## Users

Cricket fans who want to follow Nepal's matches first and also keep up with other covered cricket.

## Product Purpose

Give fans a dependable place to see current scores, upcoming fixtures, results, competitions, and sourced news, then ask Cue questions grounded in those records.

## Operating Context

The Expo app is the primary product. The web app remains in this repository. Fans may open the app before a game, during live play, or after a result, including when coverage is delayed or a source cannot be verified.

## Capabilities and Constraints

- Firestore holds live matches, fixtures, events, results, and stories. The client does not invent cricket facts or substitute demo scores.
- Live scores only appear while their source observations are fresh and independently verified. A healthy, empty feed is distinguishable from an unavailable feed.
- Fixtures display Nepal time. Stories link to their original publisher.
- Guests may use the app; account linking, saved records, and followed topics use Firebase Auth and Firestore.
- Google sign-in in the native app is currently unconfigured. The app must remain useful without it.
- Cue uses current app data, with a local grounded fallback when its proxy cannot be reached.

## Brand Commitments

Keep the willowPoint name, Nepal-first position, and Cue as the assistant. The previous dark crimson/serif interface is being replaced at the user's request. The existing Cue character may be adapted to the new interface.

## Evidence on Hand

The repository includes live-source verification logic, editorial collection, Firestore clients, and an Expo native implementation. It does not include a committed native screenshot suite or a verified release build for this redesign.

## Product Principles

- A cricket fan should recognize the match, status, and score immediately.
- Verified coverage and missing coverage must look and read differently.
- Every visible match, result, headline, and save control should lead to a useful destination.
- Nepal coverage has priority without hiding other current cricket.
