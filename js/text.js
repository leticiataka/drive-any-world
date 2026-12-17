// Every sentence the page builds while it runs. Fixed text lives in index.html.
import { WORLDS } from './worlds.js';
import { CAR, DEFAULTS } from './physics.js';
import { num } from './num.js';
import { distance, economy, isUS, mass, speed, volume } from './units.js';

export const newtons = (x) => `${num(x)} N`;
export const minutes = (t) => {
  const s = Math.round(t);
  return `${Math.floor(s / 60)} min ${String(s % 60).padStart(2, '0')} s`;
};
const ORDINAL = ['1st', '2nd', '3rd', '4th', '5th'];
export const gearName = (gear) => `${ORDINAL[gear]} gear`;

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
      return `Free ride: the slope or the wind pushes ${newtons(-f.total)} more than what holds you back, so the engine cuts the fuel.`;
    case 'ready':
      return 'Stopped, ready to go.';
    case 'steady':
      return 'Steady speed: traction exactly matches everything holding the car back.';
    case 'stall':
      return 'Too few revs for this gear: the engine stalls.';
    case 'overrev':
      return 'Past the engine’s top revs: here the gearbox sets the limit.';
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
      return [
        ['', `${pedal}%`, 'pedal'],
        ['×', newtons(now.limit), 'the engine’s best at this speed'],
        ['=', newtons(now.push), now.slipping ? 'capped by the tires' : pedal ? 'traction on the ground' : 'the engine holds the car back'],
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
        ['÷', `${num(f.inertia)} kg`, w.liquid ? `car + ${num(f.inertia - CAR.rotating * s.mass)} kg of ${fluid} moving along` : 'car and spinning parts'],
        ['=', `${num(now.accel, 2)} m/s²`, 'acceleration'],
      ];
    default:
      if (!now.engine) return [['', now.possible ? '0 kW' : '–', now.possible ? 'no traction, no fuel' : 'the car can’t get here']];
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
};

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
    sealed: 'Sealed cabin',
    windows: 'Open windows',
    airCon: 'Air conditioning',
    truck: `Truck ${distance(s.truck)} ahead`,
    altitude: `${distance(s.altitude)} above sea level`,
  }[key];
}

const PLACES = [[750, 'São Paulo'], [1600, 'Denver'], [2250, 'Mexico City'], [2850, 'Quito'], [3650, 'La Paz'], [5350, 'Everest base camp']];

/** Short explanations that sit under some sliders. */
export const notes = {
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
export const goals = { water: 14, sand: 60, saverSpeed: 80, saver: () => (isUS() ? 70 / 2.352145 : 30) };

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
    id: 'saver', goal: `Get ${economy(goals.saver(), 0)} at ${speed(goals.saverSpeed)} on a flat road`,
    hint: 'One change isn’t enough. Attack the air and the tires at the same time.',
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
