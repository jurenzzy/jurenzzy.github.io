---
title: AeroKING
short: AeroKING
summary: A flight search that finds low-cost offers through the Amadeus API and answers repeated searches from its own cache.
order: 3
year: 2025
tools: [Java, Spring Boot, WebFlux, React, Docker]
code: https://github.com/jurenzzy/flight-finder-app
---

You enter where, when and how many people. AeroKING asks the Amadeus API for offers and lists them with dates, stops and prices.

## How it works

- The backend is Spring Boot. It signs in to Amadeus with OAuth2 and calls it through WebFlux's `WebClient`.
- Results are saved in an H2 database, so the same search doesn't have to go to Amadeus again.
- The frontend is React with Vite. It checks the form before anything is sent.
- Docker Compose starts both parts together.
