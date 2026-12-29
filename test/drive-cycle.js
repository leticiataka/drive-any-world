// Drives a car over the official US tests, second by second, with the engines of js/powertrain.js.
import { readFileSync } from 'node:fs';
import {
  RPM, FUELS, FUEL_CUT, SPEEDING_UP, WARM,
  perLiter, runEngine, torqueFor, spinningMass, coldStart, warmUp, startExtra, idleSpeed,
} from '../js/powertrain.js';

const read = (file) => JSON.parse(readFileSync(new URL(file, import.meta.url)));
/** Speed in m/s, one sample per second: EPA UDDS (city) and HWFET (highway). */
export const CITY = read('./city-cycle.json'), HIGHWAY = read('./highway-cycle.json');

const MPH = 0.44704, LBF = 4.44822, WHEEL = 0.3;

/** What a small manual car has at home: gearbox ratios scaled so that the top gear gives the measured rpm at 100 km/h. */
const stretched = (gearbox, rpmAt100) => {
  const scale = rpmAt100 / (((100 / 3.6 / WHEEL) * gearbox.ratios.at(-1)) / RPM);
  return gearbox.ratios.map((ratio) => ratio * scale);
};

/**
 * One leg of a test. `car`: EPA coast-down in pounds and mph { A, B, C }, test mass in kg and rpm at 100 km/h in top gear.
 * `shift`: rpm at which the driver moves up a gear, or null to be always in the gear that burns least.
 * `heat` warms up along the way. Returns liters and km.
 */
export function leg(engine, gearbox, car, speeds, heat, { fuel = FUELS.e0, day = { celsius: 24, kPa: 101.3 }, shift = null, gearOil = heat.oil } = {}) {
  const extra = 230 / 0.55; // W: 230 W of electricity through an alternator that keeps 55%
  const ratios = gearbox.ratios && stretched(gearbox, car.rpmAt100);
  let joules = 0, meters = 0, gear = 0, coasting = 0, boxOil = gearOil;
  for (let t = 1; t < speeds.length; t++) {
    const v = (speeds[t] + speeds[t - 1]) / 2, accel = speeds[t] - speeds[t - 1], mph = v / MPH;
    meters += v;
    const idle = idleSpeed(engine, heat);
    const stiff = 1 + 0.25 * Math.exp(-heat.since / 600); // tires and bearings start cold too
    const road = v > 0.1 ? (car.A * stiff + car.B * mph + car.C * mph ** 2) * LBF : 0;
    const push = road + car.mass * 1.03 * accel; // the wheels spin up too: 3%
    const tryGear = (ratio, slowest) => {
      const turning = ((v / WHEEL) * ratio) / RPM, rpm = Math.max(turning, slowest);
      const force = push + (turning >= slowest ? spinningMass(engine, ratio, WHEEL) * accel : 0);
      if (force <= 0) return { coasting: true, rpm };
      const torque = torqueFor(gearbox, ratio, rpm, force, WHEEL, boxOil);
      return { rpm, run: runEngine(engine, rpm, torque * rpm * RPM, { fuel, day, extra, heat }) };
    };
    const idling = () => runEngine(engine, idle, 0, { fuel, day, extra, heat });
    let now;
    if (v < 0.1) now = { rpm: idle, run: idling() };
    else if (!ratios) { // CVT: the rpm follows the power
      const turning = (ratio) => ((v / WHEEL) * ratio) / RPM, [low, high] = gearbox.range;
      const wanted = Math.max(1250, (Math.max(0, push) * v * 1.12 + 800) / (0.8 * 143) / RPM);
      const rpm = Math.min(Math.max(wanted, turning(high)), Math.max(turning(low), 1100));
      now = tryGear(Math.min(low, Math.max(high, (rpm * RPM * WHEEL) / v)), 1100);
    } else if (shift) {
      const rpmIn = (g) => ((v / WHEEL) * ratios[g]) / RPM;
      while (gear < ratios.length - 1 && accel > -0.05 && rpmIn(gear) > shift) gear++;
      while (gear > 0 && rpmIn(gear) < 1200) gear--;
      now = tryGear(ratios[gear], gear ? idle : Math.max(idle, 1100));
    } else {
      for (const [g, ratio] of ratios.entries()) {
        const rpm = ((v / WHEEL) * ratio) / RPM;
        if ((g && rpm < 1200) || rpm > engine.redline) continue;
        const option = tryGear(ratio, g ? 0 : 1100);
        if (option.run && !option.run.possible) continue;
        if (!now?.run || (option.run && option.run.fuel < now.run.fuel)) now = option;
      }
    }
    if (now.coasting) { // the injectors close one second after the foot lifts, and open again near idle
      const closed = coasting >= FUEL_CUT.after && now.rpm > (gearbox.gap ? FUEL_CUT.manual : FUEL_CUT.automatic);
      now.run = closed ? null : idling();
    }
    coasting = push <= 0 ? coasting + 1 : 0;
    joules += now.run ? now.run.fuel * startExtra(heat) * (accel > 0.15 ? SPEEDING_UP : 1) : 0;
    warmUp(engine, heat, now.run, 1, { day, v });
    boxOil += (heat.oil - boxOil) * 0.002; // the gearbox warms up more slowly
  }
  return { liters: joules / perLiter(fuel), km: meters / 1000, gearOil: boxOil };
}

/** The city test as the EPA runs it: cold start, 10 minutes parked, hot start. `cold`: extra fuel of the cold start. */
export function cityTest(engine, gearbox, car, options = {}) {
  const day = options.day ?? { celsius: 24, kPa: 101.3 }, heat = coldStart(day);
  const start = CITY.slice(0, 506), rest = CITY.slice(505);
  const first = leg(engine, gearbox, car, start, heat, { ...options, day });
  const second = leg(engine, gearbox, car, rest, heat, { ...options, day, gearOil: first.gearOil });
  const parked = { ...heat, coolant: heat.coolant - 8, oil: heat.oil - 12, since: 100 };
  const third = leg(engine, gearbox, car, start, parked, { ...options, day, gearOil: second.gearOil });
  const litersPerKm = (a, b) => (a.liters + b.liters) / (a.km + b.km);
  return {
    kmPerLiter: 1 / (0.43 * litersPerKm(first, second) + 0.57 * litersPerKm(third, second)),
    cold: first.liters / third.liters - 1,
  };
}
export function highwayTest(engine, gearbox, car, options = {}) {
  const { km, liters } = leg(engine, gearbox, car, HIGHWAY, { ...WARM }, options);
  return km / liters;
}
