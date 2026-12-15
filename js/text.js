// Every sentence the page builds while it runs. Fixed text lives in index.html.
import { WORLDS } from './worlds.js';
import { CAR } from './physics.js';

export const num = (x, digits = 0) =>
  (Math.abs(x) < 0.5 / 10 ** digits ? 0 : x).toLocaleString('en-US', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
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
  switch (id) {
    case 'drag': {
      const sticky = Math.abs(f.viscous) > 1;
      return [
        ['½ ×', num(w.rho, w.rho && w.rho < 1 ? 3 : w.rho && w.rho < 10 ? 1 : 0), `density of the ${fluid}, kg/m³`],
        ['×', num(f.dragArea, 2), 'shape × frontal area, m²'],
        ['×', `${num(f.airspeed, 1)}²`, `speed through the ${fluid}, m/s`],
        ...(sticky ? [['+', newtons(f.viscous), 'stickiness, grows with speed']] : []),
        ['=', newtons(f.drag), !w.rho ? 'no air, no drag' : sticky ? 'part grows with v, part with v²' : 'double the speed, four times the force'],
      ];
    }
    case 'rolling':
      return [
        ['', num(f.crr, 4), 'rubber squashing and springing back'],
        ['×', newtons(f.normal), 'push against the ground'],
        ['=', newtons(f.rolling), 'barely changes with speed'],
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
        ['', num(w.mu, 1), 'friction between tire and ground'],
        ['×', newtons(f.normal), f.buoyancy > 50 ? `weight ${num(f.weight)} − buoyancy ${num(f.buoyancy)}` : 'push against the ground'],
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
  return `${fuel}${time} The brakes threw away the equivalent of ${num(you.brakeMl)} mL.`;
}

export const MISSIONS = [
  {
    id: 'water', goal: 'Go faster than 14 km/h underwater',
    hint: 'Down there the engine has power to spare. What’s missing is weight on the ground, because the water holds up a third of the car.',
    why: 'Mass presses the tires onto the ground, and shape cuts the drag. Either way works.',
  },
  {
    id: 'tie', goal: 'On a flat road, find the speed where the air and the tires hold you back equally',
    hint: 'One grows with the square of the speed, the other barely changes. Look for the place where the lines cross.',
    why: 'Below this speed, the tires decide how much fuel you use. Above it, the air does.',
  },
  {
    id: 'moon', goal: 'Go from 0 to 100 km/h on the Moon in under 25 seconds',
    hint: 'With a sixth of the weight, the tires barely grip. How many wheels are pulling?',
    why: 'The best acceleration there is friction × gravity × the share of weight on the driven wheels. A bigger engine wouldn’t help.',
  },
  {
    id: 'saver', goal: 'Get 22 km/L at 80 km/h on a flat road',
    hint: 'One change isn’t enough. Attack the air and the tires at the same time.',
    why: 'Fuel per kilometer is a force: every newton you remove saves the same fuel, whether it came from the air or the tires.',
  },
  {
    id: 'race', goal: 'On the avenue, use less fuel than the eco driver without leaving gear',
    hint: 'Low revs, and your foot off the pedal long before the red light.',
    why: 'Fewer revs and less braking: energy that never turns into heat doesn’t have to be bought again.',
  },
];
