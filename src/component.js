
class Component extends DCLogic {
  state = {
    view: 'explore', activePart: null, laserOn: false,
    openStep: 'm1', code: {}, results: {}, passed: {}, hintOpen: {}, solutionOpen: {},
  };

  constructor(props) {
    super(props);
    this.wrapRef = React.createRef();
    this.stageRef = React.createRef();
    this.fit = this.fit.bind(this);
  }

  parts = {
    laser:      { tag:'EXCITATION \u00b7 532 nm', title:'Green Laser',         cat:'Excitation', x:110, y:410, side:'right', info:'A 532\u202fnm green laser optically pumps the NV centers, initializing them into the bright m\u209b\u202f=\u202f0 spin state and driving their red fluorescence.' },
    mirror:     { tag:'BEAM PATH \u00b7 MIRROR',    title:'Steering Mirror',     cat:'Beam path',  x:110, y:300, side:'right', info:'A steering mirror folds the beam, aligning the green excitation onto the dichroic mirror and into the objective.' },
    dm:         { tag:'BEAM PATH \u00b7 DM',        title:'Dichroic Mirror',     cat:'Beam path',  x:360, y:300, side:'below', info:'Reflects the green excitation toward the diamond while transmitting the longer-wavelength red fluorescence through to the detector.' },
    objective:  { tag:'BEAM PATH \u00b7 OBJECTIVE', title:'Microscope Objective',cat:'Beam path',  x:600, y:300, side:'below', info:'A high-NA objective focuses the green light to a tight spot on the NV layer and collects the red photoluminescence it emits.' },
    diamond:    { tag:'SENSOR \u00b7 NV CENTERS',   title:'Diamond + NV Centers',cat:'Sensor',     x:730, y:300, side:'below', info:'The sensing element: nitrogen-vacancy defects whose spin state shifts with magnetic field, temperature, and strain.' },
    magnet:     { tag:'CONTROL \u00b7 BIAS FIELD',  title:'Bias Magnet',         cat:'Control',    x:866, y:300, side:'left',  info:'A static bias field Zeeman-splits the NV spin sublevels, separating the ODMR resonances so each can be tracked.' },
    pd:         { tag:'READOUT \u00b7 PD',          title:'Photodetector',       cat:'Readout',    x:360, y:130, side:'right', info:'A photodiode converts the collected red fluorescence into a voltage whose level encodes the NV spin state.' },
    scope:      { tag:'READOUT \u00b7 OSCILLOSCOPE',title:'Oscilloscope',        cat:'Readout',    x:560, y:95,  side:'below', info:'Digitizes and time-resolves the detector signal, displaying the ODMR dips that appear as the microwave frequency is swept.' },
    microwave:  { tag:'CONTROL \u00b7 MW CHAIN',    title:'Microwave Source',    cat:'Control',    x:866, y:95,  side:'left',  info:'An MW chain \u2014 synthesizer, switch, and amplifier \u2014 drives transitions between NV spin sublevels; sweeping its frequency produces the ODMR spectrum.' },
  };

  // ===== Mining guided lab =====
  stepDefs = [
    {
      id: 'm1',
      num: '01',
      phase: 'PHASE 1 \u00b7 ACQUISITION',
      title: 'Generate a synthetic ODMR spectrum',
      background: "The NV ground state is split by D = 2.87 GHz even at zero field. A field component B\u2225 along the NV axis adds the Zeeman term, so the two spin transitions sit at \u03bd\u00b1 = D \u00b1 \u03b3\u00b7B\u2225, with \u03b3 \u2248 28 GHz/T.\nA CW-ODMR sweep records fluorescence vs microwave frequency and shows a Lorentzian dip at each resonance \u2014 this synthetic spectrum is your stand-in for a raw Uncut Gem sweep.",
      tasks: [
        'Set the constants D_GHZ = 2.87 and GAMMA_GHZ_PER_T = 28.',
        'For B\u2225 = 1.00 mT, fill in NU_MINUS_GHZ and NU_PLUS_GHZ (3 decimals).',
        'Complete simulate_odmr() so the baseline is 1.0 with a Lorentzian dip subtracted at each resonance.',
      ],
      starter: [
        'import numpy as np',
        '',
        '# --- Constants ---',
        'D_GHZ = None            # zero-field splitting [GHz]',
        'GAMMA_GHZ_PER_T = None  # gyromagnetic ratio [GHz/T]',
        '',
        '# --- Checkpoint: resonances for B_parallel = 1.00 mT ---',
        'NU_MINUS_GHZ = None     # TODO',
        'NU_PLUS_GHZ  = None     # TODO',
        '',
        'def lorentzian(f, f0, hwhm, contrast):',
        '    return contrast * hwhm**2 / ((f - f0)**2 + hwhm**2)',
        '',
        'def simulate_odmr(freqs, nu_minus, nu_plus, hwhm=0.005, contrast=0.1):',
        '    # TODO: return 1.0 minus a Lorentzian dip at nu_minus and at nu_plus',
        '    return None',
      ].join('\n'),
      hint: "\u03b3\u00b7B\u2225 = 28 GHz/T \u00d7 0.001 T = 0.028 GHz, so \u03bd\u00b1 = 2.87 \u00b1 0.028. For the spectrum, return 1.0 - lorentzian(freqs, nu_minus, ...) - lorentzian(freqs, nu_plus, ...).",
      solution: [
        'D_GHZ = 2.87',
        'GAMMA_GHZ_PER_T = 28.0',
        '',
        'NU_MINUS_GHZ = 2.842',
        'NU_PLUS_GHZ  = 2.898',
        '',
        'def simulate_odmr(freqs, nu_minus, nu_plus, hwhm=0.005, contrast=0.1):',
        '    dip = lorentzian(freqs, nu_minus, hwhm, contrast) \\',
        '        + lorentzian(freqs, nu_plus,  hwhm, contrast)',
        '    return 1.0 - dip',
      ].join('\n'),
      tests: [
        { name: 'Constants D and \u03b3 set correctly', run: (c, S) => {
          const d = S.num(c, 'D_GHZ'), g = S.num(c, 'GAMMA_GHZ_PER_T');
          const ok = S.near(d, 2.87, 0.001) && S.near(g, 28, 0.5);
          return { passed: ok, detail: ok ? 'D = 2.87 GHz, \u03b3 = 28 GHz/T' : 'Expected D_GHZ = 2.87 and GAMMA_GHZ_PER_T = 28.' };
        }},
        { name: 'Resonances at B\u2225 = 1 mT correct', run: (c, S) => {
          const m = S.num(c, 'NU_MINUS_GHZ'), p = S.num(c, 'NU_PLUS_GHZ');
          const ok = S.near(m, 2.842, 0.003) && S.near(p, 2.898, 0.003);
          return { passed: ok, detail: ok ? '\u03bd\u2212 = 2.842, \u03bd+ = 2.898 GHz' : 'Use \u03bd\u00b1 = 2.87 \u00b1 0.028 GHz.' };
        }},
        { name: 'simulate_odmr builds two dips', run: (c, S) => {
          const ok = /1(\.0)?\s*-/.test(c) && (c.match(/lorentzian\(/g) || []).length >= 3 && /nu_minus/.test(c) && /nu_plus/.test(c);
          return { passed: ok, detail: ok ? 'Baseline 1.0 with a dip at each resonance' : 'Subtract a lorentzian() at nu_minus and nu_plus from 1.0.' };
        }},
      ],
    },
    {
      id: 'm2',
      num: '02',
      phase: 'PHASE 2 \u00b7 PREPROCESSING',
      title: 'Baseline correction & denoising',
      background: "Real Uncut Gem sweeps drift and sit on an arbitrary background, and a DIY rig has a much lower SNR than the simulation. Before anything else you normalize the baseline to 100% fluorescence so simulated and measured spectra share one schema \u2014 then a smoothing pass knocks down noise.",
      tasks: [
        'Set BASELINE_TARGET = 1.0 (normalized baseline level).',
        'Complete baseline_normalize() to divide the signal by its off-resonance baseline (use signal.max() as a proxy).',
        'Give NORM_MIN: the normalized minimum of sweep = [1.00, 0.90, 0.85, 0.95] (2 decimals).',
      ],
      starter: [
        'import numpy as np',
        '',
        'BASELINE_TARGET = None   # TODO: normalized baseline level',
        '',
        'def baseline_normalize(signal):',
        '    signal = np.asarray(signal, dtype=float)',
        '    # TODO: divide by the baseline (use signal.max() as a proxy)',
        '    return None',
        '',
        '# Checkpoint: normalized minimum of this sweep',
        'sweep = [1.00, 0.90, 0.85, 0.95]',
        'NORM_MIN = None          # TODO (2 decimals)',
      ].join('\n'),
      hint: "Dividing by the maximum (1.00) leaves this array unchanged, so the deepest point 0.85 stays 0.85. In general: signal / signal.max().",
      solution: [
        'BASELINE_TARGET = 1.0',
        '',
        'def baseline_normalize(signal):',
        '    signal = np.asarray(signal, dtype=float)',
        '    return signal / signal.max()',
        '',
        'NORM_MIN = 0.85',
      ].join('\n'),
      tests: [
        { name: 'Baseline target = 1.0', run: (c, S) => {
          const v = S.num(c, 'BASELINE_TARGET');
          const ok = S.near(v, 1.0, 0.001);
          return { passed: ok, detail: ok ? 'Baseline normalized to 100%' : 'Set BASELINE_TARGET = 1.0.' };
        }},
        { name: 'Normalization divides by baseline', run: (c, S) => {
          const ok = /\/\s*signal\.max\(\)/.test(c);
          return { passed: ok, detail: ok ? 'signal / signal.max()' : 'Return signal / signal.max().' };
        }},
        { name: 'Normalized minimum correct', run: (c, S) => {
          const v = S.num(c, 'NORM_MIN');
          const ok = S.near(v, 0.85, 0.02);
          return { passed: ok, detail: ok ? 'NORM_MIN = 0.85' : '0.85 / 1.00 = 0.85.' };
        }},
      ],
    },
    {
      id: 'm3',
      num: '03',
      phase: 'PHASE 2 \u00b7 VECTORIZATION',
      title: '3D vector reconstruction',
      background: "The diamond lattice gives four NV orientations, so an ensemble in an arbitrary field shows up to eight ODMR lines. Solving the NV Hamiltonian (nvmodels) \u2014 or a trained network \u2014 maps those resonance frequencies back to a single 3D field vector (Bx, By, Bz). Start with the along-axis magnitude from a single split pair.",
      tasks: [
        'Set N_RESONANCE_LINES to the max number of lines from an ensemble in an arbitrary field.',
        'Complete b_parallel_from_split(): \u0394\u03bd = \u03bd+ \u2212 \u03bd\u2212 = 2\u03b3B\u2225, so B\u2225 = \u0394\u03bd / (2\u03b3).',
        'Complete field_magnitude() to return the Euclidean norm \u221a(Bx\u00b2+By\u00b2+Bz\u00b2).',
      ],
      starter: [
        'import numpy as np',
        '',
        'GAMMA_GHZ_PER_T = 28.0',
        'N_RESONANCE_LINES = None   # TODO: max lines for an arbitrary field',
        '',
        'def b_parallel_from_split(nu_minus, nu_plus):',
        '    # TODO: B_parallel [T] from the splitting (delta = 2 * GAMMA * B)',
        '    return None',
        '',
        'def field_magnitude(bx, by, bz):',
        '    # TODO: Euclidean norm',
        '    return None',
      ].join('\n'),
      hint: "Four orientations \u00d7 two transitions = eight lines. \u0394\u03bd = 2\u03b3B\u2225 \u21d2 B\u2225 = (nu_plus - nu_minus) / (2 * GAMMA_GHZ_PER_T). Magnitude = np.sqrt(bx**2 + by**2 + bz**2).",
      solution: [
        'N_RESONANCE_LINES = 8',
        '',
        'def b_parallel_from_split(nu_minus, nu_plus):',
        '    return (nu_plus - nu_minus) / (2 * GAMMA_GHZ_PER_T)',
        '',
        'def field_magnitude(bx, by, bz):',
        '    return np.sqrt(bx**2 + by**2 + bz**2)',
      ].join('\n'),
      tests: [
        { name: 'Ensemble line count correct', run: (c, S) => {
          const v = S.num(c, 'N_RESONANCE_LINES');
          const ok = v === 8;
          return { passed: ok, detail: ok ? '8 lines (4 orientations \u00d7 2)' : '4 NV orientations \u00d7 2 transitions each.' };
        }},
        { name: 'B\u2225 recovered from splitting', run: (c, S) => {
          const ok = /nu_plus\s*-\s*nu_minus/.test(c) && /2\s*\*\s*GAMMA/.test(c);
          return { passed: ok, detail: ok ? 'B\u2225 = \u0394\u03bd / (2\u03b3)' : 'Use (nu_plus - nu_minus) / (2 * GAMMA_GHZ_PER_T).' };
        }},
        { name: 'Magnitude is Euclidean norm', run: (c, S) => {
          const ok = /sqrt\(\s*bx\*\*2\s*\+\s*by\*\*2\s*\+\s*bz\*\*2/.test(c) || /norm\(/.test(c);
          return { passed: ok, detail: ok ? '\u221a(Bx\u00b2+By\u00b2+Bz\u00b2)' : 'Return np.sqrt(bx**2 + by**2 + bz**2).' };
        }},
      ],
    },
    {
      id: 'm4',
      num: '04',
      phase: 'PHASE 3 \u00b7 COMPENSATION',
      title: 'Interference compensation',
      background: "The mineral signal is tiny next to Earth's background field and mains / RF pickup. You subtract the known Earth field, then use PCA (e.g. the MagPySV package) to characterize and strip shared external contamination \u2014 leaving the isolated mineral magnetic signature.",
      tasks: [
        'Set EARTH_FIELD_UT to a typical Earth-field magnitude in microtesla (order of magnitude).',
        "Set DENOISE_METHOD to the technique MagPySV uses, as a string (e.g. 'PCA').",
        'Complete subtract_earth_field() to remove a constant background vector.',
      ],
      starter: [
        'import numpy as np',
        '',
        'EARTH_FIELD_UT = None    # TODO: ~Earth field magnitude [uT]',
        "DENOISE_METHOD = None    # TODO: 'PCA' or 'Bayesian'",
        '',
        'def subtract_earth_field(measured, earth):',
        '    measured = np.asarray(measured, dtype=float)',
        '    earth = np.asarray(earth, dtype=float)',
        '    # TODO: return measured minus the earth-field vector',
        '    return None',
      ].join('\n'),
      hint: "Earth's field is roughly 25\u201365 \u00b5T depending on location. MagPySV uses Principal Component Analysis (PCA) to remove shared external contamination.",
      solution: [
        'EARTH_FIELD_UT = 50.0',
        "DENOISE_METHOD = 'PCA'",
        '',
        'def subtract_earth_field(measured, earth):',
        '    measured = np.asarray(measured, dtype=float)',
        '    earth = np.asarray(earth, dtype=float)',
        '    return measured - earth',
      ].join('\n'),
      tests: [
        { name: 'Earth field order of magnitude', run: (c, S) => {
          const v = S.num(c, 'EARTH_FIELD_UT');
          const ok = v != null && v >= 25 && v <= 65;
          return { passed: ok, detail: ok ? '~' + v + ' \u00b5T' : "Earth's field is ~25\u201365 \u00b5T." };
        }},
        { name: 'Denoising method = PCA', run: (c, S) => {
          const v = S.str(c, 'DENOISE_METHOD');
          const ok = v != null && /pca/i.test(v);
          return { passed: ok, detail: ok ? "DENOISE_METHOD = 'PCA'" : "MagPySV uses PCA." };
        }},
        { name: 'Earth field subtracted', run: (c, S) => {
          const ok = /measured\s*-\s*earth/.test(c);
          return { passed: ok, detail: ok ? 'measured - earth' : 'Return measured - earth.' };
        }},
      ],
    },
    {
      id: 'm5',
      num: '05',
      phase: 'PHASE 4 \u00b7 CLASSIFICATION',
      title: 'Mineral classification & mapping',
      background: "With a clean 3D vector per location, mineral ID is a supervised-learning task: extract features (susceptibility, gradient), train a classifier on labeled signatures (magnetite, hematite\u2026), and predict. SimOS / NVQuantum pre-generate a large labeled synthetic set before you fine-tune on real Uncut Gem data.",
      tasks: [
        "Set CLASSIFIER to the model you'll start with, as a string (e.g. 'RandomForest').",
        'Set N_SYNTHETIC to how many synthetic ODMR spectra the pipeline pre-generates (see the pipeline doc).',
        'Complete predict_mineral() to return the class with the highest score (use np.argmax).',
      ],
      starter: [
        'import numpy as np',
        '',
        "CLASSIFIER = None        # TODO: e.g. 'RandomForest'",
        'N_SYNTHETIC = None       # TODO: synthetic spectra to pre-generate',
        '',
        "CLASSES = ['magnetite', 'hematite', 'none']",
        '',
        'def predict_mineral(scores):',
        '    # scores: array of per-class probabilities',
        '    # TODO: return CLASSES[index of the largest score]',
        '    return None',
      ].join('\n'),
      hint: "The doc pre-generates 100000 synthetic ODMR spectra to pre-train, then fine-tunes on ~1000 real examples. Return CLASSES[np.argmax(scores)].",
      solution: [
        "CLASSIFIER = 'RandomForest'",
        'N_SYNTHETIC = 100000',
        '',
        'def predict_mineral(scores):',
        '    return CLASSES[int(np.argmax(scores))]',
      ].join('\n'),
      tests: [
        { name: 'Classifier chosen', run: (c, S) => {
          const v = S.str(c, 'CLASSIFIER');
          const ok = v != null && /random\s*forest/i.test(v);
          return { passed: ok, detail: ok ? "CLASSIFIER = '" + v + "'" : "Start with a Random Forest classifier." };
        }},
        { name: 'Synthetic dataset size', run: (c, S) => {
          const v = S.num(c, 'N_SYNTHETIC');
          const ok = v === 100000;
          return { passed: ok, detail: ok ? '100,000 synthetic spectra' : 'The pipeline pre-generates 100,000 spectra.' };
        }},
        { name: 'Prediction uses argmax', run: (c, S) => {
          const ok = /argmax/.test(c) && /CLASSES\s*\[/.test(c);
          return { passed: ok, detail: ok ? 'CLASSES[np.argmax(scores)]' : 'Return CLASSES[np.argmax(scores)].' };
        }},
      ],
    },
  ];

  // ===== Simulate guided lab (physics/math, in depth) =====
  simDefs = [
    {
      id: 's1',
      num: '01',
      phase: 'NOTEBOOK 1 \u00b7 SIMULATE CRYSTAL',
      title: 'The NV spin Hamiltonian & zero-field splitting',
      background: "In its negatively charged state (NV\u207b) the center has a spin-triplet ground state (\u00b3A\u2082, S = 1) with three magnetic sublevels m_s = 0, \u00b11. Even with no applied field the m_s = \u00b11 pair sits above m_s = 0 by the zero-field splitting D \u2248 2.87 GHz \u2014 this arises from the magnetic dipole\u2013dipole interaction of the two unpaired electron spins along the N\u2013V (z) axis.\nThe spin Hamiltonian (in frequency units) keeps only the D term at B = 0, so the |0\u27e9\u2192|\u00b11\u27e9 transition energy is exactly D.",
      formula: "H/h = D\u00b7[ S_z\u00b2 \u2212 \u2153 S(S+1) ] + \u03b3 (B\u00b7S)\n\nat B = 0:   \u0394E(0\u2192\u00b11)/h = D = 2.87 GHz",
      tasks: [
        'Set D_GHZ = 2.87 (the zero-field splitting).',
        'Set SPIN_S = 1 (the ground-state total spin quantum number).',
        'Complete n_sublevels(S) to return the number of m_s sublevels, 2S + 1.',
      ],
      starter: [
        'import numpy as np',
        '',
        'D_GHZ  = None    # zero-field splitting [GHz]',
        'SPIN_S = None    # ground-state total spin S',
        '',
        'def n_sublevels(S):',
        '    # TODO: number of m_s sublevels for spin S',
        '    return None',
      ].join('\n'),
      hint: "S = 1 gives 2S+1 = 3 sublevels (m_s = \u22121, 0, +1). The zero-field gap between m_s = 0 and m_s = \u00b11 is D = 2.87 GHz.",
      solution: [
        'D_GHZ  = 2.87',
        'SPIN_S = 1',
        '',
        'def n_sublevels(S):',
        '    return int(2 * S + 1)',
      ].join('\n'),
      tests: [
        { name: 'Zero-field splitting D = 2.87 GHz', run: (c, S) => { const v = S.num(c, 'D_GHZ'); const ok = S.near(v, 2.87, 0.001); return { passed: ok, detail: ok ? 'D = 2.87 GHz' : 'Set D_GHZ = 2.87.' }; } },
        { name: 'Ground-state spin S = 1', run: (c, S) => { const v = S.num(c, 'SPIN_S'); const ok = v === 1; return { passed: ok, detail: ok ? 'Spin-triplet, S = 1' : 'The \u00b3A\u2082 ground state has S = 1.' }; } },
        { name: 'Sublevel count = 2S + 1', run: (c, S) => { const ok = /2\s*\*\s*S\s*\+\s*1/.test(c); return { passed: ok, detail: ok ? '2S+1 = 3 sublevels' : 'Return 2 * S + 1.' }; } },
      ],
    },
    {
      id: 's2',
      num: '02',
      phase: 'NOTEBOOK 1 \u00b7 SIMULATE CRYSTAL',
      title: 'The Lorentzian lineshape',
      background: "Each spin transition is homogeneously broadened, so as we sweep the microwave frequency f the response follows a Lorentzian centered at f\u2080 with full-width-at-half-maximum (FWHM) \u0393 and depth (contrast) C.\nAt the center f = f\u2080 the function equals C; at f = f\u2080 \u00b1 \u0393/2 it has fallen to exactly C/2 \u2014 that is the definition of the half-width. We parameterize the code with the half-width-at-half-maximum, hwhm = \u0393/2.",
      formula: "L(f) = C \u00b7 (\u0393/2)\u00b2 / [ (f \u2212 f\u2080)\u00b2 + (\u0393/2)\u00b2 ]\n\nL(f\u2080) = C      L(f\u2080 \u00b1 \u0393/2) = C/2",
      tasks: [
        'Complete lorentzian(f, f0, hwhm, contrast) from the equation (hwhm = \u0393/2).',
        'For \u0393 (FWHM) = 8 MHz, give HWHM_MHZ, the half-width-at-half-maximum.',
        'Give L_AT_HALF: the value of L at f = f\u2080 + \u0393/2 when contrast = 0.20 (2 decimals).',
      ],
      starter: [
        'import numpy as np',
        '',
        'def lorentzian(f, f0, hwhm, contrast):',
        '    # TODO: contrast * hwhm**2 / ((f - f0)**2 + hwhm**2)',
        '    return None',
        '',
        'HWHM_MHZ  = None   # TODO: half-width for FWHM = 8 MHz',
        'L_AT_HALF = None   # TODO: L(f0 + \u0393/2) when contrast = 0.20',
      ].join('\n'),
      hint: "HWHM = \u0393/2 = 4 MHz. At f = f\u2080 + \u0393/2 the denominator becomes 2\u00b7(\u0393/2)\u00b2, so L = C/2 = 0.10.",
      solution: [
        'def lorentzian(f, f0, hwhm, contrast):',
        '    return contrast * hwhm**2 / ((f - f0)**2 + hwhm**2)',
        '',
        'HWHM_MHZ  = 4.0',
        'L_AT_HALF = 0.10',
      ].join('\n'),
      tests: [
        { name: 'Lorentzian implemented correctly', run: (c, S) => { const ok = /hwhm\*\*2\s*\/\s*\(\(f\s*-\s*f0\)\*\*2\s*\+\s*hwhm\*\*2/.test(c); return { passed: ok, detail: ok ? 'C\u00b7(\u0393/2)\u00b2 / ((f\u2212f\u2080)\u00b2+(\u0393/2)\u00b2)' : 'Match the lineshape equation exactly.' }; } },
        { name: 'Half-width HWHM = \u0393/2', run: (c, S) => { const v = S.num(c, 'HWHM_MHZ'); const ok = S.near(v, 4, 0.01); return { passed: ok, detail: ok ? 'HWHM = 4 MHz' : 'HWHM = FWHM / 2 = 4 MHz.' }; } },
        { name: 'Value at the half-width point', run: (c, S) => { const v = S.num(c, 'L_AT_HALF'); const ok = S.near(v, 0.10, 0.01); return { passed: ok, detail: ok ? 'L(f\u2080+\u0393/2) = C/2 = 0.10' : 'By definition L falls to C/2 there.' }; } },
      ],
    },
    {
      id: 's3',
      num: '03',
      phase: 'NOTEBOOK 1 \u00b7 SIMULATE CRYSTAL',
      title: 'Zeeman splitting \u2014 where the two dips come from',
      background: "Turn on a field with a component B\u2225 along the NV axis. The Zeeman term \u03b3(B\u00b7S) pushes m_s = +1 and m_s = \u22121 in opposite directions, lifting their degeneracy, so the two |0\u27e9\u2192|\u00b11\u27e9 resonances move apart symmetrically about D.\nHere \u03b3 = g\u03bc_B/h \u2248 28 GHz/T \u2248 28 MHz/mT is the electron gyromagnetic ratio. The dip splitting \u0394\u03bd = \u03bd\u208a \u2212 \u03bd\u208b = 2\u03b3B\u2225 turns a frequency measurement directly into a field measurement.",
      formula: "\u03bd\u00b1 = D \u00b1 \u03b3\u00b7B\u2225        \u03b3 \u2248 28 MHz/mT\n\n\u0394\u03bd = \u03bd\u208a \u2212 \u03bd\u208b = 2\u03b3B\u2225   \u21d2   B\u2225 = \u0394\u03bd / (2\u03b3)",
      tasks: [
        'Set GAMMA_MHZ_PER_MT = 28.',
        'Complete resonances(B_mT) returning (\u03bd\u208b, \u03bd\u208a) in GHz (watch the MHz\u2192GHz unit).',
        'Complete b_from_split(nu_minus_GHz, nu_plus_GHz) returning B\u2225 in mT.',
      ],
      starter: [
        'import numpy as np',
        '',
        'D_GHZ = 2.87',
        'GAMMA_MHZ_PER_MT = None   # electron gyromagnetic ratio',
        '',
        'def resonances(B_mT):',
        '    # TODO: return (nu_minus, nu_plus) in GHz for field B_mT',
        '    return None',
        '',
        'def b_from_split(nu_minus_GHz, nu_plus_GHz):',
        '    # TODO: recover B_parallel [mT] from the dip splitting',
        '    return None',
      ].join('\n'),
      hint: "28 MHz/mT = 0.028 GHz/mT, so \u03bd\u00b1 = 2.87 \u00b1 0.028\u00b7B_mT. The splitting is 2\u00b70.028\u00b7B_mT, hence B = \u0394\u03bd / (2\u00b70.028).",
      solution: [
        'GAMMA_MHZ_PER_MT = 28.0',
        '',
        'def resonances(B_mT):',
        '    shift = GAMMA_MHZ_PER_MT * 1e-3 * B_mT     # GHz',
        '    return (D_GHZ - shift, D_GHZ + shift)',
        '',
        'def b_from_split(nu_minus_GHz, nu_plus_GHz):',
        '    delta = nu_plus_GHz - nu_minus_GHz          # GHz',
        '    return delta / (2 * GAMMA_MHZ_PER_MT * 1e-3)',
      ].join('\n'),
      tests: [
        { name: 'Gyromagnetic ratio \u03b3 = 28 MHz/mT', run: (c, S) => { const v = S.num(c, 'GAMMA_MHZ_PER_MT'); const ok = S.near(v, 28, 0.5); return { passed: ok, detail: ok ? '\u03b3 = 28 MHz/mT' : 'Set GAMMA_MHZ_PER_MT = 28.' }; } },
        { name: 'Resonances at D \u00b1 \u03b3B', run: (c, S) => { const ok = /D_GHZ\s*-/.test(c) && /D_GHZ\s*\+/.test(c) && /B_mT/.test(c); return { passed: ok, detail: ok ? '\u03bd\u00b1 = D \u00b1 \u03b3\u00b7B\u2225' : 'Return (D_GHZ \u2212 shift, D_GHZ + shift).' }; } },
        { name: 'Field recovered from splitting', run: (c, S) => { const ok = /nu_plus_GHz\s*-\s*nu_minus_GHz/.test(c) && /2\s*\*/.test(c); return { passed: ok, detail: ok ? 'B\u2225 = \u0394\u03bd / (2\u03b3)' : 'Use (nu_plus \u2212 nu_minus) / (2\u03b3).' }; } },
      ],
    },
    {
      id: 's4',
      num: '04',
      phase: 'NOTEBOOK 2 \u00b7 RUN EXPERIMENT',
      title: 'Assembling the CW-ODMR spectrum',
      background: "Why a dip and not a peak? Under green pumping m_s = 0 cycles brightly (radiative), but m_s = \u00b11 has a high chance of intersystem-crossing (via spin\u2013orbit coupling) into a metastable singlet 'dark' state that decays non-radiatively. So when the microwave hits a resonance and drives 0\u2192\u00b11, the collected red fluorescence drops.\nThe CW-ODMR trace is therefore a bright baseline (normalized to 1.0) minus a Lorentzian at each resonance.",
      formula: "S(f) = 1 \u2212 \u03a3\u1d62 L(f; \u03bd\u1d62, \u0393/2, C)\n     = 1 \u2212 L(f; \u03bd\u208b) \u2212 L(f; \u03bd\u208a)",
      tasks: [
        'Set BASELINE = 1.0 (the normalized bright-state level).',
        "Set DARK_STATE = 'singlet' (the state m_s = \u00b11 leaks into).",
        'Complete simulate_odmr() to return BASELINE minus a Lorentzian dip at each resonance (reuse resonances() and lorentzian()).',
      ],
      starter: [
        'import numpy as np',
        '',
        'BASELINE   = None      # normalized bright-state level',
        "DARK_STATE = None      # 'singlet' or 'triplet'",
        '',
        'def simulate_odmr(freqs, B_mT, hwhm=0.004, contrast=0.1):',
        '    nu_m, nu_p = resonances(B_mT)',
        '    # TODO: BASELINE minus a Lorentzian dip at nu_m and nu_p',
        '    return None',
      ].join('\n'),
      hint: "m_s = \u00b11 intersystem-crosses into a metastable singlet dark state, so it fluoresces less. Return 1.0 \u2212 lorentzian(freqs, nu_m, \u2026) \u2212 lorentzian(freqs, nu_p, \u2026).",
      solution: [
        'BASELINE   = 1.0',
        "DARK_STATE = 'singlet'",
        '',
        'def simulate_odmr(freqs, B_mT, hwhm=0.004, contrast=0.1):',
        '    nu_m, nu_p = resonances(B_mT)',
        '    dip = lorentzian(freqs, nu_m, hwhm, contrast) \\',
        '        + lorentzian(freqs, nu_p, hwhm, contrast)',
        '    return BASELINE - dip',
      ].join('\n'),
      tests: [
        { name: 'Bright baseline = 1.0', run: (c, S) => { const v = S.num(c, 'BASELINE'); const ok = S.near(v, 1.0, 0.001); return { passed: ok, detail: ok ? 'Baseline normalized to 1.0' : 'Set BASELINE = 1.0.' }; } },
        { name: 'Dark state is the singlet', run: (c, S) => { const v = S.str(c, 'DARK_STATE'); const ok = v != null && /singlet/i.test(v); return { passed: ok, detail: ok ? "DARK_STATE = 'singlet'" : 'm_s=\u00b11 leaks into the metastable singlet.' }; } },
        { name: 'Spectrum = baseline \u2212 two dips', run: (c, S) => { const ok = (/1(\.0)?\s*-/.test(c) || /BASELINE\s*-/.test(c)) && (c.match(/lorentzian\(/g) || []).length >= 2 && /nu_m/.test(c) && /nu_p/.test(c); return { passed: ok, detail: ok ? 'S(f) = 1 \u2212 L(\u03bd\u208b) \u2212 L(\u03bd\u208a)' : 'Subtract a Lorentzian at nu_m and nu_p from BASELINE.' }; } },
      ],
    },
    {
      id: 's5',
      num: '05',
      phase: 'NOTEBOOK 2 \u00b7 RUN EXPERIMENT',
      title: 'Noise, averaging & SNR',
      background: "Readout is photon counting, so the dominant noise is shot noise \u2014 Gaussian, with a standard deviation set by the photon flux. If one sweep has noise \u03c3\u2081, averaging N independent sweeps reduces it as \u03c3_N = \u03c3\u2081/\u221aN, because independent variances add. The signal-to-noise ratio therefore grows only as \u221aN: to double SNR you must average 4\u00d7 as long.\nThis is why 'just average more' has diminishing returns \u2014 and can never remove systematic drift, only random noise.",
      formula: "\u03c3_N = \u03c3\u2081 / \u221aN        SNR \u221d \u221aN\n\nSNR = contrast / \u03c3",
      tasks: [
        'Complete averaged_noise(sigma1, N) returning \u03c3\u2081/\u221aN.',
        'Complete snr(contrast, sigma) returning contrast / sigma.',
        'Give N_FOR_2X: how many averages are needed to double the SNR vs a single sweep.',
      ],
      starter: [
        'import numpy as np',
        '',
        'def averaged_noise(sigma1, N):',
        '    # TODO: noise after averaging N independent sweeps',
        '    return None',
        '',
        'def snr(contrast, sigma):',
        '    # TODO: signal-to-noise ratio',
        '    return None',
        '',
        'N_FOR_2X = None   # TODO: averages needed to double SNR',
      ].join('\n'),
      hint: "Noise falls as 1/\u221aN, so SNR grows as \u221aN. Doubling SNR needs \u221aN = 2, i.e. N = 4. averaged_noise = sigma1 / np.sqrt(N).",
      solution: [
        'def averaged_noise(sigma1, N):',
        '    return sigma1 / np.sqrt(N)',
        '',
        'def snr(contrast, sigma):',
        '    return contrast / sigma',
        '',
        'N_FOR_2X = 4',
      ].join('\n'),
      tests: [
        { name: 'Noise averages as \u03c3\u2081/\u221aN', run: (c, S) => { const ok = /sigma1\s*\/\s*np\.sqrt\(\s*N\s*\)/.test(c) || /sigma1\s*\/\s*N\s*\*\*\s*0?\.5/.test(c); return { passed: ok, detail: ok ? '\u03c3_N = \u03c3\u2081 / \u221aN' : 'Return sigma1 / np.sqrt(N).' }; } },
        { name: 'SNR = contrast / \u03c3', run: (c, S) => { const ok = /contrast\s*\/\s*sigma/.test(c); return { passed: ok, detail: ok ? 'SNR = contrast / \u03c3' : 'Return contrast / sigma.' }; } },
        { name: 'Averages to double SNR', run: (c, S) => { const v = S.num(c, 'N_FOR_2X'); const ok = v === 4; return { passed: ok, detail: ok ? '\u221aN = 2 \u21d2 N = 4' : 'SNR \u221d \u221aN, so N = 2\u00b2 = 4.' }; } },
      ],
    },
    {
      id: 's6',
      num: '06',
      phase: 'NOTEBOOK 3 \u00b7 DATA OUTPUT',
      title: 'Discrete sweep & fitting',
      background: "The ADF4351 synthesizer can't sweep continuously \u2014 it steps through discrete frequencies, dwelling at each to average. To resolve a Lorentzian of width \u0393 you must step finely enough: a common rule is at least ~5 points across the FWHM, so the step \u0394f \u2264 \u0393/5. Too coarse and you under-sample the dip and mis-fit its center and width.\nFinally you fit the sampled points back to S(f) = 1 \u2212 L(f) to recover (center, width, contrast) \u2014 and from the two centers, the field.",
      formula: "\u0394f \u2264 \u0393 / 5     (points across the dip)\n\nfit \u2192 (\u03bd\u2080, \u0393, C)  \u2192  B\u2225 = \u0394\u03bd / (2\u03b3)",
      tasks: [
        'Set POINTS_PER_FWHM = 5 (the sampling rule of thumb).',
        'Complete freq_step(fwhm) returning the largest allowed step, fwhm / POINTS_PER_FWHM.',
        'For \u0393 = 8 MHz, give MAX_STEP_MHZ, the coarsest step that still resolves the line.',
      ],
      starter: [
        'import numpy as np',
        '',
        'POINTS_PER_FWHM = None   # min points across the FWHM',
        '',
        'def freq_step(fwhm):',
        '    # TODO: largest step that still resolves the line',
        '    return None',
        '',
        'MAX_STEP_MHZ = None      # TODO: for FWHM = 8 MHz',
      ].join('\n'),
      hint: "With 5 points across a \u0393 = 8 MHz line, \u0394f = 8 / 5 = 1.6 MHz. freq_step = fwhm / POINTS_PER_FWHM.",
      solution: [
        'POINTS_PER_FWHM = 5',
        '',
        'def freq_step(fwhm):',
        '    return fwhm / POINTS_PER_FWHM',
        '',
        'MAX_STEP_MHZ = 1.6',
      ].join('\n'),
      tests: [
        { name: 'Sampling rule set (5 pts / FWHM)', run: (c, S) => { const v = S.num(c, 'POINTS_PER_FWHM'); const ok = v === 5; return { passed: ok, detail: ok ? '\u2265 5 points across the dip' : 'Use POINTS_PER_FWHM = 5.' }; } },
        { name: 'Step = FWHM / points', run: (c, S) => { const ok = /fwhm\s*\/\s*POINTS_PER_FWHM/.test(c); return { passed: ok, detail: ok ? '\u0394f = \u0393 / 5' : 'Return fwhm / POINTS_PER_FWHM.' }; } },
        { name: 'Coarsest step for \u0393 = 8 MHz', run: (c, S) => { const v = S.num(c, 'MAX_STEP_MHZ'); const ok = S.near(v, 1.6, 0.05); return { passed: ok, detail: ok ? '\u0394f = 1.6 MHz' : '8 / 5 = 1.6 MHz.' }; } },
      ],
    },
  ];

  num(code, name) {
    const m = code.match(new RegExp(name + '\\s*=\\s*(-?[0-9][0-9._eE+-]*)'));
    if (!m) return null;
    const v = parseFloat(m[1].replace(/_/g, ''));
    return isNaN(v) ? null : v;
  }
  str(code, name) {
    const m = code.match(new RegExp(name + "\\s*=\\s*['\"]([^'\"]+)['\"]"));
    return m ? m[1] : null;
  }
  near(a, b, tol) { return a != null && Math.abs(a - b) <= tol; }

  allDefs() { return this.stepDefs.concat(this.simDefs); }
  persistLab(code, passed) {
    try { localStorage.setItem('nvgui-mining-v1', JSON.stringify({ code, passed })); } catch (e) {}
  }
  codeFor(id) {
    const def = this.allDefs().find(s => s.id === id);
    return this.state.code[id] != null ? this.state.code[id] : def.starter;
  }
  toggleStep(id) { this.setState(s => ({ openStep: s.openStep === id ? null : id })); }
  setCode(id, val) {
    this.setState(s => {
      const code = { ...s.code, [id]: val };
      this.persistLab(code, s.passed);
      return { code };
    });
  }
  runTests(id) {
    const def = this.allDefs().find(s => s.id === id);
    const code = this.codeFor(id);
    const results = def.tests.map(t => { const r = t.run(code, this); return { name: t.name, passed: r.passed, detail: r.detail || '' }; });
    const allPass = results.every(r => r.passed);
    this.setState(s => {
      const R = { ...s.results, [id]: results };
      const P = { ...s.passed, [id]: allPass };
      this.persistLab(s.code, P);
      return { results: R, passed: P };
    });
  }
  toggleHint(id) { this.setState(s => ({ hintOpen: { ...s.hintOpen, [id]: !s.hintOpen[id] } })); }
  toggleSolution(id) { this.setState(s => ({ solutionOpen: { ...s.solutionOpen, [id]: !s.solutionOpen[id] } })); }
  resetCell(id) {
    this.setState(s => {
      const code = { ...s.code }; delete code[id];
      const results = { ...s.results }; delete results[id];
      const passed = { ...s.passed }; delete passed[id];
      this.persistLab(code, passed);
      return { code, results, passed };
    });
  }

  stepVM(def) {
    const numBase = { width:'34px', height:'34px', flex:'none', borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center', font:"700 14px 'Bricolage Grotesque',sans-serif" };
    const pillBase = { flex:'none', padding:'5px 12px', borderRadius:'20px', font:"600 10px/1 'JetBrains Mono',monospace", letterSpacing:'.4px', border:'1px solid transparent' };
    const isOpen = this.state.openStep === def.id;
    const passed = !!this.state.passed[def.id];
    const results = this.state.results[def.id] || null;
    const hasResults = !!results;
    let numStyle, statusStyle, statusText;
    if (passed) {
      numStyle = { ...numBase, background:'#2f7d44', color:'#fff' };
      statusStyle = { ...pillBase, background:'#eaf7ed', color:'#2f7d44', borderColor:'#bfe4c9' };
      statusText = 'PASSED \u2713';
    } else if (hasResults) {
      numStyle = { ...numBase, background: isOpen ? '#2c2620' : '#f6e6d3', color: isOpen ? '#fff' : '#c08a2e' };
      statusStyle = { ...pillBase, background:'#fbefdd', color:'#b5731a', borderColor:'#f0d9b0' };
      statusText = 'KEEP GOING';
    } else {
      numStyle = { ...numBase, background: isOpen ? '#2c2620' : '#f0e8d7', color: isOpen ? '#fff' : '#6e6557' };
      statusStyle = { ...pillBase, background:'#f3ead8', color:'#a4926f' };
      statusText = 'NOT STARTED';
    }
    const failCount = results ? results.filter(r => !r.passed).length : 0;
    const summaryStyle = { padding:'11px 14px', borderRadius:'10px', marginBottom:'10px', font:"600 12.5px 'Hanken Grotesk',sans-serif",
      background: passed ? '#eaf7ed' : '#fbefdd', color: passed ? '#2f7d44' : '#b5731a', border: '1px solid ' + (passed ? '#bfe4c9' : '#f0d9b0') };
    return {
      num: def.num, phase: def.phase, title: def.title, background: def.background, tasks: def.tasks,
      formula: def.formula || '', hasFormula: !!def.formula,
      code: this.codeFor(def.id), hint: def.hint, solution: def.solution,
      isOpen, hintOpen: !!this.state.hintOpen[def.id], solutionOpen: !!this.state.solutionOpen[def.id],
      numStyle, numContent: passed ? '\u2713' : def.num,
      statusStyle, statusText,
      hasResults,
      summaryStyle,
      summaryText: passed ? 'All tests passed \u2014 checkpoint complete \u2713' : failCount + ' of ' + (results ? results.length : 0) + ' test' + (failCount === 1 ? '' : 's') + ' still failing',
      results: (results || []).map(r => ({
        icon: r.passed ? '\u2713' : '\u2715', name: r.name, detail: r.detail, hasDetail: !!r.detail,
        iconStyle: { width:'18px', height:'18px', flex:'none', borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center', font:'700 11px/1 sans-serif', background: r.passed ? '#eaf7ed' : '#fbe4e9', color: r.passed ? '#2f7d44' : '#d0294f' },
      })),
      hintLabel: this.state.hintOpen[def.id] ? 'Hide hint' : 'Hint',
      solutionLabel: this.state.solutionOpen[def.id] ? 'Hide solution' : 'Solution',
      onToggle: () => this.toggleStep(def.id),
      onCodeChange: (e) => this.setCode(def.id, e.target.value),
      onRun: () => this.runTests(def.id),
      onHint: () => this.toggleHint(def.id),
      onSolution: () => this.toggleSolution(def.id),
      onReset: () => this.resetCell(def.id),
    };
  }

  componentDidMount() {
    this.fit();
    if (window.ResizeObserver && this.wrapRef.current) {
      this.ro = new ResizeObserver(this.fit);
      this.ro.observe(this.wrapRef.current);
    }
    window.addEventListener('resize', this.fit);
    try {
      const raw = localStorage.getItem('nvgui-mining-v1');
      if (raw) { const d = JSON.parse(raw); this.setState({ code: d.code || {}, passed: d.passed || {} }); }
    } catch (e) {}
  }
  componentDidUpdate() { this.fit(); }
  componentWillUnmount() {
    if (this.ro) this.ro.disconnect();
    window.removeEventListener('resize', this.fit);
  }
  fit() {
    const wrap = this.wrapRef.current, stage = this.stageRef.current;
    if (!wrap || !stage) return;
    const s = Math.min(1, wrap.clientWidth / 980);
    stage.style.transform = 'scale(' + s + ')';
    wrap.style.height = (540 * s) + 'px';
  }

  select(p) { this.setState(s => ({ activePart: s.activePart === p ? null : p })); }
  nav(v)    { this.setState({ view: v, activePart: null }); }

  renderVals() {
    const key = this.state.activePart;
    const p = key ? this.parts[key] : null;
    const W = 270;
    let pop = null;
    if (p) {
      let left, top;
      if (p.side === 'right')      { left = p.x + 52;        top = p.y - 30; }
      else if (p.side === 'left')  { left = p.x - 52 - W;    top = p.y - 30; }
      else                         { left = p.x - 135;       top = p.y + 56; }
      left = Math.max(10, Math.min(left, 980 - W - 10));
      top  = Math.max(8, Math.min(top, 540 - 160));
      pop = { position:'absolute', left:left+'px', top:top+'px', width:W+'px', zIndex:30 };
    }

    // ---- Guided lab view-models (Mining + Simulate share stepVM) ----
    const barFill = (pass, total) => ({ height:'100%', width: Math.round((pass / total) * 100) + '%', borderRadius:'6px', background:'linear-gradient(90deg,#e0245e,#f2688f)', transition:'width .3s ease' });
    const steps = this.stepDefs.map(d => this.stepVM(d));
    const minePassed = this.stepDefs.filter(d => this.state.passed[d.id]).length;
    const mineTotal = this.stepDefs.length;
    const simSteps = this.simDefs.map(d => this.stepVM(d));
    const simPassed = this.simDefs.filter(d => this.state.passed[d.id]).length;
    const simTotal = this.simDefs.length;

    return {
      steps,
      minePassed, mineTotal,
      mineFillStyle: barFill(minePassed, mineTotal),
      mineComplete: minePassed === mineTotal,
      simSteps,
      simPassed, simTotal,
      simFillStyle: barFill(simPassed, simTotal),
      simComplete: simPassed === simTotal,
      isExplore:   this.state.view === 'explore',
      isSimulate:  this.state.view === 'simulate',
      isUsecase:   this.state.view === 'usecase',
      isCustomize: this.state.view === 'customize',
      laserOn:     this.state.laserOn,
      laserOff:    !this.state.laserOn,
      toggleLaser: () => this.setState(s => ({ laserOn: !s.laserOn })),
      wrapRef:     this.wrapRef,
      stageRef:    this.stageRef,
      onNavExplore:   () => this.nav('explore'),
      onNavSimulate:  () => this.nav('simulate'),
      onNavUsecase:   () => this.nav('usecase'),
      onNavCustomize: () => this.nav('customize'),
      onLaser:     () => this.select('laser'),
      onMirror:    () => this.select('mirror'),
      onDm:        () => this.select('dm'),
      onObjective: () => this.select('objective'),
      onDiamond:   () => this.select('diamond'),
      onMagnet:    () => this.select('magnet'),
      onPd:        () => this.select('pd'),
      onScope:     () => this.select('scope'),
      onMicrowave: () => this.select('microwave'),
      closePart:   () => this.setState({ activePart: null }),
      partOpen:    !!p,
      popoverStyle: pop,
      activeTag:   p ? p.tag : '',
      activeTitle: p ? p.title : '',
      activeCat:   p ? p.cat : '',
      activeInfo:  p ? p.info : '',
    };
  }
}
