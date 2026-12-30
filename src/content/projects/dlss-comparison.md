---
title: DLSS 5 image comparison
short: DLSS comparison
summary: A tool that measures how much, and where, a game image changes when NVIDIA DLSS 5 is turned on.
order: 5
year: 2026
tools: [Python]
code: https://github.com/jurenzzy/Racunalna-grafika-seminar
---

DLSS 5 changes how a game looks with a neural network. This tool takes two screenshots of the same scene, one with it and one without, and shows what changed.

For the whole image and for any area you mark, it reports three things:

- how much the image changed overall (PSNR)
- whether shapes and fine details changed (SSIM)
- whether the image became lighter or darker

If the camera moved between the two screenshots, the tool lines them up first.

I made it with L. Nedoklan for a Computer Graphics seminar paper at FESB.
