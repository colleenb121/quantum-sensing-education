# Diamond NV Sensor GUI

An interactive quantum sensing educational interface built around nitrogen-vacancy (NV) centers in diamond.

## Overview

This GUI walks through the physics and data pipeline of a real Diamond NV magnetometer — from optical excitation to mineral classification — across three interactive views:

- **Explore** — Clickable diagram of the full optical/electronic setup (laser, dichroic mirror, objective, diamond, photodetector, microwave chain, etc.) with info panels for each component
- **Simulate** — Guided coding notebooks on CW-ODMR spectrum simulation, Zeeman splitting, noise/SNR, and discrete sweep fitting
- **Mine** — Applied pipeline notebooks covering baseline correction, 3D vector reconstruction, Earth-field compensation, and mineral classification via Random Forest

## Usage

Open `index.html` directly in any modern browser — no server or build step required. All assets (fonts, runtime) are self-contained.

```bash
open index.html        # macOS
start index.html       # Windows
xdg-open index.html    # Linux
```

To host on GitHub Pages: push this repo and enable Pages from the `main` branch root.

## Project Structure

```
.
├── index.html          # Self-contained app (open this)
├── src/
│   ├── component.js    # Component logic (React class, state, view-models)
│   └── dc-runtime.js   # dc-runtime: template compiler & React renderer
└── README.md
```

## Physics Background

The NV center is a point defect in diamond (a substitutional nitrogen adjacent to a vacancy). In its NV⁻ charge state it has a spin-triplet ground state (S = 1) with zero-field splitting D ≈ 2.87 GHz. An applied magnetic field Zeeman-splits the m_s = ±1 sublevels, shifting the two ODMR resonances symmetrically about D:

```
ν± = D ± γ · B∥    (γ ≈ 28 MHz/mT)
```

Measuring the splitting Δν = ν₊ − ν₋ = 2γB∥ converts a microwave frequency measurement directly into a field measurement — with nanoscale spatial resolution at room temperature.

## License

MIT
