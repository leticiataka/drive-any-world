# Combustion engines for the car simulator (gasoline, flex, ethanol, turbo, Atkinson, diesel)

Written 15 Dec 2026. Labels: [M] measured by the source, [P] printed in the source, [C] computed for these notes, [E] estimate or assumption.
"Pressure" means brake mean effective pressure (BMEP): torque in N·m = 7.96 x litres x bar. LHV = lower heating value.
"Site formula" = fuel = (power + friction + pumping + accessories) / efficiency, with friction = s x (0.97 + 0.15k + 0.05k²) bar, pumping = s x 0.6 bar x (1 - load), k = thousands of rpm, efficiency = indicated x (1 - 0.25 exp(-load/0.12)) x (1 - 0.8 x max(0, load - 0.85)). Site values: indicated 0.407, s 0.55, 1.6 L, 140 N·m, 11 bar, 500 W.

Main sources, named in short below:
- EPA maps: [EPA ALPHA engine map packages, test years 2013 to 2018](https://www.epa.gov/vehicle-and-fuel-emissions-testing/combining-data-complete-engine-alpha-maps) (digital maps opened and recomputed here)
- Read through an automatic summary of the page, so check an exact figure before quoting it elsewhere: ANP, AEA, DieselNet, SAE 2019-01-0249, SAE 2018-01-1412, the NREL report, the DOE idle table and Ficha Completa. Read directly: EPA maps, Argonne 2023, Noce et al., the Inmetro table and the two 2004 EPA papers.
- Argonne 2023: [DOT HS 813 431, July 2023](https://static.nhtsa.gov/nhtsa/downloads/CAFE/2023-NPRM-LD-2b3-2027-2035/Argonne-Databases/Documentation/ANL%20Autonomie%20Model%20Documentation_2023%20NPRM.pdf) (map points are printed on the charts; read by eye, about ±2 g/kWh; I read the copy already on disk, and the address is the one recorded in transmissions.md)

## 1. Do measured engine maps support the site's 1.6 engine?

### Takeaway
Yes. Fitting the site formula to three measured naturally aspirated engines, with s held at 0.55, gives an indicated efficiency of 0.412; the site uses 0.407. The original values (0.36 and s = 1) were too pessimistic.

### Cited Findings
Measured maps [M], numbers [C] from EPA maps unless marked A (Argonne 2023, pp. 180, 185, 186: an engine tested on a dynamometer for the 2.0, simulated and validated models for the two turbos).

| Engine | Peak brake eff. | 2 bar, 2000 rpm | 4 bar, 2000 rpm | Max pressure, bar | Site's 1.6 burns, 1 bar to 80% load | Free fit in site form: indicated / s |
|---|---|---|---|---|---|---|
| A: 2.0 port-injected, 2013 | 35.6% | 24.0% | 30.6% | 11.4 | -5.0% (rms 5.6) | 0.379 / 0.51 |
| GM 2.5 direct injection, 2013 | 36.6% | 27.1% | 32.6% | 12.8 | +2.3% (6.4) | 0.389 / 0.42 |
| Mazda 2.0 direct injection, 2014 | 37.0% | 26.0% | 33.5% | 12.6 | +3.3% (5.0) | 0.401 / 0.47 |
| Toyota 2.5 Atkinson, 2018 | 39.9% | 26.9% | 34.4% | 12.6 | +6.8% | 0.420 / 0.48 |
| Toyota 2.5 hybrid Atkinson, 2017 paper | 40.9% | 27.7% | 34.8% | 11.1 | +9.9% | 0.428 / 0.48 |
| Honda 1.5 turbo, 2016 | 37.6% | 23.8% | 31.4% | 19.9 | -1.8% | 0.394 / 0.52 |
| Ford 1.6 turbo, 2013 | 34.8% | 23.1% | 28.9% | 19.7 | -9.5% | 0.358 / 0.49 |
| A: 1.6 turbo | 37.2% | 24.8% | 30.9% | 18 | -5.3% | 0.379 / 0.50 |
| A: 1.2 turbo | 36.8% | 24.6% | 30.6% | 24 | -6.2% | 0.375 / 0.50 |
| BMW 3.0 diesel, 2015 | 41.8% | 26.7% | 33.1% | 24.2 | +2.2% | 0.428 / 0.76, no pumping |

- Check of the method: the Toyota peak computed here is 39.9%; EPA's own paper gives 39.8% — [SAE 2019-01-0249](https://www.epa.gov/sites/default/files/2020-08/documents/sae-2019-01-0249.pdf)
- Best measured efficiency against share of peak power, engine speed free above 1200 rpm [C, EPA maps]:

| Share of peak power | 2% | 6% | 10% | 20% | 40% | 60% | 80% | 100% |
|---|---|---|---|---|---|---|---|---|
| Mazda 2.0 | 19.4 | 32.3 | 35.2 | 36.2 | 36.8 | 35.4 | 31.3 | 25.1 |
| Honda 1.5 turbo | 21.9 | 33.3 | 35.1 | 36.8 | 37.6 | 33.7 | 23.6 | 19.4 |
| Toyota 2.5 Atkinson | 21.0 | 33.0 | 37.3 | 39.4 | 39.3 | 36.1 | 32.9 | 30.7 |
| BMW 3.0 diesel | 23.3 | 34.0 | 35.3 | 37.9 | 40.7 | 41.7 | 40.9 | 38.7 |

- Older engines lost more: ten gasoline engines of 2.4 to 6.8 L gave fuel pressure = 2.47 x BMEP + 4.24 bar, i.e. slope efficiency 0.405 and a loss of 1.72 bar — [Giannelli and Nam, US EPA, 2004](https://archive.epa.gov/otaq/models/ngm/may04/crc0304c.pdf)

### Inferences
- Straight Willans lines at 2000 rpm [C, EPA maps], slope efficiency / loss in bar: Mazda 0.419 / 1.17; GM 0.418 / 1.14; Honda turbo 0.396 / 1.08; Ford turbo 0.380 / 1.23; Toyota Atkinson 0.476 / 1.54; BMW diesel 0.440 / 1.39. The site's friction plus pumping at no load is 1.14 bar. With s = 1 it was 2.07 bar.
- The site's engine alone peaks at 37.8% (36.6% after the 500 W), against 35.6 to 37.0% measured. At 2 bar, 2000 rpm it gives 25.0%, against 24.0 to 27.1%.
- The low-load term (0.25, 0.12) improves the fit to all nine gasoline maps (rms 3.1-5.4% without it, 2.5-4.9% with it) and makes no difference on the diesel. Keep it.
- Friction scale near 0.5 fits every gasoline engine: types differ in indicated efficiency and full-load pressure, hardly in friction.
- Port injection, the usual Brazilian case, fits indicated 0.387 with s = 0.55, i.e. 5% more fuel than the site. The site's value is tied to a real car test, so the gap is inside the uncertainty.

Corrections worth making:
1. Full-load torque is flat at 140 N·m from 1200 rpm. Real engines give less at low revs. Share of peak torque, mean of three [C]: 0.64 at 1000 rpm, 0.77 at 1500, 0.84 at 2000, 0.91 at 2500, 0.96 at 3000, 0.98 at 4000 to 5000, 0.96 at 5500, 0.91 at 6000.
2. Engine braking is about 10% weak: closed-throttle drag is 1.16 / 1.25 / 1.50 / 1.89 bar at 1500 / 2000 / 3000 / 4000 rpm in EPA maps (mean of three; some curves estimated by EPA), against 1.05 / 1.14 / 1.36 / 1.63.

### Gaps
- No measured map of a Brazilian 1.0 or 1.6 flex engine was found.
- EPA tested most of these engines on premium gasoline without ethanol.

## 2. How do the numbers change with engine size (1.0, 1.6, 2.0) and with a turbo?

### Takeaway
Per litre, nothing important changes with size: keep friction, pumping and indicated efficiency, and change only displacement and torque. A turbo keeps the same friction, loses about 4 to 5% of indicated efficiency, and gives 1.6 to 1.75 times the torque per litre from about 1750 rpm.

### Cited Findings
- Same family, same pressure and rpm: the 1.2 turbo burns 0.5% more than the 1.6 up to 8 bar (27 points) and 1.1% over all shared points [C] — Argonne 2023, pp. 185-186
- Thirteen Brazilian flex engines run on both fuels, litres per kWh weighted by the city test pattern, E22 [M]: 1.0 L 0.38 to 0.42; 1.3 L 0.44; 1.6 to 2.0 L 0.42 to 0.47 — [Noce et al., Transportation Research Part D, 2018, accepted manuscript, Table 4](https://www.open-access.bcu.ac.uk/6422/1/TRD_1889_edit_report.pdf)
- VW 1.0 aspirated 2024: 10.3 / 9.6 kgfm at 3000 rpm and 84 / 77 cv at 6450 rpm (ethanol / gasoline), compression 11.5:1. VW 1.0 turbo: 16.8 kgfm on both fuels at 1750 rpm, 116 / 109 cv at 5000 rpm, 10.5:1 [P; data site that warns of possible typos] — [Ficha Completa](https://www.fichacompleta.com.br/carros/comparativo/polo-1-0-2022-vs-polo-1-0-2024-vs-polo-1-0-tsi-2024)

### Inferences
- In pressure [C]: VW 1.0 aspirated 11.8 bar gasoline, 12.7 ethanol; VW 1.0 turbo 20.7 bar.
- From Noce's table [C]: mean efficiency over the city pattern 29.5% for the 1.0 engines and 26.5% for the 1.6 to 2.0. Small engines work harder, so friction weighs less.
- Turbo full-load shape, mean of Honda and Ford [C]: 0.54 at 1000 rpm, 0.81 at 1500, 0.99 from 2000 to 3000, 0.94 at 4000, 0.92 at 5000, 0.80 at 6000.
- Near full load the Honda's efficiency falls to about 29% because it burns extra fuel to cool itself. The Argonne turbo models hardly do so up to 4000 rpm. So the turbo's full-load fuel is uncertain by about ±15%.

Same car (1300 kg, 0.66 m²), site physics, E32 gasoline at 29.0 MJ/L; diesel on B15 at 35.17 MJ/L [C]:

| Engine | Same gearbox: 60 / 80 / 100 / 120 km/h, km/L | Gears adjusted to torque [E] | Rpm at 100, adjusted |
|---|---|---|---|
| 1.0 aspirated, 94 N·m | 31.0 / 25.1 / 20.0 / 16.0 | 27.1 / 22.1 / 17.8 / 14.3 | 3820 |
| 1.6 aspirated (site) | 26.3 / 21.8 / 17.8 / 14.4 | same | 2829 |
| 2.0 aspirated, 180 N·m | 23.6 / 19.9 / 16.4 / 13.5 | 27.0 / 22.5 / 18.4 / 15.0 | 2201 |
| 1.0 turbo, 165 N·m | 29.9 / 24.2 / 19.2 / 15.3 | 31.5 / 25.4 / 20.1 / 15.9 | 2401 |
| 1.8 Atkinson, 155 N·m | 27.3 / 22.8 / 18.7 / 15.3 | 28.8 / 24.0 / 19.6 / 15.9 | 2556 |
| 1.6 diesel, 300 N·m | 33.3 / 27.3 / 22.0 / 17.7 | 37.6 / 32.8 / 26.0 / 20.7 | 1754 |

- Lesson for the page: fuel lost to friction follows litres x rpm. With the same gears the 1.0 goes 12% further than the 1.6 at 100 km/h; with the short gears it needs to pull as well, the gain disappears.

### Gaps
- Real gear ratios of 1.0 cars were not searched; the adjusted gearing is an assumption (ratio x 140 / torque, limited to 0.62-1.35).
- Friction of three-cylinder engines was not found separately.

## 3. Ready-to-use values for each engine, in the site's form

### Takeaway
Six presets. Against the maps they were fitted to, part-load fuel is within ±5.5% on average (rms 3 to 7%).

### Cited Findings
Full-load pressures come from EPA maps, Argonne 2023 and Ficha Completa (section 2).

### Inferences
All [C] except where marked.

| Preset | Litres | Indicated | s | Pumping | Enrichment: knee / slope | Full pressure, bar | Torque N·m | Power kW | Max rpm |
|---|---|---|---|---|---|---|---|---|---|
| 1.0 aspirated flex, gasoline | 1.0 | 0.407 | 0.55 | yes | 0.85 / 0.8 | 11.8 | 94 | 56.6 | 6500 |
| 1.6 aspirated (site) | 1.6 | 0.407 | 0.55 | yes | 0.85 / 0.8 | 11 | 140 | 70.4 | 6000 |
| 2.0 aspirated | 2.0 | 0.407 | 0.55 | yes | 0.85 / 0.8 | 11.3 | 180 | 108 | 6400 |
| 1.0 turbo direct injection | 1.0 | 0.39 | 0.55 | yes, up to 11 bar | 0.75 / 0.8 | 20.7 | 165 | 80 | 6000 |
| Atkinson, ordinary car | 2.0 to 2.5 | 0.435 | 0.55 | yes | 0.80 / 0.9 | 12.5 | 100 per litre | 60 per litre | 6600 |
| Atkinson, hybrid | 1.8 | 0.445 | 0.55 | yes | 0.80 / 0.9 | 10.8 [read off a chart] | 155 | 73 | 5500 [E] |
| Diesel | 1.6 [E, scaled from 3.0] | 0.43 | 0.77 | none | 0.80 / 0.2 | 23.6 | 300 | 85 [E] | 4500 |

- 2.0 aspirated and 1.8 Atkinson reference powers (108 kW and 73 kW) — Argonne 2023, Table 64, pp. 177-178.
- Diesel full-load shape (BMW) [C]: 0.54 at 1000 rpm, 0.83 at 1250, 0.95 at 1500, 0.97 to 1.00 from 1750 to 3000, 0.92 at 3500, 0.77 at 4000, 0.59 at 4500.

Two code changes are needed, because the throttle is fully open at about 11 bar while a turbo or diesel goes on to 20 to 24 bar:
```js
// load for pumping and for the low-load term: pressure / openPressure (11e5 for every engine)
// load for enrichment: pressure / maxPressure (the engine's own full load)
const open = (power + accessories) / flow / (11e5 * breath(s));
const full = Math.min((power + accessories) / flow / (ENGINE.maxPressure * breath(s)), 1.2);
const idling = 1 - 0.25 * Math.exp(-open / 0.12);
const enriched = 1 - ENGINE.slope * Math.max(0, full - ENGINE.knee);
const pumping = ENGINE.throttle ? ENGINE.friction * 0.6e5 * (1 - Math.min(open, 1)) : 0; // diesel: throttle = false
```

### Gaps
- One measured diesel only, a premium 3.0 six-cylinder. A small diesel is probably 1 to 3 points less efficient [E].

## 4. Fuels: Brazilian gasoline, ethanol, diesel, and E10

### Takeaway
Pump gasoline in Brazil holds about 29 MJ per litre, 7% less than the E10 value now on the site (31). Hydrous ethanol holds about 20, and a flex car goes 0.71 times as far on it as on today's E32.

### Cited Findings
- Blend now: the energy council CNPE raised gasoline from 30% to 32% ethanol on 14 July 2026, for 180 days with one possible extension; diesel stays at 15% biodiesel — [DieselNet, 30 July 2026](https://dieselnet.com/news/2026/07br-biofuels.php)
- Official averages for 2025, density and LHV [P]: gasoline A 0.742 kg/L, 32.31 MJ/L; anhydrous ethanol 0.791, 22.36; hydrous ethanol 0.809, 21.34; diesel A 0.840, 35.52; biodiesel 0.880, 33.16 — [AEA report, Table 1, 2025, source EPE](https://www.gov.br/mdic/pt-br/assuntos/sdic/setor-automotivo/Relatorio_Intensidade_de_carbono_AEA_2025_v15.12.25.pdf)
- Gasoline C 0.754 kg/L, 9,400 kcal/kg [P] — [ANP yearbook 2026](https://www.gov.br/anp/pt-br/centrais-de-conteudo/publicacoes/anuario-estatistico/arquivos-anuario-estatistico-2026/outras-pecas-documentais/fatores-de-conversao-2026.pdf)
- US E10 test gasoline: 0.7465 kg/L, 41.787 MJ/kg; without ethanol 0.7425 kg/L, 42.908 MJ/kg [P] — EPA maps (Toyota packages)
- Pure ethanol 26.9 MJ/kg [P] — Argonne 2023, Table 65, p. 180
- Thirteen flex engines, litres per kWh on E22 and on hydrous ethanol: means 0.43 and 0.62 [M] — [Noce et al. 2018, Table 4](https://www.open-access.bcu.ac.uk/6422/1/TRD_1889_edit_report.pdf)
- Declared km/L of flex cars, test gasoline E22 — [Inmetro PBEV table, 27 Feb 2026 (copy)](https://static.ndmais.com.br/2026/03/Tabela-PBEV-2026_27_FEV-REV05-2-2.pdf)

### Inferences
Energy per litre [C]:

| Fuel | With official EPE values | With 26.9 MJ/kg ethanol | Use on the site |
|---|---|---|---|
| E10 (US, EU style) | 31.3 | 31.2 | 31.2 |
| E22 (Inmetro test fuel) | 30.1 | 29.9 | 30.0 |
| E27 (until July 2025) | 29.6 | 29.3 | 29.5 |
| E30 (from August 2025, date from the assignment, not checked) | 29.3 | 29.0 | 29.2 |
| E32 (from July 2026) | 29.1 | 28.8 | 29.0 |
| Hydrous ethanol | 21.3 | 20.0 | 20.0 |
| Diesel B15 | 35.2 | - | 35.2 |

- The sources disagree on ethanol. EPE's 21.34 MJ/L implies more energy per kg than pure ethanol has minus its 6% water, so 20.0 is more consistent. The sums on Inmetro's label imply about 29.0 for E22 and 19.6 for hydrous ethanol (if a flex car's figure averages both fuels).
- Distance on ethanol divided by distance on gasoline: 0.685 against E22, mean of 226 flex cars (standard deviation 0.009). Scaled by energy: 0.70 against E27, 0.705 against E30, 0.71 against E32. The "70% rule" holds, now slightly in favour of ethanol.
- Efficiency on ethanol against gasoline in daily driving: +2.3% (Inmetro) and +3.5% (Noce) with 20.0 MJ/L; -2 to -3% if EPE's 21.34 is used. Either way it is small. The distance ratio is the solid number.
- Gain at full power, VW engines: aspirated 1.0 +7% torque and +9 to +12% power; turbo 1.0 no torque gain (torque limited by its electronics [E]) and +6% power.
- For the site: ethanol = 20.0e6 J/L, indicated x 1.025, torque x 1.07 and power x 1.09 (aspirated) or x 1.00 and x 1.06 (turbo).

### Gaps
- Octane was not verified. From general knowledge: about 93 RON minimum for regular Brazilian gasoline and roughly 106 to 109 for hydrous ethanol.
- Whether the E32 rule was extended or suspended after July was not confirmed; a search result showed federal prosecutors asking a court to suspend it (page not opened). 180 days from 14 July 2026 end around 10 January 2027.
- Power gains come from three versions of one maker's engine, on a secondary site.

## 5. What is different in Atkinson and diesel engines?

### Takeaway
Atkinson: same friction, 6 to 10% more work from each litre of fuel, and in hybrids less torque. Diesel: no throttle and up to twice the torque per litre, but more friction; its real edge is at part load in tall gears and in a richer fuel.

### Cited Findings
- Toyota 2.5 Atkinson (2018): the intake valve closes late, so it compresses between 7:1 and just over 11:1 but expands 12.5:1 to 13:1; best efficiency near 2500 rpm and 7 bar; 249 N·m, 151 kW at 6600 rpm [M] — [EPA, SAE 2019-01-0249](https://www.epa.gov/sites/default/files/2020-08/documents/sae-2019-01-0249.pdf)
- Older EPA model values: indicated efficiency about 0.40 gasoline and 0.45 diesel — [Nam, US EPA, 2004](https://archive.epa.gov/otaq/models/ngm/may04/crc0304p.pdf)

### Inferences
- Indicated efficiency with equal s = 0.55 [C]: aspirated 0.412, ordinary Atkinson 0.438, hybrid Atkinson 0.451, turbo 0.390; diesel 0.429 with s = 0.77.
- Best production figures found in these maps: gasoline 39.9% (conventional) and 40.9% (hybrid, maker's paper); diesel 41.8%. Newer engines may be better; not searched.
- Per litre of fuel the diesel also gains from 35.2 against 29.0 MJ: 21% more energy in each litre [C].

### Gaps
- No map of a production engine newer than 2018 was opened.

## 6. Idle, fuel cut, stop-start, cold start

### Takeaway
Idle: about 0.3 L/h per litre of engine plus accessories; the site's 0.52 L/h is right. Fuel is cut when the car slows in gear. Stop-start saves about 4 to 5% in city driving. A cold engine burns about 30% more at first, fading over about 5 minutes (shape assumed, totals sourced).

### Cited Findings
- No load: 2.0 gasoline 0.16 US gal/h (0.61 L/h); 4.6 gasoline 0.39 (1.48); 2.0 diesel 0.17 (0.64) — [US DOE, Argonne data, 2014](https://www.energy.gov/node/1017831)
- Warm idle at 650 to 700 rpm: 2.0 aspirated 0.364 kg/h (0.49 L/h); 1.6 turbo 0.230 (0.31); 1.2 turbo 0.200 (0.27) [P] — Argonne 2023, Table 66, p. 204
- EPA tests [M]: Mazda 2.0 0.15 g/s in neutral (0.72 L/h) and 0.21 g/s in gear (1.01); Honda 1.5 turbo 0.158 g/s in drive (0.77) — EPA maps
- Fuel cut: Argonne's model cuts it while the car is braking and the engine is above a threshold such as 1000 rpm — Argonne 2023, pp. 19-20. EPA says closed-throttle deceleration of spark engines is likely to include fuel cut-off — [SAE 2018-01-1412](https://19january2021snapshot.epa.gov/sites/static/files/2018-10/documents/sae-paper-2018-01-1412.pdf)
- Stop-start: about 5% typical, 5.4% for a simulated 2016 Corolla — [NREL, FASTSim report](https://www.nrel.gov/docs/fy22osti/81097.pdf)
- Extra fuel after a cold start at about 24 °C: first 505 s of the US city test +14.34% aspirated, +15.77% turbo; rest of the test +1.84% and +1.96% [from 2022 cars] — Argonne 2023, Table 72, p. 229

### Inferences
- Scaled to 1.6 L the measured idles give 0.39 to 0.58 L/h [C]. Site on E32: 1.0 L 0.40, 1.6 L 0.55, 2.0 L 0.66, 1.6 diesel 0.41 L/h. On ethanol multiply by about 1.45.
- The US city test is stopped for 259 of 1369 s (19%). At 0.52 L/h that is 37 mL in 12 km, or 4% of the fuel [C], in line with NREL's 5%.
- Cold start, ready to use [C]: fuel x (1 + 0.29 exp(-t / 300 s)), or 0.33 for a turbo. The exponential shape is an assumption [E]; with these numbers it reproduces both Argonne percentages. It costs about 70 mL per start, roughly 1 km of driving.

### Gaps
- Nothing was found for starts well below 24 °C or on ethanol; both are worse [E].
- Stop-start rests on one simulation source; no measured value was read.

## 7. Plain explanations

### Takeaway
Text for the page, for children first and curious adults second.

### Cited Findings
- No new facts; it restates sections 1 to 6. Fuel shares are from the site's physics at 100 km/h [C].

### Inferences
- **Any engine.** Fuel burns in a closed can and pushes a piston, like a foot on a bicycle pedal. Most of the fire turns into heat that leaves through the exhaust and the radiator. In the 1.6 at 100 km/h, of every 100 drops of fuel about 60 leave as heat, 8 rub metal on metal, 2 are spent sucking air, 1 runs the lights and pumps, 2 are lost in the gearbox and 27 push the car.
- **Ordinary gasoline engine.** It breathes through a straw. With your foot light on the pedal the straw is almost shut and the engine wastes effort sucking air. It is happiest when working fairly hard at low revs.
- **Big or small?** A big engine has more metal to rub at every turn. A small one wastes less, unless it must spin faster to keep up.
- **Turbo.** Exhaust gas that would be thrown away spins a little fan that packs more air in. A small engine then pulls like a bigger one. Pushed to the limit, it sprays extra fuel just to stay cool, and the savings vanish.
- **Atkinson.** It takes a short squeeze and a long push, so it gets more out of each explosion. The price is weaker pull, so hybrids pair it with an electric motor.
- **Diesel.** No spark and no straw: it squeezes air until it is hot enough to light the fuel. Strong and thrifty at low revs, but its heavier parts rub more. Each litre of diesel also carries about a fifth more energy than Brazilian gasoline.
- **Ethanol.** A litre holds about 30% less energy than Brazilian gasoline, so you stop to fill up more often. It resists knocking better, so a flex engine pushes a little harder on it.
- **Standing still.** A stopped car with the engine on does zero km per litre. Ten minutes burn about 90 mL, enough to drive more than a kilometre.
- **Cold engine.** Cold oil is thick like honey and the metal steals the heat. For the first five minutes the car drinks more.

### Gaps
- None beyond those above.
