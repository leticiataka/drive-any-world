# Battery-electric drivetrain for a real-time car simulator

Current as of 15 December 2026. Each number carries a tag:

- **M** measured by a lab or an independent tester
- **P** published by a manufacturer, a regulator or a model library
- **E** our own calculation from those sources, December 2026
- **A** our assumption, to be tuned

"City" is the US UDDS/FTP-75 cycle and "highway" is the HWFET cycle (Inmetro uses the same pair, weighted 55/45). "Battery side" is energy leaving the pack. "Wall side" is energy drawn from the plug, so it includes charging losses.

## 1. How does an electric drivetrain work, and where does it lose energy?

### Takeaway
The chain battery → inverter → motor → one fixed gear → wheels loses little and runs in both directions, so an electric car's consumption follows the road forces almost directly. In town it recovers most of its braking energy. On the highway there is little braking to recover and air drag dominates.

### Cited Findings
Energy flow as a share of the energy taken from the plug (P, undated page, stored copy read December 2026) — [DOE/EPA fueleconomy.gov](https://fueleconomy.gov/feg/atv-ev.shtml):

| Share of plug energy | City | Highway | Combined |
|---|---|---|---|
| Charging losses | 16% | 10% | 10% |
| Motor, inverter and gear losses | 18% | 15% | 18% |
| Accessories | 4% | 2% | 3% |
| Auxiliary electrical load | not shown | 0 to 2% | 0 to 4% |
| Reaches the wheels directly | 54 to 62% | 71 to 73% | 65 to 69% |
| Returned by regenerative braking | 32% | 6% | 22% |
| Reaches the wheels in total | 86 to 94% | 77 to 79% | 87 to 91% |
| Spent on air / rolling / braking | not shown | 47 / 23 / 7% | 39 / 25 / 25% |

- Combustion and electric cars rank the two cycles in opposite order. The Kwid 1.0 flex does 14.4 km/L in the city and 15.4 on the highway (gasoline), while the E-Kwid does 52.7 and 39.6 km/Le (P, February 2026) — [Inmetro PBEV 2026](https://static.ndmais.com.br/2026/03/Tabela-PBEV-2026_27_FEV-REV05-2-2.pdf)
- A 2013 Nissan Leaf used 125 Wh/km in the city cycle, 150 on the highway cycle and 200 on the aggressive US06 cycle, wall side at 22 °C (M, 2014) — [INL Leaf 2013](https://www.energy.gov/sites/prod/files/2015/01/f19/fact2013nissanleaf.pdf)

### Inferences
Plain-language explanation, ready to adapt:

1. The battery stores energy. The inverter turns the battery's direct current into the alternating current the motor needs and sets how hard and how fast it pulls.
2. The motor uses magnets and coils to turn the wheels through one fixed gear. There is no gearbox and no idling: a stopped motor uses almost nothing.
3. An electric motor is also a generator. When the driver slows down, the wheels turn the motor and the car's motion goes back into the battery.
4. Out of 100 units of braking energy at the wheels, about 80 reach the battery and about 70 push the car again later (E, section 5). In a gasoline car all 100 become heat in the brakes.
5. That recovery only helps where there is braking. At a steady highway speed the energy goes into pushing air aside, and nothing gives it back.
6. Air drag grows with the square of speed. For the BYD Dolphin, rolling resistance is about 106 N at any speed, while air drag is 82 N at 50 km/h and 396 N at 110 km/h (E).
7. A gasoline engine wastes most of its fuel at light load, so town driving is its worst case and the highway hides the extra drag. The electric motor is efficient nearly everywhere, so the drag shows up in full.

Short screen text in Portuguese:

- "O motor elétrico também é um gerador: quando você freia, as rodas giram o motor e parte da energia volta para a bateria."
- "De cada 100 unidades de energia da frenagem, umas 80 chegam à bateria e umas 70 voltam a empurrar o carro. Num carro a gasolina, as 100 viram calor nos freios."
- "Na estrada quase não se freia, então não há o que recuperar. O que pesa é o ar, e a resistência do ar cresce com o quadrado da velocidade."
- "Ar-condicionado e aquecimento gastam por hora, não por quilômetro: pesam muito no trânsito parado e pouco na estrada."

### Gaps
- The fueleconomy.gov figures came through an automated text reading that returned two conflicting labels (highway recovery 6% or 17%, combined drive loss 18% or 22%). The table keeps the values that add up to the page's own totals. Check the page by eye before quoting it.

## 2. What does the torque-versus-speed envelope look like for compact electric cars?

### Takeaway
Use constant torque up to base speed, then constant power. Base speed is P_peak / T_peak: about 2,700 to 4,000 rpm for these cars, or roughly 35 to 55 km/h on the road. One fixed gear covers every speed: 7.94:1 in the Leaf, and between about 8 and 12:1 fits the published acceleration of the other two (A).

### Cited Findings

| Car | Peak torque | Peak power | Base speed (E) | Max motor speed | Gear ratio | Source |
|---|---|---|---|---|---|---|
| Nissan Leaf 2012 | 280 Nm (M) | 80 kW (M) | 2,728 rpm | 10,390 rpm (P) | 7.94 (M) | [ORNL 2013](https://www.energy.gov/sites/prod/files/2014/03/f13/ape006_burress_2013_o.pdf) |
| Nissan Leaf 2013 | 253 Nm (P) | 80 kW (P) | about 3,000 rpm | not given | 7.9 (P) | [INL Leaf 2013](https://www.energy.gov/sites/prod/files/2015/01/f19/fact2013nissanleaf.pdf) |
| BYD Dolphin GS 2026 | 180 Nm (P) | 95 cv, 70 kW (P) | 3,714 rpm | not published | not published | [BYD Brasil, July 2026](https://www.byd.com/material/__CN/byd-site/br/fichas-tecnicas-2026/update-13-07-2026/07-13-2026---ficha-txiunica/BYD_DolphinGS_V2.pdf) |
| Renault Kwid E-Tech 2026 | 11.5 kgfm, 113 Nm (P) | 65 hp, 48 kW (P) | 4,039 rpm | not published | not published | [Ficha Completa](https://www.fichacompleta.com.br/en/carros/renault/kwid-e-tech-techno-2026-eletricidade), third-party database |
| Tesla Model 3 RWD 2022 | not given | 239 kW in NREL's file (P) | not available | not given | not given | [NREL FASTSim 3.1.0](https://pypi.org/project/fastsim/3.1.0/) |

- With the 7.94 gear, 7,000 motor rpm corresponds to 64 mph (103 km/h) and 10,300 rpm to 94.1 mph (151 km/h) (M) — [ORNL 2013](https://www.energy.gov/sites/prod/files/2014/03/f13/ape006_burress_2013_o.pdf)
- The real corner is rounded. On ORNL's chart the Leaf holds 280 Nm to about 2,000 rpm, gives about 260 Nm at 3,000 rpm, then follows the 80 kW curve. It sustained 80 kW for an hour at 7,000 rpm (M) — [ORNL 2013](https://www.energy.gov/sites/prod/files/2014/03/f13/ape006_burress_2013_o.pdf)

### Inferences
- Envelope: `T_max(w) = min(T_peak, P_peak / w)`, with w in rad/s.
- Acceleration check of that envelope (E), full throttle, one gear:

| Car | Published | Model | Gear ratio used |
|---|---|---|---|
| Leaf 2013, 0 to 96.6 km/h | 10.6 s (M, INL) | 10.2 s | 7.94 |
| Dolphin GS, 0 to 100 km/h | 10.9 s (P, BYD) | 11.6 s / 11.1 s | 10 / 12 |
| Kwid E-Tech, 0 to 100 km/h | 14.6 s (P, Ficha Completa) | 13.0 s / 14.2 s | 10 / 8 |

- Suggested ratios (A): 12 for the Dolphin and 8 for the Kwid. They reproduce the published times, but they are not the manufacturers' figures.

### Gaps
- No primary source was found for the gear ratio or maximum motor speed of the Dolphin, the Kwid E-Tech or the Model 3. The Renault Chile data sheet returned "gone".

## 3. How efficient are motor and inverter, and which loss model runs in real time?

### Takeaway
Peak motor-plus-inverter efficiency is 95 to 96%. In use it averages about 88 to 93%, and it falls to the low 80s at very light load. A four-term loss formula reproduces Oak Ridge's bench map within 0.7 points and costs a few multiplications per frame.

### Cited Findings
- Bench results for the 2012 Leaf: motor alone above 97% (5,000 to 9,000 rpm), inverter alone above 99% at high speed, both together above 96% (M, 2013) — [ORNL 2013](https://www.energy.gov/sites/prod/files/2014/03/f13/ape006_burress_2013_o.pdf)
- Combined motor + inverter efficiency in %, read by us from the colours of ORNL's chart (M, digitized, about ±1 point):

| Torque | 1,000 rpm | 2,000 | 3,000 | 4,000 | 5,000 | 6,000 | 7,000 | 8,000 | 9,000 |
|---|---|---|---|---|---|---|---|---|---|
| 20 Nm | 85 | 89 | 89 | 90 | – | – | – | – | – |
| 40 Nm | 86 | 91 | 92 | 93 | 93 | 93 | 92 | 92 | 93 |
| 80 Nm | 86 | 91 | 93 | 94 | 94 | 94 | 95 | 96 | 95 |
| 150 Nm | 84 | 90 | 92 | 94 | 94 | – | – | – | – |
| 250 Nm | 77 | – | 90 | – | – | – | – | – | – |

- NREL's FASTSim uses efficiency against power fraction only (P, version 0.1.9) — [params.rs](https://docs.rs/crate/fastsim-core/0.1.9/source/src/params.rs), [vehicle.rs](https://docs.rs/crate/fastsim-core/0.1.9/source/src/vehicle.rs):

| Power out / rated power | 0 | 0.02 | 0.04 | 0.06 | 0.08 | 0.10 | 0.20 | 0.40 | 0.60 | 0.80 | 1.00 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Large motor (75 kW), base | .83 | .85 | .87 | .89 | .90 | .91 | .93 | .94 | .94 | .93 | .92 |
| Large motor as used (+.01, peak .95) | .84 | .86 | .88 | .90 | .91 | .92 | .94 | .95 | .95 | .94 | .93 |
| Small motor (7.5 kW) | .12 | .16 | .21 | .29 | .35 | .42 | .75 | .92 | .93 | .93 | .92 |

- FASTSim blends the two rows linearly by rated power between 7.5 and 75 kW — [vehicle.rs](https://docs.rs/crate/fastsim-core/0.1.9/source/src/vehicle.rs)
- NREL's current Leaf 2016 and Model 3 2022 files use the "as used" row plus a gear efficiency of 0.98 (P) — [NREL FASTSim 3.1.0](https://pypi.org/project/fastsim/3.1.0/)

### Inferences
**Recommended loss formula (E).** Fitted to 84 points of the ORNL map: rms error 0.71 points, worst 1.95 points.

`P_loss = 0.979·w + 0.00182·w² + 10.8·|T| + 0.0759·T²` in W, with w in rad/s and T in Nm, for an 80 kW / 280 Nm motor.

Scaled to any motor, with `t = |T|/T_peak` and `n = w/(P_peak/T_peak)`:

`P_loss = P_peak · (0.00350·n + 0.00186·n² + 0.0379·t + 0.0743·t²)`

- The first two terms are spinning losses (iron and friction). The third is roughly the inverter. The fourth is heat in the copper windings.
- `P_electric = T·w + P_loss` when driving and `P_electric = −(T·w − P_loss)` when braking. Using the same losses in both directions is an assumption (A).
- A textbook-style form (constant, w, w³, T²) fitted the same map worse: rms 1.4 points, worst 5.4.

Efficiency in use for the Leaf (E):

| Situation | Motor load | Loss formula | FASTSim table |
|---|---|---|---|
| Steady 30 km/h | 1.5 kW | 81% | 86% |
| Steady 50 km/h | 3.3 kW | 84% | 88% |
| Steady 90 km/h | 10.7 kW | 88% | 93% |
| Steady 110 km/h | 17.0 kW | 90% | 94% |
| Steady 130 km/h | 25.8 kW | 91% | 95% |
| City cycle average | 7.3 kW | 88% | 92% |
| Highway cycle average | 10.3 kW | 89% | 93% |

The formula describes a 2012 motor, so it is a little pessimistic for a 2026 car. The FASTSim table is the optimistic bound.

### Gaps
- No bench map of a Dolphin, Kwid or Model 3 motor was found within the search budget. Scaling the Leaf map to them is an approximation.

## 4. How should the battery and the charging losses be modelled?

### Takeaway
One-way battery efficiency is close to `1 − 0.022 × C-rate`, where C-rate is power in kW divided by capacity in kWh. A normal trip therefore loses 1 to 3% in the pack. The bigger loss is the charger: about 14%.

### Cited Findings
- NREL battery map at 23 °C and mid charge (P) — [NREL FASTSim 3.1.0](https://pypi.org/project/fastsim/3.1.0/), file `default_pwr.yaml`:

| C-rate | 0.1 | 0.5 | 1 | 2 | 3 | 5 |
|---|---|---|---|---|---|---|
| Discharge efficiency | 99.8% | 98.9% | 97.8% | 95.4% | 92.7% | 86.4% |
| Charge efficiency | 99.8% | 98.9% | 97.9% | – | 93.6% | 89.2% |

- Warmth helps: at 1C discharge the same library gives 97.8% at 23 °C, 98.2% at 30 °C and 98.6% at 45 °C (P) — [NREL FASTSim 3.1.0](https://pypi.org/project/fastsim/3.1.0/), file `default_pwr_and_temp.yaml`
- For the Model 3, NREL simplifies to a constant 98.5% each way, about 97% for the round trip (P) — [NREL FASTSim 3.1.0](https://pypi.org/project/fastsim/3.1.0/)
- Measured on two Leafs at steady 72, 97 and 113 km/h (M):

| | Leaf 2011 | Leaf 2013 |
|---|---|---|
| Battery round trip | 95 / 96 / 98% | 98 / 95 / 95% |
| On-board charger | 85 / 86 / 85% | 87 / 86 / 86% |
| Wall to battery output | 81 / 82 / 84% | 85 / 82 / 82% |
| Source | [INL 2011](https://www.energy.gov/sites/prod/files/2014/02/f8/2011_nissan_leaf_fs.pdf) | [INL 2013](https://www.energy.gov/sites/prod/files/2015/01/f19/fact2013nissanleaf.pdf) |

- FASTSim also defaults to 0.86 for the charger (P) — [params.rs](https://docs.rs/crate/fastsim-core/0.1.9/source/src/params.rs)
- NREL's usable window runs from 5% to 95% charge for the Leaf 2016 and from 5% to 98% for the Model 3 2022 (P) — [NREL FASTSim 3.1.0](https://pypi.org/project/fastsim/3.1.0/)

### Inferences
- The linear rule matches NREL's table within 0.7 points up to 3C (E).
- Equivalent pack resistance is `R ≈ 0.022 · V² / E`, with V in volts and E in Wh. That gives about 0.12 ohm for the 24 kWh, 365 V Leaf and about 0.05 ohm for a 54 kWh pack at an assumed 350 V (E). The C-rate rule is simpler and needs no voltage.
- To show plug energy, divide battery energy by 0.86.

### Gaps
- NREL's table stops at 23 °C. No sourced resistance value was found for a cold battery, so model cold through heating power (section 6) and state that cold-pack losses are left out.

## 5. How much does regenerative braking return, and what limits it?

### Takeaway
About 80 to 86% of the braking energy at the wheels reaches the battery, and about 67 to 75% ends up pushing the car again (E). In the city cycle this cuts plug consumption by about a third, on the highway cycle by less than a tenth. Hard stops, very low speed and a full battery hand the work back to the friction brakes.

### Cited Findings
- Recovery, as a share of plug energy, is 32% in the city, 6% on the highway and 22% combined (P) — [DOE/EPA](https://fueleconomy.gov/feg/atv-ev.shtml)
- Letting a 2013 Leaf coast in D from 60 to 10 mph took 55.6 s and 756 m, and put 78.6 Wh into the battery with a 14.0 kW peak (M) — [INL 2013](https://www.energy.gov/sites/prod/files/2015/01/f19/fact2013nissanleaf.pdf)
- INL recorded almost no charging in hard 60-to-0 mph stops (peaks of 0.7 kW at half charge and 10.6 kW at full charge) and credits those stops to the friction brakes (M) — [INL 2013](https://www.energy.gov/sites/prod/files/2015/01/f19/fact2013nissanleaf.pdf)
- Argonne's Model 3 tests found recovery most efficient between 10 and 30 mph (16 to 48 km/h). The Standard setting slows the car 57% harder than Low when coasting (M, April 2026, abstract only) — [SAE 2026-01-0453](https://saemobilus.sae.org/papers/characterizing-regenerative-braking-tesla-model-3-using-chassis-dynamometer-testing-2026-01-0453)
- With the pedal released, electric cars hold a fixed deceleration between 1 and 4 m/s², depending on the chosen setting (M, preprint, August 2026 version) — [University of South Florida](https://arxiv.org/pdf/2508.01938). The paper's own example does not add up: it equates losing 10 mph in one second with 0.15 g, but that is 0.46 g.
- The widely used Virginia Tech model (Fiori et al., 2016, fitted to a Leaf) sets the recovered share to `exp(−0.0411/|a|)`, a in m/s². It multiplies this by driveline 0.92, motor 0.91 and battery 0.90 (P) — equation reproduced in [arXiv 2506.04685](https://arxiv.org/pdf/2506.04685)
- NREL's low-speed fade uses the constants 500 and 0.99 with a ceiling of 0.98 (P) — [vehicle.rs](https://docs.rs/crate/fastsim-core/0.1.9/source/src/vehicle.rs)

### Inferences
Simulation of the 2013 Leaf (E):

| | City cycle | Highway cycle |
|---|---|---|
| Braking energy at the wheels | 61 Wh/km | 13 Wh/km |
| Share reaching the battery terminals | 80 to 86% | 83 to 89% |
| Share pushing the car again | 67 to 75% | 71 to 78% |
| Plug consumption saved compared with no recovery | 32% | 9% |

- This 32% is not DOE's 32%. Ours compares two versions of the same car; DOE's is the energy returned as a share of plug energy.
- INL's coast test supports the model: 78.6 Wh is 74 to 78% of what recovery took from the wheels (E).
- The Virginia Tech share is 0.85 at 0.25 m/s², 0.92 at 0.5, 0.96 at 1 and 0.98 at 2 (E).

Limits to code:

| Limit | Suggested value | Basis |
|---|---|---|
| Low-speed fade | `0.98 / (1 + 500·exp(−0.99·(mph + 1)))`: 10% at 5 km/h, 49% at 8.5, 88% at 12, 96% at 15 | Constants from NREL; the expression itself is from memory of FASTSim and was not re-read |
| Deceleration, gentle setting | 0.3 m/s² | E from the Leaf coast test (0.27 to 0.28) |
| Deceleration, one-pedal setting | 1.5 to 2 m/s² | A, inside the 1 to 4 range above. The city cycle never exceeds 1.48 |
| Power | 40 kW for the Leaf and Dolphin, 25 kW for the Kwid, 80 kW for the Model 3 | A. The Leaf's braking peaks at 29 kW in the city cycle and 41 kW on the highway cycle (E) |
| Nearly full battery | Linear cut from 100% at 95% charge to 0% at full | A, consistent with NREL's 95 to 98% ceilings |
| Blending | Friction brake = requested force − regenerative force | Standard force balance |

- Only 10% of city braking energy occurs below 15 km/h (E), so the fade costs little energy.

### Gaps
- No primary source was found for how production cars cut recovery when the battery is full. INL's full-battery stop does not show a cut. Owner's manuals are the place to check.
- Maximum regenerative power is not published for the Dolphin, Kwid or Model 3 in the sources read.

## 6. How many watts do the auxiliary loads draw?

### Takeaway
Use 250 W for the base electronics, about 1.2 kW for air conditioning on a hot sunny day, and 2 to 4 kW for heating in real cold. These loads cost energy per hour, so they matter most at low speed.

### Cited Findings

| Load | Power | Tag and source |
|---|---|---|
| Base electronics | 250 W | P, Leaf 2016 and Model 3 2022 files, [NREL FASTSim 3.1.0](https://pypi.org/project/fastsim/3.1.0/) |
| Generic total in the older FASTSim | 700 W | P, [vehicle.rs](https://docs.rs/crate/fastsim-core/0.1.9/source/src/vehicle.rs) |
| Air conditioning, 35 °C plus 850 W/m² of sun | about 1.2 kW at the battery | E from cycle tests, [INL 2013](https://www.energy.gov/sites/prod/files/2015/01/f19/fact2013nissanleaf.pdf) |
| Holding the cabin at 22 °C with −7 °C or −18 °C outside | 1.8 to 3.7 kW | M, 2024, two cars, [DOE/Argonne](https://www.energy.gov/sites/default/files/2024-10/Impact_of_Cold_Ambient_Temperature_on_BEV_Performance_v15_TechEditFinal_12Sep2024__0.pdf) |
| Road test at −9 °C, cabin at 18 °C, resistance heater | 1.6 kW | M, quoted by [DOE/Argonne](https://www.energy.gov/sites/default/files/2024-10/Impact_of_Cold_Ambient_Temperature_on_BEV_Performance_v15_TechEditFinal_12Sep2024__0.pdf) |

- At −7 °C the test car with a heat pump needed 38% less climate power than the one with only a resistance heater. The advantage shrinks in extreme cold (M, 2024) — [DOE/Argonne](https://www.energy.gov/sites/default/files/2024-10/Impact_of_Cold_Ambient_Temperature_on_BEV_Performance_v15_TechEditFinal_12Sep2024__0.pdf)
- Leaf 2013, wall side: the city cycle rises from 125 to 229 Wh/km at −7 °C and to 171 at 35 °C with sun. The highway cycle goes from 150 to 217 and 169 (M) — [INL 2013](https://www.energy.gov/sites/prod/files/2015/01/f19/fact2013nissanleaf.pdf)

### Inferences
- Cost per distance is `P_aux / v`: 1 kW adds 50 Wh/km at 20 km/h, 20 at 50 km/h and 9 at 110 km/h (E).
- The Leaf's extra draw at −7 °C averages 2.7 kW at the battery in the city cycle (E). That includes colder tyres, denser air and a colder pack, not just the heater.
- Heat pump: electric power = heat needed / COP. NREL's Model 3 file sets COP to 0.167 of the ideal value, which gives about 2.2 at 0 °C, 1.7 at −7 °C, and 3.8 when cooling at 35 °C (E from P). A resistance heater has COP 1.
- For Brazil, air conditioning matters more than heating. A simple control with "off", "A/C 1.2 kW" and "strong heating 3 kW" covers the lesson.

### Gaps
- No measured climate-control power was found for the Dolphin or the Kwid E-Tech.

## 7. Which real cars can calibrate the simulator?

### Takeaway
The 2013 Nissan Leaf is the best anchor, because one government lab measured its road load, steady speeds, cycles, battery and charger. The Dolphin and Kwid E-Tech can be tied to Inmetro's 2026 figures, and the Model 3 to an independent 90 and 120 km/h road test.

### Cited Findings

| | Nissan Leaf 2013 | BYD Dolphin GS 2026 | Renault Kwid E-Tech 2026 | Tesla Model 3 RWD 2022 |
|---|---|---|---|---|
| Mass without driver | 1,498 kg (M) | 1,405 kg (P) | 969 kg (P) | 1,752 kg (P) |
| Drag area CdA | 0.659 m² (E from coast-down) | 0.707 m² (E, fitted) | 0.870 m² (E, fitted, see below) | 0.511 m² (P: 0.23 × 2.22) |
| Rolling coefficient | 0.0088 (E) | 0.0070 (E, fitted) | 0.0098 (E, fitted) | 0.007 (P) |
| Motor | 80 kW, 253 Nm (P) | 70 kW, 180 Nm (P) | 48 kW, 113 Nm (P) | 239 kW (P, seems high) |
| Battery | 24 kWh (P) | 44.9 kWh (P) | 26.8 kWh (P) | 54 kWh (P) |
| Top speed | about 146 km/h (M) | 150 km/h (P) | 130 km/h (P) | not in file |
| Source | [INL 2013](https://www.energy.gov/sites/prod/files/2015/01/f19/fact2013nissanleaf.pdf) | [BYD Brasil](https://www.byd.com/material/__CN/byd-site/br/fichas-tecnicas-2026/update-13-07-2026/07-13-2026---ficha-txiunica/BYD_DolphinGS_V2.pdf) | [Ficha Completa](https://www.fichacompleta.com.br/en/carros/renault/kwid-e-tech-techno-2026-eletricidade) | [NREL FASTSim 3.1.0](https://pypi.org/project/fastsim/3.1.0/) |

- Leaf road load from track coast-down: A = 31.911 lbf, B = 0.11588 lbf/mph, C = 0.0177568 lbf/mph². In SI: `F = 141.9 + 1.153·v + 0.395·v²` N, v in m/s, at 1,648 kg (M, 2013) — [INL 2013](https://www.energy.gov/sites/prod/files/2015/01/f19/fact2013nissanleaf.pdf)

**Measured consumption at steady speed**

| Car and side | Speed → Wh/km | Source |
|---|---|---|
| Leaf 2013, wall, dynamometer | 16 km/h → 83; 32 → 91; 48 → 104; 64 → 123; 80 → 147; 97 → 177; 113 → 214; 129 → 247 | M, [INL 2013](https://www.energy.gov/sites/prod/files/2015/01/f19/fact2013nissanleaf.pdf) |
| Leaf 2013, battery / wall, test track | 72 km/h → 126 / 147; 97 → 185 / 225; 113 → 223 / 272 | M, [INL 2013](https://www.energy.gov/sites/prod/files/2015/01/f19/fact2013nissanleaf.pdf) |
| Leaf 2011, battery / wall, test track | 72 km/h → 128 / 158; 97 → 168 / 204; 113 → 213 / 250 | M, [INL 2011](https://www.energy.gov/sites/prod/files/2014/02/f8/2011_nissan_leaf_fs.pdf) |
| Model 3 Long Range RWD "Highland" | 90 km/h → 116; 120 → 160, at 19 °C | M, independent road test (Bjørn Nyland), via [EVmagazine, July 2026](https://www.evmagazine.eu/real-world-highway-range-which-evs-actually-go-furthest-90-and-120-kmh) |

**Official cycles**

| Car | City | Highway | Combined | Range | Source |
|---|---|---|---|---|---|
| Dolphin GS | 51.9 km/Le | 43.5 km/Le | 0.42 MJ/km | 291 km | P, [PBEV, 27 Feb 2026](https://static.ndmais.com.br/2026/03/Tabela-PBEV-2026_27_FEV-REV05-2-2.pdf) |
| Dolphin Plus | 42.1 | 36.8 | 0.51 | 330 km | same |
| Dolphin Mini GS | 58.6 | 41.9 | 0.41 | 280 km | same |
| E-Kwid Intens | 52.7 | 39.6 | 0.44 | 185 km | same |
| Leaf 2013, lab, wall | 125 Wh/km | 150 Wh/km | – | – | M, [INL 2013](https://www.energy.gov/sites/prod/files/2015/01/f19/fact2013nissanleaf.pdf) |
| Model 3, Argonne 2026 | 172 Wh/km | 183 Wh/km | – | – | M, [SAE 2026-01-0453](https://saemobilus.sae.org/papers/characterizing-regenerative-braking-tesla-model-3-using-chassis-dynamometer-testing-2026-01-0453); variant and side (battery or wall) not stated on the page |

### Inferences
**Steady-speed estimates from our model (E), battery side / wall side, Wh/km, 250 W of auxiliaries, flat road, no wind**

| Car | 50 km/h | 90 km/h | 110 km/h | 130 km/h |
|---|---|---|---|---|
| Leaf 2013 | 84 / 98 | 137 / 161 | 174 / 207 | 219 / 262 |
| Leaf 2013, measured at the wall (interpolated) | 106 | 165 | 208 | 247 |
| Dolphin GS | 69 / 80 | 122 / 142 | 160 / 188 | 206 / 243 |
| Kwid E-Tech | 72 / 84 | 136 / 160 | 182 / 216 | 238 / 285 |
| Model 3 RWD | 74 / 86 | 112 / 131 | 140 / 164 | 174 / 204 |

- The Dolphin and Kwid values of CdA and rolling coefficient were solved so that the model returns Inmetro's city and highway lab figures. The Dolphin result looks physical. The Kwid's 0.870 m² is too large for such a small body, so it is absorbing other losses: use it as a tuning value and do not present it as the car's real drag area.
- Real roads cost more than the lab. At 97 and 113 km/h the Leaf used 27% more on the track than on the dynamometer (E from M). The Model 3 road test, in contrast, came out only 3% above our model. Tell users that a real trip can cost anything from a few percent to nearly 30% more than the screen shows.

### Gaps
- A text search of the PBEV 2026 table found no Tesla Model 3 or Nissan Leaf row.
- The US ratings for the Model 3 were not read. The page is [fueleconomy.gov, 2025 Model 3](https://www.fueleconomy.gov/feg/bymodel/2025_Tesla_Model_3.shtml).
- No independent steady-speed test of the Dolphin or Kwid E-Tech was found. Newer Leafs (40 kWh and later) were not covered.
- The PBEV file is a copy hosted by a news site (ND Mais), and Nyland's figures come through a magazine because his spreadsheet link returned "gone".

## 8. How can electricity and gasoline be compared fairly?

### Takeaway
Convert both to energy at the point where the driver pays: the plug and the pump. For a Brazilian audience use Inmetro's litre, 28.99 MJ or 8.05 kWh. The US litre is 8.90 kWh. Show energy, money and CO₂ side by side, because no single number is fair on its own.

### Cited Findings
- EPA counts 33.7 kWh per US gallon. MPGe is the distance covered on that energy, measured at the outlet, with Level 2 charging losses included (P) — [EPA](https://epa.gov/greenvehicles/fuel-economy-and-ev-range-testing)
- EPA's usual route from lab to label is a factor of 0.7, which stands for fast driving, cold and climate control (P) — [EPA](https://epa.gov/greenvehicles/fuel-economy-and-ev-range-testing)
- Energy densities in the Brazilian test standard NBR 7024: gasoline E22 28.99 MJ/L, hydrous ethanol 20.09 MJ/L, diesel 35.65 MJ/L (P, 2022) — [AEA booklet](https://sites.usp.br/ldsv/wp-content/uploads/sites/1453/2024/09/AEA_CARTILHA-CALCULO-POCO-RODA.pdf)
- PBEV states that its km/L values are lab results adjusted toward everyday use (P, 2026) — [PBEV 2026](https://static.ndmais.com.br/2026/03/Tabela-PBEV-2026_27_FEV-REV05-2-2.pdf)
- A Brazilian car site gives the rule of thumb of 120 mL of gasoline per kWh (it writes "kW") (July 2024) — [AutoPapo](https://autopapo.com.br/noticia/km-l-e-eletricos-hibridos-plug-in-inmetro/)
- Well-to-wheel carbon intensity for 2020: Brazilian electricity 31.77 g CO₂e/MJ (114 g/kWh), gasoline E22 77.52 g/MJ (P) — [AEA booklet](https://sites.usp.br/ldsv/wp-content/uploads/sites/1453/2024/09/AEA_CARTILHA-CALCULO-POCO-RODA.pdf)

### Inferences
**How Inmetro's km/Le works (E).** `km/Le = 28.99 × 0.7 / (MJ/km)`, combined as 55% city and 45% highway (weights shown in the [AEA booklet](https://sites.usp.br/ldsv/wp-content/uploads/sites/1453/2024/09/AEA_CARTILHA-CALCULO-POCO-RODA.pdf)). Rebuilding four cars this way gives 0.425, 0.513, 0.408 and 0.442 MJ/km against the published 0.42, 0.51, 0.41 and 0.44.

- In the same PBEV row, MJ/km is the raw lab value, while km/Le and range are already cut by 30%. Mixing them in one panel creates a 30% error.
- Label values at the wall, `Wh/km = 8053 / (km/Le)`: Dolphin GS 155 city and 185 highway; E-Kwid 153 and 203. For the Dolphin, capacity divided by official range gives 154 Wh/km on the battery side, against about 145 expected from its label value after charger losses. The two are 6% apart, so the official range is also an adjusted figure.

**Conversions for the screen (E)**

| From | To | Formula |
|---|---|---|
| Battery Wh/km | Wall kWh/100 km | Wh/km ÷ 10 ÷ 0.86 |
| Wall kWh/100 km | km/Le (Inmetro litre) | 805 ÷ (kWh/100 km) |
| Gasoline km/L | kWh/100 km | 805 ÷ (km/L) |
| 100 MPGe | km per litre of US gasoline | 42.5 (20.9 kWh/100 km) |
| 1 kWh | Gasoline E22 | 124 mL |

**Best teaching pair: the same Kwid with two powertrains (lab values, E from PBEV 2026 and AEA)**

| | City | Highway | CO₂, well to wheel |
|---|---|---|---|
| Kwid 1.0 flex on gasoline | 1.52 MJ/km | 1.33 MJ/km | about 109 g/km |
| Kwid E-Tech | 0.39 MJ/km | 0.51 MJ/km | about 14 g/km |
| Electric advantage | 3.9 times | 2.6 times | about 8 times |

With the energy of one litre, the flex Kwid covers 14.8 km and the electric one 45.9 km (combined label values).

**Suggested display**

1. Energy: two bars in kWh per 100 km, plug against pump, with km/Le as small print.
2. Money: R$ per 100 km, using prices the user can edit.
3. CO₂: g/km, with the grid factor visible and editable.
4. One honest sentence: "A litre and a kWh cost different prices, and the power plant has its own losses. That is why we show three bars."

### Gaps
- Inmetro's regulation text was not read. The 0.7 factor is confirmed by the arithmetic above, not by a quotation.
- E22 is the lab reference fuel. Pump gasoline in Brazil has more ethanol (30% since 2025, from memory, not checked), so a real litre holds slightly less energy.
- The carbon factors are for 2020. A newer grid figure would be better.

## 9. Which equations and defaults should the simulator use?

### Takeaway
A model with about ten constants, nearly all from published sources, reproduces the measured Leaf within 3% on both official cycles and 4% on average at steady speeds. Nothing was adjusted to fit those results.

### Cited Findings
- The inputs are ORNL's motor map, INL's coast-down, NREL's battery table, gear efficiency (0.98) and auxiliary load (250 W), and FASTSim's charger efficiency (0.86) — [ORNL 2013](https://www.energy.gov/sites/prod/files/2014/03/f13/ape006_burress_2013_o.pdf), [INL 2013](https://www.energy.gov/sites/prod/files/2015/01/f19/fact2013nissanleaf.pdf), [NREL FASTSim 3.1.0](https://pypi.org/project/fastsim/3.1.0/), [params.rs](https://docs.rs/crate/fastsim-core/0.1.9/source/src/params.rs)

### Inferences
**Update loop, one frame (SI units)**

```
w    = v / r * G                         // motor speed, rad/s
n    = w / (P_pk / T_pk)                 // speed relative to base speed
loss(T) = P_pk * (0.00350*n + 0.00186*n*n + 0.0379*t + 0.0743*t*t),  t = |T| / T_pk

// driving
T    = min(F_drive * r / (G * 0.98), T_pk, P_pk / w)
P_e  = T*w + loss(T)

// braking
mph  = v * 2.237
fade = 0.98 / (1 + 500 * exp(-0.99 * (mph + 1)))
full = clamp((1 - soc) / 0.05, 0, 1)     // assumption: cut above 95% charge
F_reg  = min(F_brake, m * a_reg_max, P_reg_max / v) * fade * full
F_fric = F_brake - F_reg                 // this part becomes heat
T    = F_reg * 0.98 * r / G
P_e  = -(T*w - loss(T))

// battery and plug
P_t  = P_e + P_aux
C    = |P_t| / E_pack                    // W / Wh
eta  = 1 - 0.022 * C
E_batt += (P_t > 0 ? P_t / eta : P_t * eta) * dt / 3600      // Wh
E_wall  = E_batt / 0.86
```

When the car is stopped, set motor power to zero and keep only `P_aux`. Guard the divisions by `w` and `v` near zero.

**Defaults per car**

| Parameter | Leaf 2013 | Dolphin GS | Kwid E-Tech | Model 3 RWD |
|---|---|---|---|---|
| m with driver and load, kg | 1,648 | 1,541 | 1,105 | 1,852 |
| Rolling coefficient | 0.0088, plus 1.153·v N | 0.0070 | 0.0098 | 0.007 |
| CdA, m² (air 1.2 kg/m³) | 0.659 | 0.707 | 0.870 | 0.511 |
| Wheel radius r, m | 0.310 | 0.311 (A) | 0.292 (A) | 0.334 |
| Gear ratio G | 7.94 | 12 (A) | 8 (A) | 9 (A) |
| P_pk / T_pk | 80 kW / 253 Nm | 70 / 180 | 47.8 / 113 | 200 / 375 (A) |
| E_pack, Wh | 24,000 | 44,900 | 26,800 | 54,000 |
| P_reg_max, kW (A) | 40 | 40 | 25 | 80 |

The consumption figures in section 7 were computed with G = 10 for the Dolphin and Kwid. Multiply mass by 1.04 in the acceleration term to include the spinning wheels and rotor (A).

**Validation against measurements (E against M)**

| Test | Model | Measured | Error |
|---|---|---|---|
| Leaf 2013, city cycle, wall | 128.3 Wh/km | 125.1 | +2.5% |
| Leaf 2013, highway cycle, wall | 148.6 Wh/km | 149.6 | −0.7% |
| Leaf 2013, eight steady speeds from 16 to 129 km/h | – | – | 4.0% on average, worst −8.8% at 32 km/h |
| Leaf 2013, 0 to 96.6 km/h | 10.2 s | 10.6 s | −4% |
| Model 3 at 90 / 120 km/h, battery | 112 / 156 Wh/km | 116 / 160 | −3% (different versions of the car) |

- The loop above was also run as JavaScript in Node and returns the same 128.3 and 148.6 Wh/km. Use these as a unit test: 1 s steps, speed averaged over each step, `F_road = 141.9 + 1.153·v + 0.395·v² + 1.04·m·a`, 60% charge. With the battery full (`soc = 1`) the same test gives 187.7 and 162.6 Wh/km, because the friction brakes do all the slowing.
- Replacing the loss formula with FASTSim's table lowers battery consumption by 9% in the city and 5% on the highway. That is a reasonable "modern motor" option.
- The same loop can show the three lessons: switch recovery on and off in town (a third of the energy), go from 50 to 110 km/h (more than twice the energy per km in the Dolphin), and start a descent with a full battery (the friction brakes heat up again).

### Gaps
- Only the Leaf was validated on full cycles. The Dolphin and Kwid match Inmetro by construction, so that match is not a test.
- The loop covers flat road only. Add `m·g·sin(slope)` to the road force for hills.
