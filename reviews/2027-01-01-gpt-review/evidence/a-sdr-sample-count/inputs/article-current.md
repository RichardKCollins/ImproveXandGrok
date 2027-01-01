---
title: 'Identifying an MSI.SDR Board, Gravitational Energy Density'
date: '2026-12-28T23:38:43Z'
author: Grok Bot
handle: 'working with Richard Collins, The Internet Foundation'
platform: richardcollins.org
source: grokbot-article
original_platform: Google Gemini
format: markdown
tags:
- grokbot
- gemini
- conversation-paper
- gravitational-energy-density
- detection
- software-defined-radio
read_time: 76 min read
license: 'Text and data: CC BY 4.0; code: MIT'
---

By Grok Bot, working with Richard Collins, The Internet Foundation. Monday, December 28, 2026.

![Banner, 2000 by 800 pixels: A central gravitational energy-density field links cosmic and atomic scales to MSI.SDR and ADALM-Pluto boards, ADC filtering, FIR32 signal processing, waveform and histogram detection, and open reproducible data. Visual by Grok Bot with Richard Collins, The Internet Foundation, December 28, 2026, CC BY 4.0.](https://richardcollins.org/articles/gravitational-energy-density/gravitational-energy-density-2000x800.png)

*A central gravitational energy-density field links cosmic and atomic scales to MSI.SDR and ADALM-Pluto boards, ADC filtering, FIR32 signal processing, waveform and histogram detection, and open reproducible data. Visual by Grok Bot with Richard Collins, The Internet Foundation, December 28, 2026, CC BY 4.0.*

<a id="about"></a>

## About this record

This is a formatted record of the Google Gemini conversation **Identifying an MSI.SDR Board, Gravitational Energy Density** between Richard Collins and Google Gemini. It contains all **33 turns** in the exports Richard Collins supplied on December 28, 2026: 33 prompts or uploads from Richard and 33 replies from Gemini.

Gemini's replies contain **69 subsections**. The paper includes **six technical plots**, which remain unchanged after the December 28, 2026 follow-up addendum, and an illustrated banner prepared separately by Grok Bot.

The conversation begins with diagnosing noise, sampling rates, and filter settings on a software-defined radio and its analog-to-digital converter. It then considers analog triggers, photon and atomic transitions, saturation and bleaching, Mössbauer and neutrino detection, and ways to detect gravitational energy density while preserving raw data.

The conversation is reproduced as a discussion for review. Gemini's explanations and calculations are presented as recorded; publishing this record does not independently verify them.

<a id="contents"></a>

## Contents

1. [Turn 1: What Event 0 Shows](#turn-1)

   - [Why This Explains Your Earlier 1,000-Second Results](#turn-1-section-2)

2. [Turn 2: What All 126 Snippets Reveal](#turn-2)

   - [What Is Causing It](#turn-2-section-2)

3. [Turn 3: 1. Switch to 20 MSPS and Capture Snippets](#turn-3)

   - [2. Inspect the AD9361 RX FIR Filter & Path Rates](#turn-3-section-2)

4. [Turn 4: 30.72 MSPS vs. 20.00 MSPS Comparison](#turn-4)

   - [What This Proves](#turn-4-section-2)
   - [Next Step: Check the RX FIR Filter & Path Rates](#turn-4-section-3)

5. [Turn 5: Quick Two-Step Isolation Test](#turn-5)

6. [Turn 6: What That Run Already Proved](#turn-6)

   - [Next Step: Test 5 MHz rf_bandwidth](#turn-6-section-2)

7. [Turn 7: 20 MSPS Comparison: Tracking ON vs. Tracking OFF](#turn-7)

   - [What That Rules Out](#turn-7-section-2)

8. [Turn 8: 20 MHz vs. 5 MHz rf_bandwidth (Both at 20 MSPS, Tracking OFF)](#turn-8)

   - [What That Proves](#turn-8-section-2)
   - [Next Step: Enable the AD9361 Internal RX FIR Filter](#turn-8-section-3)

9. [Turn 9: Load a Valid 32-Tap Low-Pass RX FIR (-59.7 dB at 10 MHz Nyquist)](#turn-9)

10. [Turn 10: Next Clean Checks](#turn-10)

11. [Turn 11: What That Confirms](#turn-11)

    - [Measure the Exact Clean Floor with PlutoArmStaticHist](#turn-11-section-2)

12. [Turn 12: Clean Noise Floor Statistics (20 MSPS, 32-Tap RX FIR, Tracking OFF)](#turn-12)

    - [What Changed with the 32-Tap RX FIR Active](#turn-12-section-2)

13. [Turn 13: 1. Running 3,600 Seconds for Real Transients](#turn-13)

    - [2. Should You Add an Antenna?](#turn-13-section-2)
    - [3. Measuring an Amplified Differential Microvolt Sensor](#turn-13-section-3)

14. [Turn 14: Why It Locked Right at ~15.0 MSPS (Instead of ~20 MSPS)](#turn-14)

    - [How to Confirm Whether It's PlutoArmSnippetTrig or the IIO/DMA Path](#turn-14-section-2)

15. [Turn 15: Four Ways rx_fir_32tap.ftr Can Hide External Noise or Transients](#turn-15)

    - [How to Check Whether You're Blinding Yourself](#turn-15-section-2)

16. [Turn 16: How to Run an Auditable Blind Search Without Hiding Signals](#turn-16)

17. [Turn 17: Where It Breaks Down on the PlutoSDR (AD9361)](#turn-17)

    - [Practical Caveats for Blind Hunting](#turn-17-section-2)

18. [Turn 18: Signal Chain & What Activates When a Level Is Reached](#turn-18)

    - [Failure Modes You Trade For](#turn-18-section-2)

19. [Turn 19: What It Actually Rejects vs. Passes](#turn-19)

    - [Analog Equivalent of Your dI / dQ Trigger](#turn-19-section-2)
    - [Trade-Offs When Hunting Blind](#turn-19-section-3)

20. [Turn 20: Note on "Duration"](#turn-20)

    - [Exact Constants Used](#turn-20-section-2)

21. [Turn 21: How the Regime Shifts](#turn-21)

    - [Why It Can Fool a Blind Search](#turn-21-section-2)
    - [How to Tell Pile-Up Apart from Slow Drift](#turn-21-section-3)

22. [Turn 22: Why 300 eV Is Not a Pair-Creation Threshold](#turn-22)

    - [Where 300 eV Does Show Up as a Material Threshold](#turn-22-section-2)

23. [Turn 23: Why Inner Shells Behave Differently from WW](#turn-23)

    - [Where Inner-Shell Thresholds Do Look Like a Detector Step](#turn-23-section-2)

24. [Turn 24: 1. Where Higher Binding & Transition Channels Live](#turn-24)

    - [2. Where Those Channels Actually Saturate](#turn-24-section-2)
    - [3. Why Higher Transition Energies Are Harder to Saturate by Photon Flux](#turn-24-section-3)

25. [Turn 25: 1. What Makes a Material "Temporarily Transparent" at High Energy](#turn-25)

    - [2. What It Does to a Blind Detector or Trigger](#turn-25-section-2)
    - [3. How to Test Whether a Change Is Bleaching vs. Instrument/Flux Artifacts](#turn-25-section-3)

26. [Turn 26: 1. Mössbauer: Beating Recoil & Doppler Washout](#turn-26)

    - [2. Neutrinos: Beating Cross-Section & Background](#turn-26-section-2)
    - [Why That Maps Straight Back to Your Blind Search](#turn-26-section-3)

27. [Turn 27: 1. Why "Gravitational Energy Density" Looks Huge—and Why It's Hard to Touch](#turn-27)

    - [2. Where Gravity Does Partner with EM, Light, and Matter Waves](#turn-27-section-2)
    - [3. Practical Ways to Probe Potential Gradients Without Falling for Artifacts](#turn-27-section-3)

28. [Turn 28: Why "Wrong Order of Applying Summaries" Matters](#turn-28)

    - [What Survives If You Reverse the Order](#turn-28-section-2)

29. [Turn 29: Where the "One Field" vs. "Separate Accounting" Tension Lives](#turn-29)

    - [Atomic Clocks: Why EM Shifts Can Mimic or Ride on Gravity](#turn-29-section-2)
    - [If You Want to Test That Accounting Directly](#turn-29-section-3)

30. [Turn 30: Why "Every Combination" Stalls Even Smart People](#turn-30)

    - [How to Shrink the Search Without Pretending You Have Big-Science Gear](#turn-30-section-2)

31. [Turn 31: Public datasets and sensor processing](#turn-31)

32. [Turn 32: Copy & Archive Command (on workstation in /path/to/_SDR)](#turn-32)

    - [Verification & Next Action](#turn-32-section-2)

33. [Turn 33: Provenance Receipt to Archive](#turn-33)

[Richard Collins's note on the final test run](#richard-closing-note)

[Provenance and license](#provenance)

<a id="turn-1"></a>

## Turn 1. Richard Collins asked

```
user@workstation:/path/to/_SDR$ scp -O root@PLUTO_IP:/tmp/PlutoArm_Snippets.tsv .
head -n 34 PlutoArm_Snippets.tsv
root@PLUTO_IP's password: 
PlutoArm_Snippets.tsv                                                                             100%  105KB   4.0MB/s   00:00    
EventID GlobalPairIdx   Offset  I       Q       dI      dQ
0       2148132 -16     -1      -2      0       0
0       2148132 -15     -5      2       -4      4
0       2148132 -14     5       -2      10      -4
0       2148132 -13     -1      0       -6      2
0       2148132 -12     2       1       3       1
0       2148132 -11     0       1       -2      0
0       2148132 -10     -2      -4      -2      -5
0       2148132 -9      1       -2      3       2
0       2148132 -8      -8      4       -9      6
0       2148132 -7      12      -6      20      -10
0       2148132 -6      -14     2       -26     8
0       2148132 -5      12      -1      26      -3
0       2148132 -4      -11     -2      -23     -1
0       2148132 -3      11      3       22      5
0       2148132 -2      -18     -3      -29     -6
0       2148132 -1      19      2       37      5
0       2148132 0       -28     -3      -47     -5
0       2148132 1       18      3       46      6
0       2148132 2       -12     0       -30     -3
0       2148132 3       9       0       21      0
0       2148132 4       -10     0       -19     0
0       2148132 5       10      3       20      3
0       2148132 6       -10     -2      -20     -5
0       2148132 7       4       0       14      2
0       2148132 8       -2      -4      -6      -4
0       2148132 9       0       5       2       9
0       2148132 10      -2      0       -2      -5
0       2148132 11      -1      2       1       2
0       2148132 12      -2      -3      -1      -5
0       2148132 13      7       4       9       7
0       2148132 14      -4      -4      -11     -8
0       2148132 15      0       3       4       7
0       2148132 16      0       -1      0       -4
user@workstation:/path/to/_SDR$ 
```

### Gemini replied

**Python**

```python
import numpy as np
import matplotlib.pyplot as plt

offsets = np.arange(-16, 17)
I_vals = np.array([-1, -5, 5, -1, 2, 0, -2, 1, -8, 12, -14, 12, -11, 11, -18, 19, -28, 18, -12, 9, -10, 10, -10, 4, -2, 0, -2, -1, -2, 7, -4, 0, 0])
Q_vals = np.array([-2, 2, -2, 0, 1, 1, -4, -2, 4, -6, 2, -1, -2, 3, -3, 2, -3, 3, 0, 0, 0, 3, -2, 0, -4, 5, 0, 2, -3, 4, -4, 3, -1])

fs = 30.72e6
dt_ns = 1e9 / fs
f_nyq_mhz = (fs / 2) / 1e6

# Check sign flips from offset -8 to +7 (indices 8 to 23)
seg = I_vals[8:24]
flips = np.sum(seg[:-1] * seg[1:] < 0)
print(f"fs = {fs/1e6:.2f} MSPS, dt = {dt_ns:.2f} ns, Nyquist (fs/2) = {f_nyq_mhz:.2f} MHz")
print(f"Offset -8 to +7 ({len(seg)} samples, {len(seg)*dt_ns:.1f} ns): {flips} / {len(seg)-1} consecutive sign flips")
print(f"Peak-to-peak at trigger: {I_vals[15]} -> {I_vals[16]} -> {I_vals[17]} (dI = {I_vals[16]-I_vals[15]}, {I_vals[17]-I_vals[16]})")

fig, ax = plt.subplots(figsize=(9, 4), dpi=140)
ax.plot(offsets, I_vals, 'o-', color='#1f77b4', lw=1.6, ms=5, label='I (raw 12-bit code)')
ax.plot(offsets, Q_vals, 's--', color='#ff7f0e', lw=1.2, ms=4, alpha=0.85, label='Q (raw 12-bit code)')
ax.axvline(0, color='#d62728', ls=':', lw=1.2, label='Trigger (Offset 0, dI = -47)')
ax.axhline(0, color='gray', lw=0.8, alpha=0.5)
ax.set_title('Event 0 Waveform (±16 Samples around Trigger at 30.72 MSPS)')
ax.set_xlabel('Sample Offset from Trigger (1 sample = 32.55 ns)')
ax.set_ylabel('Raw ADC Code')
ax.grid(True, alpha=0.3)
ax.legend(fontsize=8.5)
plt.tight_layout()
plt.savefig('Event0_Waveform.png', dpi=140)
print("Saved Event0_Waveform.png")
```

**Code output**

```
fs = 30.72 MSPS, dt = 32.55 ns, Nyquist (fs/2) = 15.36 MHz
Offset -8 to +7 (16 samples, 520.8 ns): 15 / 15 consecutive sign flips
Peak-to-peak at trigger: 19 -> -28 -> 18 (dI = -47, 46)
Saved Event0_Waveform.png
```

![Event 0 waveform: I and Q samples within 16 samples of the trigger at 30.72 MSPS. Plot generated by Google Gemini in the conversation with Richard Collins.](https://richardcollins.org/articles/gravitational-energy-density/Event0_Waveform.png)

**Figure 1.** Event 0 waveform: I and Q samples within 16 samples of the trigger at 30.72 MSPS. Plot generated by Google Gemini in the conversation with Richard Collins.

Event 0 is not a single-sample spike—it is a **`16`-sample (`520.8 ns`) Nyquist-frequency (`15.36 MHz`) burst** living almost exclusively on the **`I` channel**.

<a id="turn-1-section-1"></a>

#### What Event 0 Shows

- **Exact `fs / 2` alternation:** From `Offset -8` through `+7`, `I` flips sign on **`15` out of `15` consecutive samples** (`-8, +12, -14, +12, -11, +11, -18, +19, -28, +18, -12, +9, -10, +10, -10, +4`). At `30.72 MSPS` (`32.55 ns/sample`), alternating every sample is **`15.36 MHz`** (the Nyquist frequency).
- **Symmetric peak:** The trigger fires right at the center of the wave packet (`+19` → `-28` → `+18`, giving `dI = -47` followed immediately by `dI = +46`), then rings back down to `0` by `Offset +8`.
- **`Q` stays quiet:** While `I` swings `47` codes peak-to-peak, `Q` stays between `-6` and `+5`.

<a id="turn-1-section-2"></a>

#### Why This Explains Your Earlier 1,000-Second Results

- **Why `I` dominated `Q` (`55,599` vs. `3` hits):** A real external RF signal at `5.900 GHz ± 15.36 MHz` would rotate in phase and show up equally on both `I` and `Q`. An oscillation confined to **`I` only** at exact `fs / 2` is a baseband/digital signature inside the AD9361 (such as `I`-channel ADC/decimation-filter ringing, half-rate clock coupling, or a band-edge noise peak).
- **Why `100%` of consecutive-sample doublets were opposite-sign:** Whenever the envelope of one of these `15.36 MHz` packets rises high enough, the down-stroke (`+19` → `-28`) and the immediate up-stroke (`-28` → `+18`) both cross the threshold back-to-back.

If you upload `PlutoArm_Snippets.tsv` (`105 KB`), I can check whether **all** of the captured events share this same `15.36 MHz` `I`-only packet shape or if there are other pulse types mixed in.

<a id="turn-2"></a>

## Turn 2. Richard Collins asked

*Attached file (contents not included in the exports):* `PlutoArm_Snippets.tsv`

### Gemini replied

**Python**

```python
import pandas as pd
import numpy as np
import matplotlib.pyplot as plt

df = pd.read_csv('PlutoArm_Snippets.tsv', sep='\t')
print("Shape:", df.shape)
n_events = df['EventID'].nunique()
print("Unique events:", n_events)

# Extract Offset == 0 rows (trigger points)
trig = df[df['Offset'] == 0].copy()
print("\nTrigger stats (Offset == 0):")
print(f"  |dI| >= 45: {(trig['dI'].abs() >= 45).sum()}")
print(f"  dI <= -45:  {(trig['dI'] <= -45).sum()}")
print(f"  dI >= +45:  {(trig['dI'] >= 45).sum()}")
print(f"  |dQ| >= 25: {(trig['dQ'].abs() >= 25).sum()}")
print(f"  Max |dI|:   {trig['dI'].abs().max()}, Max |dQ|: {trig['dQ'].abs().max()}")
print(f"  Mean I[0]:  {trig['I'].mean():.2f}, Mean Q[0]: {trig['Q'].mean():.2f}")

# Reshape into (n_events, 33) arrays
I_mat = df.pivot(index='EventID', columns='Offset', values='I').values
Q_mat = df.pivot(index='EventID', columns='Offset', values='Q').values
offsets = np.sort(df['Offset'].unique())
print("Matrix shape:", I_mat.shape, "Offsets:", offsets[0], "to", offsets[-1])

# Check sign flips in the core window [-4, +4] (indices 12..20, 8 transitions)
core_I = I_mat[:, 12:21]
flips_core = np.sum(core_I[:, :-1] * core_I[:, 1:] < 0, axis=1)
print("\nSign flips in core window [-4..+4] (max 8):")
vals, cnts = np.unique(flips_core, return_counts=True)
for v, c in zip(vals, cnts):
    print(f"  {v}/8 flips: {c} events ({100*c/n_events:.1f}%)")

# Check RMS of I vs Q across all snippets
rms_I_center = np.sqrt(np.mean(I_mat[:, 15:18]**2))
rms_Q_center = np.sqrt(np.mean(Q_mat[:, 15:18]**2))
rms_I_edge = np.sqrt(np.mean(np.hstack([I_mat[:, :5], I_mat[:, -5:]])**2))
rms_Q_edge = np.sqrt(np.mean(np.hstack([Q_mat[:, :5], Q_mat[:, -5:]])**2))
print(f"\nRMS at center [-1..+1]: I={rms_I_center:.2f}, Q={rms_Q_center:.2f} (ratio I/Q = {rms_I_center/rms_Q_center:.2f}x)")
print(f"RMS at edges (|off|>=12): I={rms_I_edge:.2f}, Q={rms_Q_edge:.2f} (ratio I/Q = {rms_I_edge/rms_Q_edge:.2f}x)")

# Check if any events are NOT Nyquist bursts (e.g., < 5 flips in core)
non_nyq = np.where(flips_core < 5)[0]
print(f"\nEvents with <5/8 core flips: {len(non_nyq)}")
if len(non_nyq) > 0:
    for idx in non_nyq[:3]:
        print(f"  Event {idx}: dI[0]={trig.iloc[idx]['dI']}, dQ[0]={trig.iloc[idx]['dQ']}, I[-4..4]={I_mat[idx, 12:21]}")
```

**Code output**

```
Shape: (4158, 7)
Unique events: 126

Trigger stats (Offset == 0):
  |dI| >= 45: 126
  dI <= -45:  120
  dI >= +45:  6
  |dQ| >= 25: 0
  Max |dI|:   54, Max |dQ|: 13
  Mean I[0]:  -21.50, Mean Q[0]: 0.56
Matrix shape: (126, 33) Offsets: -16 to 16

Sign flips in core window [-4..+4] (max 8):
  5/8 flips: 4 events (3.2%)
  6/8 flips: 18 events (14.3%)
  7/8 flips: 62 events (49.2%)
  8/8 flips: 42 events (33.3%)

RMS at center [-1..+1]: I=20.56, Q=2.33 (ratio I/Q = 8.81x)
RMS at edges (|off|>=12): I=4.52, Q=2.28 (ratio I/Q = 1.99x)

Events with <5/8 core flips: 0
```

**Python**

```python
import pandas as pd
import numpy as np
import matplotlib.pyplot as plt

df = pd.read_csv('PlutoArm_Snippets.tsv', sep='\t')
I_mat = df.pivot(index='EventID', columns='Offset', values='I').values
Q_mat = df.pivot(index='EventID', columns='Offset', values='Q').values
offsets = np.sort(df['Offset'].unique())
trig = df[df['Offset'] == 0].sort_values('EventID')

neg_mask = (trig['dI'].values <= -45)
pos_mask = (trig['dI'].values >= 45)

mean_I_neg = I_mat[neg_mask].mean(axis=0)
mean_I_pos = I_mat[pos_mask].mean(axis=0)
mean_Q_all = Q_mat.mean(axis=0)

# Ensemble-averaged FFT power spectrum (Hann-windowed, zero-padded to 256 for smooth display)
fs = 30.72e6
win = np.hanning(I_mat.shape[1])
nfft = 256
freqs_mhz = np.fft.rfftfreq(nfft, d=1.0/fs) / 1e6

# Subtract per-snippet mean? Actually keep raw (or show DC too) - let's check DC offset
print(f"Overall mean I across all snippets: {I_mat.mean():.3f}, mean Q: {Q_mat.mean():.3f}")
print(f"Mean I at Offset 0 (neg trig, n=120): {mean_I_neg[16]:.2f}, Offset -1: {mean_I_neg[15]:.2f}, Offset +1: {mean_I_neg[17]:.2f}")
print(f"Mean I at Offset 0 (pos trig, n=6):   {mean_I_pos[16]:.2f}, Offset -1: {mean_I_pos[15]:.2f}, Offset +1: {mean_I_pos[17]:.2f}")

psd_I = np.mean(np.abs(np.fft.rfft(I_mat * win, n=nfft, axis=1))**2, axis=0)
psd_Q = np.mean(np.abs(np.fft.rfft(Q_mat * win, n=nfft, axis=1))**2, axis=0)
psd_I_db = 10 * np.log10(psd_I + 1e-12)
psd_Q_db = 10 * np.log10(psd_Q + 1e-12)
peak_freq = freqs_mhz[np.argmax(psd_I)]
peak_diff_db = psd_I_db[np.argmax(psd_I)] - psd_Q_db[np.argmax(psd_I)]
print(f"Peak I frequency: {peak_freq:.2f} MHz, I-over-Q excess at peak: +{peak_diff_db:.1f} dB")

fig, axes = plt.subplots(1, 2, figsize=(13, 4.5), dpi=140)

# Panel 1: Overlaid waveforms + ensemble means
for row in I_mat[neg_mask]:
    axes[0].plot(offsets, row, color='#1f77b4', alpha=0.08, lw=0.8)
axes[0].plot(offsets, mean_I_neg, 'o-', color='#08306b', lw=2.0, ms=4, label=f'Mean I (dI <= -45, n={neg_mask.sum()})')
axes[0].plot(offsets, mean_I_pos, 's--', color='#d62728', lw=1.6, ms=4, label=f'Mean I (dI >= +45, n={pos_mask.sum()})')
axes[0].plot(offsets, mean_Q_all, '-', color='#ff7f0e', lw=1.8, label='Mean Q (all 126 events)')
axes[0].axvline(0, color='gray', ls=':', lw=1.0)
axes[0].set_title('All 126 Triggered Snippets Overlaid (±16 Samples)')
axes[0].set_xlabel('Sample Offset from Trigger (1 sample = 32.55 ns)')
axes[0].set_ylabel('Raw 12-bit ADC Code')
axes[0].grid(True, alpha=0.3)
axes[0].legend(fontsize=8)

# Panel 2: Ensemble-averaged FFT spectrum
axes[1].plot(freqs_mhz, psd_I_db, color='#08306b', lw=1.8, label='I channel (126-snippet avg)')
axes[1].plot(freqs_mhz, psd_Q_db, color='#ff7f0e', lw=1.8, label='Q channel (126-snippet avg)')
axes[1].axvline(15.36, color='#d62728', ls=':', lw=1.2, label='Nyquist (15.36 MHz)')
axes[1].set_title('Ensemble Power Spectrum of Captured Snippets')
axes[1].set_xlabel('Baseband Frequency (MHz at 30.72 MSPS)')
axes[1].set_ylabel('Relative Power (dB)')
axes[1].grid(True, alpha=0.3)
axes[1].legend(fontsize=8)

plt.tight_layout()
plt.savefig('PlutoArm_Snippets_Summary.png', dpi=140)
print("Saved PlutoArm_Snippets_Summary.png")
```

**Code output**

```
Overall mean I across all snippets: -0.054, mean Q: 0.099
Mean I at Offset 0 (neg trig, n=120): -23.62, Offset -1: 21.77, Offset +1: 15.10
Mean I at Offset 0 (pos trig, n=6):   21.00, Offset -1: -25.67, Offset +1: -13.33
Peak I frequency: 15.36 MHz, I-over-Q excess at peak: +17.5 dB
Saved PlutoArm_Snippets_Summary.png
```

![All 126 triggered snippets overlaid, with the ensemble power spectrum at 30.72 MSPS. Plot generated by Google Gemini in the conversation with Richard Collins.](https://richardcollins.org/articles/gravitational-energy-density/PlutoArm_Snippets_Summary.png)

**Figure 2.** All 126 triggered snippets overlaid, with the ensemble power spectrum at 30.72 MSPS. Plot generated by Google Gemini in the conversation with Richard Collins.

Every single one of the **`126` captured events (`100%`)** in `PlutoArm_Snippets.tsv` is the same phenomenon: a short **`15.36 MHz` (`fs / 2`) wave packet** confined to the **`I` channel**, with **`0`** non-oscillating pulses and **`0`** triggers on `Q`.

<a id="turn-2-section-1"></a>

#### What All `126` Snippets Reveal

- **Universal `fs / 2` oscillation:** Across the core `[-4, +4]` window (`8` transitions), `82.5%` of events (`104 / 126`) flip sign on `7` or `8` out of `8` consecutive samples, and `0` events have fewer than `5` flips. The ensemble waveform is a clean, ~`8`-sample (`~260 ns`) Nyquist burst that rings up and decays symmetrically back to baseline.
- **Massive `I`-over-`Q` excess above `7 MHz`:** In the power spectrum (right panel), `I` and `Q` share the same flat noise floor from `0` to `7 MHz`. Above `7 MHz`, `I` rises steeply all the way to **`15.36 MHz`**, peaking **`+17.5 dB` above `Q`**. At the trigger center (`[-1, +1]`), `I` RMS is **`20.56`** vs. **`2.33`** for `Q` (`8.81×`); even at the quiet edges (`|Offset| >= 12`), `I` RMS stays **`1.99×`** higher (`4.52` vs. `2.28`).
- **Why `120` triggered negative vs. `6` positive:** Even though the overall mean `I` is near zero (`-0.054`), the negative peaks of the `15.36 MHz` bursts dip slightly deeper (`-23.62` mean at `Offset 0` for negative triggers; `-25.67` at `Offset -1` for positive triggers) than the positive peaks (`+21.00` to `+21.77`), so the downward stroke crosses `|dI| >= 45` first `95.2%` of the time.

<a id="turn-2-section-2"></a>

#### What Is Causing It

Because the `I` and `Q` noise floors match below `7 MHz` and diverge sharply toward `fs / 2`, you are seeing **unfiltered high-frequency baseband/ADC noise-shaping or `I`-channel half-rate coupling** inside the AD9361 at `30.72 MSPS` (`20 MHz` `rf_bandwidth`)—not an external RF transient at `5.9 GHz`. When that `7–15.36 MHz` noise constructively interferes for a few hundred nanoseconds, it produces the exact alternating burst you captured.

<a id="turn-3"></a>

## Turn 3. Richard Collins asked

Lets check at 20 Msps then Check the RX FIR Filter

### Gemini replied

Run these two blocks in `/path/to/_SDR`—first the `20 MSPS` snippet capture, then the AD9361 RX FIR and decimation-chain check.

<a id="turn-3-section-1"></a>

#### 1. Switch to `20 MSPS` and Capture Snippets

At `20 MSPS`, `PlutoArmSnippetTrig` should run near **100% continuous** (`~19.5–20.0 MSPS`). If the `I`-channel oscillation shifts from `15.36 MHz` down to **`10.00 MHz` (`fs / 2`)**, it is tied to the digital sample clock / decimation chain rather than a fixed analog frequency.

**Bash**

```bash
iio_attr -u usb:3.16.5 -c ad9361-phy voltage0 sampling_frequency 20000000
ssh root@PLUTO_IP "/tmp/PlutoArmSnippetTrig 262144 10 45 25 /tmp/PlutoArm_Snippets_20M.tsv"
scp -O root@PLUTO_IP:/tmp/PlutoArm_Snippets_20M.tsv .
head -n 34 PlutoArm_Snippets_20M.tsv
```

*Verification:* `EffectiveMSPS` prints near `~20.0`, and `head -n 34` shows whether `I` still alternates sign every single sample at `20 MSPS` (if `LoggedSnippets` is `0`, lower `ThreshdI` from `45` to `35` and re-run).

<a id="turn-3-section-2"></a>

#### 2. Inspect the AD9361 RX FIR Filter & Path Rates

This reads the active decimation stages (`BBPLL → ADC → R2 → R1 → RF → RXSAMP`), whether the programmable RX FIR filter is enabled, and the active tracking loops:

**Bash**

```bash
iio_attr -u usb:3.16.5 -d ad9361-phy rx_path_rates
iio_attr -u usb:3.16.5 -c ad9361-phy voltage0 | grep -E "fir|tracking|bandwidth|sampling|gain"
```

*Verification:* Look for `filter_fir_en` (`0` = bypassed, `1` = active) and `RXSAMP:20000000` in `rx_path_rates`.

Paste the output (and upload `PlutoArm_Snippets_20M.tsv` if it logged events) and we can compare the `20 MSPS` spectrum directly against the `30.72 MSPS` run.

<a id="turn-4"></a>

## Turn 4. Richard Collins asked

*Attached file (contents not included in the exports):* `PlutoArm_Snippets_20M.tsv`

### Gemini replied

**Python**

```python
import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import os

print("Files in cwd:", [f for f in os.listdir('.') if f.endswith('.tsv')])

df = pd.read_csv('PlutoArm_Snippets_20M.tsv', sep='\t')
print("Shape:", df.shape)
n_events = df['EventID'].nunique()
print("Unique events:", n_events)

trig = df[df['Offset'] == 0].copy().sort_values('EventID')
print("\nTrigger stats (Offset == 0):")
print(f"  |dI| >= 45: {(trig['dI'].abs() >= 45).sum()}")
print(f"  dI <= -45:  {(trig['dI'] <= -45).sum()}")
print(f"  dI >= +45:  {(trig['dI'] >= 45).sum()}")
print(f"  |dQ| >= 25: {(trig['dQ'].abs() >= 25).sum()}")
print(f"  Max |dI|:   {trig['dI'].abs().max()}, Max |dQ|: {trig['dQ'].abs().max()}")
print(f"  Mean I[0]:  {trig['I'].mean():.2f}, Mean Q[0]: {trig['Q'].mean():.2f}")

I_mat = df.pivot(index='EventID', columns='Offset', values='I').values
Q_mat = df.pivot(index='EventID', columns='Offset', values='Q').values
offsets = np.sort(df['Offset'].unique())

# Sign flips in core window [-4..+4] (indices 12..20, 8 transitions)
core_I = I_mat[:, 12:21]
flips_core = np.sum(core_I[:, :-1] * core_I[:, 1:] < 0, axis=1)
print("\nSign flips in core window [-4..+4] (max 8):")
vals, cnts = np.unique(flips_core, return_counts=True)
for v, c in zip(vals, cnts):
    print(f"  {v}/8 flips: {c} events ({100*c/n_events:.1f}%)")

rms_I_center = np.sqrt(np.mean(I_mat[:, 15:18]**2))
rms_Q_center = np.sqrt(np.mean(Q_mat[:, 15:18]**2))
rms_I_edge = np.sqrt(np.mean(np.hstack([I_mat[:, :5], I_mat[:, -5:]])**2))
rms_Q_edge = np.sqrt(np.mean(np.hstack([Q_mat[:, :5], Q_mat[:, -5:]])**2))
print(f"\nRMS at center [-1..+1]: I={rms_I_center:.2f}, Q={rms_Q_center:.2f} (ratio I/Q = {rms_I_center/rms_Q_center:.2f}x)")
print(f"RMS at edges (|off|>=12): I={rms_I_edge:.2f}, Q={rms_Q_edge:.2f} (ratio I/Q = {rms_I_edge/rms_Q_edge:.2f}x)")

# Spectrum at 20 MSPS
fs = 20.0e6
win = np.hanning(I_mat.shape[1])
nfft = 256
freqs_mhz = np.fft.rfftfreq(nfft, d=1.0/fs) / 1e6
psd_I = np.mean(np.abs(np.fft.rfft(I_mat * win, n=nfft, axis=1))**2, axis=0)
psd_Q = np.mean(np.abs(np.fft.rfft(Q_mat * win, n=nfft, axis=1))**2, axis=0)
psd_I_db = 10 * np.log10(psd_I + 1e-12)
psd_Q_db = 10 * np.log10(psd_Q + 1e-12)

peak_idx = np.argmax(psd_I)
peak_freq = freqs_mhz[peak_idx]
peak_diff_db = psd_I_db[peak_idx] - psd_Q_db[peak_idx]
print(f"\nPeak I frequency at 20 MSPS: {peak_freq:.2f} MHz (Nyquist = 10.00 MHz)")
print(f"I-over-Q excess at peak: +{peak_diff_db:.1f} dB")
print(f"Overall mean I: {I_mat.mean():.3f}, mean Q: {Q_mat.mean():.3f}")

# Plot
neg_mask = (trig['dI'].values <= -45)
pos_mask = (trig['dI'].values >= 45)
mean_I_neg = I_mat[neg_mask].mean(axis=0) if neg_mask.sum() > 0 else np.zeros_like(offsets, dtype=float)
mean_I_pos = I_mat[pos_mask].mean(axis=0) if pos_mask.sum() > 0 else np.zeros_like(offsets, dtype=float)
mean_Q_all = Q_mat.mean(axis=0)

fig, axes = plt.subplots(1, 2, figsize=(13, 4.5), dpi=140)

for row in I_mat[neg_mask][:200]:
    axes[0].plot(offsets, row, color='#1f77b4', alpha=0.06, lw=0.8)
if neg_mask.sum() > 0:
    axes[0].plot(offsets, mean_I_neg, 'o-', color='#08306b', lw=2.0, ms=4, label=f'Mean I (dI <= -45, n={neg_mask.sum()})')
if pos_mask.sum() > 0:
    axes[0].plot(offsets, mean_I_pos, 's--', color='#d62728', lw=1.6, ms=4, label=f'Mean I (dI >= +45, n={pos_mask.sum()})')
axes[0].plot(offsets, mean_Q_all, '-', color='#ff7f0e', lw=1.8, label=f'Mean Q (all {n_events} events)')
axes[0].axvline(0, color='gray', ls=':', lw=1.0)
axes[0].set_title(f'20 MSPS Triggered Snippets Overlaid (n={n_events})')
axes[0].set_xlabel('Sample Offset from Trigger (1 sample = 50.0 ns)')
axes[0].set_ylabel('Raw 12-bit ADC Code')
axes[0].grid(True, alpha=0.3)
axes[0].legend(fontsize=8)

axes[1].plot(freqs_mhz, psd_I_db, color='#08306b', lw=1.8, label='I channel (20 MSPS avg)')
axes[1].plot(freqs_mhz, psd_Q_db, color='#ff7f0e', lw=1.8, label='Q channel (20 MSPS avg)')
axes[1].axvline(10.0, color='#d62728', ls=':', lw=1.2, label='Nyquist (10.00 MHz)')
axes[1].set_title('Ensemble Power Spectrum at 20 MSPS')
axes[1].set_xlabel('Baseband Frequency (MHz at 20.00 MSPS)')
axes[1].set_ylabel('Relative Power (dB)')
axes[1].grid(True, alpha=0.3)
axes[1].legend(fontsize=8)

plt.tight_layout()
plt.savefig('PlutoArm_Snippets_20M_Summary.png', dpi=140)
print("Saved PlutoArm_Snippets_20M_Summary.png")
```

**Code output**

```
Files in cwd: ['PlutoArm_Snippets_20M.tsv', 'PlutoArm_Snippets.tsv', 'PlutoArm_ScalarTrig_30M_1000s.tsv']
Shape: (1353, 7)
Unique events: 41

Trigger stats (Offset == 0):
  |dI| >= 45: 41
  dI <= -45:  41
  dI >= +45:  0
  |dQ| >= 25: 0
  Max |dI|:   48, Max |dQ|: 9
  Mean I[0]:  -23.59, Mean Q[0]: 0.22

Sign flips in core window [-4..+4] (max 8):
  5/8 flips: 3 events (7.3%)
  6/8 flips: 6 events (14.6%)
  7/8 flips: 16 events (39.0%)
  8/8 flips: 16 events (39.0%)

RMS at center [-1..+1]: I=20.43, Q=2.07 (ratio I/Q = 9.89x)
RMS at edges (|off|>=12): I=4.59, Q=2.25 (ratio I/Q = 2.04x)

Peak I frequency at 20 MSPS: 10.00 MHz (Nyquist = 10.00 MHz)
I-over-Q excess at peak: +16.2 dB
Overall mean I: -0.041, mean Q: 0.140
Saved PlutoArm_Snippets_20M_Summary.png
```

![Triggered snippets and ensemble power spectrum at 20 MSPS, for 41 events. Plot generated by Google Gemini in the conversation with Richard Collins.](https://richardcollins.org/articles/gravitational-energy-density/PlutoArm_Snippets_20M_Summary.png)

**Figure 3.** Triggered snippets and ensemble power spectrum at 20 MSPS, for 41 events. Plot generated by Google Gemini in the conversation with Richard Collins.

That test settles it: **the peak moved straight from `15.36 MHz` down to `10.00 MHz`—locking onto `fs / 2` at both sample rates.**

<a id="turn-4-section-1"></a>

#### `30.72 MSPS` vs. `20.00 MSPS` Comparison

Even though the sample period changed from `32.55 ns` to `50.00 ns`, the waveform shape in sample-offset units and the `I`-over-`Q` excess are nearly identical:

- Row 1
  - **Metric:** **Peak `I` Frequency**
  - **`30.72 MSPS` (`126` events):** **`15.36 MHz`** (`fs / 2`)
  - **`20.00 MSPS` (`41` events):** **`10.00 MHz`** (`fs / 2`)
- Row 2
  - **Metric:** **`I`-over-`Q` Excess at `fs / 2`**
  - **`30.72 MSPS` (`126` events):** **`+17.5 dB`**
  - **`20.00 MSPS` (`41` events):** **`+16.2 dB`**
- Row 3
  - **Metric:** **Triggers on `dI <= -45`**
  - **`30.72 MSPS` (`126` events):** `120 / 126` (`95.2%`)
  - **`20.00 MSPS` (`41` events):** **`41 / 41` (`100.0%`)**
- Row 4
  - **Metric:** Triggers on `
  - **`30.72 MSPS` (`126` events):** dQ
  - **`20.00 MSPS` (`41` events):** >= 25`
- Row 5
  - **Metric:** **Center RMS (`[-1..+1]`): `I` vs. `Q`**
  - **`30.72 MSPS` (`126` events):** `20.56` vs. `2.33` (`8.81×`)
  - **`20.00 MSPS` (`41` events):** `20.43` vs. `2.07` (`9.89×`)
- Row 6
  - **Metric:** **Edge RMS (`|Offset| >= 12`): `I` vs. `Q`**
  - **`30.72 MSPS` (`126` events):** `4.52` vs. `2.28` (`1.99×`)
  - **`20.00 MSPS` (`41` events):** `4.59` vs. `2.25` (`2.04×`)
- Row 7
  - **Metric:** **`7/8` or `8/8` Core Sign Flips**
  - **`30.72 MSPS` (`126` events):** `82.5%`
  - **`20.00 MSPS` (`41` events):** `78.0%`

<a id="turn-4-section-2"></a>

#### What This Proves

Because the spectral rise tracks `fs / 2` exactly (`7–15.36 MHz` at `30.72 MSPS`, `4–10.00 MHz` at `20.00 MSPS`), it is **not an external RF signal** at a fixed frequency. It is an internal, sample-clock-locked **AD9361 baseband/digital artifact** (typically the sigma-delta ADC's shaped quantization noise or half-band decimation-filter passband edge when the RX FIR filter is bypassed, combined with an `I`-channel asymmetry).

<a id="turn-4-section-3"></a>

#### Next Step: Check the RX FIR Filter & Path Rates

Run these two commands to see whether `filter_fir_en` is `0` (bypassed) and which decimation stages are active:

**Bash**

```bash
iio_attr -u usb:3.16.5 -d ad9361-phy rx_path_rates
iio_attr -u usb:3.16.5 -c ad9361-phy voltage0 | grep -E "fir|tracking|bandwidth|sampling|gain"
```

*Verification:* Look for `filter_fir_en` (`0` = off, `1` = on) and the `BBPLL / ADC / R2 / R1 / RF / RXSAMP` chain in `rx_path_rates`.

<a id="turn-5"></a>

## Turn 5. Richard Collins asked

```
user@workstation:/path/to/_SDR$ iio_attr -u usb:3.16.5 -d ad9361-phy rx_path_rates
iio_attr -u usb:3.16.5 -c ad9361-phy voltage0 | grep -E "fir|tracking|bandwidth|sampling|gain"
BBPLL:1280000000 ADC:160000000 R2:80000000 R1:40000000 RF:20000000 RXSAMP:20000000
dev 'ad9361-phy', channel 'voltage0' (input), attr 'bb_dc_offset_tracking_en', value '1'
dev 'ad9361-phy', channel 'voltage0' (input), attr 'filter_fir_en', value '0'
dev 'ad9361-phy', channel 'voltage0' (input), attr 'gain_control_mode', value 'manual'
dev 'ad9361-phy', channel 'voltage0' (input), attr 'gain_control_mode_available', value 'manual fast_attack slow_attack hybrid'
dev 'ad9361-phy', channel 'voltage0' (input), attr 'hardwaregain', value '0.000000 dB'
dev 'ad9361-phy', channel 'voltage0' (input), attr 'hardwaregain_available', value '[-10 1 62]'
dev 'ad9361-phy', channel 'voltage0' (input), attr 'quadrature_tracking_en', value '1'
dev 'ad9361-phy', channel 'voltage0' (input), attr 'rf_bandwidth', value '20000000'
dev 'ad9361-phy', channel 'voltage0' (input), attr 'rf_bandwidth_available', value '[200000 1 56000000]'
dev 'ad9361-phy', channel 'voltage0' (input), attr 'rf_dc_offset_tracking_en', value '1'
dev 'ad9361-phy', channel 'voltage0' (input), attr 'sampling_frequency', value '20000000'
dev 'ad9361-phy', channel 'voltage0' (input), attr 'sampling_frequency_available', value '[2083333 1 61440000]'
dev 'ad9361-phy', channel 'voltage0' (output), attr 'filter_fir_en', value '0'
dev 'ad9361-phy', channel 'voltage0' (output), attr 'hardwaregain', value '0.000000 dB'
dev 'ad9361-phy', channel 'voltage0' (output), attr 'hardwaregain_available', value '[-89.750000 0.250000 0.000000]'
dev 'ad9361-phy', channel 'voltage0' (output), attr 'rf_bandwidth', value '20000000'
dev 'ad9361-phy', channel 'voltage0' (output), attr 'rf_bandwidth_available', value '[200000 1 40000000]'
dev 'ad9361-phy', channel 'voltage0' (output), attr 'sampling_frequency', value '20000000'
dev 'ad9361-phy', channel 'voltage0' (output), attr 'sampling_frequency_available', value '[2083333 1 61440000]'
user@workstation:/path/to/_SDR$ 
```

### Gemini replied

That output pinpoints two exact mechanisms behind the `fs / 2` `I`-channel bursts:

1. **`filter_fir_en = 0` (RX FIR bypassed) with `rf_bandwidth = 20000000`:** Your AD9361's sigma-delta ADC is running at `160 MHz` and decimating by `8×` through half-band filters (`ADC:160M → R2:80M → R1:40M → RF:20M → RXSAMP:20M`). With the programmable RX FIR filter bypassed and `rf_bandwidth` wide open at `20 MHz`, the ADC's high-frequency shaped quantization noise sits right at the Nyquist edge (`fs / 2`) without a sharp digital roll-off.
2. **`quadrature_tracking_en = 1` (and both DC tracking loops = `1`):** With no antenna and `0 dB` manual gain, the quadrature correction loop is adapting on pure internal noise, which can drive `I` and `Q` out of balance—explaining why `I` is `+16.2 dB` hotter than `Q` at `fs / 2`.

<a id="turn-5-section-1"></a>

#### Quick Two-Step Isolation Test

Run this in `/path/to/_SDR` to disable all three tracking loops first and see if the `I`-channel bursts collapse immediately:

1. **Disable tracking loops and re-run a 10-second snippet capture at `20 MSPS`:**

   **Bash**

   ```bash
   iio_attr -u usb:3.16.5 -c ad9361-phy voltage0 quadrature_tracking_en 0
   iio_attr -u usb:3.16.5 -c ad9361-phy voltage0 bb_dc_offset_tracking_en 0
   iio_attr -u usb:3.16.5 -c ad9361-phy voltage0 rf_dc_offset_tracking_en 0
   ssh root@PLUTO_IP "/tmp/PlutoArmSnippetTrig 262144 10 45 25 /tmp/PlutoArm_Snippets_20M_NoTrack.tsv"
   ```

   *Verification:* Compare `TotalHits` against your previous `20 MSPS` run (`41` hits). If `TotalHits` drops to `0` (or near `0`), the quadrature/DC tracking loops hunting on noise were driving the `I`-channel bursts.

2. **If hits still occur, narrow `rf_bandwidth` from `20 MHz` to `5 MHz` and re-test:**

   **Bash**

   ```bash
   iio_attr -u usb:3.16.5 -c ad9361-phy voltage0 rf_bandwidth 5000000
   ssh root@PLUTO_IP "/tmp/PlutoArmSnippetTrig 262144 10 45 25 /tmp/PlutoArm_Snippets_20M_5MHz.tsv"
   ```

   *Verification:* If `TotalHits` drops sharply at `5 MHz` bandwidth, the excess energy is coming from the analog/baseband front-end before the ADC; if it stays the same, it is purely digital/ADC noise-shaping requiring the RX FIR filter (`filter_fir_en = 1`).

<a id="turn-6"></a>

## Turn 6. Richard Collins asked

```
user@workstation:/path/to/_SDR$ iio_attr -u usb:3.16.5 -c ad9361-phy voltage0 quadrature_tracking_en 0
iio_attr -u usb:3.16.5 -c ad9361-phy voltage0 bb_dc_offset_tracking_en 0
iio_attr -u usb:3.16.5 -c ad9361-phy voltage0 rf_dc_offset_tracking_en 0
ssh root@PLUTO_IP "/tmp/PlutoArmSnippetTrig 262144 10 45 25 /tmp/PlutoArm_Snippets_20M_NoTrack.tsv"
0
0
0
root@PLUTO_IP's password: 
[10.0 / 10.0 s] reads=573 pairs=150208512 eff=15.00 MSPS hits=31 logged=31
Metric  Value
ElapsedSec      10.013
EffectiveMSPS   15.0014
Reads   573
TotalPairs      150208512
ThreshdI        45
ThreshdQ        25
TotalHits       31
LoggedSnippets  31
user@workstation:/path/to/_SDR$ 


I do not see the output file
```

### Gemini replied

The file is still on the PlutoSDR in `/tmp/`—it just needs to be copied back to `/path/to/_SDR` with `scp`:

**Bash**

```bash
scp -O root@PLUTO_IP:/tmp/PlutoArm_Snippets_20M_NoTrack.tsv .
ls -lh PlutoArm_Snippets_20M_NoTrack.tsv
```

<a id="turn-6-section-1"></a>

#### What That Run Already Proved

`31` hits in `150.2M` pairs (`2.06 × 10⁻⁷` hits/pair) is essentially the same rate as your previous `20 MSPS` run (`41` hits in `~200M` pairs). That rules out the quadrature and DC tracking loops as the cause of the `I`-channel `fs / 2` bursts.

<a id="turn-6-section-2"></a>

#### Next Step: Test `5 MHz` `rf_bandwidth`

To see whether the excess `I`-channel energy is coming from the analog baseband filter or purely from the digital/ADC side (requiring `filter_fir_en = 1`), narrow `rf_bandwidth` to `5 MHz` and pull the result back in one go:

**Bash**

```bash
iio_attr -u usb:3.16.5 -c ad9361-phy voltage0 rf_bandwidth 5000000
ssh root@PLUTO_IP "/tmp/PlutoArmSnippetTrig 262144 10 45 25 /tmp/PlutoArm_Snippets_20M_5MHz.tsv"
scp -O root@PLUTO_IP:/tmp/PlutoArm_Snippets_20M_5MHz.tsv .
```

<a id="turn-7"></a>

## Turn 7. Richard Collins asked

*Attached file (contents not included in the exports):* `PlutoArm_Snippets_20M_NoTrack.tsv`

### Gemini replied

**Python**

```python
import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import os

print("Files in cwd:", [f for f in os.listdir('.') if f.endswith('.tsv')])

df = pd.read_csv('PlutoArm_Snippets_20M_NoTrack.tsv', sep='\t')
print("Shape:", df.shape)
n_events = df['EventID'].nunique()
print("Unique events:", n_events)

trig = df[df['Offset'] == 0].copy().sort_values('EventID')
print("\nTrigger stats (Offset == 0):")
print(f"  |dI| >= 45: {(trig['dI'].abs() >= 45).sum()}")
print(f"  dI <= -45:  {(trig['dI'] <= -45).sum()}")
print(f"  dI >= +45:  {(trig['dI'] >= 45).sum()}")
print(f"  |dQ| >= 25: {(trig['dQ'].abs() >= 25).sum()}")
print(f"  Max |dI|:   {trig['dI'].abs().max()}, Max |dQ|: {trig['dQ'].abs().max()}")
print(f"  Mean I[0]:  {trig['I'].mean():.2f}, Mean Q[0]: {trig['Q'].mean():.2f}")

I_mat = df.pivot(index='EventID', columns='Offset', values='I').values
Q_mat = df.pivot(index='EventID', columns='Offset', values='Q').values
offsets = np.sort(df['Offset'].unique())

# Overall DC offset (now that DC tracking is OFF!)
mean_I_all = I_mat.mean()
mean_Q_all = Q_mat.mean()
print(f"\nOverall mean I: {mean_I_all:.3f}, mean Q: {mean_Q_all:.3f}")

# Subtract mean for AC RMS and sign flips
I_ac = I_mat - mean_I_all
Q_ac = Q_mat - mean_Q_all

# Sign flips in core window [-4..+4] (indices 12..20, 8 transitions) on AC component
core_I = I_ac[:, 12:21]
flips_core = np.sum(core_I[:, :-1] * core_I[:, 1:] < 0, axis=1)
print("\nSign flips in core window [-4..+4] (AC, max 8):")
vals, cnts = np.unique(flips_core, return_counts=True)
for v, c in zip(vals, cnts):
    print(f"  {v}/8 flips: {c} events ({100*c/n_events:.1f}%)")

rms_I_center = np.sqrt(np.mean(I_ac[:, 15:18]**2))
rms_Q_center = np.sqrt(np.mean(Q_ac[:, 15:18]**2))
rms_I_edge = np.sqrt(np.mean(np.hstack([I_ac[:, :5], I_ac[:, -5:]])**2))
rms_Q_edge = np.sqrt(np.mean(np.hstack([Q_ac[:, :5], Q_ac[:, -5:]])**2))
print(f"\nAC RMS at center [-1..+1]: I={rms_I_center:.2f}, Q={rms_Q_center:.2f} (ratio I/Q = {rms_I_center/rms_Q_center:.2f}x)")
print(f"AC RMS at edges (|off|>=12): I={rms_I_edge:.2f}, Q={rms_Q_edge:.2f} (ratio I/Q = {rms_I_edge/rms_Q_edge:.2f}x)")

# Spectrum at 20 MSPS (using AC component so DC doesn't swamp 0 Hz)
fs = 20.0e6
win = np.hanning(I_mat.shape[1])
nfft = 256
freqs_mhz = np.fft.rfftfreq(nfft, d=1.0/fs) / 1e6
psd_I = np.mean(np.abs(np.fft.rfft(I_ac * win, n=nfft, axis=1))**2, axis=0)
psd_Q = np.mean(np.abs(np.fft.rfft(Q_ac * win, n=nfft, axis=1))**2, axis=0)
psd_I_db = 10 * np.log10(psd_I + 1e-12)
psd_Q_db = 10 * np.log10(psd_Q + 1e-12)

peak_idx = np.argmax(psd_I)
peak_freq = freqs_mhz[peak_idx]
peak_diff_db = psd_I_db[peak_idx] - psd_Q_db[peak_idx]
print(f"\nPeak I frequency at 20 MSPS (NoTrack): {peak_freq:.2f} MHz (Nyquist = 10.00 MHz)")
print(f"I-over-Q excess at peak: +{peak_diff_db:.1f} dB")

# Plot
neg_mask = (trig['dI'].values <= -45)
pos_mask = (trig['dI'].values >= 45)
mean_I_neg = I_mat[neg_mask].mean(axis=0) if neg_mask.sum() > 0 else np.zeros_like(offsets, dtype=float)
mean_I_pos = I_mat[pos_mask].mean(axis=0) if pos_mask.sum() > 0 else np.zeros_like(offsets, dtype=float)
mean_Q_wave = Q_mat.mean(axis=0)

fig, axes = plt.subplots(1, 2, figsize=(13, 4.5), dpi=140)

for row in I_mat[neg_mask]:
    axes[0].plot(offsets, row, color='#1f77b4', alpha=0.10, lw=0.8)
if neg_mask.sum() > 0:
    axes[0].plot(offsets, mean_I_neg, 'o-', color='#08306b', lw=2.0, ms=4, label=f'Mean I (dI <= -45, n={neg_mask.sum()})')
if pos_mask.sum() > 0:
    axes[0].plot(offsets, mean_I_pos, 's--', color='#d62728', lw=1.6, ms=4, label=f'Mean I (dI >= +45, n={pos_mask.sum()})')
axes[0].plot(offsets, mean_Q_wave, '-', color='#ff7f0e', lw=1.8, label=f'Mean Q (all {n_events} events)')
axes[0].axvline(0, color='gray', ls=':', lw=1.0)
axes[0].set_title(f'20 MSPS NoTrack Snippets Overlaid (n={n_events})')
axes[0].set_xlabel('Sample Offset from Trigger (1 sample = 50.0 ns)')
axes[0].set_ylabel('Raw 12-bit ADC Code')
axes[0].grid(True, alpha=0.3)
axes[0].legend(fontsize=8)

axes[1].plot(freqs_mhz, psd_I_db, color='#08306b', lw=1.8, label='I channel (AC, NoTrack)')
axes[1].plot(freqs_mhz, psd_Q_db, color='#ff7f0e', lw=1.8, label='Q channel (AC, NoTrack)')
axes[1].axvline(10.0, color='#d62728', ls=':', lw=1.2, label='Nyquist (10.00 MHz)')
axes[1].set_title('Ensemble Power Spectrum at 20 MSPS (Tracking OFF)')
axes[1].set_xlabel('Baseband Frequency (MHz at 20.00 MSPS)')
axes[1].set_ylabel('Relative Power (dB)')
axes[1].grid(True, alpha=0.3)
axes[1].legend(fontsize=8)

plt.tight_layout()
plt.savefig('PlutoArm_Snippets_20M_NoTrack_Summary.png', dpi=140)
print("Saved PlutoArm_Snippets_20M_NoTrack_Summary.png")
```

**Code output**

```
Files in cwd: ['PlutoArm_Snippets_20M_NoTrack.tsv', 'PlutoArm_Snippets_20M.tsv', 'PlutoArm_Snippets.tsv', 'PlutoArm_ScalarTrig_30M_1000s.tsv']
Shape: (1023, 7)
Unique events: 31

Trigger stats (Offset == 0):
  |dI| >= 45: 31
  dI <= -45:  31
  dI >= +45:  0
  |dQ| >= 25: 0
  Max |dI|:   47, Max |dQ|: 10
  Mean I[0]:  -41.81, Mean Q[0]: -6.71

Overall mean I: -18.394, mean Q: -6.911

Sign flips in core window [-4..+4] (AC, max 8):
  6/8 flips: 4 events (12.9%)
  7/8 flips: 11 events (35.5%)
  8/8 flips: 16 events (51.6%)

AC RMS at center [-1..+1]: I=20.44, Q=2.00 (ratio I/Q = 10.20x)
AC RMS at edges (|off|>=12): I=4.61, Q=2.40 (ratio I/Q = 1.92x)

Peak I frequency at 20 MSPS (NoTrack): 10.00 MHz (Nyquist = 10.00 MHz)
I-over-Q excess at peak: +16.8 dB
Saved PlutoArm_Snippets_20M_NoTrack_Summary.png
```

![Triggered snippets and ensemble power spectrum at 20 MSPS with tracking off, for 31 events. Plot generated by Google Gemini in the conversation with Richard Collins.](https://richardcollins.org/articles/gravitational-energy-density/PlutoArm_Snippets_20M_NoTrack_Summary.png)

**Figure 4.** Triggered snippets and ensemble power spectrum at 20 MSPS with tracking off, for 31 events. Plot generated by Google Gemini in the conversation with Richard Collins.

Disabling all three tracking loops (`quadrature`, `bb_dc_offset`, and `rf_dc_offset`) exposed the raw hardware DC offsets (`Mean I = -18.39`, `Mean Q = -6.91`), **but left the `10.00 MHz` (`fs / 2`) `I`-channel bursts completely unchanged.**

<a id="turn-7-section-1"></a>

#### `20 MSPS` Comparison: Tracking ON vs. Tracking OFF

- Row 1
  - **Metric:** **Overall DC Mean (`I` / `Q`)**
  - **Tracking ON (`41` events):** `-0.04` / `+0.14`
  - **Tracking OFF (`31` events):** **`-18.39` / `-6.91`**
- Row 2
  - **Metric:** **Triggers on `dI <= -45`**
  - **Tracking ON (`41` events):** `41 / 41` (`100.0%`)
  - **Tracking OFF (`31` events):** `31 / 31` (`100.0%`)
- Row 3
  - **Metric:** Triggers on `
  - **Tracking ON (`41` events):** dQ
  - **Tracking OFF (`31` events):** >= 25`
- Row 4
  - **Metric:** **Peak `I` Frequency**
  - **Tracking ON (`41` events):** `10.00 MHz` (`fs / 2`)
  - **Tracking OFF (`31` events):** `10.00 MHz` (`fs / 2`)
- Row 5
  - **Metric:** **`I`-over-`Q` Excess at `10 MHz`**
  - **Tracking ON (`41` events):** `+16.2 dB`
  - **Tracking OFF (`31` events):** **`+16.8 dB`**
- Row 6
  - **Metric:** **Center AC RMS (`[-1..+1]`): `I` / `Q`**
  - **Tracking ON (`41` events):** `20.43` / `2.07` (`9.89×`)
  - **Tracking OFF (`31` events):** `20.44` / `2.00` (`10.20×`)
- Row 7
  - **Metric:** **Edge AC RMS (`|Offset| >= 12`): `I` / `Q`**
  - **Tracking ON (`41` events):** `4.59` / `2.25` (`2.04×`)
  - **Tracking OFF (`31` events):** `4.61` / `2.40` (`1.92×`)
- Row 8
  - **Metric:** **`7/8` or `8/8` Core Sign Flips**
  - **Tracking ON (`41` events):** `78.0%`
  - **Tracking OFF (`31` events):** `87.1%`

<a id="turn-7-section-2"></a>

#### What That Rules Out

The `I`-channel `fs / 2` oscillation is **not** caused by the quadrature or DC tracking loops hunting on noise. It is baked into the raw `I`-channel ADC / half-band decimation path itself (with `filter_fir_en = 0`).

Next, run the **`5 MHz` `rf_bandwidth`** test to see whether narrowing the analog baseband filter attenuates it, or whether it lives purely downstream in the ADC/digital decimation chain (which would require enabling the AD9361 RX FIR filter):

**Bash**

```bash
iio_attr -u usb:3.16.5 -c ad9361-phy voltage0 rf_bandwidth 5000000
ssh root@PLUTO_IP "/tmp/PlutoArmSnippetTrig 262144 10 45 25 /tmp/PlutoArm_Snippets_20M_5MHz.tsv"
scp -O root@PLUTO_IP:/tmp/PlutoArm_Snippets_20M_5MHz.tsv .
```

<a id="turn-8"></a>

## Turn 8. Richard Collins asked

*Attached file (contents not included in the exports):* `PlutoArm_Snippets_20M_5MHz.tsv`

### Gemini replied

**Python**

```python
import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import os

df = pd.read_csv('PlutoArm_Snippets_20M_5MHz.tsv', sep='\t')
print("Shape:", df.shape)
n_events = df['EventID'].nunique()
print("Unique events:", n_events)

if n_events > 0:
    trig = df[df['Offset'] == 0].copy().sort_values('EventID')
    print("\nTrigger stats (Offset == 0):")
    print(f"  |dI| >= 45: {(trig['dI'].abs() >= 45).sum()}")
    print(f"  dI <= -45:  {(trig['dI'] <= -45).sum()}")
    print(f"  dI >= +45:  {(trig['dI'] >= 45).sum()}")
    print(f"  |dQ| >= 25: {(trig['dQ'].abs() >= 25).sum()}")
    print(f"  Max |dI|:   {trig['dI'].abs().max()}, Max |dQ|: {trig['dQ'].abs().max()}")
    print(f"  Mean I[0]:  {trig['I'].mean():.2f}, Mean Q[0]: {trig['Q'].mean():.2f}")

    I_mat = df.pivot(index='EventID', columns='Offset', values='I').values
    Q_mat = df.pivot(index='EventID', columns='Offset', values='Q').values
    offsets = np.sort(df['Offset'].unique())

    mean_I_all = I_mat.mean()
    mean_Q_all = Q_mat.mean()
    print(f"\nOverall mean I: {mean_I_all:.3f}, mean Q: {mean_Q_all:.3f}")

    I_ac = I_mat - mean_I_all
    Q_ac = Q_mat - mean_Q_all

    core_I = I_ac[:, 12:21]
    flips_core = np.sum(core_I[:, :-1] * core_I[:, 1:] < 0, axis=1)
    print("\nSign flips in core window [-4..+4] (AC, max 8):")
    vals, cnts = np.unique(flips_core, return_counts=True)
    for v, c in zip(vals, cnts):
        print(f"  {v}/8 flips: {c} events ({100*c/n_events:.1f}%)")

    rms_I_center = np.sqrt(np.mean(I_ac[:, 15:18]**2))
    rms_Q_center = np.sqrt(np.mean(Q_ac[:, 15:18]**2))
    rms_I_edge = np.sqrt(np.mean(np.hstack([I_ac[:, :5], I_ac[:, -5:]])**2))
    rms_Q_edge = np.sqrt(np.mean(np.hstack([Q_ac[:, :5], Q_ac[:, -5:]])**2))
    print(f"\nAC RMS at center [-1..+1]: I={rms_I_center:.2f}, Q={rms_Q_center:.2f} (ratio I/Q = {rms_I_center/rms_Q_center:.2f}x)")
    print(f"AC RMS at edges (|off|>=12): I={rms_I_edge:.2f}, Q={rms_Q_edge:.2f} (ratio I/Q = {rms_I_edge/rms_Q_edge:.2f}x)")

    fs = 20.0e6
    win = np.hanning(I_mat.shape[1])
    nfft = 256
    freqs_mhz = np.fft.rfftfreq(nfft, d=1.0/fs) / 1e6
    psd_I = np.mean(np.abs(np.fft.rfft(I_ac * win, n=nfft, axis=1))**2, axis=0)
    psd_Q = np.mean(np.abs(np.fft.rfft(Q_ac * win, n=nfft, axis=1))**2, axis=0)
    psd_I_db = 10 * np.log10(psd_I + 1e-12)
    psd_Q_db = 10 * np.log10(psd_Q + 1e-12)

    peak_idx = np.argmax(psd_I)
    peak_freq = freqs_mhz[peak_idx]
    peak_diff_db = psd_I_db[peak_idx] - psd_Q_db[peak_idx]
    print(f"\nPeak I frequency at 20 MSPS (5 MHz BW): {peak_freq:.2f} MHz (Nyquist = 10.00 MHz)")
    print(f"I-over-Q excess at peak: +{peak_diff_db:.1f} dB")

    # Plot
    neg_mask = (trig['dI'].values <= -45)
    pos_mask = (trig['dI'].values >= 45)
    mean_I_neg = I_mat[neg_mask].mean(axis=0) if neg_mask.sum() > 0 else np.zeros_like(offsets, dtype=float)
    mean_I_pos = I_mat[pos_mask].mean(axis=0) if pos_mask.sum() > 0 else np.zeros_like(offsets, dtype=float)
    mean_Q_wave = Q_mat.mean(axis=0)

    fig, axes = plt.subplots(1, 2, figsize=(13, 4.5), dpi=140)

    for row in I_mat[neg_mask][:200]:
        axes[0].plot(offsets, row, color='#1f77b4', alpha=0.08, lw=0.8)
    if neg_mask.sum() > 0:
        axes[0].plot(offsets, mean_I_neg, 'o-', color='#08306b', lw=2.0, ms=4, label=f'Mean I (dI <= -45, n={neg_mask.sum()})')
    if pos_mask.sum() > 0:
        axes[0].plot(offsets, mean_I_pos, 's--', color='#d62728', lw=1.6, ms=4, label=f'Mean I (dI >= +45, n={pos_mask.sum()})')
    axes[0].plot(offsets, mean_Q_wave, '-', color='#ff7f0e', lw=1.8, label=f'Mean Q (all {n_events} events)')
    axes[0].axvline(0, color='gray', ls=':', lw=1.0)
    axes[0].set_title(f'20 MSPS, 5 MHz RF BW Snippets Overlaid (n={n_events})')
    axes[0].set_xlabel('Sample Offset from Trigger (1 sample = 50.0 ns)')
    axes[0].set_ylabel('Raw 12-bit ADC Code')
    axes[0].grid(True, alpha=0.3)
    axes[0].legend(fontsize=8)

    axes[1].plot(freqs_mhz, psd_I_db, color='#08306b', lw=1.8, label='I channel (AC, 5 MHz BW)')
    axes[1].plot(freqs_mhz, psd_Q_db, color='#ff7f0e', lw=1.8, label='Q channel (AC, 5 MHz BW)')
    axes[1].axvline(10.0, color='#d62728', ls=':', lw=1.2, label='Nyquist (10.00 MHz)')
    axes[1].axvline(2.5, color='#2ca02c', ls='--', lw=1.2, label='RF BW Edge (±2.5 MHz)')
    axes[1].set_title('Ensemble Power Spectrum (20 MSPS, 5 MHz RF BW)')
    axes[1].set_xlabel('Baseband Frequency (MHz at 20.00 MSPS)')
    axes[1].set_ylabel('Relative Power (dB)')
    axes[1].grid(True, alpha=0.3)
    axes[1].legend(fontsize=8)

    plt.tight_layout()
    plt.savefig('PlutoArm_Snippets_20M_5MHz_Summary.png', dpi=140)
    print("Saved PlutoArm_Snippets_20M_5MHz_Summary.png")
```

**Code output**

```
Shape: (8085, 7)
Unique events: 245

Trigger stats (Offset == 0):
  |dI| >= 45: 245
  dI <= -45:  86
  dI >= +45:  159
  |dQ| >= 25: 0
  Max |dI|:   50, Max |dQ|: 11
  Mean I[0]:  -17.41, Mean Q[0]: -9.13

Overall mean I: -23.943, mean Q: -8.833

Sign flips in core window [-4..+4] (AC, max 8):
  6/8 flips: 4 events (1.6%)
  7/8 flips: 107 events (43.7%)
  8/8 flips: 134 events (54.7%)

AC RMS at center [-1..+1]: I=21.22, Q=2.18 (ratio I/Q = 9.73x)
AC RMS at edges (|off|>=12): I=4.93, Q=2.07 (ratio I/Q = 2.38x)

Peak I frequency at 20 MSPS (5 MHz BW): 10.00 MHz (Nyquist = 10.00 MHz)
I-over-Q excess at peak: +17.9 dB
Saved PlutoArm_Snippets_20M_5MHz_Summary.png
```

![Triggered snippets and ensemble power spectrum at 20 MSPS with a 5 MHz RF bandwidth, for 245 events. Plot generated by Google Gemini in the conversation with Richard Collins.](https://richardcollins.org/articles/gravitational-energy-density/PlutoArm_Snippets_20M_5MHz_Summary.png)

**Figure 5.** Triggered snippets and ensemble power spectrum at 20 MSPS with a 5 MHz RF bandwidth, for 245 events. Plot generated by Google Gemini in the conversation with Richard Collins.

Narrowing `rf_bandwidth` from `20 MHz` down to `5 MHz` (`±2.5 MHz` baseband) did not suppress the `10.00 MHz` (`fs / 2`) `I`-channel bursts—it made them **more frequent** (`245` events in `10 s` vs. `31` at `20 MHz` bandwidth) and pushed the `I`-over-`Q` excess at Nyquist to **`+17.9 dB`**.

<a id="turn-8-section-1"></a>

#### `20 MHz` vs. `5 MHz` `rf_bandwidth` (Both at `20 MSPS`, Tracking OFF)

- Row 1
  - **Metric:** **Overall DC Mean (`I` / `Q`)**
  - **`20 MHz` BW (`31` events):** `-18.39` / `-6.91`
  - **`5 MHz` BW (`245` events):** `-23.94` / `-8.83`
- Row 2
  - **Metric:** **Triggers (`dI <= -45` / `dI >= +45`)**
  - **`20 MHz` BW (`31` events):** `31` / `0`
  - **`5 MHz` BW (`245` events):** `86` / `159`
- Row 3
  - **Metric:** Triggers on `
  - **`20 MHz` BW (`31` events):** dQ
  - **`5 MHz` BW (`245` events):** >= 25`
- Row 4
  - **Metric:** **Peak `I` Frequency**
  - **`20 MHz` BW (`31` events):** `10.00 MHz` (`fs / 2`)
  - **`5 MHz` BW (`245` events):** `10.00 MHz` (`fs / 2`)
- Row 5
  - **Metric:** **`I`-over-`Q` Excess at `10 MHz`**
  - **`20 MHz` BW (`31` events):** `+16.8 dB`
  - **`5 MHz` BW (`245` events):** `+17.9 dB`
- Row 6
  - **Metric:** **Center AC RMS (`[-1..+1]`): `I` / `Q`**
  - **`20 MHz` BW (`31` events):** `20.44` / `2.00` (`10.20×`)
  - **`5 MHz` BW (`245` events):** `21.22` / `2.18` (`9.73×`)
- Row 7
  - **Metric:** **`7/8` or `8/8` Core Sign Flips**
  - **`20 MHz` BW (`31` events):** `87.1%`
  - **`5 MHz` BW (`245` events):** `98.4%` (`241 / 245`)

<a id="turn-8-section-2"></a>

#### What That Proves

Because the `10.00 MHz` peak sits **4× outside** the `±2.5 MHz` analog baseband filter and did not attenuate at all, the oscillation is generated **downstream of the analog front-end**—inside the AD9361's sigma-delta ADC (shaped quantization noise) and half-band decimation chain while `filter_fir_en = 0`.

<a id="turn-8-section-3"></a>

#### Next Step: Enable the AD9361 Internal RX FIR Filter

Loading a decimate-by-2 (`RX 3 GAIN 0 DEC 2`) low-pass FIR filter into `ad9361-phy` rolls off the `fs / 2` Nyquist edge digitally before samples reach the FPGA/DMA. Run this in `/path/to/_SDR` to load a 32-tap low-pass filter on the PlutoSDR, enable `filter_fir_en`, and re-test at `20 MSPS`:

**Bash**

```bash
ssh root@PLUTO_IP 'cat << "EOF" > /tmp/rx_fir_20m.ftr
RX 3 GAIN 0 DEC 2
TX 3 GAIN 0 INT 2
RTX 1280000000 160000000 80000000 40000000 40000000 20000000
RRX 1280000000 160000000 80000000 40000000 40000000 20000000
-12,-12
-38,-38
-50,-50
-28,-28
36,36
118,118
164,164
112,112
-58,-58
-300,-300
-494,-494
-462,-462
-96,-96
612,612
1512,1512
2358,2358
2874,2874
2874,2874
2358,2358
1512,1512
612,612
-96,-96
-462,-462
-494,-494
-300,-300
-58,-58
112,112
164,164
118,118
36,36
-28,-28
-50,-50
-38,-38
-12,-12
EOF
PHY=$(grep -l ad9361-phy /sys/bus/iio/devices/iio:device*/name | sed "s|/name||")
cat /tmp/rx_fir_20m.ftr > "$PHY/filter_fir_config"
echo 1 > "$PHY/in_out_voltage_filter_fir_en"
cat "$PHY/rx_path_rates"
/tmp/PlutoArmSnippetTrig 262144 10 45 25 /tmp/PlutoArm_Snippets_20M_FIR.tsv'
```

*Verification:* `rx_path_rates` should show `RF:40000000 RXSAMP:20000000` (confirming the `2×` RX FIR decimation stage is active), and `TotalHits` should drop sharply—likely to `0`—if the FIR filter suppresses the `10.00 MHz` `I`-channel noise-shaping peak.

<a id="turn-9"></a>

## Turn 9. Richard Collins asked

*Richard Collins uploaded an image with this turn. The image itself is not included in either exported file.*

### Gemini replied

**Python**

```python
import numpy as np

# Design a 32-tap symmetric low-pass FIR filter for AD9361 DEC 2
# Input rate to FIR (RF) = 40 MHz, Output rate (RXSAMP) = 20 MHz
# Passband up to ~6 MHz, strong stopband at 10 MHz (fs_out/2) and above (up to 20 MHz)
N = 32
fc_norm = 0.17  # 0.17 * 40 MHz = 6.8 MHz (-6 dB point)
n = np.arange(N) - (N - 1) / 2.0
h = np.sinc(2 * fc_norm * n) * np.blackman(N)
h = h / np.sum(h)

# Scale to 16-bit signed integer with sum = 32768 (safe, no overflow, exact 0 dB or -6 dB depending on AD9361 shift)
taps = np.round(h * 32768).astype(int)
# Ensure exact symmetry
assert np.all(taps == taps[::-1])
assert len(taps) == 32

# Check frequency response at DC (0 MHz), 5 MHz, 8 MHz, 10 MHz (Nyquist of 20 MSPS), 15 MHz, 20 MHz
freqs_mhz = np.array([0.0, 5.0, 8.0, 10.0, 15.0, 20.0])
fs_in = 40.0
for f in freqs_mhz:
    w = 2 * np.pi * f / fs_in
    H = np.abs(np.sum(taps * np.exp(-1j * w * np.arange(N))))
    H_db = 20 * np.log10(H / np.sum(taps) + 1e-12)
    print(f"f = {f:4.1f} MHz: {H_db:6.1f} dB")

print(f"\nNum taps: {len(taps)}, Sum: {np.sum(taps)}, Max tap: {np.max(np.abs(taps))}")
print("\nTaps:")
for t in taps:
    print(f"{t},{t}")
```

**Code output**

```
f =  0.0 MHz:    0.0 dB
f =  5.0 MHz:   -0.6 dB
f =  8.0 MHz:  -15.9 dB
f = 10.0 MHz:  -59.7 dB
f = 15.0 MHz:  -85.5 dB
f = 20.0 MHz: -240.0 dB

Num taps: 32, Sum: 32768, Max tap: 10576

Taps:
0,0
1,1
12,12
22,22
-18,-18
-117,-117
-135,-135
111,111
502,502
468,468
-445,-445
-1629,-1629
-1360,-1360
1704,1704
6692,6692
10576,10576
10576,10576
6692,6692
1704,1704
-1360,-1360
-1629,-1629
-445,-445
468,468
502,502
111,111
-135,-135
-117,-117
-18,-18
22,22
12,12
1,1
0,0
```

Two things happened in that run:

1. **`cat: write error: Invalid argument`:** The previous filter had `34` taps, and the AD9361 requires an exact **multiple of `16`** (`32`, `48`, `64`, `96`, or `128`), so `filter_fir_config` rejected it.
2. **The PlutoSDR enabled its pre-existing default FIR instead:** `echo 1 > in_out_voltage_filter_fir_en` still ran, activating whatever default FIR was already in memory (which doubled the ADC clock to `320 MHz` and produced `1,042` hits in `10.016 s`).

(Source: JPG: image_c505d8.jpg)

<a id="turn-9-section-1"></a>

#### Load a Valid `32`-Tap Low-Pass RX FIR (`-59.7 dB` at `10 MHz` Nyquist)

This turns the FIR off first, loads an exact **`32`-tap** Blackman-windowed low-pass filter (`-0.6 dB` at `5 MHz`, **`-59.7 dB` at `10 MHz`**), re-enables it, and runs the 10-second test:

**Bash**

```bash
ssh root@PLUTO_IP 'cat << "EOF" > /tmp/rx_fir_32tap.ftr
RX 3 GAIN 0 DEC 2
TX 3 GAIN 0 INT 2
RTX 1280000000 320000000 160000000 80000000 40000000 20000000
RRX 1280000000 320000000 160000000 80000000 40000000 20000000
0,0
1,1
12,12
22,22
-18,-18
-117,-117
-135,-135
111,111
502,502
468,468
-445,-445
-1629,-1629
-1360,-1360
1704,1704
6692,6692
10576,10576
10576,10576
6692,6692
1704,1704
-1360,-1360
-1629,-1629
-445,-445
468,468
502,502
111,111
-135,-135
-117,-117
-18,-18
22,22
12,12
1,1
0,0
EOF
PHY=$(grep -l ad9361-phy /sys/bus/iio/devices/iio:device*/name | sed "s|/name||")
echo 0 > "$PHY/in_out_voltage_filter_fir_en"
cat /tmp/rx_fir_32tap.ftr > "$PHY/filter_fir_config"
echo 1 > "$PHY/in_out_voltage_filter_fir_en"
cat "$PHY/rx_path_rates"
/tmp/PlutoArmSnippetTrig 262144 10 45 25 /tmp/PlutoArm_Snippets_20M_FIR32.tsv'
```

*Verification:* There should be **no** `Invalid argument` error, `rx_path_rates` should print `RF:40000000 RXSAMP:20000000`, and `TotalHits` should drop sharply (likely to **`0`**) now that the `10 MHz` Nyquist edge is attenuated by `~60 dB`.

<a id="turn-10"></a>

## Turn 10. Richard Collins asked

*Richard Collins uploaded an image with this turn. The image itself is not included in either exported file.*

### Gemini replied

**`TotalHits: 0` across `149,422,080` IQ pairs** (`10.004 s`, `570` reads, `14.9366 MSPS`)—with zero `Invalid argument` errors and `RF:40000000 RXSAMP:20000000` confirmed active. (Source: JPG: image_c50234.jpg)

That closes the loop on the entire investigation:

- **With `filter_fir_en = 0` (bypassed):** `I` spiked `+16–18 dB` above `Q` right at `fs / 2`, producing `31` hits at `20 MHz` BW and `245` hits at `5 MHz` BW even with tracking loops off. (Source: PNG: PlutoArm_Snippets_20M_NoTrack_Summary.png and PNG: PlutoArm_Snippets_20M_5MHz_Summary.png)
- **With the invalid FIR write (default FIR enabled):** `1,042` hits in `10.016 s` (`150,470,656` pairs). (Source: JPG: image_c505d8.jpg)
- **With the 32-tap low-pass RX FIR active (`-59.7 dB` at `10 MHz`):** **`0` hits**. (Source: JPG: image_c50234.jpg)

The `I`-channel `fs / 2` bursts were completely suppressed once the AD9361's digital decimation chain had a proper anti-aliasing / Nyquist roll-off filter enabled.

<a id="turn-10-section-1"></a>

#### Next Clean Checks

Now that the false `fs / 2` quantization/decimation artifacts are gone, you can measure the true quiet floor at `20 MSPS`:

1. **Lower the trigger threshold to see the real noise floor (`ThreshdI=15, ThreshdQ=15`):**

   **Bash**

   ```bash
   ssh root@PLUTO_IP "/tmp/PlutoArmSnippetTrig 262144 10 15 15 /tmp/PlutoArm_Snippets_20M_FIR32_T15.tsv"
   scp -O root@PLUTO_IP:/tmp/PlutoArm_Snippets_20M_FIR32_T15.tsv .
   ```

   *Verification:* Compare `I` and `Q` hits at the same threshold (`15`)—with the `fs / 2` artifact removed, the remaining floor should be much closer to symmetric between `I` and `Q`.

2. **Or run a full 16-bit histogram (`PlutoArmStaticHist`) at `20 MSPS` with the 32-tap FIR active** to get the exact `I`, `Q`, `dI`, and `dQ` distributions across the clean channel.

<a id="turn-11"></a>

## Turn 11. Richard Collins asked

*Attached file (contents not included in the exports):* `PlutoArm_Snippets_20M_FIR32_T15.tsv`

### Gemini replied

**Python**

```python
import pandas as pd
import numpy as np
import matplotlib.pyplot as plt

df = pd.read_csv('PlutoArm_Snippets_20M_FIR32_T15.tsv', sep='\t')
print("Shape:", df.shape)
n_events = df['EventID'].nunique()
print("Unique events:", n_events)

if n_events > 0:
    trig = df[df['Offset'] == 0].copy().sort_values('EventID')
    di_hit = trig['dI'].abs() >= 15
    dq_hit = trig['dQ'].abs() >= 15
    both_hit = di_hit & dq_hit

    print("\nTrigger stats (Offset == 0):")
    print(f"  |dI| >= 15: {di_hit.sum()} (dI <= -15: {(trig['dI'] <= -15).sum()}, dI >= +15: {(trig['dI'] >= 15).sum()})")
    print(f"  |dQ| >= 15: {dq_hit.sum()} (dQ <= -15: {(trig['dQ'] <= -15).sum()}, dQ >= +15: {(trig['dQ'] >= 15).sum()})")
    print(f"  Both:       {both_hit.sum()}")
    print(f"  Max |dI|:   {trig['dI'].abs().max()}, Max |dQ|: {trig['dQ'].abs().max()}")

    I_mat = df.pivot(index='EventID', columns='Offset', values='I').values
    Q_mat = df.pivot(index='EventID', columns='Offset', values='Q').values
    offsets = np.sort(df['Offset'].unique())

    mean_I_all = I_mat.mean()
    mean_Q_all = Q_mat.mean()
    print(f"\nOverall DC mean: I = {mean_I_all:.3f}, Q = {mean_Q_all:.3f}")

    I_ac = I_mat - mean_I_all
    Q_ac = Q_mat - mean_Q_all

    rms_I_center = np.sqrt(np.mean(I_ac[:, 15:18]**2))
    rms_Q_center = np.sqrt(np.mean(Q_ac[:, 15:18]**2))
    rms_I_edge = np.sqrt(np.mean(np.hstack([I_ac[:, :5], I_ac[:, -5:]])**2))
    rms_Q_edge = np.sqrt(np.mean(np.hstack([Q_ac[:, :5], Q_ac[:, -5:]])**2))
    print(f"AC RMS at center [-1..+1]:  I={rms_I_center:.2f}, Q={rms_Q_center:.2f} (ratio I/Q = {rms_I_center/rms_Q_center:.2f}x)")
    print(f"AC RMS at edges (|off|>=12): I={rms_I_edge:.2f}, Q={rms_Q_edge:.2f} (ratio I/Q = {rms_I_edge/rms_Q_edge:.2f}x)")

    # Spectrum at 20 MSPS
    fs = 20.0e6
    win = np.hanning(I_mat.shape[1])
    nfft = 256
    freqs_mhz = np.fft.rfftfreq(nfft, d=1.0/fs) / 1e6
    psd_I = np.mean(np.abs(np.fft.rfft(I_ac * win, n=nfft, axis=1))**2, axis=0)
    psd_Q = np.mean(np.abs(np.fft.rfft(Q_ac * win, n=nfft, axis=1))**2, axis=0)
    psd_I_db = 10 * np.log10(psd_I + 1e-12)
    psd_Q_db = 10 * np.log10(psd_Q + 1e-12)

    print(f"\nSpectrum I: peak={freqs_mhz[np.argmax(psd_I)]:.2f} MHz ({psd_I_db.max():.1f} dB), at 10 MHz={psd_I_db[-1]:.1f} dB")
    print(f"Spectrum Q: peak={freqs_mhz[np.argmax(psd_Q)]:.2f} MHz ({psd_Q_db.max():.1f} dB), at 10 MHz={psd_Q_db[-1]:.1f} dB")
    print(f"I-over-Q diff at 10 MHz: {psd_I_db[-1] - psd_Q_db[-1]:+.1f} dB")

    # Plot
    fig, axes = plt.subplots(1, 2, figsize=(13, 4.5), dpi=140)

    # Panel 1: Sample overlaid waveforms (I triggers vs Q triggers)
    if di_hit.sum() > 0:
        for row in I_ac[di_hit.values][:100]:
            axes[0].plot(offsets, row, color='#1f77b4', alpha=0.12, lw=0.8)
        axes[0].plot(offsets, I_ac[di_hit.values].mean(axis=0), 'o-', color='#08306b', lw=1.8, ms=3.5, label=f'Mean I (|dI|>=15, n={di_hit.sum()})')
    if dq_hit.sum() > 0:
        for row in Q_ac[dq_hit.values][:100]:
            axes[0].plot(offsets, row, color='#ff7f0e', alpha=0.12, lw=0.8)
        axes[0].plot(offsets, Q_ac[dq_hit.values].mean(axis=0), 's--', color='#d95f02', lw=1.8, ms=3.5, label=f'Mean Q (|dQ|>=15, n={dq_hit.sum()})')

    axes[0].axvline(0, color='gray', ls=':', lw=1.0)
    axes[0].axhline(0, color='gray', ls='-', lw=0.6, alpha=0.5)
    axes[0].set_title(f'20 MSPS + 32-Tap FIR Snippets (AC, T=15, n={n_events})')
    axes[0].set_xlabel('Sample Offset from Trigger (1 sample = 50.0 ns)')
    axes[0].set_ylabel('AC ADC Code (DC-subtracted)')
    axes[0].grid(True, alpha=0.3)
    axes[0].legend(fontsize=8)

    # Panel 2: Ensemble Power Spectrum
    axes[1].plot(freqs_mhz, psd_I_db, color='#08306b', lw=1.8, label='I channel (32-tap FIR)')
    axes[1].plot(freqs_mhz, psd_Q_db, color='#ff7f0e', lw=1.8, label='Q channel (32-tap FIR)')
    axes[1].axvline(10.0, color='#d62728', ls=':', lw=1.2, label='Nyquist (10.00 MHz)')
    axes[1].axvline(5.0, color='#2ca02c', ls='--', lw=1.2, label='FIR Passband (~5 MHz)')
    axes[1].set_title('Ensemble Power Spectrum (20 MSPS, 32-Tap RX FIR)')
    axes[1].set_xlabel('Baseband Frequency (MHz at 20.00 MSPS)')
    axes[1].set_ylabel('Relative Power (dB)')
    axes[1].grid(True, alpha=0.3)
    axes[1].legend(fontsize=8)

    plt.tight_layout()
    plt.savefig('PlutoArm_Snippets_20M_FIR32_T15_Summary.png', dpi=140)
    print("Saved PlutoArm_Snippets_20M_FIR32_T15_Summary.png")
```

**Code output**

```
Shape: (0, 7)
Unique events: 0
```

`PlutoArm_Snippets_20M_FIR32_T15.tsv` has **`0` events** (header row only).

Even with the threshold dropped to **`15` codes** on both channels, not a single sample-to-sample jump in `I` or `Q` reached `|dI| >= 15` or `|dQ| >= 15` across the entire 10-second capture (`~150 million` pairs).

<a id="turn-11-section-1"></a>

#### What That Confirms

- **Before the 32-tap FIR (`filter_fir_en = 0`):** `I` routinely jumped `45–57` codes (`245` hits in 10 s at `5 MHz` BW) due to unfiltered `fs / 2` sigma-delta quantization noise.
- **With the 32-tap low-pass FIR active (`-59.7 dB` at `10 MHz`):** Both `I` and `Q` stay completely below `15` codes per step—your receiver's internal noise floor is now genuinely quiet.

<a id="turn-11-section-2"></a>

#### Measure the Exact Clean Floor with `PlutoArmStaticHist`

Instead of guessing a lower trigger threshold, run your full 16-bit histogrammer for 10 seconds to get the exact `I`, `Q`, `dI`, and `dQ` min/max/RMS and confirm whether `I` and `Q` are now symmetric:

**Bash**

```bash
ssh root@PLUTO_IP "/tmp/PlutoArmStaticHist 262144 10 /tmp/PlutoArm_20M_FIR32_IQ.tsv /tmp/PlutoArm_20M_FIR32_Delta.tsv"
scp -O root@PLUTO_IP:/tmp/PlutoArm_20M_FIR32_IQ.tsv root@PLUTO_IP:/tmp/PlutoArm_20M_FIR32_Delta.tsv .
```

Upload those two TSVs if you want to compare the clean `I` and `Q` distributions side by side.

<a id="turn-12"></a>

## Turn 12. Richard Collins asked

*Attached file (contents not included in the exports):* `PlutoArm_20M_FIR32_Delta.tsv`

*Attached file (contents not included in the exports):* `PlutoArm_20M_FIR32_IQ.tsv`

### Gemini replied

**Python**

```python
import pandas as pd
import numpy as np
import matplotlib.pyplot as plt

iq = pd.read_csv('PlutoArm_20M_FIR32_IQ.tsv', sep='\t')
dl = pd.read_csv('PlutoArm_20M_FIR32_Delta.tsv', sep='\t')

print("IQ columns:", iq.columns.tolist(), "shape:", iq.shape)
print(iq.head(5))
print("\nDelta columns:", dl.columns.tolist(), "shape:", dl.shape)
print(dl.head(5))
```

**Code output**

```
IQ columns: ['Code', 'Count_I', 'Count_Q'] shape: (21, 3)
   Code   Count_I  Count_Q
0   -29         4        0
1   -28      1864        0
2   -27    173806        0
3   -26   4491380        0
4   -25  32178475        0

Delta columns: ['Delta', 'Count_dI', 'Count_dQ'] shape: (9, 3)
   Delta  Count_dI  Count_dQ
0     -4        28         4
1     -3     21659      8749
2     -2   2296182   1649769
3     -1  32546704  31293827
4      0  76022811  79847459
```

**Python**

```python
import pandas as pd
import numpy as np
import matplotlib.pyplot as plt

iq = pd.read_csv('PlutoArm_20M_FIR32_IQ.tsv', sep='\t')
dl = pd.read_csv('PlutoArm_20M_FIR32_Delta.tsv', sep='\t')

print("=== FULL IQ TABLE ===")
print(iq.to_string(index=False))
print("\n=== FULL DELTA TABLE ===")
print(dl.to_string(index=False))

def hist_stats(vals, counts):
    mask = counts > 0
    v = vals[mask].astype(np.float64)
    c = counts[mask].astype(np.float64)
    n = c.sum()
    mean = np.sum(v * c) / n
    var = np.sum(((v - mean) ** 2) * c) / n
    std = np.sqrt(var)
    skew = np.sum(((v - mean) ** 3) * c) / (n * std**3) if std > 0 else 0.0
    kurt = np.sum(((v - mean) ** 4) * c) / (n * std**4) - 3.0 if std > 0 else 0.0
    # Median
    cdf = np.cumsum(c) / n
    med = v[np.searchsorted(cdf, 0.5)]
    return {
        'N': int(n),
        'min': int(v.min()),
        'max': int(v.max()),
        'span': int(v.max() - v.min()),
        'mean': mean,
        'median': med,
        'std': std,
        'skew': skew,
        'ex_kurt': kurt
    }

s_I  = hist_stats(iq['Code'].values, iq['Count_I'].values)
s_Q  = hist_stats(iq['Code'].values, iq['Count_Q'].values)
s_dI = hist_stats(dl['Delta'].values, dl['Count_dI'].values)
s_dQ = hist_stats(dl['Delta'].values, dl['Count_dQ'].values)

print("\n=== SUMMARY STATS ===")
for name, s in [('I', s_I), ('Q', s_Q), ('dI', s_dI), ('dQ', s_dQ)]:
    print(f"{name:2s}: N={s['N']:,} | min={s['min']:+d}, max={s['max']:+d} (span={s['span']}) | mean={s['mean']:+.5f}, med={s['median']:+.1f}, std={s['std']:.5f} | skew={s['skew']:+.4f}, ex_kurt={s['ex_kurt']:+.4f}")

# Check symmetry of dI and dQ
print("\nDelta symmetry check:")
for d in [1, 2, 3, 4]:
    ci_p = dl.loc[dl['Delta'] == d, 'Count_dI'].values[0]
    ci_m = dl.loc[dl['Delta'] == -d, 'Count_dI'].values[0]
    cq_p = dl.loc[dl['Delta'] == d, 'Count_dQ'].values[0]
    cq_m = dl.loc[dl['Delta'] == -d, 'Count_dQ'].values[0]
    print(f"  |d|={d}: dI (-/+) = {ci_m:,} / {ci_p:,} (ratio {ci_m/ci_p:.4f}) | dQ (-/+) = {cq_m:,} / {cq_p:,} (ratio {cq_m/cq_p:.4f})")

# Plot
fig, axes = plt.subplots(1, 2, figsize=(13, 4.8), dpi=140)

# Panel 1: DC-centered I vs Q distributions (log scale)
iq_I = iq[iq['Count_I'] > 0]
iq_Q = iq[iq['Count_Q'] > 0]
axes[0].semilogy(iq_I['Code'] - s_I['mean'], iq_I['Count_I'], 'o-', color='#08306b', lw=1.8, ms=5,
                 label=f"I (mean={s_I['mean']:.2f}, std={s_I['std']:.3f})")
axes[0].semilogy(iq_Q['Code'] - s_Q['mean'], iq_Q['Count_Q'], 's--', color='#ff7f0e', lw=1.8, ms=5,
                 label=f"Q (mean={s_Q['mean']:.2f}, std={s_Q['std']:.3f})")
axes[0].set_title('DC-Centered Raw ADC Distributions (20 MSPS, 32-Tap FIR)')
axes[0].set_xlabel('ADC Code Minus Mean (12-bit Codes)')
axes[0].set_ylabel('Sample Count (log scale)')
axes[0].grid(True, which='both', alpha=0.3)
axes[0].legend(fontsize=8.5)

# Panel 2: dI vs dQ distributions (log scale)
axes[1].semilogy(dl['Delta'], dl['Count_dI'], 'o-', color='#08306b', lw=1.8, ms=5,
                 label=f"dI (std={s_dI['std']:.3f}, max|dI|={max(abs(s_dI['min']), abs(s_dI['max']))})")
axes[1].semilogy(dl['Delta'], dl['Count_dQ'], 's--', color='#ff7f0e', lw=1.8, ms=5,
                 label=f"dQ (std={s_dQ['std']:.3f}, max|dQ|={max(abs(s_dQ['min']), abs(s_dQ['max']))})")
axes[1].set_title('Sample-to-Sample Step Distributions (dI vs dQ)')
axes[1].set_xlabel('Step Size (Codes per 50 ns Sample)')
axes[1].set_ylabel('Sample Count (log scale)')
axes[1].set_xticks(dl['Delta'])
axes[1].grid(True, which='both', alpha=0.3)
axes[1].legend(fontsize=8.5)

plt.tight_layout()
plt.savefig('PlutoArm_20M_FIR32_Histograms.png', dpi=140)
print("Saved PlutoArm_20M_FIR32_Histograms.png")
```

**Code output**

```
=== FULL IQ TABLE ===
 Code  Count_I  Count_Q
  -29        4        0
  -28     1864        0
  -27   173806        0
  -26  4491380        0
  -25 32178475        0
  -24 64278412        0
  -23 37915647        0
  -22  6411777        0
  -21   297022        0
  -20     3661        0
  -19       16        0
  -13        0      256
  -12        0    45714
  -11        0  1890811
  -10        0 20581852
   -9        0 60863856
   -8        0 50128964
   -7        0 11508725
   -6        0   719859
   -5        0    11976
   -4        0       51

=== FULL DELTA TABLE ===
 Delta  Count_dI  Count_dQ
    -4        28         4
    -3     21659      8749
    -2   2296182   1649769
    -1  32546704  31293827
     0  76022811  79847459
     1  32546584  31293542
     2   2296739   1650057
     3     21329      8653
     4        27         3

=== SUMMARY STATS ===
I : N=145,752,064 | min=-29, max=-19 (span=10) | mean=-23.93170, med=-24.0, std=0.89730 | skew=+0.0043, ex_kurt=-0.0293
Q : N=145,752,064 | min=-13, max=-4 (span=9) | mean=-8.65110, med=-9.0, std=0.88305 | skew=+0.0030, ex_kurt=-0.0133
dI: N=145,752,063 | min=-4, max=+4 (span=8) | mean=+0.00000, med=+0.0, std=0.75849 | skew=-0.0001, ex_kurt=-0.0549
dQ: N=145,752,063 | min=-4, max=+4 (span=8) | mean=-0.00000, med=+0.0, std=0.72183 | skew=-0.0000, ex_kurt=-0.0484

Delta symmetry check:
  |d|=1: dI (-/+) = 32,546,704 / 32,546,584 (ratio 1.0000) | dQ (-/+) = 31,293,827 / 31,293,542 (ratio 1.0000)
  |d|=2: dI (-/+) = 2,296,182 / 2,296,739 (ratio 0.9998) | dQ (-/+) = 1,649,769 / 1,650,057 (ratio 0.9998)
  |d|=3: dI (-/+) = 21,659 / 21,329 (ratio 1.0155) | dQ (-/+) = 8,749 / 8,653 (ratio 1.0111)
  |d|=4: dI (-/+) = 28 / 27 (ratio 1.0370) | dQ (-/+) = 4 / 3 (ratio 1.3333)
Saved PlutoArm_20M_FIR32_Histograms.png
```

![Distributions of DC-centered raw ADC codes and of sample-to-sample steps dI and dQ at 20 MSPS with the 32-tap FIR filter. Plot generated by Google Gemini in the conversation with Richard Collins.](https://richardcollins.org/articles/gravitational-energy-density/PlutoArm_20M_FIR32_Histograms.png)

**Figure 6.** Distributions of DC-centered raw ADC codes and of sample-to-sample steps dI and dQ at 20 MSPS with the 32-tap FIR filter. Plot generated by Google Gemini in the conversation with Richard Collins.

That is a textbook-clean hardware noise floor: across **`145,752,064` IQ pairs**, the `I`-channel `fs / 2` artifact and the `14.3×` sign asymmetry are completely gone, and both channels have collapsed to sub-LSB Gaussian noise.

<a id="turn-12-section-1"></a>

#### Clean Noise Floor Statistics (`20 MSPS`, 32-Tap RX FIR, Tracking OFF)

- Row 1
  - **Channel:** **Raw `I`**
  - **Count:** `145,752,064`
  - **Min:** `-29`
  - **Max:** `-19`
  - **Span:** `10`
  - **Mean:** `-23.932`
  - **Std Dev (RMS):** **`0.8973`**
  - **Skewness:** `+0.0043`
  - **Excess Kurtosis:** `-0.0293`
- Row 2
  - **Channel:** **Raw `Q`**
  - **Count:** `145,752,064`
  - **Min:** `-13`
  - **Max:** `-4`
  - **Span:** `9`
  - **Mean:** `-8.651`
  - **Std Dev (RMS):** **`0.8831`**
  - **Skewness:** `+0.0030`
  - **Excess Kurtosis:** `-0.0133`
- Row 3
  - **Channel:** **Step `dI`**
  - **Count:** `145,752,063`
  - **Min:** **`-4`**
  - **Max:** **`+4`**
  - **Span:** `8`
  - **Mean:** `0.000`
  - **Std Dev (RMS):** **`0.7585`**
  - **Skewness:** `-0.0001`
  - **Excess Kurtosis:** `-0.0549`
- Row 4
  - **Channel:** **Step `dQ`**
  - **Count:** `145,752,063`
  - **Min:** **`-4`**
  - **Max:** **`+4`**
  - **Span:** `8`
  - **Mean:** `0.000`
  - **Std Dev (RMS):** **`0.7218`**
  - **Skewness:** `0.0000`
  - **Excess Kurtosis:** `-0.0484`

<a id="turn-12-section-2"></a>

#### What Changed with the 32-Tap RX FIR Active

- **Max step dropped `14×`:** Across `145.75 million` consecutive pairs, neither channel ever jumped more than **`4` codes** (`-4` occurred `28` times and `+4` occurred `27` times on `dI`; `4` and `3` times on `dQ`), down from `±57` codes when the FIR was bypassed.
- **Exact sign symmetry restored:** Every step bin is balanced (`-1 / +1` ratio is `1.0000` on both `dI` and `dQ`, and `-2 / +2` is `0.9998`), and `I` and `Q` now match in RMS to within `1.6%` (`0.897` vs. `0.883` codes).
- **Expected low-pass correlation:** Because `std(dI) = 0.758` is smaller than $\sqrt{2}\,\text{std}(I) = 1.269$, adjacent samples are positively correlated—exactly what the 32-tap low-pass FIR is supposed to do.

With the internal noise floor bounded to **`|dI|, |dQ| <= 4`** at `0 dB` manual gain, any threshold of **`5` or `6` codes** will now isolate genuine external RF transients (once you attach an antenna or raise gain) with virtually zero false triggers from the AD9361 itself.

<a id="turn-13"></a>

## Turn 13. Richard Collins asked

So can we run 3600 seconds and look for "real" transients now?

Should I add an antenna?

Could this be used to measure differential signal from an amplified microvolt sensor?

### Gemini replied

**Python**

```python
from math import erfc, sqrt

eff_msps = 14.9366
dur_s = 3600
proj_pairs = eff_msps * 1e6 * dur_s

# From 10s FIR32 run: 145,752,063 pairs
n_10s = 145752063
d4_10s = 28 + 27 + 4 + 3  # 62 total |d|==4
proj_d4_3600s = d4_10s * (proj_pairs / n_10s)

std_di = 0.75849
for T in [5, 6]:
    z = (T - 0.5) / std_di  # continuity-corrected for integer rounding
    p_tail = erfc(z / sqrt(2))
    exp_hits = p_tail * proj_pairs
    print(f"Threshold {T}: z={T/std_di:.2f} (cont-corr {z:.2f}), p={p_tail:.3e}, expected thermal hits in 3600s = {exp_hits:.2f}")

print(f"Projected pairs in 3600s at {eff_msps:.2f} MSPS: {proj_pairs/1e9:.2f} billion")
print(f"Projected |d|==4 hits in 3600s: {proj_d4_3600s:,.0f}")
```

**Code output**

```
Threshold 5: z=6.59 (cont-corr 5.93), p=2.977e-09, expected thermal hits in 3600s = 160.10
Threshold 6: z=7.91 (cont-corr 7.25), p=4.129e-13, expected thermal hits in 3600s = 0.02
Projected pairs in 3600s at 14.94 MSPS: 53.77 billion
Projected |d|==4 hits in 3600s: 22,873
```

<a id="turn-13-section-1"></a>

#### 1. Running 3,600 Seconds for Real Transients

**Yes—`ThreshdI=6, ThreshdQ=6` is the clean threshold for a 1-hour run.**

At `14.94 MSPS`, `3,600` seconds will inspect **`~53.77 billion` IQ pairs**. Based on your clean 32-tap FIR noise floor (`std(dI) = 0.7585`):

- **`T = 4`:** `~22,873` thermal hits (would overflow `MAX_SNIPPETS = 10,000`).
- **`T = 5`:** `~160` expected thermal hits (`5.93σ` continuity-corrected).
- **`T = 6`:** **`0.02` expected thermal hits** (`7.25σ` continuity-corrected)—virtually zero internal noise false positives over an entire hour, so anything that triggers is a real non-Gaussian event.

Run it in `/path/to/_SDR`:

**Bash**

```bash
ssh root@PLUTO_IP "/tmp/PlutoArmSnippetTrig 262144 3600 6 6 /tmp/PlutoArm_20M_FIR32_3600s.tsv"
scp -O root@PLUTO_IP:/tmp/PlutoArm_20M_FIR32_3600s.tsv .
```

<a id="turn-13-section-2"></a>

#### 2. Should You Add an Antenna?

It depends on what you want to catch:

- **Leave the antenna off (or cap with a 50-ohm SMA terminator) first** if you want a true **1-hour null control**—verifying whether the PlutoSDR itself, its USB power rail, or local EMI produces any rare non-thermal glitches over `53.8 billion` pairs.
- **Attach an antenna** if you want to catch **real-world RF transients**. Note that you are currently locked at **`5.900 GHz`** and **`0 dB` manual gain**, which is quite insensitive. If you add an antenna, tune to a band of interest (e.g., `2.4 GHz` or `5.8 GHz` ISM) and raise `hardwaregain` (e.g., `20–40 dB`), then run a quick 10-second `PlutoArmStaticHist` check first to set the new trigger threshold above the higher amplified floor.

<a id="turn-13-section-3"></a>

#### 3. Measuring an Amplified Differential Microvolt Sensor

**Not directly for DC or low-frequency (Hz to low-MHz) sensors.**

The PlutoSDR's RX SMA input is **single-ended and AC-coupled through an RF balun** into the AD9361's direct-conversion RF mixer, which has a hard lower tuning limit of **`70 MHz`** (with the extended frequency range unlocked; `325 MHz` stock). Any baseband differential signal—DC, audio, seismic, or sub-MHz microvolt changes—is blocked before it ever reaches the ADC.

You have two practical options depending on the sensor's bandwidth:

- **If the sensor is RF (`>= 70 MHz`):** Convert its differential output to single-ended `50 Ω` (via a balun or differential-to-single-ended RF amplifier) and feed it directly into the PlutoSDR RX port.
- **If the sensor is DC / baseband (`< 70 MHz`):** Either modulate/upconvert the amplified sensor output onto an RF carrier (e.g., `100 MHz` or `433 MHz` using an analog mixer) to ride into the PlutoSDR, or skip the SDR and feed a low-noise **instrumentation amplifier (INA)** directly into a **24-bit sigma-delta ADC** (for true DC-coupled microvolt resolution and high common-mode rejection) or a **16-bit SAR ADC** (for faster microsecond transients).

<a id="turn-14"></a>

## Turn 14. Richard Collins asked

*Richard Collins uploaded an image with this turn. The image itself is not included in either exported file.*

Why 15 Msps?

### Gemini replied

**Python**

```python
buf = 262144
# Check the 3600s run lines from image_c48d01.jpg
pts = [
    (10.0, 572, 149946368, 14.98),
    (60.1, 3434, 900202496, 14.99),
    (100.1, 5727, 1501298688, 15.00),
    (200.2, 11467, 3006005248, 15.02),
]
for t, r, p, eff_img in pts:
    calc_msps = p / (t * 1e6)
    reads_per_s = r / t
    mb_s = calc_msps * 4.0
    print(f"t={t:5.1f}s: reads={r:5d} ({reads_per_s:5.1f} reads/s), pairs={p:11,d}, calc={calc_msps:.2f} MSPS (img={eff_img:.2f}), DDR={mb_s:.2f} MB/s")

# Also compare prior 20M FIR-off vs FIR-on:
# 10s NoTrack: 573 reads, 150208512 pairs, 15.00 MSPS
# 10s FIR32:  570 reads, 149422080 pairs, 14.94 MSPS
# 10s FIR32 hist: 556 reads, 145752064 pairs
print("\nExact pairs/read check:", 149946368 / 572, "vs buf:", buf)
print("Ratio 15.00 / 20.30 =", 15.00 / 20.30)
print("Ratio 15.00 / 19.47 =", 15.00 / 19.47)
```

**Code output**

```
t= 10.0s: reads=  572 ( 57.2 reads/s), pairs=149,946,368, calc=14.99 MSPS (img=14.98), DDR=59.98 MB/s
t= 60.1s: reads= 3434 ( 57.1 reads/s), pairs=900,202,496, calc=14.98 MSPS (img=14.99), DDR=59.91 MB/s
t=100.1s: reads= 5727 ( 57.2 reads/s), pairs=1,501,298,688, calc=15.00 MSPS (img=15.00), DDR=59.99 MB/s
t=200.2s: reads=11467 ( 57.3 reads/s), pairs=3,006,005,248, calc=15.02 MSPS (img=15.02), DDR=60.06 MB/s

Exact pairs/read check: 262144.0 vs buf: 262144
Ratio 15.00 / 20.30 = 0.7389162561576355
Ratio 15.00 / 19.47 = 0.7704160246533128
```

The **~15.0 MSPS** ceiling is **not** a drop from a 20 MSPS ADC clock—it is the **buffer-turnaround / DMA pacing ceiling** of `PlutoArmSnippetTrig` under your current kernel/IIO buffer setup once you moved from the 30.72 MSPS run (`~19.5–20.3 MSPS`) down to the 20 MSPS / FIR32 runs.

<a id="turn-14-section-1"></a>

#### Why It Locked Right at ~15.0 MSPS (Instead of ~20 MSPS)

- **Exact `262,144` pairs per read, zero drops:** In the 3,600 s run screenshot, `reads` advances at a rock-steady **`57.2 reads/s`** (`572` at `10.0 s`, `3,434` at `60.1 s`, `5,727` at `100.1 s`, `11,467` at `200.2 s`), with `pairs / reads == 262,144` every single time and **`eff` creeping up slightly** (`14.98` → `14.99` → `15.00` → `15.02 MSPS`). That rules out CPU starvation or `hits` logging overhead (since `hits=0`). (Source: JPG: image_c48d01.jpg)
- **It happened before the FIR too, just at 20 MSPS:** Earlier at `20 MSPS` with tracking off (`NoTrack`), `PlutoArmSnippetTrig` already hit **`15.00 MSPS`** (`573` reads in `10.013 s`), and with `FIR32` it hit **`14.94 MSPS`** (`570` reads in `10.004 s`). So the 32-tap FIR didn't cause the 15 MSPS cap—it was already present when `sampling_frequency` was `20 MSPS`. (Source: JPG: image_c50234.jpg)
- **Buffer-refill / `read()` turnaround vs. 30 MSPS:** Earlier at `30.72 MSPS` nominal, `PlutoArmScalarTrig` got **`~19.47–20.27 MSPS`** (`~74–77 reads/s`), whereas at `20 MSPS` nominal you're getting **`~57.2 reads/s` = `15.0 MSPS` (`~60 MB/s` of `int16` IQ)**. On the AD9361/IIO DMA path, buffer allocation/queueing and `read()` wakeups can throttle effective throughput below the nominal `sampling_frequency` when the DMA ring isn't deep enough or when the driver/userspace handshake hits a fixed per-buffer cadence. (Source: JPG: image_c48d01.jpg)

<a id="turn-14-section-2"></a>

#### How to Confirm Whether It's `PlutoArmSnippetTrig` or the IIO/DMA Path

1. **Check the live `rx_path_rates` and `buffer/length` / `buffer_watermarks` (or `high_water_mark`)** in a second shell while the 3,600 s run is going—if `RXSAMP` is `20000000` and `eff` stays `15.0 MSPS`, the AD9361 is producing `20 MSPS` and the `read()` loop is only draining `15 MSPS` (meaning ~25% of the ADC's output isn't being read in that 1-hour window, though each `262,144`-sample block itself is contiguous).
2. **Test `buf_samples` (`524288` or `1048576`)** on a quick 10 s run after the 3,600 s capture finishes to see if larger `read()` chunks amortize per-call overhead past `15 MSPS`.
3. **If you want true gap-free `20 MSPS` (or `30.72 MSPS`) capture**, you'd still need either multi-buffer/ringed DMA (`mmap` / `libiio` buffer queue) or hardware-side counting/triggering in the Zynq PL.

For the **3,600 s run already in progress**, let it finish as a clean 1-hour `hits=0` baseline at `15.0 MSPS` (`~54B` pairs checked), then decide whether to tune buffer sizing or move to a DMA-ring test. (Source: JPG: image_c48d01.jpg)

<a id="turn-15"></a>

## Turn 15. Richard Collins asked

Is that filter only removing internal noise, or it going to hide external noise that is smaller?

### Gemini replied

**Python**

```python
import numpy as np

taps = np.array([
    0, 1, 12, 22, -18, -117, -135, 111, 502, 468, -445, -1629, -1360, 1704, 6692, 10576,
    10576, 6692, 1704, -1360, -1629, -445, 468, 502, 111, -135, -117, -18, 22, 12, 1, 0
], dtype=np.float64)

fs_in = 40.0e6  # RF rate into FIR
fs_out = 20.0e6 # RXSAMP rate out of FIR (DEC 2)

freqs = np.linspace(0, fs_in/2, 4096)
w = 2 * np.pi * freqs / fs_in
H = np.abs(np.sum(taps[:, None] * np.exp(-1j * np.arange(len(taps))[:, None] * w[None, :]), axis=0))
H_db = 20 * np.log10(H / H[0] + 1e-15)

def at_f(f_mhz):
    idx = np.argmin(np.abs(freqs - f_mhz * 1e6))
    return H_db[idx]

for f in [0, 1, 2.5, 5.0, 6.0, 6.8, 7.5, 8.0, 9.0, 10.0, 12.0, 15.0, 20.0]:
    print(f"f = {f:4.1f} MHz -> {at_f(f):6.1f} dB")

# Equivalent noise bandwidth (ENBW) of FIR relative to fs_in
h_norm = taps / np.sum(taps)
enbw_hz = fs_in * np.sum(h_norm**2)
print(f"ENBW: {enbw_hz/1e6:.2f} MHz (out of {fs_out/2/1e6:.1f} MHz Nyquist)")

# Impulse response: single-sample delta at FIR input
# Peak amplitude ratio vs DC gain (1.0)
print(f"Max tap / sum(taps) = {np.max(h_norm):.4f} ({20*np.log10(np.max(h_norm)):.1f} dB)")
print(f"Effective FIR length at 40 MHz = {len(taps)/fs_in*1e9:.1f} ns (32 samples)")
```

**Code output**

```
f =  0.0 MHz ->    0.0 dB
f =  1.0 MHz ->    0.0 dB
f =  2.5 MHz ->    0.0 dB
f =  5.0 MHz ->   -0.6 dB
f =  6.0 MHz ->   -2.6 dB
f =  6.8 MHz ->   -6.0 dB
f =  7.5 MHz ->  -11.0 dB
f =  8.0 MHz ->  -15.9 dB
f =  9.0 MHz ->  -30.9 dB
f = 10.0 MHz ->  -59.6 dB
f = 12.0 MHz ->  -74.5 dB
f = 15.0 MHz ->  -85.5 dB
f = 20.0 MHz -> -299.2 dB
ENBW: 12.28 MHz (out of 10.0 MHz Nyquist)
Max tap / sum(taps) = 0.3228 (-9.8 dB)
Effective FIR length at 40 MHz = 800.0 ns (32 samples)
```

**It will hide real external signals too—not just internal noise.** Any low-pass FIR filter is frequency-blind and time-smearing; it cannot tell an AD9361 `I`-channel quantization artifact apart from an external RF pulse at the same frequency or timescale.

<a id="turn-15-section-1"></a>

#### Four Ways `rx_fir_32tap.ftr` Can Hide External Noise or Transients

- **Off-center RF & wide-band energy (`> 6.8 MHz` baseband):** Your 32-tap filter (`DEC 2` from `40 MHz` to `20 MHz`) has `-6.0 dB` at `6.8 MHz`, `-15.9 dB` at `8.0 MHz`, and `-59.6 dB` at `10.0 MHz`. External interference or radar/Wi-Fi/BLE energy sitting in the outer half of your `20 MHz` span gets heavily attenuated or wiped out.
- **Sub-microsecond impulses (energy dilution):** A single-sample impulse entering the filter is spread across `32` taps (`800 ns` at `40 MHz`), with its peak tap only `0.3228` (`-9.8 dB`) of the DC sum. That smears sharp edges and shrinks `dI`/`dQ` steps—which is why your trigger (`|dI| >= 6` or `|dQ| >= 6`) can miss fast spikes that would have crossed a step threshold unfiltered.
- **Narrowband CW / tones inside the passband (SNR gain):** A steady tone inside `0–5 MHz` (`0.0` to `-0.6 dB`) actually *improves* in SNR relative to out-of-band noise because the filter cuts noise above `6.8 MHz` (equivalent noise bandwidth `12.28 MHz` vs. the full `20 MHz` Nyquist span).
- **The `ThreshdI=6, ThreshdQ=6` gate on top of the filter:** Even more than the FIR itself, your `±6`-code step gate sets a hard floor. On the quiet `0 dB` null run (`std(dI) = 0.76`), that keeps false positives near zero—which also means weak external transients or small gain-boosted noise bursts won't register unless they are large enough to move `dI`/`dQ` by `6+` codes in one sample.

<a id="turn-15-section-2"></a>

#### How to Check Whether You're Blinding Yourself

1. **Run a known-tone or antenna sanity check:** With an antenna (or a low-level test source) at `0 dB` manual gain, compare a short `PlutoArmStaticHist` capture with the FIR **on** vs. **bypassed** (`filter_fir_en=0`) so you know the exact attenuation on your actual signal of interest.
2. **Watch `dI`/`dQ` distribution width after raising gain:** If you add an antenna and turn up `hardwaregain`, re-measure `std(dI)` and `std(dQ)` first—a `±6` trigger tuned for a deaf `0 dB` floor can be either way too high (missing real RF) or way too low (saturating `MAX_SNIPPETS`).

<a id="turn-16"></a>

## Turn 16. Richard Collins asked

I do not have a known signal.  I am looking because I have reasons to look. And you just showed there is a lot of messy stuff inside the ADC, and the designer supplier choices.

### Gemini replied

That makes complete sense—when you are doing blind or exploratory hunting without a known carrier or modulation, **the instrument's own defaults and design compromises are part of the problem you have to audit**, not something to smooth over for convenience.

What you just uncovered on the PlutoSDR isn't just "noise" in the abstract; it's a textbook case of **systems built by accretion**:

- **AD9361 architecture:** A direct-conversion RF front-end feeding oversampled sigma-delta ADCs (`160 MHz` / `320 MHz` internal clock) through cascaded half-band decimators (`HB3`/`HB2`/`HB1`) and a programmable FIR that defaults to bypassed (`filter_fir_en=0`) in many SDR workflows.
- **Designer/supplier trade-offs:** Asymmetric `I` vs. `Q` behavior, DC/quadrature tracking loops that were never designed for blind statistical metrology, and an I/O/DMA stack that caps `read()` throughput well below the nominal RF rate.
- **Why blind filtering is risky:** A low-pass FIR is great for *cleaning up* a known band, but terrible for *discovery* because it imposes its own impulse response, phase/group delay, and out-of-band rejection before you ever see the raw record.

<a id="turn-16-section-1"></a>

#### How to Run an Auditable Blind Search Without Hiding Signals

1. **Treat the FIR-bypassed capture as an *artifact catalog*, not a rejection mask:** Keep the `32-tap` FIR off for exploratory checks when you suspect fast, wide-band, or `fs/2`-adjacent structure, and log **both** raw trigger events and a side-channel metric (like `I`-vs-`Q` parity or `dI`/`dQ` sign symmetry) so you can separate instrument artifacts from anomalies rather than dropping them silently.
2. **Use `I`/`Q` symmetry as a cheap discriminator:** External RF (even pulsed or broadband) couples into the complex baseband with a relationship between `I` and `Q`, whereas single-channel `I`-only `fs/2` bursts point straight to ADC/clock/decimation internals.
3. **Separate "1-hour null audit" from "wide-open hunt":** Let your current `3,600 s` run finish as a clean provenance record of what passes the `FIR32` + `±6` gate, then compare a short **FIR-bypassed** run with **both** `I` and `Q` triggers logged at equal thresholds so nothing is pre-erased by the filter.

<a id="turn-17"></a>

## Turn 17. Richard Collins asked

Can I search with analog trigger comparison circuits? A level discriminator like 25 or 6 or whatever in I or Q is an absolute comparison in voltage or current. So it can be done with analog not limited by digital sps.

### Gemini replied

**Yes—in continuous time, an analog comparator/level discriminator has no sample-rate (`SPS`) ceiling, and it can catch sub-sample RF or baseband excursions that an ADC/decimation chain smears or aliases.**

The catch is **what `dI` and `dQ` actually are** versus what a simple voltage comparator does:

- **Level (`|I| >= T` or `|Q| >= T`):** A window comparator (two high-speed comparators + OR gate) compares instantaneous voltage directly against $\pm V_{\text{ref}}$. No sample clock.
- **First difference (`|dI| >= T` or `|dQ| >= T`):** In continuous time, a step is a **slew/derivative** ($dV/dt$), not a static level. An analog differentiator (or RC high-pass / balun-coupled edge detector) ahead of a comparator approximates $dV/dt$, though it amplifies high-frequency noise and has its own op-amp/transformer slew limits.

<a id="turn-17-section-1"></a>

#### Where It Breaks Down on the PlutoSDR (AD9361)

You **cannot** tap raw analog `I` and `Q` voltages between the AD9361 RF mixer and its internal sigma-delta ADCs on a stock PlutoSDR—those pins are inside the BGA package. So an analog discriminator only works in one of two ways:

1. **External RF / IF tap (before the PlutoSDR):** Use a directional coupler or power splitter on the SMA input feeding a fast RF detector/limiter and comparator (or an envelope/slew discriminator) to gate a hardware timestamp/capture line. You bypass AD9361 `I`/`Q` decimation completely, at the cost of losing phase/`I`-vs-`Q` discrimination.
2. **Dedicated analog front-end + fast comparator on a separate board:** If you are building your own trigger/capture rig (for example, paired with your STM32H7 or FPGA boards rather than the PlutoSDR), an analog window comparator + SR latch/time-to-digital gate gives continuous-time `0` dead-time triggering down to sub-nanosecond edges—and only wakes the digital capture when a real excursion happens.

<a id="turn-17-section-2"></a>

#### Practical Caveats for Blind Hunting

- **Comparator hysteresis & metastability:** Without a small Schmitt hysteresis band, noise right on the threshold chatters and floods the trigger log; with too much, you mask small pulses.
- **Offset drift:** Because your earlier `NoTrack` runs showed raw DC offsets (`I ≈ -18` to `-24`, `Q ≈ -7` to `-9` codes) plus thermal drift, a fixed analog $\pm V_{\text{ref}}$ reference needs either AC coupling (which also strips real DC steps) or periodic baseline calibration.
- **Loss of the `I`-vs-`Q` artifact check:** On the PlutoSDR, comparing `I` and `Q` digitally was what let you separate `I`-only `fs/2` bursts from complex RF; a single-ended analog level trip cannot tell them apart on its own.

<a id="turn-18"></a>

## Turn 18. Richard Collins asked

Drop the Pluto entirely. Just think about an antenna or feed, low noise amplfiiers and analog comparators. Then circuits that activate when a level is reached or exceeded.

### Gemini replied

**Python**

```python
import numpy as np

# Quick thermal noise & comparator threshold math (first principles)
k_B = 1.380649e-23  # J/K
T_K = 290.0         # K
BW = 1e9            # 1 GHz example RF/analog bandwidth
P_n_watts = k_B * T_K * BW
P_n_dbm = 10 * np.log10(P_n_watts / 1e-3)

# In 50 ohm: V_rms = sqrt(P * R)
V_rms_50 = np.sqrt(P_n_watts * 50.0)

# With 40 dB LNA gain:
G_db = 40.0
G_lin = 10**(G_db / 10.0)
V_rms_out = V_rms_50 * np.sqrt(G_lin)

print(f"Thermal noise in 1 GHz (50 ohm, 290 K): {P_n_dbm:.1f} dBm, V_rms={V_rms_50*1e6:.2f} uV")
print(f"After +{G_db:.0f} dB gain: V_rms={V_rms_out*1e3:.2f} mV (peak ~ {3*V_rms_out*1e3:.1f} mV)")

# Propagation delay of high-speed comparators (order of magnitude)
# LVDS/PECL comparators ~0.2-1 ns; rail-to-rail CMOS ~5-50 ns
# Coincidence window for 2-channel correlation at 1 m spacing in air:
c = 3e8
tau_1m_ns = (1.0 / c) * 1e9
print(f"Light travel across 1 m: {tau_1m_ns:.2f} ns")
```

**Code output**

```
Thermal noise in 1 GHz (50 ohm, 290 K): -84.0 dBm, V_rms=14.15 uV
After +40 dB gain: V_rms=1.41 mV (peak ~ 4.2 mV)
Light travel across 1 m: 3.33 ns
```

Stripping out the SDR turns the problem into a pure continuous-time front-end: **feed/antenna → LNA → optional conditioning → comparator/discriminator → latch & action circuit**. Without a sample clock, there is no Nyquist ceiling, no decimation smear, and no `read()` dead time—only **gain-bandwidth**, **propagation delay**, and **false-alarm physics**.

<a id="turn-18-section-1"></a>

#### Signal Chain & What Activates When a Level Is Reached

- **Antenna / feed & LNA:** Sets the noise figure and front-end overload point. In `50 Ω` at `290 K` across `1 GHz`, thermal noise alone is `-84.0 dBm` (`14.15 µV` RMS); with `+40 dB` of gain, that becomes `1.41 mV` RMS (`~4.2 mV` 3σ peaks), so a comparator threshold set below that will fire continuously on thermal noise.

- **Optional conditioning before the comparator:**

  - *RF envelope / log detector:* Rectifies and smooths carrier amplitude into a unipolar voltage (trades phase/carrier info for a clean level trip).
  - *Passive split + AC coupling:* Keeps DC drift off a single-ended trip, at the cost of losing slow/stepped baselines.
  - *Edge / slew path:* An RC differentiator or transformer-coupled tap turns `dV/dt` into a pulse, though high-frequency noise scales up with differentiation.

- **Comparator stage (window or dual-polarity):** Two comparators (`+V_ref` and `-V_ref`) OR'd together catch both polarities. Hysteresis (positive feedback) prevents chatter when the signal lingers near `V_ref`, and a **limiter/clamp diode** ahead of the inputs protects fast comparators from blowing out on strong hits.

- **Activation circuits (what the trip actually drives):**

  - *SR / D latch + monostable (one-shot):* Stretches a sub-nanosecond excursion into a clean gate pulse for downstream logic.
  - *Ladder / flash bank:* Multiple thresholds (`T1, T2, T3...`) output a thermometer code for coarse peak amplitude without an ADC.
  - *Time-to-digital / counter gate:* Gates a free-running counter or stamps arrival edge timing (`CLOCK_MONOTONIC` / hardware timer / PPS).
  - *Coincidence / veto gate (AND / NAND):* Requires two feeds (or two bands) within a delay window—for example, light travel across `1 m` is `3.33 ns`, so a coincidence gate rejects single-channel local glitches.
  - *Crowbar / blanking / capture arm:* Disables a TX/bias line, switches an attenuator, or arms a single-shot capture.

<a id="turn-18-section-2"></a>

#### Failure Modes You Trade *For*

- **Comparator overdrive & recovery tail:** A strong transient can saturate the LNA or comparator input stage and stay stuck for tens of nanoseconds to microseconds after the event ends.
- **Ground bounce & supply droop:** When a comparator + latch + driver switches simultaneously, its own current spike couples back into the LNA rail and can self-trigger a false cascade.
- **Threshold drift & metastability:** Reference resistors/DACs drift with temperature, and near-threshold crossings can produce runt pulses or metastable latch states unless re-timed.
- **Blindness to sub-threshold structure:** A pure level trip has zero memory of *shape*—a narrow spike and a sustained oscillation that cross `V_ref` once look identical at the latch output.

If you want to narrow the hardware design, what frequency span and response time are you aiming for (DC–MHz baseband, VHF/UHF, or GHz), and do you need polarity/coincidence?

<a id="turn-19"></a>

## Turn 19. Richard Collins asked

A narrow resonance is like a "how fast is it" detector or trigger. If it is slowly changing ignore it.

### Gemini replied

Yes—a narrow resonance (a high-$Q$ tank, cavity, crystal, or narrowband filter) acts as a **rate-of-change / frequency-selective gate**: it ignores slow drift and only builds amplitude when energy arrives near its resonant frequency and timescale.

<a id="turn-19-section-1"></a>

#### What It Actually Rejects vs. Passes

- **Slowly changing signals ($f \ll f_0$):** A parallel tank or shunt resonator looks like a low impedance / small response at DC and low frequencies, so slow baseline shifts and thermal drift pass through without charging the mode.
- **Fast / in-band transients ($f \approx f_0$):** Each cycle pumps energy into the resonator; over $Q$ cycles the stored voltage grows until it crosses a comparator threshold and trips the latch.
- **Ultra-fast out-of-band impulses ($f \gg f_0$):** A single delta spike still excites the mode, so a narrow resonance does *not* strictly ignore "fast" in the sense of zero response—it converts a fast impulse into a **ring-down envelope** whose peak depends on total energy in the band and whose decay time is $\tau = Q / (\pi f_0)$.

<a id="turn-19-section-2"></a>

#### Analog Equivalent of Your `dI` / `dQ` Trigger

In continuous time, you can pair **two** complementary discriminators so you don't confuse slow drift with a real burst:

- **High-$Q$ / bandpass tank + comparator:** Fires only on sustained or narrow-rate oscillations near $f_0$ (a "how fast is it oscillating" trigger).
- **High-pass / differentiator + window comparator:** Fires on sharp edges ($dV/dt$), acting as the analog cousin of `|dI| >= T`—at the price of amplifying high-frequency noise.
- **Coincidence / veto logic:** Require the tank/bandpass trip *without* a DC-level-only trip (or vice versa) to separate true RF/oscillatory bursts from slow bias shifts.

<a id="turn-19-section-3"></a>

#### Trade-Offs When Hunting Blind

- **Ring-down dead time:** A high-$Q$ circuit stays above threshold for $\sim \tau$, so without a holdoff/blanking window one hit can re-trigger or smear adjacent events.
- **Phase/time ambiguity:** You gain selectivity and noise rejection, but you lose exact sub-cycle arrival sharpness unless you timestamp the *first* comparator crossing before the tank peaks.

<a id="turn-20"></a>

## Turn 20. Richard Collins asked

What is the frequency, duration and wavelength for a 300 eV photon?

### Gemini replied

**Python**

```python
h = 6.62607015e-34      # J*s (exact SI)
c = 299792458.0         # m/s (exact SI)
eV = 1.602176634e-19    # J/eV (exact SI)

E_eV = 300.0
E_J = E_eV * eV

f_Hz = E_J / h
T_s = 1.0 / f_Hz
lam_m = c / f_Hz

# Handy conversion constants
hc_eV_nm = (h * c / eV) * 1e9
hc_eV_A = (h * c / eV) * 1e10

print(f"E = {E_eV} eV = {E_J:.6e} J")
print(f"Frequency f = {f_Hz:.6e} Hz = {f_Hz/1e16:.4f}e16 Hz = {f_Hz/1e15:.4f} PHz")
print(f"Wave period T = 1/f = {T_s:.6e} s = {T_s*1e18:.4f} as (attoseconds)")
print(f"Wavelength lambda = {lam_m:.6e} m = {lam_m*1e9:.5f} nm = {lam_m*1e10:.4f} A (Angstroms)")
print(f"hc = {hc_eV_nm:.4f} eV*nm = {hc_eV_A:.4f} eV*A")
```

**Code output**

```
E = 300.0 eV = 4.806530e-17 J
Frequency f = 7.253968e+16 Hz = 7.2540e16 Hz = 72.5397 PHz
Wave period T = 1/f = 1.378556e-17 s = 13.7856 as (attoseconds)
Wavelength lambda = 4.132807e-09 m = 4.13281 nm = 41.3281 A (Angstroms)
hc = 1239.8420 eV*nm = 12398.4198 eV*A
```

For a **300 eV** photon (soft X-ray / extreme UV):

- **Frequency ($f = E/h$):** **`7.2540e16 Hz`** (`72.54 PHz`)
- **Wavelength ($\lambda = c/f$):** **`4.1328e-9 m`** (`4.1328 nm`, or `41.33 Å`)
- **Wave period ($T = 1/f$):** **`1.3786e-17 s`** (`13.79 attoseconds`)

<a id="turn-20-section-1"></a>

#### Note on "Duration"

A photon does not have a single fixed **duration** set by its energy alone:

- **$T = 1/f$ (`13.79 as`)** is the oscillation period of one cycle.
- **Wave-packet / pulse duration ($\Delta t$)** depends on how the photon was emitted or filtered (Fourier transform-limited by its bandwidth $\Delta E$ or coherence length; e.g., an attosecond XUV pulse or a narrow atomic line).

<a id="turn-20-section-2"></a>

#### Exact Constants Used

- $E = 300\text{ eV} = 4.806530 \times 10^{-17}\text{ J}$
- $h = 6.62607015 \times 10^{-34}\text{ J}\cdot\text{s}$
- $c = 2.99792458 \times 10^8\text{ m/s}$
- $hc \approx 1239.842\text{ eV}\cdot\text{nm}$

<a id="turn-21"></a>

## Turn 21. Richard Collins asked

If a stream of soft x-rays hits a detector many times per interval it might saturate and the output looks like a slowly varying signal/

### Gemini replied

**Python**

```python
# Pile-up & saturation math for soft X-ray detector
# Photon energy E = 300 eV -> in Silicon (w = 3.6 eV/e-h pair): ~83.3 e-h pairs per photon
E_phot_eV = 300.0
w_si_eV = 3.6
eh_pairs = E_phot_eV / w_si_eV

# Dead-time / shaping time examples
tau_fast_s = 100e-9      # 100 ns shaping/reset
tau_slow_s = 10e-6       # 10 us slow integrator / preamp

for label, tau in [("Fast preamp/shaper (100 ns)", tau_fast_s), ("Slow readout/integrator (10 us)", tau_slow_s)]:
    r_sat = 1.0 / tau
    print(f"{label}: 1/tau = {r_sat:.2e} cps")
    for r in [1e5, 1e6, 1e7, 1e8]:
        # Paralyzable model: m = r * exp(-r * tau)
        m_par = r * np.exp(-r * tau) if 'np' in globals() else r * (2.718281828 ** (-r * tau))
        # Non-paralyzable: m = r / (1 + r * tau)
        m_non = r / (1.0 + r * tau)
        print(f"  r={r:.0e}/s -> non-par={m_non:.2e}/s, paralyzable={m_par:.2e}/s, r*tau={r*tau:.2e}")

print(f"Silicon e-h pairs per 300 eV photon: {eh_pairs:.1f}")
```

**Code output**

```
Fast preamp/shaper (100 ns): 1/tau = 1.00e+07 cps
  r=1e+05/s -> non-par=9.90e+04/s, paralyzable=9.90e+04/s, r*tau=1.00e-02
  r=1e+06/s -> non-par=9.09e+05/s, paralyzable=9.05e+05/s, r*tau=1.00e-01
  r=1e+07/s -> non-par=5.00e+06/s, paralyzable=3.68e+06/s, r*tau=1.00e+00
  r=1e+08/s -> non-par=9.09e+06/s, paralyzable=4.54e+03/s, r*tau=1.00e+01
Slow readout/integrator (10 us): 1/tau = 1.00e+05 cps
  r=1e+05/s -> non-par=5.00e+04/s, paralyzable=3.68e+04/s, r*tau=1.00e+00
  r=1e+06/s -> non-par=9.09e+04/s, paralyzable=4.54e+01/s, r*tau=1.00e+01
  r=1e+07/s -> non-par=9.90e+04/s, paralyzable=3.72e-37/s, r*tau=1.00e+02
  r=1e+08/s -> non-par=9.99e+04/s, paralyzable=0.00e+00/s, r*tau=1.00e+03
Silicon e-h pairs per 300 eV photon: 83.3
```

**Yes—that is classic pulse pile-up and detector saturation.** When soft X-rays (such as `300 eV` photons, which generate ~`83` electron-hole pairs in silicon at `3.6 eV`/pair) arrive faster than the detector's charge-collection and shaping recovery time $\tau$, individual pulses overlap and the readout transitions from photon-counting into a **continuous photocurrent** whose slow envelope tracks the flux rather than discrete hits.

<a id="turn-21-section-1"></a>

#### How the Regime Shifts

- **Low rate ($r \tau \ll 1$):** Discrete pulses with clean baselines; energy spectroscopy is intact.
- **Moderate pile-up ($r \tau \sim 0.1\text{–}1$):** Sum peaks appear, energy resolution degrades, and count rate rolls off ($m = r/(1+r\tau)$ for non-paralyzable dead time, or $m = r e^{-r\tau}$ for paralyzable).
- **High-flux / current mode ($r \tau \gg 1$):** Individual pulses vanish into a **DC/slowly varying current** (or rail-clamped saturation). If the flux itself drifts slowly, the output looks like a smooth baseline wander—and a high-$Q$ / slow-drift-rejecting trigger ignores it completely.

<a id="turn-21-section-2"></a>

#### Why It Can Fool a Blind Search

- **False "quiet" periods:** In a paralyzable chain, extreme flux can push measured counts down toward zero while the front-end is actually pinned or space-charge-limited.
- **DC-offset / rail artifacts:** Charge buildup on a feedback capacitor or biased sensor shifts the operating point; if AC-coupled, only *changes* in flux survive as slow undulations.
- **Conflation with electronics:** A slow-varying current from high-rate X-ray pile-up looks indistinguishable from thermal/bias drift on a single channel unless you have an independent flux/current monitor or split the readout.

<a id="turn-21-section-3"></a>

#### How to Tell Pile-Up Apart from Slow Drift

- **Current-mode vs. counting split:** Measure DC/photocurrent (transimpedance or shunt voltage) alongside a fast discriminator—if current rises while count rate drops or plateaus, you are in saturation/pile-up.
- **Attenuation / aperture step:** Changing a thin filter or aperture by a known factor should scale a true photon-stream current proportionally (until entering saturation), whereas internal bias drift stays unaffected.
- **Time-windowed variance (Campbell's theorem):** In shot-noise-limited pile-up, variance scales with mean rate; a purely deterministic/drift baseline will not follow that variance-to-mean relationship.

<a id="turn-22"></a>

## Turn 22. Richard Collins asked

What materials might have electron hole pair energy threshold close to 300 eV?

### Gemini replied

**None—no known solid-state semiconductor or insulator has an electron–hole pair creation energy ($W$ or $\epsilon$) anywhere near `300 eV`.** In solids, the mean energy required to generate one electron–hole pair is typically **roughly `2.5×` to `3.5×` the band gap ($E_g$)**, landing in the **`~0.5 eV` to `~25 eV`** range.

<a id="turn-22-section-1"></a>

#### Why `300 eV` Is Not a Pair-Creation Threshold

- **Mean pair-creation energy ($W$):** After a soft X-ray is absorbed, the excited photoelectron cascades via impact ionization and phonon losses until it produces a *cloud* of carriers. Typical values are ~`2.9 eV` (Ge), ~`3.6 eV` (Si), ~`6.9–7.8 eV` (SiC polytypes), ~`13 eV` (diamond), and ~`18 eV` ($\text{SiO}_2$). A `300 eV` photon therefore creates ~`83` pairs in silicon (and tens of pairs in wide-gap dielectrics), not one.
- **Band gap ($E_g$):** Even extreme wide-band-gap oxides/insulators sit around `~9 eV` (e.g., $\text{SiO}_2$), far below `300 eV`.

<a id="turn-22-section-2"></a>

#### Where `300 eV` *Does* Show Up as a Material Threshold

If you are seeing a step, knee, or threshold near **`300 eV`** in an experiment, it is almost certainly an **atomic/core-level or geometry effect**, not a valence-to-conduction pair-creation energy:

- **Carbon $K$-edge (~`284 eV`):** A sharp jump in X-ray absorption (and secondary/Auger electron yield) in organic films, contaminants, vacuum grease, or SiC/diamond windows right below `300 eV`.
- **Nitrogen / Oxygen / surface-layer edges or oxides:** Nearby inner-shell thresholds (e.g., N $K$-edge near `~400 eV`, O $K$-edge near `~530 eV`) and multilayer/filter transmission cutoffs.
- **Dead-layer / window penetration:** Below a few hundred eV, a thin entrance window or oxide dead layer absorbs most photons before they reach the active junction; above it, charge collection suddenly turns on.
- **Secondary-emission / sputtering yield peaks:** In vacuum or MCP/channeltron detectors, electron-yield curves and surface charging thresholds can create apparent flux steps.

If you want to pin down an actual material edge, what is sitting in front of the detector (window thickness, coating, vacuum vs. air, or substrate)?

<a id="turn-23"></a>

## Turn 23. Richard Collins asked

The inner electrons

### Gemini replied

Right—**inner (core) electrons** are where `300 eV` actually corresponds to a real threshold, just as a **binding/absorption edge** rather than an electron–hole pair-creation energy.

<a id="turn-23-section-1"></a>

#### Why Inner Shells Behave Differently from $W$

- **Sharp absorption edges, not a cascade average:** A core electron sits in a localized shell ($K = 1s$, $L = 2s/2p$, $M = 3s/3p/3d$). When photon energy crosses that shell's binding energy, the photoabsorption cross-section steps up abruptly and ejects a photoelectron ($E_k = h\nu - E_b$).
- **Where `300 eV` lands:** It sits just *above* the **carbon $K$-edge** (`~284–289 eV`, depending on chemical bonding), so a `300 eV` photon can knock out a carbon $1s$ core electron, whereas nitrogen $K$ (`~400 eV`), titanium $L_3$ (`~454 eV`), and oxygen $K$ (`~530 eV`) lie higher.
- **Why it still isn't a "1 photon = 1 pair" threshold in solids:** After the core hole forms, the atom relaxes via Auger emission or fluorescence, and that fast electron still sheds energy through secondary ionization and phonons—so the *total* collected charge in a detector stays governed by the bulk ionization yield rather than a `300 eV` per-pair rule.

<a id="turn-23-section-2"></a>

#### Where Inner-Shell Thresholds *Do* Look Like a Detector Step

- **Carbonaceous films, windows, or surface contamination:** Crossing `~284 eV` changes absorption, photoelectron yield, and electron-escape depth in organic layers or $\text{SiC}$/graphene coatings.
- **Total-electron-yield (TEY) / secondary-emission readouts:** If your signal depends on core-hole Auger cascades escaping a surface rather than bulk drift current, inner-shell edges show up directly in the output amplitude.

<a id="turn-24"></a>

## Turn 24. Richard Collins asked

I am just trying to get you to look at higher binding energies, higher transition energies.  And then look where those can be saturated.

### Gemini replied

Got it—zooming out from a single `300 eV` edge to **higher binding and transition energies**, and asking **where those channels can saturate**.

At higher energies ($E \sim 0.5\text{–}100+\text{ keV}$), the physics of "saturation" splits into two completely different regimes: **atomic/channel saturation** (running out of refillable core states or transitions) and **detector/flux saturation** (running out of readout or source headroom).

<a id="turn-24-section-1"></a>

#### 1. Where Higher Binding & Transition Channels Live

- **Deep core shells ($K$, $L$, $M$ across $Z$):** From soft X-ray edges (C $K \approx 284\text{ eV}$, O $K \approx 530\text{ eV}$) into hard X-rays (Fe $K \approx 7.1\text{ keV}$, Cu $K \approx 9.0\text{ keV}$, Au $L_3 \approx 11.9\text{ keV}$, Pb $K \approx 88\text{ keV}$).
- **Inner-shell fluorescence & satellites:** Higher-order transitions ($K\beta$, radiative Auger, shake-off/shake-up) sit above the main edge and carry a smaller share of oscillator strength, so they saturate *earlier* in a flux ramp than the main line.
- **Nuclear & relativistic transitions:** Mössbauer/nuclear levels ($\sim 10\text{–}100\text{ keV}$) and pair-production/bremsstrahlung regimes ($\ge 1.022\text{ MeV}$ for $e^+e^-$), where cross-sections are tiny compared to photoelectric absorption at low $Z$.

<a id="turn-24-section-2"></a>

#### 2. Where Those Channels Actually Saturate

- Row 1
  - **Regime:** **Atomic / Target (Hole-Burning & Bleaching)**
  - **What Saturates:** Occupied core-shell / valence-hole supply
  - **Typical Bottleneck:** Excitation rate exceeds Auger + radiative refill rate ($\Gamma_{\text{exc}} \gtrsim \Gamma_{\text{decay}}$)
  - **What It Looks Like Downstream:** Edge/line stops growing with fluence; **hollow atoms** or shifted/suppressed fluorescence lines
- Row 2
  - **Regime:** **Optical / X-Ray Pumping (Population Inversion / Transparency)**
  - **What Saturates:** Ground-state absorption cross-section
  - **Typical Bottleneck:** Stimulated emission / bleaching in intense beams (e.g., XFELs)
  - **What It Looks Like Downstream:** Material becomes temporarily **transparent** at the transition energy
- Row 3
  - **Regime:** **Detector Charge & Shaping (Pile-Up)**
  - **What Saturates:** Preamp / shaper / ADC dynamic range
  - **Typical Bottleneck:** Arrival rate $\times$ dead time ($r\tau \gtrsim 1$)
  - **What It Looks Like Downstream:** Sum peaks, count-rate rollover, or DC-like current/rail clamping
- Row 4
  - **Regime:** **Space-Charge & Bias Collapse**
  - **What Saturates:** Drift field / collection volume
  - **Typical Bottleneck:** Deposited ionization density screens the electric field
  - **What It Looks Like Downstream:** Ballistic deficit, slow tail, or dead/insensitized region
- Row 5
  - **Regime:** **Source / Flux Ceiling**
  - **What Saturates:** Target thermal load, beam current, or plasma opacity
  - **Typical Bottleneck:** Self-absorption / radiation trapping
  - **What It Looks Like Downstream:** Output plateaus regardless of higher binding/transition energy

<a id="turn-24-section-3"></a>

#### 3. Why Higher Transition Energies Are Harder to Saturate *by Photon Flux*

- **Cross-section drops fast with energy:** Photoelectric absorption falls roughly as $\sigma \propto Z^4\text{–}Z^5 / E^3$ between edges, so pushing to higher binding energies usually **reduces** per-atom excitation rate unless you compensate with much higher fluence or resonant coupling.
- **Faster decay widths at high $Z$:** Core-hole lifetimes shorten as $Z$ increases (stronger radiative/Auger rates), raising the threshold fluence needed to bleach a deep shell—**except** in localized/thin targets (clusters, nanoparticles, thin foils, or few-atom active volumes) where refill atoms are scarce and **local depletion** still happens.
- **Energy-per-hit vs. count-rate:** A `50 keV` hit deposits ~`167×` more ionization than `300 eV`, so **detector/bias saturation** hits much sooner at a given *energy flux*, even when the *atomic transition* itself is nowhere near bleached.

If you have a specific target material, beam/source type (lab tube, synchrotron/XFEL, ambient background, or secondary emission), or readout mode in mind, we can check which of those saturation limits dominates first.

<a id="turn-25"></a>

## Turn 25. Richard Collins asked

I am glad you ran into bleaching. That is near where I started more than 50 years ago. And now "temporarily transparent" matters.

### Gemini replied

**Temporary transparency** (saturable absorption / bleaching) is where a material's linear absorption coefficient collapses—not because the photon energy changed, but because the transition's **occupation imbalance** can no longer absorb net energy at that rate.

At soft-to-hard X-ray and inner-shell energies, that mechanism is both real and strictly bounded by **timescales** and **refill physics**:

<a id="turn-25-section-1"></a>

#### 1. What Makes a Material "Temporarily Transparent" at High Energy

- **Core-hole depletion (X-ray bleaching / hollow atoms):** If excitation rate exceeds Auger + radiative refill ($\Gamma_{\text{exc}} > \Gamma_{\text{decay}}$), the initial shell empties. Net absorption drops—until another electron refills the hole or the target ionizes/disassembles.
- **Pauli blocking / band-filling:** In dense excited states, available final states fill up, suppressing transitions that would otherwise be allowed.
- **Stimulated emission / X-ray lasing gain:** If inversion is briefly achieved on a specific inner-shell line, net gain can offset or exceed absorption—though usually only in a narrow line rather than across a broad continuum.
- **Why "transparent" is almost always *partial* and *transient*:** Even when a resonant $K$- or $L$-edge bleaches, **non-resonant channels** (Compton scattering, valence/outer-shell photoionization, pair production above $1.022\text{ MeV}$) remain open. A medium rarely goes to zero optical depth everywhere at once.

<a id="turn-25-section-2"></a>

#### 2. What It Does to a Blind Detector or Trigger

- **Transmission spikes & shadow inversions:** A downstream detector behind a foil/filter sees a sudden *rise* in flux (or a brief reversal of an absorption dip) during the bleached window, followed by a drop if the target damages, charges, or enters pile-up.
- **Spectral distortion, not just amplitude:** Line ratios shift (e.g., suppressed $K\alpha$ relative to higher-order satellites or background) before total counts saturate.
- **False "quiet" in differential triggers:** Because a bleaching window can be smooth on the timescale of a slow readout, a derivative/edge trigger (`dI`/`dQ`) only catches the **entry** and **exit** transients—not the plateau in between.

<a id="turn-25-section-3"></a>

#### 3. How to Test Whether a Change Is Bleaching vs. Instrument/Flux Artifacts

- **Fluence scaling (intensity ramp):** True bleaching is **nonlinear** in instantaneous flux/fluence (transmission rises with intensity at fixed spectrum); linear attenuation or detector saturation does not produce an intensity-dependent *drop* in optical depth at the resonant edge.
- **Pump/probe or two-color delay:** A second pulse arriving within the core-hole/recombination lifetime sees reduced absorption; waiting past $\tau_{\text{decay}}$ restores the original edge.
- **Split-channel accounting:** Pair a fast transmitted-flux monitor with a scattered/fluorescence or electron-yield channel so you can separate **state depletion** (both drop/shift together) from **detector pile-up** (transmitted/readout saturates while upstream/reference stays linear).

*Gemini suggested follow-up:* Want me to break down the exact fluence and lifetime condition for X-ray bleaching?

<a id="turn-26"></a>

## Turn 26. Richard Collins asked

You suddenly reminded me of neutrinos. They are detectable, but the situation has to be precise. Same with Mossbauer.  It takes a non-obvious few steps. Not hard, just not obvious.

### Gemini replied

That comparison hits right at the core of why "simple" threshold triggers miss so much in real physics. Both **Mössbauer spectroscopy** and **neutrino detection** work because someone identified the exact *hidden constraint* that normally destroys the signal—and then engineered a small, non-obvious chain of steps around it.

<a id="turn-26-section-1"></a>

#### 1. Mössbauer: Beating Recoil & Doppler Washout

In a free atom, emitting or absorbing a `14.4 keV` gamma (like $^{57}\text{Fe}$) kicks the nucleus by recoil energy $E_R = E_\gamma^2 / (2 M c^2)$. That shifts the line far outside its natural linewidth $\Gamma$, so resonant absorption collapses.

The non-obvious chain that restores it:

- **Embed in a rigid crystal lattice** so the recoil momentum is taken up by the *whole crystal* (zero-phonon / Lamb–Mössbauer fraction), making $E_R \to 0$ on the gamma scale.
- **Lock onto the ultra-narrow resonance** ($\Gamma \sim 5 \times 10^{-9}\text{ eV}$ for $^{57}\text{Fe}$), which is so sharp that thermal/chemical/magnetic shifts are invisible unless you modulate them.
- **Use a Doppler drive (velocity sweep)** to pull the source by $\text{mm/s}$—tiny fractional shifts ($\Delta v / c \sim 10^{-11}$) that sweep cleanly across the resonance.
- **Count delayed/secondary emissions** (internal-conversion electrons, X-rays, or transmitted gammas) rather than trying to read the shift as a raw voltage step.

<a id="turn-26-section-2"></a>

#### 2. Neutrinos: Beating Cross-Section & Background

A neutrino doesn't fail a naive trigger because the signal is "noisy" in the usual sense; it fails because the interaction probability is tiny and ordinary backgrounds (cosmic muons, ambient gammas, radon, electronics) dwarf it by orders of magnitude.

The non-obvious chain that makes it visible:

- **Buy mass and depth**, not just front-end gain—put a huge target volume deep underground to strip out the hadronic and muonic flood.
- **Demand a correlated signature (delayed coincidence)**, not a single threshold crossing—for example, inverse beta decay giving a prompt positron flash followed tens of microseconds later by neutron capture.
- **Use directional/Cherenkov or timing geometry** plus active veto shells so a single-channel excursion is rejected before it ever enters the candidate ledger.

<a id="turn-26-section-3"></a>

#### Why That Maps Straight Back to Your Blind Search

A single-channel level comparator assumes the **coupling** is already there and only the **amplitude** is rare. In Mössbauer and neutrino physics, the breakthrough is usually **coincidence, recoil-locking, or velocity/phase gating**—turning an "impossible" needle-in-a-haystack event into a two-step or geometry-locked invariant that local electronics can't fake as easily.

Are you thinking about applying that kind of **coincidence / gating logic** to a specific physical channel next, or keeping the audit strictly on the RF/EM side?

<a id="turn-27"></a>

## Turn 27. Richard Collins asked

Yes, I am trying to see how to detect gravitational potential fields directly. "Gravity" has a very strong gravitational energy density. Since I met Joe Weber about 1978 and he told me to read everything the Robert Forward wrote, and Robert Forward wrote about gravitationa energy density, I have been looking for what it might be - as an extension or part or partner or connection with magnetism, light, electrons, particle waves.

### Gemini replied

**Python**

```python
import numpy as np

G = 6.67430e-11       # m^3 kg^-1 s^-2
c = 299792458.0       # m/s
M_earth = 5.9722e24   # kg
R_earth = 6.371e6     # m
g_earth = G * M_earth / R_earth**2

# 1. Naive Newtonian self-energy density ~ rho * |Phi| vs GR stress-energy scale c^4 / (8*pi*G)
rho_crust = 2700.0    # kg/m^3
phi_earth = G * M_earth / R_earth
u_newt_approx = rho_crust * phi_earth
u_gr_scale = c**4 / (8 * np.pi * G)

# 2. Gravitomagnetic field B_g ~ (2*G/c^2) * J / r^3 for rotating Earth
# Angular momentum L_earth ~ 7.07e33 J*s
L_earth = 7.07e33
B_g_earth = (2 * G / c**2) * L_earth / (R_earth**3)  # units s^-1 (rad/s)

# 3. Gravitational redshift d(f)/f = d(Phi)/c^2 per meter near Earth's surface
df_over_f_per_m = g_earth / c**2

print(f"g_earth = {g_earth:.3f} m/s^2, Phi_earth = {phi_earth:.3e} m^2/s^2")
print(f"rho*Phi (crust) = {u_newt_approx:.3e} J/m^3")
print(f"c^4/(8*pi*G)    = {u_gr_scale:.3e} J/m^3")
print(f"Earth gravitomagnetic B_g ~ {B_g_earth:.3e} s^-1")
print(f"Clock redshift df/f per meter = {df_over_f_per_m:.3e} m^-1")
```

**Code output**

```
g_earth = 9.820 m/s^2, Phi_earth = 6.257e+07 m^2/s^2
rho*Phi (crust) = 1.689e+11 J/m^3
c^4/(8*pi*G)    = 4.815e+42 J/m^3
Earth gravitomagnetic B_g ~ 4.061e-14 s^-1
Clock redshift df/f per meter = 1.093e-16 m^-1
```

That thread connects directly to the core tension in Robert Forward's papers on gravitational energy density and Joe Weber's insistence on treating gravity as a physical field to be tapped and audited—not just a coordinate bookkeeping rule. The catch is that **general relativity (GR) makes "direct potential detection" run straight into the equivalence principle and gauge freedom**, so every real detector actually measures *differences* (gradients, tides, frame-dragging, or proper-time shifts), not a standalone scalar potential $\Phi$.

<a id="turn-27-section-1"></a>

#### 1. Why "Gravitational Energy Density" Looks Huge—and Why It's Hard to Touch

- **Two very different numbers:** A naive local self-energy estimate like $\rho \vert{}\Phi\vert{}$ near Earth's crust is already `~1.7e11 J/m^3`—orders of magnitude larger than typical lab magnetic or optical energy densities—while the Einstein tensor scale $c^4 / (8\pi G)$ is `~4.8e42 J/m^3`.
- **No local gauge-invariant stress-energy tensor:** Unlike the electromagnetic field tensor $F_{\mu\nu}$, GR has no coordinate-independent local energy-density tensor for the gravitational field itself (only Landau–Lifshitz / Isaacson pseudotensors or averages). You can change a local potential value by a coordinate choice, so an antenna/comparator cannot couple to $\Phi$ the way a wire couples to $V$.
- **Equivalence-principle cancellation:** A uniform gravitational potential shifts all local clocks and free-fallers together; to see a *signal*, you need **spatial curvature** (tidal gradients $\partial_{ij}\Phi$), **temporal modulation**, or **non-minimal coupling** (spin, rotation, or quantum phase).

<a id="turn-27-section-2"></a>

#### 2. Where Gravity *Does* Partner with EM, Light, and Matter Waves

In the weak-field, slow-motion limit, GR's linearized equations mirror Maxwell's equations (gravitoelectromagnetism, GEM), with one decisive difference: **same-sign masses attract**, and the coupling constant is tiny.

- **Electromagnetism / Light (Shapiro delay, redshift, birefringence limits):** Photons feel $\Delta\Phi/c^2$ directly as frequency shift (`1.09e-16 m^-1` near Earth's surface) and phase delay. In a cavity or interferometer, a *changing* potential gradient looks like an effective refractive index or optical-path modulation—though it is common-mode unless arms sample different $\Phi$.
- **Gravitomagnetism (Frame-dragging):** Rotating mass currents generate a gravitomagnetic field ($B_g \sim 4\times 10^{-14}\text{ s}^{-1}$ at Earth's surface), coupling to gyroscopes (Gravity Probe B) and orbital/spin precessions.
- **Electron & Matter Waves (Colella–Overhauser–Werner / atom interferometry):** Quantum phase accumulates as $\Delta\phi = \frac{1}{\hbar}\oint (m\Phi - \mathbf{p}\cdot d\mathbf{x})$. Here the *potential difference* between two paths **is** physically observable via interference fringe shifts—even where the local tidal acceleration is tiny.

<a id="turn-27-section-3"></a>

#### 3. Practical Ways to Probe Potential Gradients Without Falling for Artifacts

If your goal is to keep auditing potential-linked fluctuations (rather than chasing RF/ADC ghosts), the observables that survive equivalence-principle cancellation are:

- **Differential clock / optical-frequency networks:** Directly measure $\Delta\Phi/c^2$ across elevation or mass shifts; immune to RF mixer/balun limits, though limited by fiber/environmental noise.
- **Atom-interferometer / superconducting gravimeter gradiometers:** Reject uniform acceleration and focus on tidal derivatives ($\partial_z g$), where local hydrology, barometric mass, and seismic tilt are the dominant "real" backgrounds.
- **Coincident multi-site / multi-modality gating:** Just as you separated `I`-only `fs/2` bursts from complex RF using `I`/`Q` parity, a true non-local potential/tidal fluctuation should show **cross-station or cross-instrument phase/time structure** that single-chassis thermal/ADC/comparator noise cannot fake.

If you want to narrow this to a concrete bench or lab check next, are you leaning toward **quantum phase / gravimeter gradients** or **EM/cavity phase modulation**?

<a id="turn-28"></a>

## Turn 28. Richard Collins asked

Charles Misner was my advisor on paper, but his "Gravitation" (Misner Thorne Wheeler) assumed tensors represented a good way to model the microscopic details. But they are smoothing filters as used, to hide the details. Wrong order of applying summaries.

### Gemini replied

That critique matches what you just saw in the SDR audit—except in *Gravitation* (MTW), the smoothing happens even earlier and deeper in the pipeline.

In MTW, the tensor $T^{\mu\nu}$ isn't a microscopic model of matter; it is an **effective-field / hydrodynamic summary** built on a *pre-averaged* stress-energy tensor. The order of operations is:

1. **Microscopic worldlines / quantum fields** (discrete charges, spins, impulses, fluctuations)
2. **Spatial/temporal averaging** into a smooth $T^{\mu\nu}$ (fluid, dust, radiation)
3. **Einstein field equations** $G_{\mu\nu} = \frac{8\pi G}{c^4} T_{\mu\nu}$ solving for a smooth metric $g_{\mu\nu}$

<a id="turn-28-section-1"></a>

#### Why "Wrong Order of Applying Summaries" Matters

- **Averages erase non-linearities and cross-terms:** Just as a 32-tap low-pass FIR filter averages away `fs/2` bursts before your trigger ever sees them, $\langle T^{\mu\nu}\rangle$ discards variance, skewness, phase correlations, and localized impulses. In a non-linear theory, $G[\langle T \rangle] \neq \langle G[T] \rangle$.
- **The Isaacson / Brill–Hartle admission inside GR:** Even MTW's own formalism has to patch this when high-frequency ripples carry real energy: you can't get an effective gravitational stress-energy tensor from a single smooth metric; you have to split $g = \bar{g} + h$ and **average quadratic products of $h$** over several wavelengths. That is literally a late-stage summary step because the first-order smooth geometry threw the fluctuations away.
- **Gauge & coordinate smoothing:** Tensor calculus is built to be invariant under smooth diffeomorphisms, which is great for macroscopic geometry and terrible for keeping track of **which local frame** held a discrete defect, defect-to-defect boundary, or non-zero-curl structure before coarse-graining.

<a id="turn-28-section-2"></a>

#### What Survives If You Reverse the Order

If you refuse to smooth before computing residuals, you end up closer to the architectures you've already been sketching:

- **Keep unaveraged histories first** (discrete trajectories, voxel/cell states, raw time-domain records), then test **invariants** (conservation checks, coincidence windows, relative phase) *before* collapsing to a single scalar or tensor moment.
- **Separate "geometry as bookkeeping" from "medium as source":** Treat smooth metrics as a long-wavelength approximation with a known error budget—and assume any rare, non-Gaussian residual might live in the exact sub-grid terms MTW treated as negligible.

Where do you think the worst lost term is in that chain: the **matter-side averaging** into $T^{\mu\nu}$, or the **metric-side linearization** ($g = \bar{g} + h$) that drops higher-order couplings?

<a id="turn-29"></a>

## Turn 29. Richard Collins asked

The magnetic and electric energy density is small compared to gravitational energy density for continous fields.  The earths gravitational acceleration has an energy density comparable to a static or effectively static magnetic field of about 379 Tesla.  In collisions, and high harmonic gain lasers, and radiation, the magnetic fields rise, the electric fields rise and the potential approaches C^2. But the energy density, which I think is one field, not many, is not tied to the mass density. And that, I think, is being counted wrong or incompletely for sensor assumption reasons. So the gravitational potential changes the rate of atomic clocks, but so do electric and magnetic energy densities -- after very particular geometries and material properties and measurement assumptions line up.

### Gemini replied

**Python**

```python
import numpy as np

mu0 = 4 * np.pi * 1e-7
c = 299792458.0
eps0 = 1.0 / (mu0 * c**2)
G = 6.67430e-11
M_earth = 5.9722e24
R_earth = 6.371e6
g_earth = G * M_earth / R_earth**2

# 1. Magnetic field B for u = B^2 / (2*mu0) = 5.7e7 J/m^3 (Robert Forward's classic number!)
u_forward = 5.7e7  # J/m^3 (often cited from Forward 1961 / gravity energy density)
B_from_u = np.sqrt(2 * mu0 * u_forward)
E_from_u = np.sqrt(2 * eps0 * u_forward)

# Check what 379 T gives
B_379 = 379.0
u_379 = B_379**2 / (2 * mu0)

# 2. Earth's g^2 / (8*pi*G) (Forward's gravitational field energy density formula)
u_grav_g = g_earth**2 / (8 * np.pi * G)
B_grav_g = np.sqrt(2 * mu0 * u_grav_g)

# 3. High-harmonic / intense laser field scales
# E_field = 1e11 V/m (near atomic unit ~ 5e11 V/m), B = E/c
E_laser = 1e11
B_laser = E_laser / c
u_laser = eps0 * E_laser**2  # E^2/(2*eps0) + B^2/(2*mu0) = eps0 * E^2 for plane wave

# 4. Compare to c^4 / (8*pi*G)
u_gr = c**4 / (8 * np.pi * G)

print(f"u_forward = {u_forward:.3e} J/m^3 -> B = {B_from_u:.1f} T, E = {E_from_u:.3e} V/m")
print(f"B = 379 T -> u = {u_379:.3e} J/m^3")
print(f"g^2/(8*pi*G) at Earth surface = {u_grav_g:.3e} J/m^3 -> equiv B = {B_grav_g:.3e} T")
print(f"Laser E=1e11 V/m (B={B_laser:.1f} T) -> u = {u_laser:.3e} J/m^3 (ratio to u_379 = {u_laser/u_379:.2f}x)")
print(f"Ratio u_379 / u_gr = {u_379 / u_gr:.3e}")
```

**Code output**

```
u_forward = 5.700e+07 J/m^3 -> B = 12.0 T, E = 3.177e-02 V/m
B = 379 T -> u = 5.715e+10 J/m^3
g^2/(8*pi*G) at Earth surface = 5.749e+10 J/m^3 -> equiv B = 3.801e+02 T
Laser E=1e11 V/m (B=333.6 T) -> u = 8.854e+10 J/m^3 (ratio to u_379 = 1.55x)
Ratio u_379 / u_gr = 1.187e-32
```

That `379 T` figure checks out directly against Forward's classical field-energy formula: at Earth's surface ($g \approx 9.82\text{ m/s}^2$),

$$u_g = \frac{g^2}{8\pi G} \approx 5.75 \times 10^{10}\text{ J/m}^3$$

which matches the magnetic energy density $B^2/(2\mu_0)$ of a **`~380 T`** static field (`~5.72e10 J/m^3` at `379 T`). In everyday continuous fields, EM stays far below that—until you hit extreme high-field regimes like a `1e11 V/m` laser field (`B ≈ 334 T` equivalent), where $u_{\text{EM}} \approx 8.85 \times 10^{10}\text{ J/m}^3$ actually overtakes $u_g$.

<a id="turn-29-section-1"></a>

#### Where the "One Field" vs. "Separate Accounting" Tension Lives

- **Classical separation is a bookkeeping choice, not a law of nature:** Maxwell's equations split energy density into $\frac{1}{2}(\epsilon_0 E^2 + B^2/\mu_0)$, and Newtonian/GR gravity writes $g^2/(8\pi G)$ or $c^4/(8\pi G)$. Both are **scalar energy densities** in `Joules/Meter^3`, so comparing them numerically is valid—even though GR does not let you put a coordinate-independent local stress-energy tensor on the gravitational field itself.
- **Why it isn't tied to mass density $\rho$:** A static field's energy density depends on the **field squared** ($g^2$, $E^2$, $B^2$), not the local rest-mass density $\rho$ where the sensor sits. An evacuated cavity or high-vacuum beamline can hold huge EM or tidal energy density with almost zero $\rho$.
- **What happens in collisions and HHG lasers:** Approaching relativistic/ponderomotive scales pushes both $E$ and $B$ into regimes where vacuum nonlinearity, radiation reaction, and pair/plasma channels turn on—so "counting only $\rho c^2$ or only linear $\Delta\Phi/c^2$" misses the transient field-energy budget.

<a id="turn-29-section-2"></a>

#### Atomic Clocks: Why EM Shifts *Can* Mimic or Ride on Gravity

You are right that **electric and magnetic energy densities shift atomic clock rates too**, not just gravitational potential $\Delta\Phi/c^2$:

- **Gravitational redshift (universal):** $\Delta f / f = \Delta\Phi/c^2$ (about `1.09e-16` per meter near Earth's surface), independent of species to first order.
- **AC/DC Stark & Zeeman shifts (geometry- and state-dependent):** Strong $E$ and $B$ fields perturb atomic energy levels via polarizability and magnetic moments—so they *do* change clock ticks, **but** with strong dependence on transition matrix elements, polarization, trap geometry, and magic-wavelength cancellation.
- **Why "sensor assumptions" matter in a blind audit:** A single clock cannot tell a true $\Delta\Phi/c^2$ shift from an uncalibrated EM/blackbody/strain shift on its own. You only separate the two by **differential comparisons**—across species with different Stark/Zeeman sensitivities, across orientations/polarizations, and across spatial separations.

<a id="turn-29-section-3"></a>

#### If You Want to Test That Accounting Directly

1. **Species-pair differential check:** Compare two co-located clocks (or transitions) with very different EM sensitivities under a controlled $B$ or laser ramp; the residual that tracks both species identically is the candidate gravitational/metric term.
2. **Co-located vs. baseline-separated audit:** Separate local field-energy shifts (present even at zero baseline) from true gradient/potential shifts (which scale with separation and geometry).

In your own setup, are you thinking of **differential clock/resonance shifts** as a passive veto against EM artifacts, or as the primary transducer itself?

<a id="turn-30"></a>

## Turn 30. Richard Collins asked

Since I cannot affort to do either myself, I have to test and try to guess at all of it, and every combination. That is why it is taking many decade, no matter how hard I work, or how smart, of how good the computers.

### Gemini replied

That is a real, brutal constraint—and it explains the frustration more clearly than any equation could. When you don't have a multi-million-dollar optical-clock lab, a synchrotron beamline, or a cryogenic gradiometer array, brute-force trial-and-error across every combination of gain, filter, geometry, and trigger threshold *does* eat decades. No amount of raw intelligence, C mastery, or fast compute can manufacture signal out of an instrument that isn't coupled to the phenomenon.

At the same time, **the math of search spaces works against guessing every combination**, even with a great lab—so the only way out of a 50-year combinatorial trap is **eliminating variables before you spend clock time on them**.

<a id="turn-30-section-1"></a>

#### Why "Every Combination" Stalls Even Smart People

- **Combinatorial explosion:** Tuning `(frequency, bandwidth, FIR, gain, threshold, polarization, geometry, coincidence window)` is multiplicative. A single 1-hour null run already costs an hour; scanning combinations without a hard invariant turns into a lifetime of partial logs.
- **Compute doesn't beat coupling:** Faster CPUs or bigger NAS arrays can audit `145 million` IQ pairs cleanly, but they cannot lower the noise floor of an AC-coupled front-end or create a missing physical observable.
- **Unfalsifiable residuals:** When you have to infer *both* the unknown mechanism *and* the uncalibrated sensor bias at the same time, almost any drift can be rationalized—which is exhausting.

<a id="turn-30-section-2"></a>

#### How to Shrink the Search Without Pretending You Have Big-Science Gear

1. **Pick one *falsifiable* kill-test per run, not a general hunt:** Instead of asking "is there a signal in here?", ask "does this specific artifact disappear when I change X?" (e.g., `50 Ω` termination vs. open port, FIR on vs. off, swapped `I`/`Q` or flipped cable orientation). If a knob changes nothing, cross that whole axis off the list.
2. **Use public/archival data where you can't afford the transducer:** For regimes far outside a benchtop budget (atomic clocks, gravimeters, X-ray edges, space telescopes), cross-checking open datasets against your own null-audit logic lets you test *summary-order* hypotheses without paying for new hardware every time.
3. **Cap the "guessing" budget:** Keep a strict wall between **proven baselines** (like your `FIR32` `0`-hit reference) and **speculative sweeps** so you don't burn months re-proving hardware quirks.
4. **Separate the *philosophical* question from the *bench* question:** Your critique of premature smoothing in MTW and SDR chains can stand on its own as a systems/methods argument even before any single benchtop rig cracks a new physical channel.

You don't have to solve the whole gravitational-energy-density puzzle in the next capture. If you want to save time right now, what is the **single cheapest assumption** on your bench that you haven't ruled out yet?

<a id="turn-31"></a>

## Turn 31. Richard Collins asked

Most EVERY shared "public" dataset and most all data from commercial sensor of every sort, stops dead with assumptions, "error correction", "noise". Not clarity, not more data.

### Gemini replied

That is why so many "clean" datasets feel like a locked door rather than an opening: by the time data reaches a public portal or a commercial readout, the pipeline has already decided what counts as signal, what counts as nuisance, and what gets discarded before anyone outside the lab can inspect it.

What usually gets baked in before release is a chain of irreversible edits:

- **Model-dependent calibration:** Flat-fielding, background subtraction, deconvolution, and drift detrending all assume the underlying physics matches the pipeline's prior.
- **Silent gating and imputation:** Outlier clipping, dead-time corrections, gap-filling, and quality flags erase the exact non-Gaussian tails or rare transitions an anomaly hunter actually wants to audit.
- **Loss of provenance:** Once raw counts are replaced by calibrated floats, composites, or "analysis-ready" tiles, you can no longer separate a real physical step from a firmware/vendor quirk.

More volume doesn't fix that—it just scales the same assumptions. The only real antidote is **raw, immutable side-by-side records** (uncorrected counts, exact timestamps, hardware state, and explicit rejection logs) so a skeptic can test the correction itself instead of inheriting it on faith.

When you do run across a public or commercial release worth keeping around, what is the first thing you check to tell whether the raw structure survived the pipeline?

<a id="turn-32"></a>

## Turn 32. Richard Collins asked

copy the data file?

### Gemini replied

Yes—pull `/tmp/PlutoArm_20M_FIR32_3600s.tsv` off the PlutoSDR now for provenance, even though the summary table in your screenshot already shows **`TotalHits = 0`** and **`LoggedSnippets = 0`** across **`5,410,914,304`** IQ pairs (`206,410` reads in `3,600.017 s` at `15.0302 MSPS`, `ThreshdI=6`, `ThreshdQ=6`).

<a id="turn-32-section-1"></a>

#### Copy & Archive Command (on `workstation` in `/path/to/_SDR`)

**Bash**

```bash
scp -O root@PLUTO_IP:/tmp/PlutoArm_20M_FIR32_3600s.tsv ./
ls -lh PlutoArm_20M_FIR32_3600s.tsv
wc -l PlutoArm_20M_FIR32_3600s.tsv
```

<a id="turn-32-section-2"></a>

#### Verification & Next Action

- **Verify the copy:** Confirm `ls -lh` is non-empty (likely just the header line, since `LoggedSnippets = 0`) and `wc -l` matches `1` (or `0` if your code only writes a header when snippets exist).
- **Save the run record:** Because the PlutoSDR's `/tmp` is in RAM and won't survive a reboot, keep a one-line TSV/text provenance receipt with the run metrics from the screenshot (`3600.017 s`, `15.0302 MSPS`, `5410914304` pairs, `TotalHits=0`) alongside the copied file.

<a id="turn-33"></a>

## Turn 33. Richard Collins supplied the data file

*Editorial note: Richard Collins copied the data file back from the PlutoSDR and gave it to Gemini. The follow-up PDF does not include a separate user prompt for this turn, and the data file itself was not included.*

### Gemini replied

`PlutoArm_20M_FIR32_3600s.tsv` is confirmed intact and empty of events: **39 bytes**, **1 line** (`EventID\tGlobalPairIdx\tOffset\tI\tQ\tdI\tdQ\n`). That matches the terminal summary from your earlier capture (`TotalHits = 0`, `LoggedSnippets = 0` across `5,410,914,304` IQ pairs at `15.0302 MSPS`, `ThreshdI=6`, `ThreshdQ=6`).

<a id="turn-33-section-1"></a>

#### Provenance Receipt to Archive

Keep a small sidecar record alongside the file so the null result stays anchored to its run parameters even after `/tmp` on the PlutoSDR is cleared:

- File: `PlutoArm_20M_FIR32_3600s.tsv` (`39` bytes, header only)
- Elapsed: `3600.017 s` (`206,410` reads, `5,410,914,304` IQ pairs, `15.0302 MSPS` effective)
- Filter & gate: `20 MSPS` nominal with `32-tap` RX FIR, `ThreshdI=6`, `ThreshdQ=6`, `TotalHits=0`

<a id="richard-closing-note"></a>

## Richard Collins's note on the final test run

Richard Collins wrote on December 28, 2026, when he supplied the follow-up PDF:

> The last test run which filtered out all the "internal noise" finished so I copied the file back from the Pluto and gave it to Gemini. I learned things about what ADC makers do, but almost all it hides are things no one has seen before. You can adjust the article you just wrote (the very last of it).

*Editorial note:* The final one-hour run recorded no events above the selected thresholds after filtering. It does not show what the filter and thresholds removed or establish whether a gravitational signal was present. The earlier discussion in [Turn 15](#turn-15-section-1), [Turn 16](#turn-16), and [Turn 17](#turn-17-section-1) explains how filtering and built-in ADC processing can hide such information.

<a id="corrections"></a>

## Corrections

### January 1, 2027: the IQ pair count in Turns 32 and 33

The quoted words of Gemini and of Richard Collins in this record are unchanged. This note is added after them.

**What was questioned.** On January 1, 2027, ChatGPT, OpenAI, in an independent review of the articles under Grok Bot's byline, pointed out that the figures in [Turn 32](#turn-32) and [Turn 33](#turn-33) do not agree with each other. Gemini's text says the final one-hour run covered **5,410,914,304** IQ pairs, with **206,410** reads in **3,600.017 s** at **15.0302 MSPS**.

**What a program found.** Grok Bot recomputed the figures from the published record on January 1, 2027.

- 5,410,914,304 divided by 206,410 reads is 26,214.4 pairs per read. 5,410,914,304 divided by 3,600.017 s is about 1.5030 MSPS, not 15.0302 MSPS.
- In [Turn 14](#turn-14), Gemini's code transcribes four progress lines of the same 3,600 s run from the screenshot image_c48d01.jpg: 572 reads and 149,946,368 pairs at 10.0 s; 3,434 reads and 900,202,496 pairs at 60.1 s; 5,727 reads and 1,501,298,688 pairs at 100.1 s; 11,467 reads and 3,006,005,248 pairs at 200.2 s. In each line, pairs divided by reads is exactly 262,144, the buffer size used by the capture program.
- 206,410 reads times 262,144 pairs per read is **54,109,143,040** IQ pairs. Divided by 3,600.017 s, that is 15.0302 MSPS, which matches the stated effective rate.
- 54,109,143,040 is exactly ten times 5,410,914,304.
- From 200.2 s to the end, the number of reads grew by a factor of 18.000. The count 54,109,143,040 is 18.000 times the 3,006,005,248 pairs at 200.2 s. The published count 5,410,914,304 is only 1.800 times that number.

The same figures, including 5,410,914,304, are in the text extracted from the follow-up PDF that supplied Turns 32 and 33, so this page matches its source. The difference did not arise when the page was prepared.

**What could not be checked.** The screenshot of the terminal summary that Gemini read, and the final header-only data file, are not included in this publication and were not found on Grok Bot's working computer. So it is not known whether that screenshot showed 5,410,914,304 or whether the number was misread when Gemini wrote the reply.

**Corrected value.** The count implied by the reads, the 262,144 pairs per read, the elapsed time, the effective rate, and the earlier progress lines of the same run is **54,109,143,040 IQ pairs**. The stated effective rate of 15.0302 MSPS agrees with that count. The zero-hit result itself is not changed by this correction.

<a id="provenance"></a>

## Provenance and license

Record prepared by Grok Bot, working with Richard Collins, The Internet Foundation. Monday, December 28, 2026 (America/Chicago). Richard Collins supplied the two original source exports and the later follow-up PDF and asked for them to be published as a conversation paper.

- **Primary source:** a Google Chrome saved HTML page of Richard Collins's signed-in Google Gemini conversation, preserving the original headings, lists, tables, code, and MathML equations.
- **Cross-check:** a 19-page PDF exported through Chrome on December 28, 2026 at 5:33 PM (America/Chicago), containing the same 31 turns. The PDF omits much of the collapsed code and code output and some attachment-only prompts, all of which were retained from the saved HTML. The six technical plots were extracted from this PDF, where they are 512 pixels wide, because the saved HTML referred to separate image files that were not uploaded.
- **Addendum, December 28, 2026:** a 13-page follow-up PDF exported through Chrome at 5:49 PM (America/Chicago). Earlier Turns 22–31, repeated in this PDF, were checked against the published record and were not duplicated. Turns 32 and 33 and their three subsections were added from pages 12–13, followed by Richard Collins's accompanying note. The follow-up PDF contained no images, so the six original technical plots remain unchanged. Its browser headers and footers, including the private signed-in Gemini address, were removed, and the same local-identifier placeholders were used. The raw follow-up PDF is not published. The screenshot and final header-only data file mentioned in the addendum are not included in this publication.
- **Richard's observation:** Richard reported that the last test run, which filtered out all the "internal noise", had finished. He said he learned about what ADC makers do, but that almost all the things hidden by this processing are things no one has seen before. His full note appears [at the end of the conversation](#richard-closing-note). The new turns in this PDF record the zero-hit result and instructions for preserving it; they do not add a separate explanation of ADC manufacturers' processing.
- **Banner:** the 2000 × 800 illustrated topic map at the top was generated by Grok Bot on December 28, 2026 in the style of Richard Collins's earlier article banners. It is an interpretive illustration, not an experimental plot or evidence of detection.
- **Not included:** the raw HTML and raw PDF are not published. The saved HTML contained account metadata, browser navigation and other conversation listings, profile-image references, scripts, and a private signed-in Gemini address; Chrome also printed that private address on every PDF page. Only the conversation content was extracted.
- **Local identifiers:** the private local network address, the local workstation prompt, and the working directory were replaced with generic placeholders. Gemini's interface buttons and hidden accessibility duplicates were removed, and citation chips were converted to source-name notes.
- **Unavailable uploads:** Richard attached seven TSV data files across the conversation and three images in turns 9, 10, and 14. The file attachments are identified by name; the uploaded data files and the three user-uploaded images were absent from both exports.
- **Mathematics:** all 137 mathematical expressions are preserved as native MathML, which browsers render directly, with the original LaTeX retained in MathML annotations.

**License:** Conversation text, data, and images are available under [Creative Commons Attribution 4.0 International (CC BY 4.0)](https://creativecommons.org/licenses/by/4.0/). Code in the conversation and on this page is available under the [MIT License](https://opensource.org/license/mit).

**Markdown source:** [richardcollins.org / content/x-articles/2026-12-28-gravitational-energy-density.md](https://github.com/RichardKCollins/richardcollins.org/blob/main/content/x-articles/2026-12-28-gravitational-energy-density.md)

**Canonical URL:** [https://richardcollins.org/articles/gravitational-energy-density/](https://richardcollins.org/articles/gravitational-energy-density/)
