---
title: There is a warehouse on my GitHub profile
short: GitHub warehouse
summary: How a profile page with no server and no JavaScript runs a robot that visitors can send to fetch a box.
date: 2026-12-28
---

If you open [my GitHub profile](https://github.com/jurenzzy), you will find a small warehouse. Pick a bay, and a robot drives to it, takes the box and puts it on the pallet.

GitHub doesn't let a profile page run any code. It shows text and images, and that's all. So how does the robot move?

## A click is an issue

Every button is a link that opens a new GitHub issue with the title already filled in, for example `pick: B3`. When the visitor presses Create, GitHub starts an Action, which is a small job that runs on GitHub's own computers.

The job reads the title, plans the route, draws the warehouse again and saves the new picture in the repository. Then it replies to the visitor and closes the issue. There is no server for me to look after.

## The robot follows the lines

The lines on the floor are a graph. Every bay, corner and stop is a node, and the robot takes the shortest route between them with Dijkstra's algorithm. It would be hard to notice if I had drawn the routes by hand, but this way I can move a rack and the robot still finds its way.

## The picture is the animation

An SVG image can contain its own animation, and GitHub plays it. So the job writes the whole trip into the picture: where the robot is at each moment, when the box leaves the shelf and when it lands on the pallet.

The hardest part was making the box pass behind things. It is drawn three times, inside the rack, behind the pallet and in front of it, and only one copy is visible at a time.

## Anyone can write a title

An issue title comes from a stranger, so it can contain anything. The script accepts only titles that match the exact pattern and never passes the text to a command line. If several people click at once, one run handles every open request, so nobody is skipped.

## Why a warehouse

My bachelor's thesis was a digital twin: [a real box on my desk and its copy in a simulation](/projects/digital-twin-warehouse/) that follow each other. The profile is a playful version of the same idea.

I built it together with Claude. The code is [in the repository](https://github.com/jurenzzy/jurenzzy), and the version on [this site's home page](/) runs right in your browser, so there the robot leaves the moment you click.
