# Genetic Drift Simulator

An interactive visualization of the Wright-Fisher model of genetic drift.

A population of N gene copies carries two alleles at some starting
frequency. Each generation, the next generation is built by sampling
N copies, with replacement, from the previous generation. There is no
selection, no mutation, no migration -- just random sampling. Yet
allele frequencies wander, and one allele eventually fixes while the
other is lost.

Smaller populations drift faster. Run it a few times in a row and
you'll see how stochastic the outcome is.

## Stack

- React 19 + Vite
- Recharts for the line chart
- No backend, no state outside the component

## Develop

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

Outputs to `dist/`. Deploy anywhere that serves static files
(GitHub Pages, Netlify, Vercel, Cloudflare Pages).

## Project layout

```
src/
  simulation.js   pure Wright-Fisher sampling -- read this first
  App.jsx         React component with controls and chart
  App.css         component styles
  index.css       global resets
  main.jsx        Vite entry point
```

## Roadmap (build incrementally, one session at a time)

- Sliders for population size N and starting frequency
- Multiple populations racing on the same chart
- Toggle to add selection (fitness coefficient s)
- Toggle to add mutation (rate mu)
- Compute and plot expected time-to-fixation
- Plot the distribution of fixation times across many runs
