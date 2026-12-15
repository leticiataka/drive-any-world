# Drive Any World

One car, six worlds. Change the speed, wind, slope, tires or planet and watch every force and every drop of fuel respond.

**[Open the simulator](https://leticiataka.github.io/drive-any-world/)** · runs in the browser, nothing to install

![A car on the road with arrows for traction, air drag, tires and weight](assets/preview.png)

## What you can do

- **Drive in six worlds:** road, underwater, honey, Moon, Mars and Venus, all with the same car.
- **Open the math:** tap any force to see its formula with the numbers of that very moment.
- **Solve five missions**, such as going from 0 to 100 km/h on the Moon in under 25 seconds.
- **Race five drivers** down the same avenue, from the lead foot to the eco driver, and build your own.

Some results are surprising. Underwater, a heavier car is *faster*, because the water lifts a third of its weight and the tires need something to press on. On the Moon, with no air at all, reaching 100 km/h takes three times longer than on the road.

## The physics

Along the road, Newton's second law adds up four forces:

```
inertia · acceleration = traction − ½·ρ·CdA·v² − Crr·N − W·sin(slope)
```

- **Grip** caps traction at friction × the weight on the driven wheels, so the tires can slip.
- **Liquids** add buoyancy, the mass of the fluid the car drags along and, in honey, viscosity.
- **Fuel** follows a Willans line: the engine pays for useful work, its own friction and the air it pumps, at 36% indicated efficiency.

The page lists what the model simplifies. The engine is generic and slightly pessimistic, and calibrating it against measured cars is the next step.

## Run it on your computer

```
npm start   # serves the folder; open the address it prints
npm test    # checks the physics (Node 20 or newer)
```

There is no build step: plain HTML, CSS and JavaScript modules.

| File | What it holds |
|---|---|
| `js/physics.js` | forces, engine, gearbox and one instant of driving, with no page code |
| `js/trip.js` | the avenue and its five drivers |
| `js/worlds.js` | density, gravity and colors of each world |
| `js/scene.js`, `js/chart.js`, `js/race.js` | the drawings |
| `js/main.js` | settings, gauges and the animation loop |
| `js/text.js` | every sentence the page builds |
| `test/` | the physics checks |

## Sources

Venus and Mars: [NASA](https://nssdc.gsfc.nasa.gov/planetary/factsheet/). Honey: [Anton Paar](https://wiki.anton-paar.com/en/flower-honey-blended). Lettering: [Overpass](https://overpassfont.org/), after American road signs.
