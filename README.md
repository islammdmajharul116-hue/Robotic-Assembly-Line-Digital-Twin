# Robotic Assembly Line Digital Twin

A browser-based 3D digital twin simulator for an automated robotic assembly line.

## Engineering Focus

This project combines 3D robotic motion, discrete-event manufacturing simulation, line balancing, OEE analysis, and material-handling path optimization.

## What It Does

- Simulates a multi-station robotic assembly cell
- Animates a robotic arm and moving workpiece in 3D
- Lets users adjust station cycle times and robot transfer time
- Detects the current bottleneck station
- Calculates estimated throughput
- Calculates Overall Equipment Effectiveness (OEE)
- Estimates material-handling path savings
- Shows station balance visually

## Tech Stack

- JavaScript
- Three.js
- HTML
- CSS

## How To Run

Open `index.html` in a browser.

For best results, use a local server or GitHub Pages because the project loads Three.js from a CDN.

## GitHub Pages

To make the simulation visible online:

1. Open the repository on GitHub
2. Go to `Settings`
3. Open `Pages`
4. Under `Build and deployment`, choose `Deploy from a branch`
5. Select branch `main`
6. Select folder `/root`
7. Save

GitHub will create a public link where people can run the simulator.

## Real-Life Use Case

In an automated assembly line, robotic stations often have different cycle times. If one station takes longer than the others, it becomes the bottleneck and limits total throughput.

This digital twin helps engineers test different cycle-time and transfer-time scenarios before changing the real system.

For example:

- If Station B takes too long, the line output drops
- If robot transfer time is reduced, OEE and throughput improve
- If station times are balanced, the line becomes more efficient
- If material movement distance is shortened, handling time decreases

## Project Structure

```text
Robotic-Assembly-Line-Digital-Twin/
  index.html
  style.css
  script.js
  README.md
  .gitignore
```

## GitHub Description

```text
A browser-based 3D digital twin simulator for robotic assembly line balancing, OEE analysis, and material-handling path optimization.
```
