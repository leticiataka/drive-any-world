# Car transmissions for the simulator: losses, ratios, shifting, fuel

Written 2026-12-15. The year of each number is the year of its source unless stated.

Marks: (M) measured. (R) rule, map or simulation published by the source. (D) read by eye from a published chart, good to about 2 to 3% of full scale. (E) estimate or calculation made in these notes. Two sources were read through an automatic summary and not word for word: the National Academies chapter and the two Fiat sheets.

## 1. How does each gearbox work, and where does it lose energy? (plain language)

### Takeaway
An engine only works well in a narrow band of speeds, so the gearbox trades speed for push. What separates the types is who changes gear, what slips when the car sets off, and how much the box drags along for nothing.

### Plain explanations, ready to adapt
- **Manual.** Like a bicycle: a big gear ratio to set off, a small one to go fast. Your left foot separates the engine from the wheels for about a second while your hand picks the next gear. Nothing pushes the car during that second. Energy goes into stirring the oil and rubbing gear teeth.
- **Automated manual** (Brazilian names: Dualogic, I-Motion, GSR). The same gearbox, with a robot doing the clutch and the lever. It drinks like a manual, and the car also "holds its breath" at every change.
- **Torque-converter automatic.** Two fans face each other in oil. The engine spins one, the moving oil spins the other. That lets the car stand still in gear and gives up to 1.8 times the engine's torque when setting off, but stirring oil makes heat. So in modern cars a clutch locks the two fans together early, often below 20 km/h. A pump that never stops feeds the oil pressure that holds the gears.
- **Dual clutch.** Two manual gearboxes in one case, one with the odd gears and one with the even. The next gear is already waiting, so the change is a hand-over from one clutch to the other and the push never stops.
- **CVT.** No gears: a steel belt runs between two cones that open and close. It can pick any ratio, so the engine can stay at its favourite speed while the car gains speed. The cones have to squeeze the belt very hard so that it does not slip, and that squeeze costs energy all the time.
- **Electric, one gear.** The motor pulls from zero and can spin much faster than a car engine (about 7000 rpm at 100 km/h in a Nissan Leaf), so one ratio covers every speed. Two pairs of gears are nearly all there is to lose energy in.

### Cited Findings
- Dual clutch: odd and even gears sit on separate shafts, each with its own clutch. Wet clutches take more heat but need oil flow, which costs some efficiency; dry ones avoid that — [ICCT 2016](https://theicct.org/wp-content/uploads/2021/06/PV-Tech-Transmissions_working-paper_08292016.pdf)
- CVT: belt clamping and high-pressure hydraulics lower its own efficiency; keeping the engine at a good point can more than pay that back, above all in town — [ICCT 2016](https://theicct.org/wp-content/uploads/2021/06/PV-Tech-Transmissions_working-paper_08292016.pdf)
- Where a 4-speed automatic of 2010 wastes fuel (R, % of fuel): oil pump 3.6, drag 3.2, creep at standstill 1.7, gear teeth 1.0, electricity 0.5, total 10 — [National Academies 2015, Table 5.2](https://www.nationalacademies.org/read/21744/chapter/7)
- In a manual gearbox, oil drag dominates at high speed and light load, tooth friction in the low gears under load (M) — [Szweda, Ohio State 2008](https://etd.ohiolink.edu/acprod/odb_etd/ws/send_file/send?accession=osu1217347492&disposition=inline)

## 2. What loss model fits each type? (ready to use)

### Takeaway
One form covers every type: a drag torque that is always there, plus a small share of the load. With D = 2 N·m the manual gives the same highway result as today's flat 92%, so the engine calibration stays valid.

### The model
`drag = D × (0.5 + n/4000)` and `torque to the wheels = (T_engine - drag) × (1 - x) × ratio`, with n the gearbox input speed in rpm and D the drag in N·m at 2000 rpm. Ratio means gear × final drive, and the losses include the final drive. Warm oil.

| Gearbox | D N·m (plausible range) | x | Efficiency at 30 / 50 / 100 / 140 N·m, 2000 rpm | Confidence |
|---|---|---|---|---|
| Manual | 2 (1.5 to 4) | 3% | 91 / 93 / 95 / 96% | good |
| Automated manual | 2 (as manual) | 3% | 91 / 93 / 95 / 96% | same gears, so inferred |
| Dual clutch, dry | 2.5 (2 to 3) | 3% | 89 / 92 / 95 / 95% | fair |
| Dual clutch, wet | 4 (3 to 5) | 3% | 84 / 89 / 93 / 94% | weak: extra drag assumed |
| Automatic 6, locked | 6 (4.4 to 10.5) | 4% | 77 / 85 / 90 / 92% | good |
| Automatic 8, locked | 5 (4 to 6.5) | 3.5% | 80 / 87 / 92 / 93% | good |
| CVT, locked | 7 (5 to 9) | 5% | 73 / 82 / 88 / 90% | fair, checked on one car |
| Electric, one gear | 1.0, constant, at the motor | 0.9% | 95 / 97 / 98 / 98% (25 / 50 / 100 / 140 N·m) | good |

All D and x are fits made here (E). With oil at 30 °C instead of 80 °C the loss of a manual in 6th gear is 1.2 to 1.9 times larger (M, D, Szweda 2008).

### Cited Findings
- Manual, front-drive 6-speed, 80 °C (M): at 2000 rpm 90.6% in 3rd and 85.8% in 6th with 50 N·m; 92.7% and 90.3% with 100 N·m. At 4000 rpm and 50 N·m: 88.1% and 78.7%. This is with the oil filled high (3.1 L); with 2.0 L the 6th-gear drag falls 21% at 2000 rpm — [Szweda 2008](https://etd.ohiolink.edu/acprod/odb_etd/ws/send_file/send?accession=osu1217347492&disposition=inline)
- Sources disagree on manuals: an average of 96.2% for a 5-speed and 88 to 99.6% across units in older studies — [summarised in Szweda 2008, pp. 4-6](https://etd.ohiolink.edu/acprod/odb_etd/ws/send_file/send?accession=osu1217347492&disposition=inline). About 4% of energy lost in a manual against 13% in a conventional automatic; automatics overall 86 to 94% — [National Academies 2015, pp. 170-172](https://www.nationalacademies.org/read/21744/chapter/7)
- Dual clutch rule (R), R = total ratio, 93 °C: drag = 4.89/R² + 0.135/R + 0.21 N·m at 500 rpm and 23.5/R² + 1.4/R + 1.7 at 5000 rpm, linear between; 99 to 99.5% per gear pair — [Argonne for NHTSA 2023, p. 158](https://static.nhtsa.gov/nhtsa/downloads/CAFE/2023-NPRM-LD-2b3-2027-2035/Argonne-Databases/Documentation/ANL%20Autonomie%20Model%20Documentation_2023%20NPRM.pdf). At 2000 rpm it gives 2.0 N·m for a ratio of 3.2 and 2.7 for 2.48 (E)
- Automatic 8 (845RE, ZF 8HP design), locked, 100 °C, mean of 1000 to 2500 rpm, without final drive (M, D): loss 4.0 N·m in 1st to 6.2 in 8th at zero load, 8.8 to 12.0 at 250 N·m. Above 90% once the input passes 60 to 70 N·m, peak above 95% — [EPA 2016](https://19january2021snapshot.epa.gov/sites/static/files/2016-10/documents/2016-01-1142-effect-adv-auto-trans-fuel-cons.pdf)
- Automatic 6 (GM 6T40, 2013 Malibu), locked, 93 °C (M, D): drag at 2000 rpm 4.4 to 8.1 N·m at 5 bar line pressure and 6.5 to 10.5 at 10 bar, depending on gear; gear efficiency mostly 94 to 98% — [EPA 2015](https://19january2021snapshot.epa.gov/sites/static/files/2016-10/documents/2015-01-1140.pdf)
- Belt CVT (M, D; chart of 2007): 330 kJ lost per km at 8 km/h average, 230 at 15, 175 at 24, 150 at 53 km/h — [Argonne 2023, Fig. 32](https://static.nhtsa.gov/nhtsa/downloads/CAFE/2023-NPRM-LD-2b3-2027-2035/Argonne-Databases/Documentation/ANL%20Autonomie%20Model%20Documentation_2023%20NPRM.pdf). That is 0.7, 1.0, 1.2 and 2.2 kW (E)
- At half of rated torque a CVT loses on average 85% more than a dual clutch — [National Academies 2015, p. 183](https://www.nationalacademies.org/read/21744/chapter/7)
- Electric, Chevrolet Bolt gear 7.05:1, calculated map (R, D): about 95% at 25 N·m, 97% at 50, 98% at 100, 98.8% at 300 N·m — [McMaster thesis 2024, Fig. 5.12](https://prod-ms-be.lib.mcmaster.ca/server/api/core/bitstreams/e73acd20-93da-4611-8643-b5cd38a8e72d/content)

### Inferences
- Check of the CVT row (E): with the site's present engine and the real coast-down of each car, the 2022 Nissan Versa 1.6 CVT comes out at 25.8 km/L on the US highway cycle and 18.2 in the city; EPA measured 25.3 and 17.9. The manual Versa gives 22.1 against 22.2 on the highway.
- City results for manuals come out too good in the same test (19 to 20 km/L against 15.4 measured). The official test starts cold and shifts later than the model does.

### Gaps
- No measured loss map was found for a dry dual clutch, an automated manual or a modern small-car CVT.

## 3. Torque converter in real time

### Takeaway
Two small tables and one engine-speed equation are enough. Today's converters are open only in 1st gear and at a stop, so the visible cost is the idle in D, not the launch.

### Tables (D)
| Speed ratio s = n_out / n_in | 0 | 0.1 | 0.2 | 0.3 | 0.4 | 0.5 | 0.6 | 0.7 | 0.8 | 0.9 | 1.0 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Capacity, 1e-5 N·m/rpm² (average compact, R) | 3.10 | 3.18 | 3.26 | 3.32 | 3.32 | 3.30 | 3.20 | 2.95 | 2.60 | 1.22 | 0 |
| Torque ratio (average compact, R) | 1.83 | 1.73 | 1.63 | 1.53 | 1.44 | 1.34 | 1.24 | 1.14 | 1.05 | 1.00 | 1.00 |
| Torque ratio (GM 6T40, M) | 1.81 | 1.72 | 1.63 | 1.54 | 1.45 | 1.36 | 1.27 | 1.19 | 1.10 | 0.99 | 1.00 |
| Efficiency = s × torque ratio (compact, E) | 0 | 0.17 | 0.33 | 0.46 | 0.57 | 0.67 | 0.74 | 0.80 | 0.84 | 0.90 | lock |

Compact and 6T40 data: [Argonne 2023, Fig. 153](https://static.nhtsa.gov/nhtsa/downloads/CAFE/2023-NPRM-LD-2b3-2027-2035/Argonne-Databases/Documentation/ANL%20Autonomie%20Model%20Documentation_2023%20NPRM.pdf) and [EPA 2015, Fig. 7](https://19january2021snapshot.epa.gov/sites/static/files/2016-10/documents/2015-01-1140.pdf). The 6T40 was measured at 2000 rpm; below s = 0.35 its curve is the laboratory's extrapolation.

### Equations
- Load on the engine: `T_in = C(s) × n_engine²`. Torque to the gears: `T_out = TR(s) × T_in`. Engine speed: `J × dω/dt = T_engine - T_in`. K factor is `1/√C`, about 180 rpm/√(N·m) at stall.
- J is about 0.2 kg·m²: 0.161 for a 2.5 L engine plus two thirds of 0.0585 for the converter (M) — [EPA 2015](https://19january2021snapshot.epa.gov/sites/static/files/2016-10/documents/2015-01-1140.pdf). The equation is stable with ordinary explicit steps up to about 0.1 s (E).

### Cited Findings
- Lock-up, conventional practice: above roughly 1000 to 1300 rpm — [National Academies 2015, p. 185](https://www.nationalacademies.org/read/21744/chapter/7)
- Early lock-up: from 5 mph (8 km/h) in Mazda's Skyactiv 6-speed; about 13 mph (21 km/h) assumed for a future 8-speed — [EPA 2016](https://19january2021snapshot.epa.gov/sites/static/files/2016-10/documents/2016-01-1142-effect-adv-auto-trans-fuel-cons.pdf)
- Boxes with six or more gears are modelled as locked from 2nd gear up, converter open only in 1st (R) — [Argonne 2023, p. 46](https://static.nhtsa.gov/nhtsa/downloads/CAFE/2023-NPRM-LD-2b3-2027-2035/Argonne-Databases/Documentation/ANL%20Autonomie%20Model%20Documentation_2023%20NPRM.pdf)

### Inferences (E, site car 1300 kg, 140 N·m)
- Stall speed: 1500 rpm at 70 N·m, 1800 at 100, 2125 at full throttle.
- Stopped in D at 750 rpm the converter loads the engine with 17 N·m, or 1.4 kW. Idle goes from 0.52 L/h in neutral to 0.84 L/h in D. EPA measured the same size of jump on a Mazda 2.0 (0.15 g/s in neutral, 0.21 in gear; see combustion_engines.md).
- Setting off to 30 km/h loses 5 to 17 kJ in the converter and about 9 kJ in a slipping clutch: 0.4 to 1.5 mL of gasoline. Small either way.
- A converter that never locks costs 9% more fuel in town and 15% more on the highway than one that locks from 2nd.

## 4. Real gear ratios

### Takeaway
The site's 5-speed is realistic: it turns 2829 rpm at 100 km/h, and real small 5-speeds turn 2784 to 3144. Modern automatics, CVTs and dual clutches turn 1450 to 2200, and that, more than efficiency, is why they save fuel on the highway.

### Ratio sets (total = gear × final drive)
| Type | Car | Total ratios | Spread | rpm at 100 km/h, wheel 0.30 m (E) | Source |
|---|---|---|---|---|---|
| Manual 5 | the site today | 13.9, 7.9, 5.3, 4.0, 3.2 | 4.3 | 2829 | physics.js |
| Manual 6 | front-drive car, not named | 13.36, 7.23, 4.68, 3.38, 2.68, 2.21 | 6.0 | 1954 | [Szweda 2008](https://etd.ohiolink.edu/acprod/odb_etd/ws/send_file/send?accession=osu1217347492&disposition=inline) |
| Automated manual | same as the manual | same | same | same | section 1 |
| Automatic 6 | compact, US average (R) | 13.49, 8.23, 5.38, 3.76, 2.81, 2.25 | 6.0 | 1989 | [Argonne 2023, Tables 57, 59](https://static.nhtsa.gov/nhtsa/downloads/CAFE/2023-NPRM-LD-2b3-2027-2035/Argonne-Databases/Documentation/ANL%20Autonomie%20Model%20Documentation_2023%20NPRM.pdf) |
| Automatic 6 | 2013 Chevrolet Malibu 2.5 (real, mid-size) | 4.584, 2.965, 1.912, 1.446, 1.000, 0.746 × 2.89 | 6.1 | 1906 | [EPA 2015](https://19january2021snapshot.epa.gov/sites/static/files/2016-10/documents/2015-01-1140.pdf) |
| Automatic 8 | compact, US average (R) | 14.46, 9.64, 6.48, 5.13, 3.93, 3.07, 2.58, 2.06 | 7.0 | 1821 | [Argonne 2023, Tables 57, 59](https://static.nhtsa.gov/nhtsa/downloads/CAFE/2023-NPRM-LD-2b3-2027-2035/Argonne-Databases/Documentation/ANL%20Autonomie%20Model%20Documentation_2023%20NPRM.pdf) |
| Dual clutch 6 | compact, US average (R) | 14.87, 9.08, 5.93, 4.14, 3.10, 2.48 | 6.0 | 2193 | [Argonne 2023, Tables 57, 59](https://static.nhtsa.gov/nhtsa/downloads/CAFE/2023-NPRM-LD-2b3-2027-2035/Argonne-Databases/Documentation/ANL%20Autonomie%20Model%20Documentation_2023%20NPRM.pdf) |
| CVT | Fiat Cronos 1.3, sold in Brazil (real) | 14.13 to 2.28 (2.48 to 0.40 × 5.698) | 6.2 | 2016 | [Stellantis Brazil, undated sheet](https://www.media.stellantis.com/br-pt/download-model-document/385) |
| CVT | Toyota Corolla 1.8, 2014 (real) | 11.81 to 1.89 (2.480 to 0.396 × 4.761) | 6.3 | 1667 | [Toyota USA 2013](https://pressroom.toyota.com/?generate_pdf=28970) |
| Electric | Nissan Leaf / Chevrolet Bolt (real) | 7.94 / 7.05 | 1 | motor 7020 / 6230 | [ORNL 2013](https://www.energy.gov/sites/prod/files/2014/03/f13/ape006_burress_2013_o.pdf), [McMaster 2024](https://prod-ms-be.lib.mcmaster.ca/server/api/core/bitstreams/e73acd20-93da-4611-8643-b5cd38a8e72d/content) |

- The Cronos CVT fakes seven steps in manual mode: 2.27, 1.74, 1.34, 1.07, 0.85, 0.68, 0.54 — [Stellantis Brazil](https://www.media.stellantis.com/br-pt/download-model-document/385)

### Gaps
- No sourced ratio set was found for a manual, 6-speed automatic or dual-clutch car sold in Brazil. The US compact averages stand in for them.

## 5. Shift rules and shift time

### Takeaway
Light pedal: change up so that the engine lands near 1100 to 1300 rpm. Full pedal: change at 5800 to 6500 rpm. In between, draw a straight line. A CVT skips all that and holds about 83% of full torque.

### Rules (simple enough for the site)
| Type | Change up | Change down | Time without push | Basis |
|---|---|---|---|---|
| Manual, careful | 2000 to 2500 rpm, next gear at 1300 or more | below 1300 rpm | 1.2 s | eco-driving advice; gap from a published simulation |
| Manual, average | 2500 to 3000 rpm (E) | below 1500 rpm (E) | 1.2 s | estimate |
| Automated manual | as a careful manual | below 1300 rpm | 1.0 s (E) | estimate |
| Automatic | `1700 + 4200 × limit((pedal - 0.25) / 0.7, 0, 1)` rpm (E) | 85% of the up speed; kickdown above 90% pedal | none; push dips for 0.3 to 0.5 s (E) | two shift maps below |
| Dual clutch | as the automatic | as the automatic | none, hand-over 0.2 to 0.4 s (E) | torque is not interrupted |
| CVT | no steps: `n = max(1250, P / (0.83 × 140 N·m))`, then ratio = n / wheel speed, within its range | the same rule | none | best-efficiency line of the site's engine: 116 to 118 N·m from 15 to 50 kW (E) |
| Electric | never | never | none | one gear |

### Cited Findings
- Measured map of a 6-speed automatic (2013 Malibu, M, D), upshift speeds in km/h for 1-2, 2-3, 3-4, 4-5, 5-6. Light pedal: 15, 27, 38, 52, 72. Half pedal: 30, 54, 90, 128. Full pedal: 53, 90, 142, 177 — [EPA 2015, Fig. 2](https://19january2021snapshot.epa.gov/sites/static/files/2016-10/documents/2015-01-1140.pdf). In engine rpm (E): 1640 to 1910 before the shift and 1060 to 1310 after it; 3280 to 4420 at half pedal; 5800 to 6480 at full pedal
- The US regulator's map has the same shape: constant up to 25% pedal, straight line up to 95%; downshift speeds are 80 to 92% of the upshift speeds (R, D) — [Argonne 2023, Fig. 151](https://static.nhtsa.gov/nhtsa/downloads/CAFE/2023-NPRM-LD-2b3-2027-2035/Argonne-Databases/Documentation/ANL%20Autonomie%20Model%20Documentation_2023%20NPRM.pdf)
- Lowest rpm allowed in gear, naturally aspirated: 1337 with 5 gears, 1241 with 6, 1050 with 8 (R) — [Argonne 2023, Table 1](https://static.nhtsa.gov/nhtsa/downloads/CAFE/2023-NPRM-LD-2b3-2027-2035/Argonne-Databases/Documentation/ANL%20Autonomie%20Model%20Documentation_2023%20NPRM.pdf)
- Against gear hunting: keep 10% torque in hand after an upshift, ask for at least 1% less fuel, then wait 1.5 s after an upshift and 1.0 s after a downshift (6-speed; 1.1 s for 8). The real box took about half a second from command to speed change (M) — [EPA 2015, shift algorithm](https://19january2021snapshot.epa.gov/sites/static/files/2016-10/documents/2015-01-1142_0.pdf)
- CVT control follows the engine's best-efficiency line (R) — [Argonne 2023, p. 29](https://static.nhtsa.gov/nhtsa/downloads/CAFE/2023-NPRM-LD-2b3-2027-2035/Argonne-Databases/Documentation/ANL%20Autonomie%20Model%20Documentation_2023%20NPRM.pdf)
- Eco-driving bodies advise changing up between 2000 and 2500 rpm; late changes and more than 3500 rpm raise consumption. In-car advice gave 4.1% better economy on the road, mostly through less 1st and more 5th gear (M) — [Birrell et al. 2014](https://pure.coventry.ac.uk/ws/portalfiles/portal/24354831/Birrell_et_al_Analysis_three_independent_Transportation_Research_D.pdf)
- Simulated manual car: 1.0 to 1.3 s without push per change, of which 0.3 to 0.4 s out of gear (R, D) — [Galvagno et al. 2011, Fig. 9](https://iris.polito.it/bitstream/11583/2343444/2/2011%20MSSP%20amt_PORTO.pdf)
- A dual clutch hands torque from one clutch to the other with no gap — [Senatore 2009, abstract only](https://doi.org/10.2174/2212797610902020093)

### Gaps
- No measured shift time was found for automated manuals or dual clutches, and no statistics on when average Brazilian drivers change gear.

## 6. How much fuel does each save or cost on the same car?

### Takeaway
In Brazil today the manual still wins by a little: automatics declare 4 to 15% more energy, CVTs -1 to +5%, the one dual clutch +1 to +3%. In the US, where manuals are geared short, CVTs and dual clutches beat them. Old 4-speed automatics cost 5 to 7% more than the manual.

### Brazil 2026, same engine (declared; gasoline km/L city / highway, then MJ/km; change is E)
| Car | Manual | Other | Energy |
|---|---|---|---|
| VW Virtus 1.0 turbo | 13.2 / 15.8, 1.49 | automatic 6: 12.2 / 14.9, 1.62 | +9% |
| VW Tera 1.0 turbo | 12.9 / 15.0, 1.56 | automatic 6: 12.2 / 14.5, 1.62 | +4% |
| Chevrolet Onix 1.0 turbo | 13.7 / 17.7, 1.38 | automatic 6: 12.1 / 15.3, 1.59 | +15% |
| Chevrolet Onix Plus 1.0 turbo | 13.3 / 16.8, 1.44 | automatic 6: 12.2 / 16.0, 1.57 | +9% |
| Chevrolet Spin 1.8 | 11.0 / 12.6, 1.85 | automatic 6: 10.1 / 13.1, 1.92 | +4% |
| Chevrolet Montana 1.2 turbo | 12.3 / 13.7, 1.66 | automatic 6: 11.0 / 13.5, 1.80 | +8% |
| Fiat Cronos 1.3 | 13.3 / 15.7, 1.49 | CVT: 12.6 / 14.6, 1.57 | +5% |
| Fiat Argo Trekking 1.3 | 12.9 / 14.7, 1.57 | CVT: 12.8 / 14.3, 1.58 | +1% |
| Fiat Pulse 1.3 | 12.6 / 14.5, 1.58 | CVT: 13.0 / 14.7, 1.56 | -1% |
| Renault Duster 1.6 | 11.2 / 12.3, 1.88 | CVT: 10.8 / 11.4, 1.94 | +3% |
| Renault Kardian 1.0 turbo | 12.7 / 14.7, 1.59 | dual clutch 6: 12.2 to 12.8 / 13.8 to 13.9, 1.61 to 1.64 | +1 to +3% |

Source: [Inmetro PBEV 2026, table of 27 Feb 2026, newspaper copy](https://static.ndmais.com.br/2026/03/Tabela-PBEV-2026_27_FEV-REV05-2-2.pdf)

### US laboratory, model year 2022, same engine (M, unadjusted; rpm at 100 km/h is E from EPA's N/V ratio)
| Car | Manual: rpm, city / highway km/L | Other: rpm, city / highway km/L | Fuel city / highway |
|---|---|---|---|
| Nissan Versa 1.6 | M5: 3007, 15.4 / 22.2 | CVT: 1560, 17.9 / 25.3 | -14 / -12% |
| Mitsubishi Mirage 1.2 | M5: 3144, 19.1 / 25.8 | CVT: 1995, 21.1 / 28.0 | -10 / -8% |
| Chevrolet Spark 1.4 | M5: 2784, 16.4 / 23.6 | CVT: 1939, 17.1 / 23.7 | -4 / -1% |
| Toyota Corolla 1.8 | M6: 2268, 16.3 / 24.4 | CVT: 1640, 16.8 / 24.2 | -3 / +1% |
| Toyota Corolla 2.0 | M6: 2318, 16.0 / 22.5 | CVT: 1448, 17.4 / 24.6 | -8 / -9% |
| VW Jetta 1.5 turbo | M6: 1721, 16.1 / 26.7 | automatic 8: 1765, 17.3 / 26.3 | -7 / +1% |
| Hyundai Elantra 1.6 turbo | M6: 2398, 13.6 / 20.7 | dual clutch 7: 2206, 15.1 / 22.1 | -10 / -6% |
| Mini Cooper 1.5 turbo | M6: 2069, 15.2 / 23.6 | dual clutch 7: 1839, 16.3 / 24.1 | -7 / -2% |

Source: [EPA test car list 2022, bundled in fastsim 2.1.2](https://pypi.org/project/fastsim/2.1.2/). Test masses differ by up to 57 kg within the Versa, Spark, Corolla 1.8 and Elantra pairs.

### US, all front-drive cars up to 2.5 L and 4 cylinders: fuel against the manual of the same model, year and engine
| Comparison | Years | Pairs | City / highway | Combined [middle half of the cars] |
|---|---|---|---|---|
| Automatic 4 | 1990-1999 | 708 | +7.1 / +6.0% | +6.7% [+3.7, +10.3] |
| Automatic 4 | 2000-2011 | 617 | +4.6 / +4.2% | +4.5% [+1.8, +7.4] |
| Automatic 6 | 2012-2020 | 403 | +0.6 / +0.6% | +0.8% [-2.5, +5.0] |
| Automatic 8 | 2012-2020 | 7 | -6.0 / -4.2% | -5.4%, too few cars to trust |
| CVT | 2005-2011 | 77 | -1.6 / +4.8% | -0.1% [-3.6, +3.9] |
| CVT | 2012-2020 | 154 | -6.6 / -3.1% | -5.7% [-9.2, -1.5] |
| Dual clutch or automated manual | 2008-2020 | 77 | -4.7 / -1.9% | -3.4% [-6.2, -1.6] |
| CVT against automatic 4 | 2005-2020 | 17 | -14.0 / -5.5% | -10.9% [-15.5, -4.8] |

Medians computed here (E) from EPA's unadjusted values; a model counts once per year and engine: [EPA vehicles database to model year 2020, GitHub copy](https://raw.githubusercontent.com/rfordatascience/tidytuesday/master/data/2019/2019-10-15/big_epa_cars.csv). The official site was down for maintenance on 2026-12-15.

### Old against new automatics
- Same Dodge Charger 3.6 (2014), 8-speed against 5-speed: 5.9% less fuel in the city, 7.7% on the highway, 6.5% combined (M). Best future 8-speed against an old 4-speed: 12.6% less with the same engine, 16.1% with the engine resized for equal acceleration (R) — [EPA 2016](https://19january2021snapshot.epa.gov/sites/static/files/2016-10/documents/2016-01-1142-effect-adv-auto-trans-fuel-cons.pdf)

### Inferences
- The gap follows rpm in top gear: large where the manual turns 3000 rpm at 100 km/h (Versa), near zero where both turn about 1750 (Jetta, highway).
- Brazil and the US point in opposite directions probably because of gearing and the shift points used in each official test. Top-gear rpm of the Brazilian cars was not found, so this is not proven.

### Gaps
- No same-car pair of manual and automated manual was found. Treat them as equal.

## 7. What has to change in the site to add each type?

### Takeaway
Three changes carry most of it: turn `CAR.gears` into one entry per gearbox, replace the flat `CAR.driveline` by the drag formula, and add a converter for the automatic and the CVT.

### Changes, by file (js/physics.js and js/trip.js as of 2026-12-15)
1. `CAR.gears` becomes `GEARBOXES[type].ratios`, and `rpmAt`, `speedAt`, `pushInGear`, `maxPush`, `bestGear` and `REDLINE` in main.js read the chosen type.
2. `CAR.driveline: 0.92` is used three times in physics.js (`pushInGear`, `bestGear`, `enginesNeeded`), three times in trip.js and once in test/calibration.test.js. Use `(T - drag) × (1 - x)` and its inverse. With the manual at D = 2 and x = 3% the highway calibration holds (22.1 km/L against 22.2 measured, as today).
3. Today's "automatic" is an ideal driver with a manual box. Rename it, for example "always the best gear".

| Type | What else it needs | Effort |
|---|---|---|
| Manual | a 1.2 s gap without push per change and a shift rpm the visitor picks; `trip.js` already has `shiftRpm` but changes gear in zero time | small |
| Automated manual | the manual's numbers, 1.0 s gap, changes by itself | small |
| Dual clutch | its ratios, D = 2.5, no gap | small |
| Automatic 6 or 8 | ratios, D and x, the pedal rule, the converter in 1st gear, and idle in D (0.84 L/h instead of 0.52) | medium |
| CVT | no gear index: the rpm comes from the power, then the ratio; limits 14.13 to 2.28; converter below 1000 rpm; the display shows a ratio, not a gear name | medium |
| Electric | one ratio and the motor model in electric.md | separate work |

### What the visitor would see (E: site car, present engine, gasoline at 31 MJ/L; city and highway are the US test cycles, warm engine)
| Gearbox | rpm at 100 | km/L at 60 / 80 / 100 / 120 km/h | km/L city / highway | Fuel against the manual | 0 to 100 km/h |
|---|---|---|---|---|---|
| Today: 92%, always best gear | 2829 | 28.1 / 23.3 / 19.0 / 15.4 | 19.4 / 21.9 | -6 / 0% | not run |
| Manual 5, up at 2500 rpm | 2829 | 27.7 / 23.1 / 19.0 / 15.5 | 18.2 / 21.8 | reference | 13.4 s |
| Manual 5, up at 3000 rpm | 2829 | same | 17.8 / 21.8 | +2 / 0% | same |
| Manual 6 with the automatic's ratios | 1989 | 29.7 / 27.1 / 21.9 / 17.6 | 19.7 / 25.0 | -8 / -13% | not run |
| Automatic 6 | 1989 | 27.7 / 25.5 / 20.7 / 16.8 | 18.5 / 23.6 | -2 / -8% | 12.1 s |
| Automatic 6, converter never locks | 1989 | 26.8 / 22.5 / 18.4 / 15.0 | 16.9 / 20.6 | +8 / +6% | not run |
| Automatic 8 | 1821 | 29.5 / 26.8 / 21.6 / 17.4 | 19.2 / 24.6 | -5 / -11% | 11.5 s |
| Dual clutch 6, dry | 2193 | 31.3 / 25.9 / 21.0 / 17.0 | 19.6 / 24.1 | -7 / -9% | 10.5 s |
| CVT | 2016 | 29.7 / 24.9 / 20.2 / 16.4 | 17.4 / 23.2 | +5 / -6% | 11.2 s |

With equal ratios the automatic 6 burns 6 to 7% more than the manual, inside the 4 to 15% declared in Brazil. To show the Brazilian ranking, give the manual the taller 6-speed set.

### Tested code (plain JavaScript, ran in Node; names follow the first version of the site)
```js
const RW=.3,RAD=Math.PI/30,M=1365;
const torque=n=>140*(n<4500?1:1-.2*(n-4500)/1500), resist=v=>127.5+.396*v*v;
const GB={ // R: total ratios, D: drag N.m at 2000 rpm, x: share of load lost, gap: s without push, tc: has converter
 manual:{R:[13.9,7.9,5.3,4,3.2],D:2,x:.03,gap:1.2,min:1300},
 robotizado:{R:[13.9,7.9,5.3,4,3.2],D:2,x:.03,gap:1,min:1300},
 dupla:{R:[14.87,9.08,5.93,4.14,3.1,2.48],D:2.5,x:.03,gap:0,min:1250},
 auto6:{R:[13.49,8.23,5.38,3.76,2.81,2.25],D:6,x:.04,gap:0,min:1250,tc:1},
 auto8:{R:[14.46,9.64,6.48,5.13,3.93,3.07,2.58,2.06],D:5,x:.035,gap:0,min:1200,tc:1},
 cvt:{faixa:[14.13,2.28],D:7,x:.05,gap:0,min:1250,tc:1}};
const lim=(a,x,b)=>Math.min(b,Math.max(a,x));
const tab=(Y,s)=>{const i=Math.min(9,Math.floor(s*10));return Y[i]+(Y[i+1]-Y[i])*(s*10-i);};
const CF=[3.1,3.18,3.26,3.32,3.32,3.3,3.2,2.95,2.6,1.22,0], TR=[1.83,1.73,1.63,1.53,1.435,1.34,1.24,1.14,1.045,1,1];
const arrasto=(g,n)=>g.D*(.5+n/4000);
const forca=(g,R,n,T)=>Math.max(0,T-arrasto(g,n))*(1-g.x)*R/RW;      // engine torque -> wheel force
const torqueMotor=(g,R,n,F)=>arrasto(g,n)+F*RW/R/(1-g.x);             // wheel force -> engine torque
// one step. s={v,k,n,gap}; ped 0..1
function passo(g,s,ped,dt){
 const w=s.v/RW/RAD; let R;
 if(g.faixa){const alvo=lim(g.min,1250+ped*4650,5900);R=lim(g.faixa[1],alvo/Math.max(w,1e-6),g.faixa[0]);}
 else{const sobe=1700+4200*lim(0,(ped-.25)/.7,1);
  if(s.gap<=0){if(s.k<g.R.length-1&&w*g.R[s.k]>sobe&&w*g.R[s.k+1]>=1050){s.k++;s.gap=g.gap;}
   else if(s.k>0&&w*g.R[s.k]<(ped>.9?sobe*.5:1000)){s.k--;s.gap=g.gap;}}
  R=g.R[s.k];}
 const nt=w*R; let Te=ped*torque(Math.min(s.n,6000)),F;
 if(g.tc&&(nt<1000||(!g.faixa&&s.k===0))){                             // converter open
  const r=lim(0,nt/s.n,1),Ti=tab(CF,r)*1e-5*s.n*s.n;s.n=Math.max(750,s.n+(Te-Ti)/.2/RAD*dt);F=forca(g,R,nt,Ti*tab(TR,r));}
 else{s.n=Math.max(nt,750,nt<1200?1200:0);F=forca(g,R,s.n,ped*torque(Math.min(s.n,6000)));}
 if(s.gap>0){s.gap-=dt;F=0;}
 s.v=Math.max(0,s.v+(Math.min(F,6886)-resist(s.v))/M*dt);return F;}
```
Start with `s={v:0,k:0,n:750,gap:0}` and `dt=.02`. In this code the CVT's engine speed rises in a straight line with the pedal; for cruising use the power rule in section 5. The automatic's dip in push during a change is left out.

### Gaps
- The small dip of push in an automatic's change and the belt slip of a CVT are not modelled.
- The table above uses one engine (1.6 flex, 140 N·m). Small turbo engines suffer less from short gears.
