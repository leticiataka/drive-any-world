# Does the engine match a real car?

The forces come from textbook physics. Fuel use is different: it depends on what happens inside the engine, and that has to be checked against real engines and real cars.

`js/powertrain.js` works out every loss by itself: fuel that doesn't burn, heat through the cylinder walls and the exhaust, pumping, the friction of each part, the alternator and the gearbox. The report behind it, with a source for every formula, is [fisica-dos-motores.md](pesquisa/fisica-dos-motores.md), in Portuguese.

## The test

The check uses the US highway fuel economy test (EPA HWFET): 16.5 km at up to 96 km/h, with the speed fixed second by second. The car is a 2022 Nissan Versa, a 1.6-liter with a 5-speed manual gearbox. It suits the job because at 80 km/h its road load is within 1% of the car in this site. The EPA publishes both its coast-down coefficients and its fuel economy.

| | km/L |
|---|---|
| Measured by the EPA (52.2 mpg, laboratory value) | 22.2 |
| First engine of this site | 16.5 |
| Second engine, one formula for all the losses | 22.1 |
| Engine used now, loss by loss | 22.2 |

The first one burned a third too much fuel because its friction was typical of an old engine. `npm test` repeats the current comparison.

## Other checks

| What | Model | Reference |
|---|---|---|
| Fuel on a dynamometer, 999 points of six engines | typical error of 1.8 to 4.6% | EPA benchmark data. One number was tuned for each engine |
| Ten cars on the US highway test | typical error of 2.3% | EPA test car list, 2022 |
| The same ten cars on the city test, with a cold start | typical error of 2.9% | the same list |
| Torque and power of the 1.6 | 152 N·m and 115 hp | about 149 N·m and 114 hp in catalogs of engines like this |
| Best efficiency of the 1.6 | 38.6% | 35.6 to 38% on a 2.0, a Mazda 2.0 and a GM 2.5, so a little optimistic |
| Idle | 0.53 L/h | 0.39 to 0.58 L/h on measured engines, scaled to 1.6 liters |
| Distance on ethanol | 0.68 of the distance on Brazilian test gasoline | 0.685 in 226 flex cars (Inmetro, 2026) |
| Steady 80, 100 and 120 km/h | 23.3, 19.3 and 15.9 km/L | the second engine gave 23.3, 19.0 and 15.4, within about 2% of simulated midsize sedans |

## What each button gives

Every row changes one thing on the standard car.

| | Power and torque | rpm at 100 km/h | km/L at 60, 100 and 120 km/h | 0 to 100 km/h | Top speed |
|---|---|---|---|---|---|
| **Standard: 1.6, manual, gasoline** | 115 hp, 152 N·m | 2,830 | 27.5, 19.3, 15.9 | 13.4 s | 203 km/h |
| 1.0 | 75 hp, 96 N·m | 3,110 | 31.7, 21.4, 17.3 | 19.7 s | 167 km/h |
| 2.0 | 150 hp, 186 N·m | 2,600 | 26.2, 18.8, 15.5 | 11.1 s | 221 km/h |
| 1.0 turbo | 108 hp, 165 N·m | 2,550 | 32.8, 22.3, 17.9 | 13.3 s | 201 km/h |
| 1.6 diesel | 114 hp, 270 N·m | 1,980 | 35.1, 24.9, 19.9 | 12.0 s | 205 km/h |
| Brazilian gasoline | 116 hp, 153 N·m | 2,830 | 25.5, 17.9, 14.7 | 13.3 s | 204 km/h |
| Ethanol | 123 hp, 161 N·m | 2,830 | 18.1, 12.7, 10.4 | 12.7 s | 209 km/h |
| Automatic | as the standard | 1,990 | 26.7, 20.8, 17.1 | 11.5 s | 190 km/h |
| Dual clutch | as the standard | 2,190 | 30.5, 21.4, 17.5 | 10.4 s | 202 km/h |
| CVT | as the standard | 2,020 | 30.0, 20.9, 17.1 | 9.8 s | 199 km/h |

**This is not a ranking of real cars.** At a steady speed the other gearboxes save fuel here only because their gears are longer: with the gears of the manual, none of them would. Longer gears are also a quarter of what the turbo saves at 100 km/h and 60% of what the diesel saves. Real cars point both ways. Turbo versions of the same model use from 5% less to 9% more energy than the plain ones, and automatics from 4 to 15% more than the manual in Brazil, but about the same in the United States ([research, in Portuguese](pesquisa/motores-e-cambios.md)).

## Numbers of the pedal and the gears

| Number | Value | Source |
|---|---|---|
| Gears that come with each engine | 1.10, 1, 0.92, 0.90 and 0.70 times those of the 1.6 | estimate, from the torque of each engine |
| Slowest revs in gear | 1,200 rpm | estimate. The rules of the US regulator use 1,241 rpm with six gears and 1,337 with five ([Argonne, 2023][argonne]) |
| Electricity | 230 W, through an alternator that keeps 55% | a car measured second by second used 204 to 264 W; [Adamiec et al., 2018][adamiec] |
| Spinning wheels | 3% of the mass | estimate. The engine adds its own part, which depends on the gear |
| Pause at each shift of the manual | 1.2 s | 1.0 to 1.3 s in a simulated car ([Galvagno et al., 2011][galvagno]) |
| Shift up | from 1,700 rpm with a light foot to 100 rpm short of the redline | straight line through the map of a 6-speed automatic ([EPA, 2015][epa6]) |
| Shift down | below 85% of that speed | 80 to 92% in the map of the US regulator ([Argonne, 2023][argonne]) |
| When not to shift up | if the next gear would have less than 10% of push in hand after the pause | the 10% comes from the [shift algorithm of the EPA][epashift] |
| Turbo | 1.5 s to 90% of the pressure at 1,500 rpm | [Honda][honda] |
| Injectors | close 1 s after the foot lifts, open again at 1,400 rpm with the manual and 1,000 rpm with the others | measured cars, in the report |
| Speeding up | 6% more fuel than the same power held steady | a car measured second by second, in the report |

## What it does not cover

- **Not all of these tests are independent.** The basic efficiency (41.8%), the shifts at 3,000 rpm and the losses of the CVT were chosen by looking at some of the ten cars. The size of the engines, their friction and pumping, the cold start and the road load of each car came from outside.
- **City driving.** At a steady speed the page is always warm and in the best gear. Driven like that over the US city test, the Versa would get 18.8 km/L; it measured 15.4. Shifting at 3,000 rpm brings the model to 16.3, and the cold start of the official test to 15.5. The page doesn't start cold yet.
- **0 to 100 km/h.** The manual shifts like a calm driver and sets off at 1,200 rpm, so it is slower than in magazine tests.
- **Turbo engines** come out 2 to 8% too thirsty.
- **The diesel** is a measured BMW 3.0 scaled down. No small diesel with published measurements turned up.
- **The dual clutch and the inertia of the engines** are estimates.
- **No torque converter.** A real automatic pushes harder when setting off, and burns more standing still in gear.
- **Above 96 km/h.** The highway test stops there. Faster speeds lean on the physics of drag.
- **Below 60 km/h.** Measured cars are nearly flat between 64 and 88 km/h, so the numbers here are a best case.

## Sources

- EPA test car list, 2022: [data on cars used for testing fuel economy](https://www.epa.gov/compliance-and-fuel-economy-data/data-cars-used-testing-fuel-economy). The car data and the speed trace were read from the copies inside [FASTSim 2.1.2](https://pypi.org/project/fastsim/2.1.2/).
- Measured engines and gearboxes: [EPA benchmark data](https://www.epa.gov/vehicle-and-fuel-emissions-testing/benchmarking-advanced-low-emission-light-duty-vehicle-technology), and [Argonne's Autonomie documentation, 2023][argonne] for the 2.0.
- Idle: the same EPA data and the [US Department of Energy, from Argonne measurements](https://www.energy.gov/node/1017831).
- Simulated sedans: Argonne's Autonomie results in the [Transportation Energy Data Book, edition 40](https://afdc.energy.gov/files/u/publication/TEDB_Ed_40.pdf).

[argonne]: https://static.nhtsa.gov/nhtsa/downloads/CAFE/2023-NPRM-LD-2b3-2027-2035/Argonne-Databases/Documentation/ANL%20Autonomie%20Model%20Documentation_2023%20NPRM.pdf
[adamiec]: https://doi.org/10.1088/1757-899X/421/2/022001
[galvagno]: https://iris.polito.it/bitstream/11583/2343444/2/2011%20MSSP%20amt_PORTO.pdf
[epa6]: https://19january2021snapshot.epa.gov/sites/static/files/2016-10/documents/2015-01-1140.pdf
[epashift]: https://19january2021snapshot.epa.gov/sites/static/files/2016-10/documents/2015-01-1142_0.pdf
[honda]: https://global.honda/en/technical-review/PDF/021-2/21-2_159e.pdf
