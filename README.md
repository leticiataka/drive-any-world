# Drive Any World

One car, six worlds. Change the speed, wind, slope, tires or planet and watch every force and every drop of fuel respond.

**[Open the simulator](https://leticiataka.github.io/drive-any-world/)** · runs in the browser, nothing to install

![A car with a cargo box on the roof and open windows, driving behind a truck, with an arrow for every force](assets/preview.png)

## What you can do

- **Drive in six worlds:** road, underwater, honey, Moon, Mars and Venus, all with the same car.
- **Try everyday choices:** open the windows, turn on the air conditioning, strap a Christmas tree to the roof, follow a truck, drive on ice or sand. A receipt shows what each one costs in fuel.
- **Open the hood:** pick one of five engines, the fuel and one of four gearboxes, make the gears longer or shorter, and watch the revs, how hard the engine works and the time from 0 to 100 km/h.
- **Switch units:** kilometers and liters, or miles and gallons.
- **Open the math:** tap any force to see its formula with the numbers of that very moment.
- **Solve eight missions**, such as reaching 100 km/h on the Moon in under 25 seconds or building a car that could drive on the ceiling.
- **Race five drivers** down the same avenue, from the lead foot to the eco driver, and build your own.

Some results are surprising:

- Underwater, a heavier car is *faster*, because the water holds up a third of it and the tires need something to press on.
- On the Moon, with no air at all, reaching 100 km/h takes almost three times longer than on the road.
- Open windows burn less than the air conditioning up to about 100 km/h, and more after that.
- At 100 km/h, an automatic burns 7% less than the manual only because its gears are longer. With the gears of the manual it would burn 10% more.
- A hatchback with Formula 1 wings could drive upside down on Venus at 24 km/h.

## The physics

Along the road, Newton's second law adds up four forces:

```
inertia · acceleration = traction − ½·ρ·CdA·v² − Crr·N − W·sin(slope)
```

- **Grip** caps traction at friction × the load on the driven wheels, so the tires can slip. Wings add to that load.
- **Liquids** add buoyancy, the mass of the fluid the car drags along and, in honey, viscosity.
- **Fuel** is added up from the wheels back to the tank: the gearbox, the alternator, the friction of each engine part, the air the engine pumps and the heat that leaves through the cylinder walls and the exhaust.

The standard engine gives a real 1.6-liter car its measured economy on the US highway test, within 1%. The same model was checked against six engines on a dynamometer and ten cars. See [how it was calibrated](docs/calibration.md) and [where the everyday numbers come from](docs/everyday-numbers.md). The page lists what the model simplifies.

## Run it on your computer

```
npm start   # serves the folder; open the address it prints
npm test    # checks the physics (Node 20 or newer)
```

There is no build step: plain HTML, CSS and JavaScript modules.

| File | What it holds |
|---|---|
| `js/physics.js` | forces, gears and one instant of driving, with no page code |
| `js/powertrain.js` | engines, fuels and gearboxes, one loss at a time |
| `js/trip.js` | the avenue and its five drivers |
| `js/worlds.js` | density, gravity and colors of each world and surface |
| `js/scene.js` | the picture on top, made from `landscape.js`, `car.js` and `shapes.js` |
| `js/chart.js` with `axis.js`, `js/race.js`, `js/receipt.js` | the chart, the race and the fuel receipt |
| `js/main.js` | settings, gauges and the animation loop |
| `js/text.js`, `js/units.js` | every sentence the page builds, in metric or US units |
| `test/` | the physics checks |

## Sources

Venus and Mars: [NASA](https://nssdc.gsfc.nasa.gov/planetary/factsheet/). Honey: [Anton Paar](https://wiki.anton-paar.com/en/flower-honey-blended). Lettering: [Overpass](https://overpassfont.org/), after American road signs.
