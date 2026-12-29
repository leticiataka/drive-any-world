// Every sentence the page builds while it runs. Fixed text lives in index.html.
import { WORLDS } from './worlds.js';
import { CAR, DEFAULTS, underHood } from './physics.js';
import { FUELS, GEARBOXES, perLiter } from './powertrain.js';
import { num } from './num.js';
import { distance, economy, fuelUnit, isUS, mass, speed, torque, volume } from './units.js';

export const newtons = (x) => `${num(x)} N`;
export const minutes = (t) => {
  const s = Math.round(t);
  return `${Math.floor(s / 60)} min ${String(s % 60).padStart(2, '0')} s`;
};
const ORDINAL = ['1st', '2nd', '3rd', '4th', '5th', '6th'];
export const gearName = (gear) => (gear === null ? 'CVT' : `${ORDINAL[gear]} gear`);
const tens = (x) => num(Math.round(x / 10) * 10);
export const revs = (rpm) => `${tens(rpm)} rpm`;

/** One sentence about what is going on right now. */
export function situation(now, pedal) {
  const { f } = now;
  const net = now.push - f.total - now.brake;
  if (f.aquaplaning)
    return `Aquaplaning: at this speed the tires climb on top of the water. Only ${newtons(f.brakeGrip)} of grip is left, for braking and steering too.`;
  if (now.possible && f.netWeight > 0 && f.downforce > f.netWeight)
    return `Downforce (${newtons(f.downforce)}) beats the weight: at this speed the car could drive on the ceiling.`;
  switch (now.state) {
    case 'floating':
      return `The car floats: buoyancy (${newtons(f.buoyancy)}) beats its weight (${newtons(f.weight)}) and the wheels leave the ground.`;
    case 'stopped':
      return 'Stopped.';
    case 'free':
      return `Free ride: the slope or the wind pushes ${newtons(-f.total)} more than what holds you back${now.fuelCut ? ', so the engine cuts the fuel' : ''}.`;
    case 'ready':
      return 'Stopped, ready to go.';
    case 'steady':
      return 'Steady speed: traction exactly matches everything holding the car back.';
    case 'stall':
      return 'Too few revs for this gear: the engine stalls.';
    case 'overrev':
      return now.possible ? 'Top revs: the engine won’t spin any faster, so the gearbox sets the limit.' : 'Past the engine’s top revs: here the gearbox sets the limit.';
    case 'gripLimit':
    case 'powerLimit': {
      const n = now.enginesNeeded;
      const why = now.state === 'gripLimit'
        ? `but the tires slip at ${newtons(f.grip)}.`
        : `and the engine only gives ${newtons(now.limit)} at this speed.`;
      return `Impossible for this car: it needs ${newtons(f.total)}, ${why}${n > 1.05 ? ` In power, that’s ${num(n, n < 10 ? 1 : 0)} engines like this one.` : ''}`;
    }
    case 'floatingStill':
      return 'The car floats: wheels spinning in nothing push nobody.';
    case 'stuck':
      return `Not moving: ${newtons(now.push)} of traction can’t beat the ${newtons(f.total)} against it.`;
    case 'parked':
      return 'Stopped. Press the pedal to set off.';
    case 'drifting':
      return 'The car floats: no ground, no traction, only drag slowing it down.';
    case 'braking':
      return `Braking: the ground can hold up to ${newtons(f.brakeGrip)}. All that energy turns into heat.`;
    case 'wheelspin':
      return `Wheelspin: the engine sends ${newtons(now.asked)} and the ground only takes ${newtons(f.grip)}.`;
    case 'shifting':
      return `Changing gear: for ${num(GEARBOXES.manual.gap, 1)} seconds nothing pushes the car.`;
    case 'spooling':
      return `The turbo is still waking up: ${newtons(now.asked)} so far, and more on the way.`;
    case 'wrongGear':
      return 'This gear doesn’t work at this speed.';
    case 'terminal':
      return 'Top speed: the resistance caught up with traction. Nothing left over, no acceleration.';
    case 'accelerating':
      return `Accelerating at ${num(now.accel, 1)} m/s²: ${newtons(net)} left over after paying the resistance.`;
    default:
      return `Losing speed: ${newtons(-net)} short of breaking even.`;
  }
}

/** The formula behind one force, piece by piece: [operator, value, meaning]. */
export function formula(id, now, s, { mode, pedal }) {
  const { f } = now;
  const w = WORLDS[s.world];
  const fluid = w.fluid.toLowerCase();
  const kW = (watts) => `${num(watts / 1000, 1)} kW`;
  const net = now.push - f.total - now.brake;
  const balanced = mode === 'hold' && now.possible;
  const surface = s.world === 'road' ? s.ground : 'dry';
  switch (id) {
    case 'drag': {
      const sticky = Math.abs(f.viscous) > 1;
      return [
        ['½ ×', num(f.rho, f.rho && f.rho < 0.1 ? 3 : f.rho && f.rho < 10 ? (f.rho === 1.2 ? 1 : 2) : 0), `density of the ${fluid}, kg/m³`],
        ['×', num(f.dragArea, 2), 'shape × frontal area, m²'],
        ...(f.shelter < 0.995 ? [['×', num(f.shelter, 2), 'share of the wind the truck lets through']] : []),
        ['×', `${num(f.airspeed, 1)}²`, `speed through the ${fluid}, m/s`],
        ...(sticky ? [['+', newtons(f.viscous), 'stickiness, grows with speed']] : []),
        ['=', newtons(f.drag), !w.rho ? 'no air, no drag' : sticky ? 'part grows with v, part with v²' : 'double the speed, four times the force'],
      ];
    }
    case 'rolling':
      return [
        ['', num(f.crr, f.crr < 0.1 ? 4 : 2), { sand: 'tires plowing through sand', snow: 'rubber and snow being squashed', gravel: 'rubber and stones giving way' }[surface] || 'rubber squashing and springing back'],
        ['×', newtons(f.normal), f.downforce > 50 ? 'weight plus downforce' : 'push against the ground'],
        ['=', newtons(f.rolling), f.downforce > 50 ? 'grows with the downforce' : 'barely changes with speed'],
      ];
    case 'slope':
      return [
        ['', newtons(f.netWeight), f.buoyancy > 50 ? 'weight minus buoyancy' : 'weight'],
        ['×', num(Math.sin(f.angle), 3), 'share of the weight pointing downhill'],
        ['=', newtons(f.slope), f.slope < -0.5 ? 'on your side' : f.slope > 0.5 ? 'against you' : 'flat road, zero'],
      ];
    case 'traction':
      if (mode === 'hold')
        return [
          ['', newtons(f.drag), fluid],
          ['+', newtons(f.rolling), 'tires'],
          ['+', newtons(f.slope), 'slope'],
          ['=', newtons(f.total), now.possible ? 'traction needed to hold this speed' : `traction needed; the car only has ${newtons(now.push)}`],
        ];
      if (now.state === 'shifting') return [['', newtons(0), 'nothing pushes the car while it changes gear']];
      return [
        ['', `${pedal}%`, 'pedal'],
        ['×', newtons(now.limit), s.gearbox === 'cvt' ? 'the engine’s best at this speed' : 'the engine’s best in this gear'],
        ...(now.state === 'spooling' ? [['×', `${num((100 * now.asked) / (now.limit * pedal / 100))}%`, 'what the turbo gives so far']] : []),
        ...(now.spin * now.accel > 5 ? [['−', newtons(now.spin * now.accel), 'kept by the engine to spin itself faster']] : []),
        ['=', newtons(now.push), now.slipping ? 'capped by the tires' : now.state === 'overrev' ? 'all the rev limiter lets through' : pedal ? 'traction on the ground' : 'the engine holds the car back'],
      ];
    case 'grip':
      return [
        ['', num(f.mu, 2), `friction between tire and ${{ rain: 'wet road', gravel: 'gravel', snow: 'snow', ice: 'ice', sand: 'sand' }[surface] || 'ground'}`],
        ['×', newtons(f.normal), [f.buoyancy > 50 && `weight ${num(f.weight)} − buoyancy ${num(f.buoyancy)}`, f.downforce > 50 && `${f.buoyancy > 50 ? '' : 'weight '}+ downforce ${num(f.downforce)}`].filter(Boolean).join(' ') || 'push against the ground'],
        ['×', s.allWheel ? '100%' : '60%', 'share of the weight on the driven wheels'],
        ['=', newtons(f.grip), 'more than this and it slips'],
      ];
    case 'accel':
      return [
        ['', newtons(balanced ? 0 : net), !balanced && net < -0.5 ? 'missing force' : 'force left over'],
        ['÷', `${num(f.inertia)} kg`, w.liquid ? `car + ${num(f.inertia - CAR.rotating * s.mass)} kg of ${fluid} moving along` : 'car and spinning wheels'],
        ['=', `${num(now.accel, 2)} m/s²`, 'acceleration'],
      ];
    default:
      if (!now.possible) return [['', '–', 'the car can’t get here']];
      if (!now.engine) return [['', kW(now.fuel), now.fuel ? 'just enough to keep the engine turning' : 'no traction, no fuel']];
      return [
        ['(', kW(now.engine.power), 'force × speed, plus gearbox loss'],
        ['+', kW(now.engine.losses), 'the engine’s own friction'],
        [') ÷', num(now.engine.efficiency, 2), 'share of the heat that becomes work'],
        ['=', kW(now.fuel), 'fuel being burned'],
      ];
  }
}

/* ---------- everyday choices ---------- */
const NAMES = {
  shape: { teardrop: 'Teardrop shape', hatch: 'Hatchback shape', suv: 'Boxy SUV shape' },
  roof: { rack: 'Empty roof rack', box: 'Cargo box', bikes: 'Two bikes on the roof', tree: 'Christmas tree' },
  wing: { gt: 'Racing wing', f1: 'Formula 1 wings' },
  ground: { rain: 'Heavy rain', gravel: 'Gravel', snow: 'Snow', ice: 'Ice', sand: 'Sand' },
  engine: { '1.0': '1.0 engine', '1.6': '1.6 engine', '2.0': '2.0 engine', '1.0 turbo': '1.0 turbo engine', 'diesel 1.6': '1.6 diesel engine' },
  fuel: { e30: 'Brazilian gasoline', e100: 'Ethanol' },
  gearbox: { 'automatic 6': 'Automatic gearbox', 'dual clutch': 'Dual clutch gearbox', cvt: 'CVT gearbox' },
};

/** What longer or shorter gears do to the engine at the same road speed. */
export const gearing = (x) => (x === 1 ? 'standard' : `${num(Math.abs(x - 1) * 100)}% ${x < 1 ? 'fewer' : 'more'} revs`);

/** A changed setting, in a few words. */
export function changeName(key, s) {
  if (NAMES[key]) return NAMES[key][s[key]];
  const heavier = s.mass - DEFAULTS.mass;
  const wind = WORLDS[s.world].liquid ? ['Current against you', 'Current behind you'] : ['Headwind', 'Tailwind'];
  return {
    mass: `${mass(Math.abs(heavier))} ${heavier > 0 ? 'heavier' : 'lighter'}`,
    slope: `${s.slope < 0 ? 'Downhill' : 'Uphill'}, ${Math.abs(s.slope)}%`,
    headwind: `${wind[s.headwind < 0 ? 1 : 0]}, ${speed(Math.abs(s.headwind))}`,
    tirePsi: `Tires at ${s.tirePsi} psi`,
    allWheel: 'All four wheels pull',
    gear: s.gear ? `Locked in ${gearName(s.gear - 1)}` : '',
    gearing: `${s.gearing < 1 ? 'Longer' : 'Shorter'} gears, ${gearing(s.gearing)}`,
    sealed: 'Sealed cabin',
    windows: 'Open windows',
    airCon: 'Air conditioning',
    truck: `Truck ${distance(s.truck)} ahead`,
    altitude: `${distance(s.altitude)} above sea level`,
  }[key];
}

const PLACES = [[750, 'São Paulo'], [1600, 'Denver'], [2250, 'Mexico City'], [2850, 'Quito'], [3650, 'La Paz'], [5350, 'Everest base camp']];

const ENGINE_NOTES = {
  '1.0': 'Three small cylinders: little to rub and little air to pump. Short gears make up for the missing push.',
  '1.6': 'The standard engine: four cylinders and a plain throttle.',
  '2.0': 'More push when you ask for it. The rest of the time there is more to rub and more air to pump, and that costs fuel.',
  '1.0 turbo': 'The exhaust spins a fan that packs up to twice the air into a small engine. It takes a moment to wake up.',
  'diesel 1.6': 'It squeezes the air until the fuel lights by itself, and it never has to suck air through a throttle.',
};
const GEARBOX_NOTES = {
  manual: `At every shift, ${num(GEARBOXES.manual.gap, 1)} seconds go by with nothing pushing the car.`,
  'automatic 6': 'Six gears and no pause between them. The oil inside drags more, all the time.',
  'dual clutch': 'The next gear is already waiting, so the push never stops.',
  cvt: 'No gears: a belt between two cones finds any ratio, and the engine picks the revs that burn least.',
};

/** Short explanations that sit under some controls. */
export const notes = {
  engine: (s) => {
    const { catalog } = underHood(s);
    return `${num(catalog.power / 745.7)} hp and ${torque(catalog.torque)}. ${ENGINE_NOTES[s.engine]}`;
  },
  fuel: (s) => {
    const { fuel, engine } = underHood(s), less = 1 - perLiter(fuel) / perLiter(FUELS.e10); // energy, against the standard gasoline
    const holds = `One ${fuelUnit()} holds ${num(Math.abs(less) * 100)}% ${less > 0 ? 'less' : 'more'} energy`;
    if (engine.diesel) return `A diesel engine takes only diesel. ${holds} than gasoline.`;
    if (s.fuel === 'e100') return `${holds}, so you burn more of them. The engine itself pushes a little harder.`;
    return s.fuel === 'e30' ? `30% ethanol. ${holds}.` : '10% ethanol, as most US pumps sell it.';
  },
  gearbox: (s) => GEARBOX_NOTES[s.gearbox],
  truck: (s, v) => {
    if (!s.truck) return 'Follow a truck and let it break the wind for you.';
    const safe = 2 * v; // two seconds
    return s.truck >= safe
      ? 'A safe distance: you would see the road and have time to brake.'
      : `Only in a simulator! On a real road keep at least 2 seconds, ${distance(safe)} at this speed.`;
  },
  altitude: (s, v, f) => {
    if (!s.altitude) return 'Higher up, the air is thinner.';
    const place = PLACES.find(([height]) => Math.abs(height - s.altitude) < 30);
    return `${num((1 - f.rho / WORLDS.road.rho) * 100)}% less air: less drag, and less oxygen for the engine.${place ? ` About as high as ${place[1]}.` : ''}`;
  },
  depth: (s, v, f) =>
    `The ${WORLDS[s.world].fluid.toLowerCase()} holds each door shut with ${newtons(f.door)}, the weight of ${num(f.door / (DEFAULTS.mass * 9.81), 1)} cars. Drag and buoyancy stay the same.`,
};

/** Pickup and revs next to the standard car. Of each: { seconds: to 100 km/h, rpm: when it holds that speed }, null when it can't. */
export function versus(mine, standard, same) {
  const seconds = (car) => `${num(car.seconds, 1)} s`, goal = speed(100);
  if (!mine.seconds) return `This car never gets to ${goal} here${standard.seconds ? `. The standard one takes ${seconds(standard)}` : ', and neither does the standard one'}.`;
  if (same) return `This is the standard car: 0 to ${goal} in ${seconds(mine)}, and ${revs(mine.rpm)} when it holds that speed.`;
  const turning = mine.rpm && standard.rpm ? ` At ${goal} the engine turns at ${revs(mine.rpm)} instead of ${tens(standard.rpm)}.` : '';
  return `0 to ${goal} in ${seconds(mine)}${standard.seconds ? ` instead of ${seconds(standard)}` : ', where the standard car never gets'}.${turning}`;
}

/** How your driver compares with the eco driver on the avenue. */
export function raceSummary(you, eco) {
  const extra = you.mL / eco.mL - 1;
  const seconds = Math.round(you.time - eco.time);
  const fuel = Math.abs(extra) < 0.01
    ? 'You tied with the eco driver'
    : extra > 0
      ? `You use ${num(extra * 100)}% more fuel than the eco driver`
      : `You beat the eco driver by ${num(-extra * 100)}%`;
  const time = seconds === 0 ? ' in the same time.' : ` and arrive ${Math.abs(seconds)} s ${seconds < 0 ? 'earlier' : 'later'}.`;
  return `${fuel}${time} The brakes threw away the equivalent of ${volume(you.brakeMl)}.`;
}

/** What the missions ask for, in the units of the physics. Round numbers for whoever is reading. */
export const goals = { water: 14, sand: 60, saverSpeed: 80, saver: () => (isUS() ? 68 / 2.352145 : 29) };

export const missions = () => [
  {
    id: 'water', goal: `Go faster than ${speed(goals.water, isUS() ? 1 : 0)} underwater`,
    hint: 'Down there the engine has power to spare. What’s missing is weight on the ground, because the water holds up a third of the car.',
    why: 'Mass presses the tires onto the ground, and shape cuts the drag. Either way works.',
  },
  {
    id: 'tie', goal: 'On a flat road, find the speed where the air and the tires hold you back equally',
    hint: 'One grows with the square of the speed, the other barely changes. Look for the place where the lines cross.',
    why: 'Below this speed, the tires decide how much fuel you use. Above it, the air does.',
  },
  {
    id: 'moon', goal: `Go from 0 to ${speed(100)} on the Moon in under 25 seconds`,
    hint: 'With a sixth of the weight, the tires barely grip. How many wheels are pulling?',
    why: 'The best acceleration there is friction × gravity × the share of weight on the driven wheels. A bigger engine wouldn’t help.',
  },
  {
    id: 'saver', goal: `Get ${economy(goals.saver(), 0)} at ${speed(goals.saverSpeed)} on a flat road, without opening the hood`,
    hint: 'A better shape isn’t enough, and neither are harder tires. Attack the air and the tires at the same time.',
    why: 'Fuel per kilometer is a force: every newton you remove saves the same fuel, whether it came from the air or the tires.',
  },
  {
    id: 'window', goal: 'Open the windows, turn on the air conditioning and find the speed where both cost the same',
    hint: 'The air conditioning takes about the same power at any speed. The wind at the windows doesn’t. Watch the list of what each change costs.',
    why: 'In town, open windows are cheaper. On the highway, close them and turn on the air conditioning.',
  },
  {
    id: 'ceiling', goal: 'Press the car down with more than its own weight',
    hint: 'Wings push harder the faster you go, and also the thicker the stuff you drive through.',
    why: `A car like that could drive on the ceiling. Formula 1 cars get there at about ${isUS() ? '110 mph' : '180 km/h'}, on Earth and in plain air.`,
  },
  {
    id: 'sand', goal: `Reach ${speed(goals.sand)} on flat sand`,
    hint: 'Hard tires cut into the sand and sink. What would spread the weight over more ground?',
    why: 'Soft tires float better on sand. People who drive on dunes let air out on the way in and pump it back on the way out.',
  },
  {
    id: 'race', goal: 'On the avenue, use less fuel than the eco driver without leaving gear',
    hint: 'Low revs, and your foot off the pedal long before the red light.',
    why: 'Fewer revs and less braking: energy that never turns into heat doesn’t have to be bought again.',
  },
];
