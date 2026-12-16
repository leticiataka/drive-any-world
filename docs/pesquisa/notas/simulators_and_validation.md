# Open vehicle-energy simulators and public data to calibrate the browser simulator

Status: complete, 15 Dec 2026. Numbers were read from the original files (fastsim package, EPA test list, Oak Ridge books, Inmetro table). Items under "Inferences" marked as computed were calculated for these notes.

Unit conversions used everywhere: 1 US mpg = 0.425144 km/L; 1 mph = 1.609344 km/h; 1 lbf = 4.44822 N.

## How does FASTSim compute energy use, and how accurate is it?

### Takeaway
FASTSim is a 1 Hz "backward/forward" power-balance model: it computes wheel power from drag + rolling + slope + inertia, divides by one constant transmission efficiency, adds a constant auxiliary load, and converts to fuel with a one-dimensional efficiency curve (efficiency versus fraction of peak power). No engine speed and no gears.

### Cited Findings
Source of all the items in this block: files `fastsim/simdrive.py`, `fastsim/vehicle.py`, `fastsim/parameters.py` inside the wheel fastsim 2.1.2 (licence Apache-2.0, Copyright 2020 Alliance for Sustainable Energy, LLC) — [PyPI fastsim 2.1.2](https://pypi.org/project/fastsim/2.1.2/), code also at [github.com/NREL/fastsim](https://github.com/NREL/fastsim)
- Speed used for drag and rolling is the mean of the previous and current second: v = (v[i-1]+v[i])/2.
- Drag power (kW) = 0.5 * rho * Cd * A * v^3 / 1000.
- Rolling power (kW) = m * g * Crr * cos(atan(grade)) * v / 1000 (Crr constant, no speed dependence).
- Slope power (kW) = m * g * sin(atan(grade)) * v / 1000.
- Acceleration power (kW) = m / (2 dt) * (v[i]^2 - v[i-1]^2) / 1000.
- Wheel-inertia power (kW) = 0.5 * I_wheel * n_wheels * (w[i]^2 - w[i-1]^2) / dt / 1000, with w = v / wheel radius.
- Wheel power = sum of the five terms. Power into the transmission = wheel power / trans_eff when positive, wheel power * trans_eff when negative.
- Conventional car: engine output = max(0, transmission input + aux_kw / alt_eff), capped at the engine maximum; fuel power = engine output / efficiency(engine output / engine peak power).
- Time step: whatever the drive cycle file has (dt is computed for each step); the bundled EPA/WLTC cycles are 1 s.
- Constants: air density 1.2 kg/m3, g = 9.81 m/s2, gasoline 33.7 kWh per US gallon (= 32.05 MJ/L), gasoline density 0.75 kg/L.
- Battery: round-trip efficiency is split as sqrt(eff) on charge and sqrt(eff) on discharge; default ess_round_trip_eff = 0.97. Charger efficiency for plug-in cars chg_eff = 0.86.
- Regenerative braking: share of the braking power that can be recovered = max_regen / (1 + 500 * exp(-0.99 * (speed_mph + 1))), with max_regen = 0.98 in the vehicle files; also limited by the motor power, the battery power and trans_eff.
- Accuracy, general: for roughly 700 vehicles the simulated results are "typically within 10%" of measured data and "often within 5%"; the report does not give one overall RMS error — [NREL/TP-5400-81097, FASTSim Validation Report, Oct 2021, p. viii](https://www.nrel.gov/docs/fy22osti/81097.pdf)
- Accuracy, conventional gasoline cars against the EPA window sticker: fuel consumption typically within 10%, often within 5% (Sec. 4.2.2, pp. 33-34); same wording for hybrids and electric cars (p. 35) and for 0 to 60 mph times (p. 32) — [NREL 81097](https://www.nrel.gov/docs/fy22osti/81097.pdf)
- Accuracy against instrumented tests of one car, 2011 Ford Fusion: 2.4% RMSE in fuel consumption on Argonne chassis-dynamometer cycles after calibration, 5.6% RMSE against on-road measurements, although trip-level economy varied by more than +-50% — [NREL 81097, p. xi and Figs. 42-43](https://www.nrel.gov/docs/fy22osti/81097.pdf)
- The EPA label adjustment coded in FASTSim for model year 2017 on: city mpg = 1/(0.004091 + 1.1601/FTP mpg); highway mpg = 1/(0.003191 + 1.2945/HFET mpg). Before 2017: 0.003259, 1.1805, 0.001376, 1.3466.

Vehicle defaults that FASTSim uses for compact cars (file `resources/FASTSim_py_veh_db.csv` of the same package):

| Vehicle | Cd | Frontal area m2 | Crr | Engine or motor kW | Curve | trans_eff | aux kW |
|---|---|---|---|---|---|---|---|
| 2016 Toyota Corolla 1.8 | 0.30 | 2.574 | 0.0100 | 98 | SI | 0.92 | 0.70 |
| 2016 Hyundai Elantra | 0.30 | 2.611 | 0.0120 | 110 | SI | 0.92 | 0.70 |
| 2012 Ford Focus (1474 kg) | 0.304 | 2.574 | 0.0101 | 119.3 | SI | 0.92 | 0.70 |
| 2020 VW Golf 1.5 TSI (1416 kg) | 0.275 | 2.21 | 0.0090 | 96 | SI | 0.98 | 0.75 |
| 2023 Maruti Swift (950 kg) | 0.30 | 2.12 | 0.0061 | 65 | SI variant | 0.92 | 0.50 |
| 2022 Toyota Yaris Hybrid (1670 kg) | 0.31 | 2.146 | 0.0100 | 68 + 59 motor | Atkinson | 0.97 | 0.50 |
| 2016 Toyota Prius Two (1635 kg) | 0.306 | 2.22 | 0.0064 | 71 + 53 motor | Atkinson -0.02 | 0.98 | 1.05 |
| 2016 Nissan Leaf 30 kWh | 0.315 | 2.755 | 0.0080 | 80 | motor | 0.98 | 0.25 |
| 2017 Chevrolet Bolt | 0.29 | 2.845 | 0.0073 | 150 | motor | 0.98 | 0.25 |

### Inferences
- Because efficiency depends only on power fraction, FASTSim cannot show the effect of gear choice or engine speed. The current browser model (friction mean effective pressure by rpm + indicated efficiency) is richer in that respect; FASTSim is the right check for the total.

### Gaps
- The validation report (read up to page 38 of the PDF) gives no separate accuracy figure for plug-in hybrids and no exact share of cars inside 5% or 10%.
- EPA ALPHA, ADVISOR and Autonomie: their source was not opened. Only one Autonomie result is used here (steady-speed table published by Oak Ridge, see below).

## What exact efficiency arrays does FASTSim use?

### Takeaway
All five engine / fuel-cell curves share the same 12 power fractions; the motor curve uses 11 fractions and is interpolated between a "small" (7.5 kW) and a "large" (75 kW) machine.

### Cited Findings
Copied digit by digit from `fastsim/parameters.py`, fastsim 2.1.2, Apache-2.0 — [PyPI fastsim 2.1.2](https://pypi.org/project/fastsim/2.1.2/)

Engine and fuel cell. Power fraction = output / peak output; efficiency = output / fuel energy (LHV).

| Power fraction | SI gasoline | Atkinson | Diesel | Fuel cell H2 | HD diesel |
|---|---|---|---|---|---|
| 0 | 0.10 | 0.10 | 0.10 | 0.10 | 0.10 |
| 0.005 | 0.12 | 0.12 | 0.14 | 0.30 | 0.14 |
| 0.015 | 0.16 | 0.28 | 0.20 | 0.36 | 0.20 |
| 0.04 | 0.22 | 0.35 | 0.26 | 0.45 | 0.26 |
| 0.06 | 0.28 | 0.375 | 0.32 | 0.50 | 0.32 |
| 0.10 | 0.33 | 0.39 | 0.39 | 0.56 | 0.39 |
| 0.14 | 0.35 | 0.40 | 0.41 | 0.58 | 0.41 |
| 0.20 | 0.36 | 0.40 | 0.42 | 0.60 | 0.42 |
| 0.40 | 0.35 | 0.38 | 0.41 | 0.58 | 0.41 |
| 0.60 | 0.34 | 0.37 | 0.38 | 0.57 | 0.38 |
| 0.80 | 0.32 | 0.36 | 0.36 | 0.55 | 0.36 |
| 1.00 | 0.30 | 0.35 | 0.34 | 0.54 | 0.34 |

```js
// FASTSim 2.1.2, Apache-2.0, (c) 2020 Alliance for Sustainable Energy, LLC
const FC_FRAC  = [0, 0.005, 0.015, 0.04, 0.06, 0.10, 0.14, 0.20, 0.40, 0.60, 0.80, 1.00];
const FC_SI    = [0.10, 0.12, 0.16, 0.22, 0.28, 0.33, 0.35, 0.36, 0.35, 0.34, 0.32, 0.30];
const FC_ATK   = [0.10, 0.12, 0.28, 0.35, 0.375, 0.39, 0.40, 0.40, 0.38, 0.37, 0.36, 0.35];
const FC_DIES  = [0.10, 0.14, 0.20, 0.26, 0.32, 0.39, 0.41, 0.42, 0.41, 0.38, 0.36, 0.34];
const FC_H2    = [0.10, 0.30, 0.36, 0.45, 0.50, 0.56, 0.58, 0.60, 0.58, 0.57, 0.55, 0.54];
const FC_HD    = [0.10, 0.14, 0.20, 0.26, 0.32, 0.39, 0.41, 0.42, 0.41, 0.38, 0.36, 0.34]; // same numbers as FC_DIES
const MC_FRAC  = [0.00, 0.02, 0.04, 0.06, 0.08, 0.10, 0.20, 0.40, 0.60, 0.80, 1.00];
const MC_LARGE = [0.83, 0.85, 0.87, 0.89, 0.90, 0.91, 0.93, 0.94, 0.94, 0.93, 0.92]; // 75 kW and above
const MC_SMALL = [0.12, 0.16, 0.21, 0.29, 0.35, 0.42, 0.75, 0.92, 0.93, 0.93, 0.92]; // 7.5 kW and below
const MC_MODERN_MAX = 0.95;
```
- There is no separate "hybrid diesel" curve: the fifth array is HD_Diesel (heavy duty) and it is identical to the light diesel array in version 2.1.2.
- Motor size rule (vehicle.py): w = clamp((P_motor - 7.5) / (75 - 7.5), 0, 1); eff = w * (MC_LARGE + (0.95 - 0.94)) + (1 - w) * MC_SMALL. So for a motor of 75 kW or more the curve is MC_LARGE + 0.01, peak 0.95.
- Motor curves worked out with that rule (same 11 fractions as MC_FRAC):
  - 30 kW: [0.36, 0.393, 0.433, 0.493, 0.537, 0.587, 0.813, 0.93, 0.937, 0.933, 0.923]
  - 50 kW: [0.573, 0.601, 0.632, 0.674, 0.703, 0.735, 0.87, 0.939, 0.943, 0.936, 0.926]
  - 75 kW and above: [0.84, 0.86, 0.88, 0.90, 0.91, 0.92, 0.94, 0.95, 0.95, 0.94, 0.93]
- Vehicle-specific engine curves found in the package: 2016 Prius Two [0.08, 0.10, 0.26, 0.33, 0.355, 0.37, 0.38, 0.38, 0.35, 0.34, 0.33, 0.32]; 2020 Golf 2.0 TDI [0.13, 0.17, 0.23, 0.28, 0.32, 0.37, 0.40, 0.40, 0.36, 0.34, 0.32, 0.30]; Maruti Swift [0.10, 0.10, 0.12, 0.15, 0.24, 0.33, 0.35, 0.36, 0.35, 0.34, 0.32, 0.30]; 2021 Fiat Panda mild hybrid [0.08, 0.10, 0.26, 0.33, 0.355, 0.33, 0.33, 0.33, 0.35, 0.34, 0.32, 0.30].
- Newest release on PyPI is fastsim 3.1.0 (Rust core, NOTICE "Copyright 2020 Alliance for Energy Innovation, LLC", Apache-2.0 text, homepage nlr.gov because the lab was renamed) — [PyPI fastsim](https://pypi.org/project/fastsim/)

### Inferences
- The peak of the SI curve (0.36) sits at 20% of peak power and the curve is flat (0.33 to 0.36) from 10% to 60% of peak power. A 1300 kg hatch at 100 km/h needs about 13 to 15 kW from an engine of about 80 to 88 kW, i.e. 15 to 18% of peak: FASTSim would put it almost exactly at the peak of the curve.

### Gaps
- Arrays of version 3.x are compiled into the binary of the wheel and were not read.

## What do measurements say about fuel consumption versus steady speed?

### Takeaway
Measured steady-speed data for compact cars exist mainly for the 1990s: a 1.6 Geo Prizm made 16.0 km/L at 88 km/h and 12.0 at 121 km/h, a 1.8 Toyota Celica 18.1 and 15.6. No open steady-speed measurement of a modern 1.6 compact was found, so the calibration below uses EPA highway-cycle measurements of 2022 1.6 L cars and checks them against these tables.

### Cited Findings
Calibration table, steady speed, km/L (US mpg in brackets). Gasoline in the US sources; converted at 1 mpg = 0.425144 km/L.

| mph / km/h | Geo Prizm 1995, 1.6 | Toyota Celica 1997, 1.8 | Mean of 9 vehicles, MY 1988-97 | Mean of 74 vehicles, 2012 study | Midsize car MY 2016, Autonomie simulation |
|---|---|---|---|---|---|
| 40 / 64.4 | 16.5 (38.9) | 15.4 (36.2) | 13.2 (31.0) | 14.1 (33.2) | - |
| 45 / 72.4 | 18.0 (42.3) | 18.7 (44.1) | 13.4 (31.6) | - | 18.3 (43) |
| 50 / 80.5 | 16.6 (39.1) | 19.0 (44.8) | 13.8 (32.4) | 13.6 (31.9) | - |
| 55 / 88.5 | 16.0 (37.7) | 18.1 (42.5) | 13.8 (32.4) | - | 19.1 (45) |
| 60 / 96.6 | 15.6 (36.7) | 20.6 (48.4) | 13.3 (31.4) | 11.9 (27.9) | - |
| 65 / 104.6 | 14.5 (34.1) | 18.5 (43.5) | 12.4 (29.2) | - | 16.2 (38) |
| 70 / 112.7 | 13.5 (31.7) | 16.7 (39.2) | 11.4 (26.8) | 10.2 (24.1) | - |
| 75 / 120.7 | 12.0 (28.3) | 15.6 (36.8) | 10.5 (24.8) | - | 13.6 (32) |
| 80 / 128.7 | - | - | - | 8.7 (20.5) | - |

- Prizm, Celica and the other seven cars: Tables 7.20 to 7.22, measured by West, McGill, Hodgson, Sluder and Smith, 1997-98 — [Transportation Energy Data Book, Edition 20, Oct 2000, ORNL-6959, pp. 7-22 to 7-25](https://info.ornl.gov/sites/publications/Files/Pub57549.pdf)
- Car data: Geo Prizm 2,359 lb (1070 kg) curb, 1.6 L, 3-speed automatic, EPA 26/30 mpg; Toyota Celica 2,395 lb (1086 kg), 1.8 L, 4-speed automatic, EPA 27/34 mpg — [ORNL-6959, Table 7.20](https://info.ornl.gov/sites/publications/Files/Pub57549.pdf)
- 9-vehicle and 74-vehicle means: Table 4.34; the 2012 column comes from the Oak Ridge study of 74 vehicles and covers cars and light trucks, so it is a fleet mean and not a compact-car value — [Transportation Energy Data Book, Edition 40, 2022, p. 4-42](https://afdc.energy.gov/files/u/publication/TEDB_Ed_40.pdf)
- Autonomie: Table 4.33, Argonne, August 2016; simulated, not measured. The same table gives a midsize diesel car 57/55/45/37 mpg and a midsize hybrid 55/46/38/33 mpg at 45/55/65/75 mph — [TEDB Edition 40, p. 4-41](https://afdc.energy.gov/files/u/publication/TEDB_Ed_40.pdf)
- Loss when going faster, 74 vehicles: 12.5% from 50 to 60 mph and 13.6% from 60 to 70 mph — [TEDB Edition 40, Table 4.34](https://afdc.energy.gov/files/u/publication/TEDB_Ed_40.pdf)
- Measured share of fuel energy used at the wheels, Argonne dynamometer, 2017 Ford F-150 3.5 turbo 10-speed (a pickup, quoted only because no compact report could be opened): 29.9% on the highway cycle, 18.7% to 20.8% on the city cycle, 28.7% on US06; best steady-speed value 29% at 80 mph — [DOT HS 812 520, July 2018, Tables 10-11 and Sec. 5.3.1](https://www.nhtsa.gov/sites/nhtsa.gov/files/documents/812520.pdf)

### Inferences
- The current model at the same speeds and on the same gasoline gives 20.6 / 19.1 / 17.7 / 16.4 / 15.2 / 14.0 / 12.9 / 12.0 km/L from 64 to 121 km/h (computed). It matches the 1995 Prizm with a 3-speed automatic, i.e. it behaves like a 30-year-old compact, and it is 14% below the 2016 midsize car at 88, 105 and 12% below at 121 km/h although that car is bigger.
- Shape: in all the tables economy is almost flat between 64 and 88 km/h (40 mph versus 50 mph: ratio 1.04, 0.96 and 1.00 for the 74 cars, the 9 cars and the Prizm). The current model keeps improving as speed falls (ratio 1.16). So below about 75 km/h any model tuned on highway data will probably look too good.

### Gaps
- Not found: modern constant-speed tests of a 1.6 compact, and European 90 and 120 km/h figures. Leads not opened: [Oak Ridge 74-vehicle paper](https://ornl.gov/publication/predicting-light-duty-vehicle-fuel-economy-function-highway-speed), [Argonne conventional vehicle testing](https://www.anl.gov/taps/conventional-vehicle-testing).
- The Argonne per-speed values exist only as charts in the report that was opened.

## What is the official consumption of representative compact cars in Brazil (Inmetro PBE Veicular)?

### Takeaway
In the 2026 table a small 1.0 or 1.6 gasoline/flex car is declared at 11.5 to 14.5 km/L city and 14.5 to 17.7 km/L highway on gasoline. These are laboratory results already cut by the EPA 2008 formulas (about -23% city to -30% highway on gasoline); the laboratory highway value of the only 1.6 aspirated sedan (Nissan Versa CVT) is about 21 km/L at a mean speed of 78 km/h.

### Cited Findings
Official table "PBEV 2026", updated 9 Dec 2026, 1,116 models/versions of 43 brands; km/L already adjusted for real use; last column is energy use in MJ/km — [Inmetro PBEV 2026, gov.br](https://www.gov.br/inmetro/pt-br/assuntos/regulamentacao/avaliacao-da-conformidade/programa-brasileiro-de-etiquetagem/tabelas-de-eficiencia-energetica/veiculos-automotivos-pbe-veicular/mascara-pbev-2026_19_jan-rev01.pdf/view) (the file name still says 19_jan-rev01, but the header and PDF date say 9 Dec 2026). The 27 Feb 2026 version has the same values for these cars — [copy](https://static.ndmais.com.br/2026/03/Tabela-PBEV-2026_27_FEV-REV05-2-2.pdf).

| Type | Car (engine, gearbox) | Ethanol city | Ethanol hwy | Gasoline city | Gasoline hwy | MJ/km |
|---|---|---|---|---|---|---|
| 1.0 aspirated | Fiat Mobi Like (1.0 6V, 5M) | 10.1 | 11.1 | 14.5 | 15.8 | 1.40 |
| 1.0 aspirated | Renault Kwid (1.0 12V, 5M) | 10.4 | 10.7 | 14.4 | 15.4 | 1.41 |
| 1.0 aspirated | Hyundai HB20 (1.0 12V, 5M) | 9.9 | 10.7 | 13.3 | 15.4 | 1.48 |
| 1.0 aspirated | Chevrolet Onix (1.0 12V, 6M) | 9.5 | 11.3 | 13.5 | 16.3 | 1.45 |
| 1.0 aspirated | VW Polo MPI (1.0 12V, 5M) | 9.3 | 10.9 | 13.5 | 15.7 | 1.48 |
| 1.0 aspirated | Fiat Argo (1.0 6V, 5M) | 9.4 | 10.4 | 13.6 | 14.5 | 1.52 |
| 1.0 turbo | Chevrolet Onix (1.0T 12V, 6M) | 9.8 | 12.4 | 13.7 | 17.7 | 1.38 |
| 1.0 turbo | Chevrolet Onix LT (1.0T 12V, 6A) | 8.6 | 10.9 | 12.1 | 15.3 | 1.59 |
| 1.0 turbo | Hyundai HB20 Limited (1.0 TGDI, 6A) | 9.2 | 10.2 | 13.2 | 14.7 | 1.54 |
| 1.0 turbo | VW Polo Sense TSI (1.0, 6A) | 9.0 | 11.1 | 13.1 | 16.1 | 1.50 |
| 1.3 aspirated | Fiat Argo Drive (1.3 8V, CVT) | 9.0 | 10.3 | 12.8 | 14.3 | 1.58 |
| 1.5 aspirated | Honda City hatch (1.5 16V, CVT) | 9.2 | 10.5 | 13.2 | 15.0 | 1.53 |
| 1.6 aspirated | Nissan Versa (1.6 16V, CVT) | 7.9 | 10.5 | 11.5 | 15.0 | 1.69 |
| 1.6 aspirated, SUV | Nissan Kait Sense (1.6 16V, CVT) | 7.8 | 9.4 | 11.3 | 13.7 | 1.77 |
| 1.6 aspirated, SUV | Renault Duster (1.6 16V, CVT) | 7.5 | 8.3 | 10.8 | 11.4 | 1.94 |
| Hybrid flex | Toyota Yaris Cross XRE (1.5, hybrid) | 13.2 | 10.7 | 17.9 | 15.3 | 1.23 |
| Hybrid flex | Toyota Corolla Altis (1.8, hybrid) | 12.5 | 10.7 | 17.5 | 15.2 | 1.26 |
| Hybrid gasoline | Kia Niro (1.6, hybrid) | - | - | 18.3 | 15.9 | 1.21 |
| Electric | BYD Dolphin Mini GS | 58.6 km/Le city | 41.9 km/Le hwy | - | - | 0.41 (range 280 km) |
| Electric | Renault E-Kwid | 52.7 km/Le city | 39.6 km/Le hwy | - | - | 0.44 (range 185 km) |
| Electric | BYD Dolphin GS 180EV | 51.9 km/Le city | 43.5 km/Le hwy | - | - | 0.42 (range 291 km) |

- Test gasoline is E22 (22% anhydrous ethanol), set by ANP Resolution 864/2021; the header of the table warns that this differs from the fuel sold at the pump — [Inmetro PBEV 2026, gov.br](https://www.gov.br/inmetro/pt-br/assuntos/regulamentacao/avaliacao-da-conformidade/programa-brasileiro-de-etiquetagem/tabelas-de-eficiencia-energetica/veiculos-automotivos-pbe-veicular/mascara-pbev-2026_19_jan-rev01.pdf/view)
- What the cycles are: laboratory measurement on a chassis dynamometer under ABNT NBR 7024, Brazilian reference fuels, predefined city and highway driving cycles; the comparison between cars uses the unadjusted laboratory value — [Inmetro methodology note](https://www.gov.br/inmetro/pt-br/assuntos/regulamentacao/avaliacao-da-conformidade/programa-brasileiro-de-etiquetagem/tabelas-de-eficiencia-energetica/veiculos-automotivos-pbe-veicular/metodologia-para-divulgacao-de-dados-de-consumo-veicular/view)
- What the correction factors are: since the 2010 programme the published km/L are adjusted with factors developed by the US EPA; Inmetro says 90% of users get within +-20% of the declared value — [Inmetro methodology note](https://www.gov.br/inmetro/pt-br/assuntos/regulamentacao/avaliacao-da-conformidade/programa-brasileiro-de-etiquetagem/tabelas-de-eficiencia-energetica/veiculos-automotivos-pbe-veicular/metodologia-para-divulgacao-de-dados-de-consumo-veicular/view)
- The EPA 2008 equations (mpg): city = 1/(0.003259 + 1.1805/FTP), highway = 1/(0.001376 + 1.3466/HFET) — coefficients as stored in [fastsim 2.1.2, longparams.json](https://pypi.org/project/fastsim/2.1.2/)

### Inferences
- Undoing the EPA 2008 equations gives the laboratory values: Versa 1.6 CVT 14.9 km/L city and 21.2 highway on gasoline (9.9 and 14.6 on ethanol); HB20 1.0 17.5 and 21.8; Onix 1.0 17.8 and 23.2; Onix 1.0 turbo manual 18.1 and 25.3; Polo MPI 17.8 and 22.3; Corolla hybrid 23.9 and 21.5; Yaris Cross hybrid 24.5 and 21.7. These, not the label values, are what a simulator run over the two cycles should match.
- Check (computed): those laboratory values, combined 55% city / 45% highway, reproduce the published MJ/km of ten flex cars to within 0.006 MJ/km; without undoing the equations the error rises to 0.025, and with the older fixed factors 0.90/0.78 to 0.018. This supports that Inmetro uses the EPA 2008 equations.
- The steady 80 km/h of the current model (17.2 km/L) is below the 21.2 km/L that the Versa 1.6 makes in the laboratory on a stop-free but uneven cycle with a mean of 78 km/h, on a fuel with less energy per litre.

### Gaps
- That the NBR 7024 city and highway cycles are the US FTP-75 and HWFET is general knowledge; the Inmetro note names only the standard.
- The Inmetro note does not print the formulas; that they are the EPA 2008 ones is confirmed here only by a numerical check.
- There is no 1.6 aspirated hatch on sale in the 2026 table (the 1.6 flex cars left are the Nissan Versa sedan and the SUVs), so the 1.6 reference is a sedan with CVT.
- The table does not list vehicle mass.

## Typical mass, CdA, tyre Crr, and EPA coast-down coefficients

### Takeaway
EPA certification data for real 1.6 L compacts (Hyundai Accent, Kia Rio, Nissan Versa) give the complete road load as F = A + B v + C v^2, plus measured fuel economy on the same car.

### Cited Findings
EPA test car list, model year 2022, file `22-tstcar.csv` bundled in fastsim 2.1.2 (public EPA data) — [PyPI fastsim 2.1.2](https://pypi.org/project/fastsim/2.1.2/); original at [EPA, data on cars used for testing fuel economy](https://www.epa.gov/compliance-and-fuel-economy-data/data-cars-used-testing-fuel-economy). A in lbf, B in lbf/mph, C in lbf/mph2 ("target" coefficients); fuel economy is the unadjusted laboratory value on gasoline without ethanol (Tier 2 certification fuel).

| Car (MY 2022) | Engine, gearbox | Test weight lb (kg) | A | B | C | City FTP mpg (km/L) | Highway HFET mpg (km/L) |
|---|---|---|---|---|---|---|---|
| Hyundai Accent | 1.6, 120 hp, CVT | 2875 (1304) | 29.612 | -0.25535 | 0.021026 | 44.6 (19.0) | 61.4 (26.1) |
| Hyundai Accent | 1.6, 120 hp, CVT | 3000 (1361) | 39.259 | -0.34768 | 0.022469 | 42.1 (17.9) | 56.1 (23.9) |
| Kia Rio | 1.6, 120 hp, CVT | 2875 (1304) | 28.171 | -0.13556 | 0.020194 | 43.6 (18.5) | 61.0 (25.9) |
| Nissan Versa | 1.6, 122 hp, 5-speed manual | 2875 (1304) | 20.580 | 0.14140 | 0.017980 | 36.3 (15.4) | 52.2 (22.2) |
| Nissan Versa | 1.6, 122 hp, CVT | 3000 (1361) | 22.860 | 0.19430 | 0.015730 | 42.0 (17.9) | 58.6 (24.9) |
| Nissan Kicks | 1.6, 122 hp, CVT | 3000 (1361) | 24.090 | 0.20000 | 0.019830 | 41.2 (17.5) | 52.4 (22.3) |
| Hyundai Venue | 1.6, 121 hp, CVT | 3000 (1361) | 27.946 | -0.03502 | 0.025288 | 37.6 (16.0) | 49.0 (20.8) |
| Toyota Corolla | 1.8, 139 hp, 6-speed manual | 3125 (1417) | 18.250 | 0.21996 | 0.016366 | 38.3 (16.3) | 57.3 (24.4) |
| Toyota Corolla hatch | 2.0, 169 hp, CVT | 3375 (1531) | 24.315 | 0.28828 | 0.017530 | 41.0 (17.4) | 57.2 (24.3) |
| Mitsubishi Mirage | 1.2, 78 hp, 5-speed manual | 2375 (1077) | 15.716 | 0.20026 | 0.015038 | 44.9 (19.1) | 60.8 (25.8) |
| Jeep Renegade 4x2 | 1.3 turbo, 177 hp, 9-speed auto | 3500 (1588) | 21.140 | 0.38240 | 0.021390 | 30.8 (13.1) | 45.9 (19.5) |
| Toyota Corolla Hybrid | 1.8 hybrid | 3375 (1531) | 15.891 | 0.36102 | 0.012344 | 78.1 (33.2) | 76.2 (32.4) |
| Toyota Prius | 1.8 hybrid | 3375 (1531) | 18.272 | 0.29545 | 0.013793 | 78.0 (33.2) | 71.2 (30.3) |
| Nissan Leaf 147 hp | electric | 3875 (1758) | 25.890 | 0.34490 | 0.019450 | charge-depleting 141.1 mpge | - |

### Inferences
- Effective CdA and Crr that reproduce those coast-down curves between 50 and 120 km/h with air at 1.2 kg/m3 (computed; least-squares fit of F = Crr m g + 0.6 CdA v^2). They include speed-dependent tyre and driveline drag, so they are not wind-tunnel or tyre-label values:

| Car (MY 2022, EPA) | Versions | Test mass kg | CdA m2 | Crr |
|---|---|---|---|---|
| Hyundai Accent (1.6 sedan) | 2 | 1304-1361 | 0.69-0.71 | 0.0081-0.0102 |
| Kia Rio (1.6 hatch and sedan) | 4 | 1304-1361 | 0.70-0.76 | 0.0081-0.0086 |
| Nissan Versa (1.6 sedan) | 4 | 1304-1361 | 0.65-0.72 | 0.0084-0.0092 |
| Mitsubishi Mirage (1.2) | 3 | 1077-1134 | 0.63-0.68 | 0.0087-0.0091 |
| Chevrolet Spark (1.4 hatch) | 1 | 1134 | 0.71 | 0.0098 |
| Toyota Corolla sedan | 5 | 1417-1531 | 0.68-0.75 | 0.0076-0.0100 |
| Toyota Corolla hatch | 3 | 1531-1588 | 0.71-0.75 | 0.0079-0.0094 |
| Honda Civic 5-door | 6 | 1474-1531 | 0.67-0.72 | 0.0078-0.0093 |
| SUV: Nissan Kicks 1.6 | 2 | 1361 | 0.81-0.82 | 0.0087-0.0097 |
| SUV: Hyundai Venue 1.6 | 2 | 1361 | 0.88-0.93 | 0.0084-0.0090 |
| SUV: Honda HR-V 1.8 | 1 | 1474 | 0.83 | 0.0097 |
| SUV: Jeep Renegade 1.3T | 1 | 1588 | 0.93 | 0.0088 |
| SUV: Toyota Corolla Cross 2.0 | 1 | 1588 | 0.94 | 0.0076 |
| Hybrid: Toyota Corolla / Prius | 2 | 1531 | 0.58 / 0.61 | 0.0074 / 0.0076 |
| Electric: Nissan Leaf / Chevrolet Bolt | 3 | 1758-1928 | 0.80-0.85 | 0.0080-0.0089 |

- The project's values (1300 kg, 0.66 m2, 0.010) are right for a small hatch. Its road load is almost a twin of the manual Nissan Versa: 238 vs 226 N at 60, 323 vs 320 at 80, 433 vs 439 at 100, 568 vs 583 N at 120 km/h (computed). So the pessimism is in the engine, not in the forces.
- Good presets: hatch 0.66 to 0.72 m2; compact SUV 0.82 to 0.93 m2; Crr 0.008 to 0.010.

### Gaps
- Wind-tunnel Cd and frontal area of Brazilian hatches (Onix, HB20, Polo) and tyre-label Crr classes were not searched; the table above covers cars sold in the US.

## What should a 1300 kg hatch with a 1.6 engine show at 60, 80, 100 and 120 km/h, and how far off is the current model?

### Takeaway
The current model is pessimistic by about one quarter in km/L from 80 to 120 km/h against a 5-speed manual 1.6, and by about one third against a modern automatic or CVT. Put on the road load of a real 1.6 manual car (Nissan Versa 2022) over the EPA highway cycle it gives 16.6 km/L where EPA measured 22.2 km/L. Expected steady-speed values (gasoline at 31 MJ/L, as the simulator assumes): about 23 km/L at 80, 19 at 100 and 15.3 at 120 km/h for a 5-speed manual, up to 27, 22 and 17 with a modern automatic or CVT. At 60 km/h the evidence is weak: 23 to 29.

### Cited Findings
- Measured target, manual 1.6: Nissan Versa MY2022, 1.6, 5-speed manual, 1304 kg test weight, 48.4 rpm per mph in top gear (3007 rpm at 100 km/h), EPA highway cycle 52.2 mpg = 22.2 km/L, unadjusted — [EPA test car list 2022, bundled in fastsim 2.1.2](https://pypi.org/project/fastsim/2.1.2/)
- Measured target, CVT 1.6: Nissan Versa CVT 58.6 to 60.2 mpg (24.9 to 25.6 km/L), Hyundai Accent CVT 56.1 to 61.4 mpg (23.9 to 26.1 km/L), Kia Rio CVT 57.8 to 61.0 mpg (24.6 to 25.9 km/L) on the same cycle — [EPA test car list 2022, bundled in fastsim 2.1.2](https://pypi.org/project/fastsim/2.1.2/)
- The highway cycle (HWFET) has 765 s, 16.5 km, mean 77.7 km/h, maximum 96.4 km/h; computed from the cycle file in [fastsim 2.1.2](https://pypi.org/project/fastsim/2.1.2/)

### Inferences
All numbers in this block were computed for these notes (15 Dec 2026) from the EPA data, the FASTSim arrays and the project's own `core.js`.

Verdict table, steady speed, flat road, project car (1300 kg, CdA 0.66 m2, Crr 0.010, air 1.2 kg/m3), gasoline 31 MJ/L as in the simulator:

| Speed km/h | Wheel power kW | Current model km/L | Calibrated to the manual 1.6 (low end) | FASTSim SI curve, 80 kW engine (high end) | Current model too low by |
|---|---|---|---|---|---|
| 60 | 3.96 | 20.7 | 27.7 to 28.7 (probably optimistic, see below) | 29.2 | 10 to 29% |
| 80 | 7.18 | 17.2 | 23.1 to 23.4 | 27.0 | 25 to 36% |
| 90 | 9.38 | 15.6 | 21.0 | 24.8 | 26 to 37% |
| 100 | 12.03 | 14.2 | 18.8 to 19.0 | 22.2 | 25 to 36% |
| 120 | 18.92 | 11.65 | 15.1 to 15.6 | 17.3 | 23 to 33% |

- Share of fuel energy that reaches the wheels: current model 15.8% at 60, 18.0% at 80, 19.8% at 100, 21.3% at 120 km/h. FASTSim SI curve for the same car: 22%, 28%, 31%, 32%.
- Measured share over the EPA highway cycle (positive wheel work from the coast-down coefficients and test weight, divided by the fuel energy at 32.05 MJ/L): 25.3% for the manual Versa 1.6; 28.2 to 29.6% for thirteen CVT versions of 1.6 L cars (Accent, Rio, Versa, Venue, Kicks); 27.3 to 28.6% for the Corolla 1.8. This agrees with the 22 to 30% quoted by the US government, so 18 to 20% is too low.
- Check of the FASTSim SI curve itself (trans_eff 0.92, aux 0.7 kW, rated power of each car) against the EPA highway results: error -3% to +3% for the CVT cars, +12% for the manual Versa, +5 to +6% on the aggressive US06 cycle (Venue), +2 to +16% on the warm city bags. So the high column above is what a 1.6 with a modern automatic or CVT should show, and the low column is what a 5-speed manual with short gearing should show.
- In fuel terms the current model burns about 32 to 35% more than the manual-1.6 target from 80 to 120 km/h.
- Independent cross-check of the manual target (computed): the Autonomie MY 2016 midsize car, scaled by the ratio between the road load of seven real midsize sedans (EPA 2022) and that of the project car, gives 22.1 / 18.7 / 15.8 km/L at 88.5 / 104.6 / 120.7 km/h; the calibrated model gives 22.1 / 18.5 / 15.5 on the same gasoline. Agreement within 2% on average (the spread between sedans is about +-10%). The 1997 Celica, measured, gave 18.1 / 18.5 / 15.6.
- At 60 km/h: the measured tables are flat between 64 and 88 km/h, so a real car may stay near its 80 km/h value (about 23 km/L). The 28 to 29 km/L of both models at 60 km/h should be shown as a best case in top gear.
- Where the pessimism comes from: the current engine peaks at 31.5% brake efficiency; FASTSim's SI curve peaks at 36%. Friction is also high for a modern engine.
- Ready-to-use corrections of `motor()` that make the manual Versa match its measured 22.2 km/L (they give nearly the same steady-speed results, within 4%):

| Multiply friction and pumping terms by | Indicated efficiency (now 0.36) | Resulting peak brake efficiency | km/L at 60 / 80 / 90 / 100 / 120 |
|---|---|---|---|
| 1.00 | 0.482 (not plausible) | 42.2% | 27.7 / 23.1 / 21.0 / 19.0 / 15.6 |
| 0.75 | 0.434 | 39.2% | 28.2 / 23.2 / 21.0 / 18.9 / 15.4 |
| 0.65 | 0.415 | 38.0% | 28.5 / 23.3 / 21.0 / 18.8 / 15.2 |
| 0.55 | 0.396 | 36.7% | 28.7 / 23.4 / 21.0 / 18.8 / 15.1 |

- Suggested choice: friction and pumping x 0.55 with indicated efficiency 0.40. It is the only set whose peak (36.7%) is close to the 36% of FASTSim's SI curve.
- Effect of the fuel: these km/L are for 31 MJ/L. For another fuel multiply by (its MJ/L / 31); FASTSim's E0 gasoline is 32.05 MJ/L (+3%).

### Gaps
- The calibration rests on one manual car on one cycle; the EPA file gives only the composite city value for it (no separate bags), so the city side was not fitted.
- At 120 km/h the highway cycle gives no direct evidence (its maximum is 96 km/h); the 120 km/h value is an extrapolation supported by the Autonomie and Celica comparison above.
- The tests are on US cars and US gasoline; no Brazilian steady-speed measurement was found.
