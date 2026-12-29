# Where the everyday numbers come from

Each choice is a single number in `js/physics.js`. Real cars vary a lot, so the goal is to land between the cars that were tested. `test/everyday.test.js` checks it. Engines, fuels and gearboxes are in [calibration.md](calibration.md).

## Measured on real cars

| Choice | In the model | This car loses | Tests found |
|---|---|---|---|
| Open windows | +0.10 m² of drag area | 5 to 8% of its km/L at 80 to 129 km/h | 4 to 8.5% on a Toyota Corolla, 1 to 4% on a Ford Explorer ([Oak Ridge][ornl]) |
| Empty roof rack | +0.10 m² | 6% at 105 km/h | 11% on a Nissan Altima, 2% on a Toyota RAV4 ([Consumer Reports][cr]) |
| Cargo box | +0.26 m² | 14% at 97 km/h | 22% on a Corolla, 9% on an Explorer ([Oak Ridge][ornl]) |
| Two bikes | +0.42 m² | 22% at 105 km/h | 28% on an Altima, 19% on a RAV4 ([Consumer Reports][bikes]) |
| Christmas tree | +0.56 m² | 28% at 105 km/h | 30% on a GMC Terrain, with 70% more drag ([GM wind tunnel][tree]) |
| Air conditioning | 1.5 kW from the engine | 0.8, 0.4 and 0.3 L/100 km at 50, 90 and 130 km/h | 1.1, 0.5 and 0.2 L/100 km on a Kia Ceed 1.6 ([Skrúcaný et al., 2020][ac]) |

Open windows and air conditioning cost the same at about 104 km/h here. The [US Department of Energy][doe] places that point near 97 km/h for a Corolla with the compressor working half the time, and near 121 km/h with it always on.

## From physics and published coefficients

| Choice | In the model | Source |
|---|---|---|
| Racing wing | 0.75 m² of downforce area, +0.06 m² of drag area | Rear wing of a GT2 car: over 80% of the downforce for 7 to 8% of the drag ([AFMC 2012][gt2]) |
| Formula 1 wings | 8.25 m² of downforce area, +1.4 m² of drag area | Lift coefficient of 5.5 on 1.5 m² ([Symonds, Autosport][f1]) and four times more downforce than drag ([Motor Sport][ld]) |
| Grip: rain, gravel, snow, ice | 0.6, 0.6, 0.2 and 0.1 | [Wong, *Theory of Ground Vehicles*][wong], table 1.2 |
| Sand | rolling resistance of 0.30 | Wong, quoted by [hpwizard][hp] |
| Soft tires on sand | resistance × (pressure / 32 psi)^0.6 | Letting air out cut it by 8 to 19% on sand and raised it by 7 to 12% on tarmac, in a [study of camel carts][camel] |
| Aquaplaning | 10.35 × √psi, in mph | [NASA TN D-2056][nasa]. It holds for worn tires or water deeper than the tread |
| Altitude | density from temperature and pressure | [NASA Glenn][air]. The engine breathes the same thin air: at 3,640 m the 1.6 takes 49% longer to reach 100 km/h and the 1.0 turbo, whose compressor makes up for part of it, 37% |

## Estimates

- **Behind a truck.** Drag falls by 55% × e^(−distance / 25 m). Two minivans in a wind tunnel kept 63 to 75% of their drag at up to one car length ([PATH, 1998][path]), and a trailer leaves a bigger hole in the air. A [television test][tv] found bigger savings than this model: 11% at 30 m.
- **Rain and snow under the tires.** The extra rolling resistance (0.002 and 0.015) is a guess, with no measurement behind it.
- **Grip that falls with speed in the rain.** The shape of the curve is simplified, but the order of magnitude follows the Bosch values quoted by [hpwizard][hp].

Driving close behind a truck is dangerous and often illegal. The [British Highway Code][gap] asks for at least two seconds, double in the rain and up to ten times more on ice.

[ornl]: https://www.ornl.gov/news/ornl-study-pegs-fuel-economy-costs-common-practices/
[cr]: https://www.consumerreports.org/fuel-economy-efficiency/how-rooftop-carriers-affect-fuel-economy
[bikes]: https://www.consumerreports.org/fuel-economy-efficiency/how-bike-racks-affect-car-fuel-economy/
[tree]: https://www.autoconnectedcar.com/2017/12/holiday-decorations-can-be-a-major-drag-on-your-vehicle/
[ac]: https://scidar.kg.ac.rs/bitstream/123456789/10627/1/10.18485-aeletters.2020.5.1.2.pdf
[doe]: https://www.energy.gov/node/2698173
[gt2]: https://people.eng.unimelb.edu.au/imarusic/proceedings/18/399%20-%20Boretti.pdf
[f1]: https://www.autosport.com/f1/news/what-f1-technical-directors-mean-when-they-talk-about-points-of-downforce-/10742951/
[ld]: https://motorsportmagazine.com/archive/article/march-2022/28/f1s-new-2022-aero-rules-by-the-man-who-drew-them-up
[wong]: https://catalogimages.wiley.com/images/db/pdf/9780470170380.excerpt.pdf
[hp]: https://hpwizard.com/tire-friction-coefficient.html
[camel]: https://epubs.icar.org.in/index.php/AAZ/article/download/66175/28334/165949
[nasa]: https://ntrs.nasa.gov/api/citations/19640000612/downloads/19640000612.pdf
[air]: https://www.grc.nasa.gov/www/k-12/airplane/atmosmet.html
[path]: https://escholarship.org/content/qt50q2p3sn/qt50q2p3sn.pdf
[tv]: https://pressbooks.nvcc.edu/app/uploads/sites/11/2018/05/Drafting-Behind-Big-Rigs-Mythbusters-Report.pdf
[gap]: https://www.gov.uk/guidance/the-highway-code/general-rules-techniques-and-advice-for-all-drivers-and-riders-103-to-158
