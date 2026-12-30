---
title: Digital twin of a warehouse slot
short: Digital twin
summary: A real box on my desk and its copy in NVIDIA Isaac Sim that stay in step, in both directions. My bachelor's thesis.
order: 1
year: 2026
tools: [Python, Isaac Sim, OpenUSD, OpenCV, MQTT]
code: https://github.com/jurenzzy/digital-twin-warehouse
image: /images/twin.gif
imageAlt: Left, a camera view of a cardboard box with a printed marker. Right, the same box in Isaac Sim. When the real box is removed, the simulated one disappears.
---

Many systems called digital twins only copy data one way. A twin needs automatic exchange in both directions, so I built exactly that for the smallest useful part of a warehouse: one pallet slot.

## How it works

1. A camera reads the slot once a second and looks for the marker on the box. Two equal readings in a row count as a change.
2. The change travels over MQTT to a workstation, where the simulated box appears or disappears.
3. When someone changes the wanted state in the scene, an indicator beside the real slot shows whether to add or remove the box.

## Results

I set the targets before measuring, then made 30 changes in each direction.

| | Target | Measured |
|---|---|---|
| Real box to simulation | 3 s or less | 1.47 s on average |
| Simulation to indicator | 3 s or less | 0.05 s on average |
| Full scene | 30 FPS or more | 62.5 FPS |

Most of the 1.47 seconds is the camera making sure the change is real. The network and the scene update take only 0.12 seconds.

![The simulated warehouse with a blue pallet rack, four loaded pallets and the yellow slot with a box.](/images/warehouse-scene.png)

## Limits

It covers one slot and one marker, and the indicator is a laptop screen that stands in for a pick-to-light module.
