# Does the engine match a real car?

The forces come from textbook physics. Fuel use is different: it depends on an engine model, and an engine model has to be checked against a real car.

## The test

The check uses the US highway fuel economy test (EPA HWFET): 16.5 km at up to 96 km/h, with the speed fixed second by second. The car is a 2022 Nissan Versa, a 1.6-liter with a 5-speed manual gearbox. It suits the job because at 80 km/h its road load is within 1% of the car in this site. The EPA publishes both its coast-down coefficients and its fuel economy.

| | km/L |
|---|---|
| Measured by the EPA (52.2 mpg, laboratory value) | 22.2 |
| First version of this engine | 16.5 |
| Engine used now | 22.1 |

The first version burned a third too much fuel because its friction was typical of an old engine. `npm test` repeats the current comparison.

## Other checks

| What | Model | Reference |
|---|---|---|
| Fuel use from light load to 80% load | 5% less to 3% more | three engines measured on a dynamometer: a 2.0, a Mazda 2.0 and a GM 2.5 |
| Best efficiency | 36.6% | 35.6 to 37.0% on the same three engines |
| Idle | 0.52 L/h | 0.39 to 0.58 L/h on measured engines, scaled to 1.6 liters |
| Steady 80, 100 and 120 km/h | 23.3, 19.0 and 15.4 km/L | within about 2% of simulated midsize sedans, adjusted to this car's road load |

## What it does not cover

- **One car, one test.** The constants were chosen to match the highway result, so that part is a calibration. The engine maps above are the independent check.
- **Torque at low revs.** This engine gives its full 140 N·m from 1,200 rpm. Measured engines give about 77% of their torque at 1,500 rpm and 91% at 2,500.
- **City driving.** The model is always warm and always in the best gear. Over the US city test it gives about 20 km/L where the same car measured 15.4.
- **Above 96 km/h.** The highway test stops there. Faster speeds lean on the physics of drag and on the comparison with simulated sedans.
- **Below 60 km/h.** Measured cars are nearly flat between 64 and 88 km/h, so the numbers here are a best case.

## Sources

- EPA test car list, 2022: [data on cars used for testing fuel economy](https://www.epa.gov/compliance-and-fuel-economy-data/data-cars-used-testing-fuel-economy). The car data and the speed trace were read from the copies inside [FASTSim 2.1.2](https://pypi.org/project/fastsim/2.1.2/).
- Measured engines: [EPA ALPHA engine maps](https://www.epa.gov/vehicle-and-fuel-emissions-testing/combining-data-complete-engine-alpha-maps) for the Mazda and the GM, and [Argonne's Autonomie documentation, 2023](https://static.nhtsa.gov/nhtsa/downloads/CAFE/2023-NPRM-LD-2b3-2027-2035/Argonne-Databases/Documentation/ANL%20Autonomie%20Model%20Documentation_2023%20NPRM.pdf) for the 2.0.
- Idle: the same EPA maps and the [US Department of Energy, from Argonne measurements](https://www.energy.gov/node/1017831).
- Simulated sedans: Argonne's Autonomie results in the [Transportation Energy Data Book, edition 40](https://afdc.energy.gov/files/u/publication/TEDB_Ed_40.pdf).
