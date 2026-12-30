---
title: Which floor is the robot driving on?
short: Floor recognition
summary: Recognising eight floor surfaces from a robot's motion sensor, and finding out why a great score was too good to be true.
order: 2
year: 2026
tools: [Python, scikit-learn, pandas]
code: https://github.com/jurenzzy/Uvod-u-podatkovnu-znanost-projekt
image: /images/floors-light.svg
imageDark: /images/floors-dark.svg
imageAlt: The same robot on four floors, shaking with real recordings. The model recognises soft tiles with a score of 0.80, wood 0.62, concrete 0.57 and carpet 0.04.
---

The robots above shake with real recordings from the dataset. The number says how well the model recognises that floor on recordings it has never seen, where 1 is perfect.

## The score that was too good

With a random split, the model looks excellent: 0.89. On recordings it has never seen, the same setup scores 0.38.

The recordings were cut into short pieces, and a random split puts pieces of the same recording on both sides. The model had learned to recognise the recording and not the floor. Without the features that gave the recording away, it reaches 0.46 on unseen recordings.

It is a lower number, but it is one you can believe.

## About the project

This is a team project for the Introduction to Data Science course at FESB. The data comes from the [CareerCon 2019 competition](https://www.kaggle.com/c/career-con-2019) on Kaggle. All scores are macro F1, which gives every floor the same weight.
