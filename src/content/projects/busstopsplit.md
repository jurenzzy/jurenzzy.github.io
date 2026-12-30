---
title: BusStopSplit
short: BusStopSplit
summary: Split's buses live on a map, from the GPS hardware on the bus to the web app. 4th place in Croatia in 2020.
order: 4
year: 2020
tools: [C#, ASP.NET, SignalR, Leaflet, SQL Server, Arduino]
code: https://github.com/jurenzzy/BusStopSplit-infokup
video: https://www.youtube.com/watch?v=hUsdOV-ft6E
---

At 16 I wanted passengers in Split to know where their bus was, because the city had no live tracking.

An Arduino with a GPS module reports the position of the bus. The web app sends it on to everyone who is watching with SignalR, and the bus moves on the map without a refresh. The map also shows the bus stops in and around Split.

It took 4th place at INFOKUP, Croatia's national competition in software development, and earned me a direct place at university.
