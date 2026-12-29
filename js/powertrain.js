// Engines, gearboxes, motors and batteries, one loss at a time. No page, no drawing.
// SI units unless the name says otherwise; pressures inside the engine are in bar.
// Where each number comes from: docs/pesquisa/fisica-dos-motores.md

export const RPM = Math.PI / 30; // rpm to rad/s
const clamp = (x, low, high) => Math.min(high, Math.max(low, x));

/** Straight lines between the points of a table [[x, y], ...]. */
export function between(table, x) {
  let i = 1;
  while (i < table.length - 1 && x > table[i][0]) i++;
  const [x0, y0] = table[i - 1], [x1, y1] = table[i];
  return y0 + (y1 - y0) * clamp((x - x0) / (x1 - x0), 0, 1);
}

/* ---------- air, fuel and oil ---------- */
export const DAY = { celsius: 25, kPa: 101.3 }; // the air outside
export const airDensity = ({ celsius, kPa }) => (kPa * 1000) / (287 * (celsius + 273.15));

/** lhv: J/kg. density: kg/L. air: kg of air burned by 1 kg of fuel. fill, gain: what ethanol adds to breathing and to efficiency. */
export const FUELS = {
  e0: { lhv: 42.9e6, density: 0.747, air: 14.55, octane: 96, fill: 1, gain: 1 }, // US test gasoline
  e10: { lhv: 41.79e6, density: 0.7465, air: 14.04, octane: 95, fill: 1, gain: 1 },
  e30: { lhv: 38.3e6, density: 0.757, air: 12.8, octane: 95, fill: 1, gain: 1 }, // Brazilian pump gasoline
  e100: { lhv: 24.8e6, density: 0.809, air: 8.4, octane: 108, fill: 1.04, gain: 1.025 }, // hydrous ethanol
  diesel: { lhv: 41.6e6, density: 0.845, air: 14.2, octane: 0, fill: 1, gain: 1 }, // Brazilian B15
};
export const perLiter = (fuel) => fuel.lhv * fuel.density;
/** Gasoline with any share of ethanol, 0 to 100% of the volume: straight lines between the four fuels above. */
export function blend(percent) {
  const steps = [[0, FUELS.e0], [10, FUELS.e10], [30, FUELS.e30], [100, FUELS.e100]], mix = {};
  for (const key in FUELS.e0) mix[key] = between(steps.map(([at, fuel]) => [at, fuel[key]]), percent);
  return mix;
}

/** Viscosity in cSt at 40 and 100 °C, typical data sheets. */
export const OILS = { '0W-20': [44, 8.3], '5W-30': [62, 10.5], '10W-40': [95, 14.2], '20W-50': [165, 18.5] };
/** Viscosity (cSt) at any temperature, ASTM D341. */
export function viscosity([at40, at100], celsius) {
  const w = (v) => Math.log10(Math.log10(v + 0.7));
  const slope = (w(at40) - w(at100)) / (Math.log10(373.15) - Math.log10(313.15));
  return 10 ** (10 ** (w(at40) - slope * (Math.log10(celsius + 273.15) - Math.log10(313.15)))) - 0.7;
}
const WARM_OIL = viscosity(OILS['5W-30'], 90);

/* ---------- combustion engines ---------- */
/** What every engine starts from. An entry in ENGINES only says what is different. */
export const STANDARD = {
  valves: 4, lift: 9, // per cylinder, mm
  rubbing: 0.95, // 1 = the MIT friction formula as published. 0.7 = the best engines of 2018, 1.3 = an old one
  throttling: 0.76, // 1 = all the power control is done by the throttle. 0.45 = valve timing does most of it
  efficiency: 0.418, // share of the fuel's heat that pushes the pistons at compression 10
  wallHeat: 0.32, // share that leaks through the cylinder walls at 2,000 rpm and 5 bar
  unburned: 0.02, // share that leaves the cylinder without burning, even with enough air
  knockFrom: 13.5, knockSlope: 0.01, // bar of work where the spark has to be delayed, and efficiency lost per bar above it
  richFrom: 0.9, richest: 0.88, // share of full load where extra fuel starts, and the leanest it gets
  backPressure: 0.35, // bar in the exhaust at full power
  idle: 750, redline: 6300,
  // fill: air the cylinders take at full throttle, as a share of what fits in them outside
};
export const ENGINES = {
  '1.0': { cylinders: 3, bore: 74.5, stroke: 76.4, compression: 11.5, redline: 6500, power: 57e3,
    fill: [[1000, 0.62], [1500, 0.73], [2000, 0.79], [3000, 0.88], [4500, 0.89], [6500, 0.88]] },
  '1.6': { cylinders: 4, bore: 78, stroke: 83.6, compression: 10.5, redline: 6000, power: 85e3,
    fill: [[1000, 0.6], [1500, 0.72], [2000, 0.79], [2500, 0.84], [3000, 0.88], [4000, 0.91], [5000, 0.93], [6000, 0.9]] },
  '2.0': { cylinders: 4, bore: 86, stroke: 86, compression: 10.5, redline: 6400, power: 108e3,
    fill: [[1000, 0.6], [1500, 0.71], [2000, 0.78], [3000, 0.86], [4000, 0.89], [5000, 0.92], [6400, 0.9]] },
  '1.0 turbo': { cylinders: 3, bore: 74.5, stroke: 76.4, compression: 10.5, redline: 6000, power: 80e3, turbo: true,
    throttling: 0.7, efficiency: 0.408, richFrom: 0.85, richest: 0.75, backPressure: 0.8, lag: 0.65, torque: 165,
    fill: [[1000, 0.95], [1500, 1.65], [1750, 1.98], [3500, 1.9], [5000, 1.58], [6000, 1.33]] },
  'atkinson': { cylinders: 4, bore: 80.5, stroke: 88.3, compression: 13, redline: 5500, power: 73e3, throttling: 0.48, rubbing: 0.75,
    fill: [[1000, 0.6], [1500, 0.7], [2000, 0.75], [3000, 0.79], [4000, 0.79], [5500, 0.74]] },
  'diesel 1.6': { cylinders: 4, bore: 75, stroke: 88.3, compression: 16, redline: 4500, power: 85e3, diesel: true, turbo: true, lag: 0.65, torque: 270,
    rubbing: 1.05, efficiency: 0.435, wallHeat: 0.275, unburned: 0.01, idle: 800,
    full: [[1000, 0.54], [1250, 0.83], [1500, 0.95], [1750, 1], [3000, 1], [3500, 0.9], [4000, 0.76], [4500, 0.59]] },
};
/** A copy of an engine with some numbers changed. */
export function tune(engine, changes) {
  const e = { ...engine, ...changes };
  e.swept = (e.cylinders * Math.PI * e.bore ** 2 * e.stroke) / 4e9; // m³
  const size = (e.swept / 2.5e-3) ** 0.75 * (e.diesel ? 1.3 : 1);
  e.metal = 50e3 * size; // J/K, heat held by the coolant and the top of the engine
  e.sump = 32e3 * size; // J/K, held by the oil and the bottom
  e.inertia = changes.inertia ?? 0.13 * (e.swept / 1.6e-3) * (e.diesel ? 1.4 : 1); // kg·m², crankshaft, flywheel and clutch (estimate)
  return e;
}
for (const name in ENGINES) ENGINES[name] = tune(STANDARD, { ...ENGINES[name], name });

/**
 * Friction of each part, in bar (Patton, Nitschke and Heywood, 1989, with the changes of Sandoval, 2002).
 * `intake` is the pressure in the manifold compared with the air outside: it presses the rings on the walls.
 */
export function friction(e, rpm, intake, oil) {
  const { bore: B, stroke: S, cylinders: n } = e;
  const speed = (S * rpm) / 30000; // mean piston speed, m/s
  const block = B * B * S * n, perStroke = (e.valves * n) / (S * n);
  const thick = Math.sqrt(oil / WARM_OIL); // oil films
  const scrape = 1 + 500 / rpm; // metal on metal, worse when slow
  const main = [0.64 * B, 0.23 * B], rod = [0.56 * B, 0.22 * B]; // journal diameter and length, mm
  const bearing = ([d, l], count) => (3.03e-4 * thick * rpm * d ** 3 * l * count) / block;
  const kPa = {
    pistons: (294 * thick * speed) / B + (4.06e4 * scrape) / (B * B) +
      6.89 * intake * (0.088 * thick * e.compression + 0.182 * e.compression ** (1.33 - 0.0238 * speed)) * (e.diesel ? 0.5 : 1),
    bearings: (1.22e5 * main[0]) / block + bearing(main, n + 1) + (1.35e-10 * (main[0] * rpm) ** 2 * (n + 1)) / n + bearing(rod, n),
    valvetrain: (244 * thick * rpm * 10) / block + 4.12 + 0.005 * rpm * perStroke +
      (0.5 * thick * e.lift ** 1.5 * Math.sqrt(rpm) * perStroke) / B + 10.7 * scrape * e.lift * perStroke,
    pumps: 6.23 + 5.22e-3 * rpm - 1.79e-7 * rpm * rpm, // oil, water, alternator spinning free
  };
  for (const part in kPa) kPa[part] *= e.rubbing / 100;
  return kPa;
}
const sum = (parts) => Object.values(parts).reduce((a, b) => a + b, 0);

/** Higher compression squeezes more work out of the same heat (Smith, Heywood and Cheng, 2014). */
export const compressionGain = (ratio) => 1 + 0.0256 * (ratio - 10) - 0.00342 * (ratio - 10) ** 2;

/** Work per cycle (bar) from which the mixture would explode by itself: the computer delays the spark and efficiency falls. */
export const knockLimit = (e, rpm, fuel) =>
  e.diesel ? Infinity : (e.knockFrom - 1.6 * (e.compression - 10.35) + 0.4 * (fuel.octane - 96)) * (rpm / 2000) ** 0.6;
/** Extra fuel cools the engine but has no air to burn with. It gives back only part of its heat, and the rest leaves as CO and hydrogen. */
const useful = (lambda) => 1 - 1.1 * Math.max(0, 1 - lambda);
const escapes = (lambda) => 1.34 * Math.max(0, 1 - lambda);

/** Best share of the heat that becomes work. A point of heat saved at the walls gives back about a third of a point of work. */
const peakEfficiency = (e) => e.diesel ? e.efficiency - 0.3 * (e.wallHeat - 0.275) : (e.efficiency - 0.3 * (e.wallHeat - 0.32)) * compressionGain(e.compression);

/** An engine that has been running for a while. `since`: seconds since it was started. */
export const WARM = { oil: 90, coolant: 90, grade: OILS['5W-30'], since: 1e9 };
/** Air rubbing past the valves, plus what the fast parts stir (fitted to two engines turned without fuel), bar. */
const valveFlow = (air, speed, rpm) => 0.15 * ((air * speed) / 10) ** 2 + 0.12 * (rpm / 4500) ** 4;
const sweep = (e, rpm) => (e.swept * rpm) / 120; // m³ per second, four-stroke

/**
 * Everything that happens inside the engine while it delivers `power` (W) at `rpm`.
 * `extra`: W taken by the alternator and the air conditioning. Every flow comes back in W and they add up to the fuel.
 */
export function runEngine(e, rpm, power, { fuel = FUELS.e10, day = DAY, extra = 0, heat = WARM } = {}) {
  const flow = sweep(e, rpm), outside = day.kPa / 100, rho = airDensity(day);
  const speed = (e.stroke * rpm) / 30000;
  const asked = (power + extra) / flow / 1e5; // bar
  const full = e.diesel ? 1 : between(e.fill, rpm) * fuel.fill; // most air it can take
  const free = Math.min(full, 0.9); // the most without the turbo
  const oil = viscosity(heat.grade, heat.oil);
  const calm = 1 - 0.07 * (Math.max(2000 / rpm, 0.8) - 1); // slow burning has more time to lose heat
  const cool = 1 - 0.0005 * Math.max(0, 90 - heat.coolant);
  const best = peakEfficiency(e) * fuel.gain * calm * cool;
  const knock = knockLimit(e, rpm, fuel);
  let air = 0.35 * full, lambda = 1, intake, rub, pumping, work, light, late, efficiency;
  for (let i = 0; i < 7; i++) {
    if (e.diesel) {
      lambda = Math.max(1.15, (1.05 + 4.6 / (Math.max(asked, 0) + 0.35)) * (rpm / 2000) ** 0.4);
      intake = 1 + 0.065 * Math.max(asked, 0);
      pumping = 0.09 * (rpm / 1000) ** 1.7 * (1 + 0.04 * Math.max(asked, 0));
    } else {
      const load = air / full;
      const rich = clamp((load - e.richFrom) / (1 - e.richFrom), 0, 1);
      lambda = 1 - (1 - e.richest) * rich * rich * (3 - 2 * rich);
      intake = air <= free ? Math.max(air / free, 0.16) ** e.throttling : e.turbo ? air / free : 1;
      const gas = air * rho * flow * 1.07, gasAtFull = 0.9 * rho * sweep(e, e.redline) * 1.07 * (e.turbo ? 1.5 : 1);
      // above the pressure outside, the turbine holds the exhaust back about as much as the compressor pushes the air in
      pumping = outside * Math.max(0, 1 - intake) + e.backPressure * (gas / gasAtFull) ** 2 + valveFlow(air, speed, rpm);
    }
    rub = friction(e, rpm, intake, oil);
    work = asked + sum(rub) + pumping; // what the hot gas must push, in bar
    light = 1 - 0.08 * Math.exp(-work / 2.2); // a barely working engine loses more of each burst to its walls
    late = e.diesel ? 0.0008 * work : e.knockSlope * Math.max(0, work - knock); // spark delayed, or diesel still burning
    efficiency = Math.max(0.2, best * light - late);
    air = ((work / efficiency / useful(lambda)) * 1e5 / fuel.lhv) * fuel.air * lambda / rho;
  }
  const heatIn = work / efficiency / useful(lambda); // bar
  const walls = e.wallHeat * (80 / e.bore) ** 0.5 * (rpm / 2000) ** (e.diesel ? -0.5 : -0.3) * (Math.max(work, 0.5) / 5) ** -0.1 *
    (1 + 0.0015 * Math.max(0, 90 - heat.coolant)) * (2 - fuel.gain) * (1 - escapes(lambda));
  const unburned = e.unburned + escapes(lambda);
  const W = heatIn * 1e5 * flow;
  const flows = { wheels: power, extra, friction: sum(rub) * 1e5 * flow, pumping: pumping * 1e5 * flow, unburned: unburned * W };
  const left = W - sum(flows); // heat with nowhere else to go
  flows.walls = Math.min(walls * W, 0.9 * left);
  flows.exhaust = left - flows.walls;
  const gas = (W / fuel.lhv) * (1 + fuel.air * lambda); // kg/s out of the tailpipe
  return {
    fuel: W, flows, rub, lambda, intake, air, full, work, efficiency, gas,
    load: e.diesel ? null : air / full,
    possible: e.diesel ? power <= fullTorque(e, rpm, { day }) * rpm * RPM * 1.001 : air <= full * 1.001,
    exhaustCelsius: exhaustTemperature(flows.exhaust / gas, lambda, day.celsius),
    brake: power / W,
    liters: (W / perLiter(fuel)) * 3600, // per hour
    why: { base: peakEfficiency(e), fuel: fuel.gain, calm, cool, light, late }, // efficiency = base × fuel × calm × cool × light − late
    pumping, // bar
  };
}

/** Temperature of exhaust gas that carries `heat` joules per kg. */
export function exhaustTemperature(heat, lambda, outside) {
  let t = 500;
  for (let i = 0; i < 4; i++) t = outside + heat / (977 + 0.132 * t + 100 / Math.max(lambda, 1));
  return t;
}

/** Most torque at the crankshaft (N·m). `boost`, 0 to 1: how much of the turbo's pressure has built up. */
export function fullTorque(e, rpm, { fuel = FUELS.e10, day = DAY, boost = 1, heat = WARM } = {}) {
  const thin = airDensity(day) / airDensity(DAY);
  if (e.diesel) {
    const limit = Math.min(1, 1.2 * thin) * Math.min(e.torque * between(e.full, rpm), e.power / (rpm * RPM));
    return limit * (0.45 + 0.55 * boost);
  }
  let full = between(e.fill, rpm) * fuel.fill;
  if (e.turbo) full = Math.min(full * thin, full * Math.min(1, thin * 1.2)) / thin; // the compressor makes up for thin air, up to 20%
  const free = Math.min(full, 0.9);
  full = free + (full - free) * boost;
  const rho = airDensity(day), flow = sweep(e, rpm), outside = day.kPa / 100, speed = (e.stroke * rpm) / 30000;
  const intake = full / free;
  const rich = useful(e.richest);
  const calm = 1 - 0.07 * (Math.max(2000 / rpm, 0.8) - 1);
  const best = peakEfficiency(e) * fuel.gain * calm;
  const knock = knockLimit(e, rpm, fuel);
  const heatIn = ((full * rho * fuel.lhv) / (fuel.air * e.richest)) / 1e5;
  const gas = full * rho * flow * 1.07, gasAtFull = 0.9 * rho * sweep(e, e.redline) * 1.07 * (e.turbo ? 1.5 : 1);
  const loss = sum(friction(e, rpm, intake, viscosity(heat.grade, heat.oil))) +
    e.backPressure * (gas / gasAtFull) ** 2 + valveFlow(full, speed, rpm);
  let work = heatIn * rich * best;
  const over = Math.max(0, work - knock); // solve work = heat × (best − slope × (work − knock))
  if (over) work = (heatIn * rich * (best + e.knockSlope * knock)) / (1 + heatIn * rich * e.knockSlope);
  const torque = ((work - loss) * 1e5 * e.swept) / (4 * Math.PI);
  return Math.max(0, Math.min(torque, e.torque ? e.torque : Infinity));
}

/** Share of the turbo's pressure, `dt` seconds later. It builds up slowly, above all at low revs, and falls fast. */
export const spool = (e, boost, target, rpm, dt) =>
  boost + (target - boost) * (1 - Math.exp(-dt / (target > boost ? (e.lag || 0.01) * (1500 / Math.max(rpm, 800)) : 0.15)));

/** With the foot off the pedal the injectors close after a second, and open again before the engine stalls (rpm). */
export const FUEL_CUT = { after: 1, manual: 1400, automatic: 1000 };
/** Fuel burned while the speed goes up, compared with the same power held steady (measured second by second on a Camry). */
export const SPEEDING_UP = 1.06;
/** Extra mass the car seems to have because the engine must spin up with it (kg). Huge in first gear. */
export const spinningMass = (e, ratio, wheel = 0.3) => e.inertia * (ratio / wheel) ** 2;

/** Torque that holds the car back with the foot off the pedal and the injectors closed (N·m). */
export function engineBrake(e, rpm, { day = DAY, heat = WARM } = {}) {
  const shut = e.diesel ? 0.09 * (rpm / 1000) ** 1.7 : (day.kPa / 100) * 0.75 + valveFlow(0.2, 0, rpm);
  return ((sum(friction(e, rpm, e.diesel ? 1 : 0.25, viscosity(heat.grade, heat.oil))) + shut) * 1e5 * e.swept) / (4 * Math.PI);
}

/* ---------- warming up ---------- */
/** A parked engine at the temperature of the day. */
export const coldStart = (day = DAY, grade = OILS['5W-30']) => ({ oil: day.celsius, coolant: day.celsius, grade, since: 0 });
/** Idle speed: a cold engine is kept faster so that it does not stall. */
export const idleSpeed = (e, heat = WARM) => e.idle + 6 * Math.max(0, 60 - heat.coolant);
/** Fuel sprayed on top of what the work asks for, while the cold walls and the catalyst warm up. */
export const startExtra = (heat) => (heat.since < 200 ? 1 + (0.25 + 0.012 * Math.max(0, 25 - heat.coolant)) * Math.exp(-heat.since / 35) : 1);

/** Moves the two temperatures `dt` seconds ahead. `run` comes from runEngine(), or null with the engine off. */
export function warmUp(e, heat, run, dt, { day = DAY, v = 0, cabin = 0 } = {}) {
  const walls = run ? run.flows.walls : 0, rub = run ? run.flows.friction : 0;
  const exchange = 25 * (heat.coolant - heat.oil);
  const outside = (12 + 0.8 * v) * (heat.coolant - day.celsius); // engine bay
  heat.coolant += ((0.65 * walls + 0.4 * rub - exchange - outside - cabin) * dt) / e.metal;
  heat.oil += ((0.05 * walls + 0.6 * rub + exchange - 4 * (heat.oil - day.celsius)) * dt) / e.sump;
  heat.coolant = Math.min(heat.coolant, 92); // the thermostat opens and the radiator takes the rest
  heat.since += dt;
  return heat;
}

/* ---------- gearboxes ---------- */
/** ratios: gearbox × final drive. drag: N·m lost at 2,000 rpm whatever the load. share: of the load. gap: s without push per shift. */
export const GEARBOXES = {
  manual: { ratios: [13.9, 7.9, 5.3, 4, 3.2], drag: 2, share: 0.03, gap: 1.2, chill: 0.008 },
  'automatic 6': { ratios: [13.49, 8.23, 5.38, 3.76, 2.81, 2.25], drag: 7.3, share: 0.036, gap: 0, chill: 0.009, converter: true },
  'automatic 8': { ratios: [14.46, 9.64, 6.48, 5.13, 3.93, 3.07, 2.58, 2.06], drag: 4.3, share: 0.034, gap: 0, chill: 0.009, converter: true },
  'dual clutch': { ratios: [14.87, 9.08, 5.93, 4.14, 3.1, 2.48], drag: 2.5, share: 0.03, gap: 0, chill: 0.008 },
  cvt: { range: [14.13, 2.28], drag: 4.6, share: 0.065, gap: 0, chill: 0.004, converter: true },
};
/** Torque the gearbox keeps for itself whatever the load (N·m at its input). Cold oil is thicker. */
export const gearboxDrag = (g, rpm, celsius = 90) => g.drag * (0.5 + rpm / 4000) * (1 + g.chill * Math.max(0, 90 - celsius));
/** Engine torque that puts `force` (N) on the road. */
export const torqueFor = (g, ratio, rpm, force, wheel = 0.3, celsius = 90) =>
  gearboxDrag(g, rpm, celsius) + (force * wheel) / ratio / (1 - g.share);
/** Force on the road from an engine torque. */
export const forceFrom = (g, ratio, rpm, torque, wheel = 0.3, celsius = 90) =>
  (Math.max(0, torque - gearboxDrag(g, rpm, celsius)) * (1 - g.share) * ratio) / wheel;

/* ---------- electric motor, inverter and battery ---------- */
/** iron: W per rad/s and per (rad/s)², rotor drag included. inverter: W per N·m. copper: W per (N·m)² at 80 °C. Nissan Leaf, bench map of Oak Ridge. */
export const LEAF_MOTOR = { torque: 280, power: 80e3, iron: [0.979, 0.00182], inverter: 10.8, copper: 0.0759, ratio: 7.94, drag: 1, share: 0.009, redline: 10400 };
/** The same motor stretched to another size: losses follow power and torque. */
export function motorLike(power, torque, changes = {}) {
  const p = power / 80e3, base = LEAF_MOTOR.power / LEAF_MOTOR.torque, w = power / torque / base, t = torque / LEAF_MOTOR.torque;
  return { ...LEAF_MOTOR, power, torque, iron: [(0.979 * p) / w, (0.00182 * p) / w ** 2], inverter: (10.8 * p) / t, copper: (0.0759 * p) / t ** 2, ...changes };
}
/** Losses in W for a torque (N·m, negative when braking) and a speed (rpm). Hot copper resists more: 0.39% per °C. */
export function motorLosses(m, torque, rpm, celsius = 80) {
  const w = rpm * RPM;
  return {
    iron: m.iron[0] * w + m.iron[1] * w * w,
    copper: m.copper * torque * torque * (1 + 0.0039 * (celsius - 80)),
    inverter: m.inverter * Math.abs(torque),
  };
}
export const motorTorque = (m, rpm) => (rpm > m.redline ? 0 : Math.min(m.torque, m.power / (rpm * RPM || 1)));

/** kWh, volts are not needed: the loss follows the C-rate (power ÷ capacity). 0.022 at 23 °C, NREL's table. */
export const BATTERY = { kWh: 40, loss: 0.022, usable: [0.05, 0.95], charger: 0.86, wh: 40 };
/** How much more the battery resists when cold. Measured between 23 and 45 °C, extrapolated below. */
export const coldBattery = (celsius) => Math.exp(2200 * (1 / (celsius + 273.15) - 1 / 296.15));
/** Heat left in the battery by `power` W at its terminals, in or out. */
export const batteryLoss = (b, power, celsius = 23) => (b.loss * coldBattery(celsius) * power * power) / (b.kWh * 1000);

/** Share of the braking that the motor can take at this speed: it fades below 15 km/h. */
export const regenFade = (v) => 0.98 / (1 + 500 * Math.exp(-0.99 * (v * 2.237 + 1)));

/**
 * One instant of an electric car. `force` (N) on the road, negative when braking.
 * Returns the flows in W. `battery`: what leaves the cells, negative when it goes back.
 */
export function runElectric(m, b, v, force, { wheel = 0.3, aux = 250, limit = 40e3, celsius = 23, winding = 80, full = false } = {}) {
  const rpm = ((v / wheel) * m.ratio) / RPM;
  let friction = 0, push = force;
  if (force < 0) { // the motor brakes what it can, the pads do the rest
    const most = full ? 0 : Math.min(limit / Math.max(v, 0.1), -force * regenFade(v));
    push = -Math.min(-force, most);
    friction = (push - force) * v;
  }
  const atMotor = (push * wheel) / m.ratio, loss = m.drag + m.share * Math.abs(atMotor);
  const torque = v > 0.05 ? atMotor + loss : 0;
  const gear = v > 0.05 ? loss * rpm * RPM : 0;
  const lost = v > 0.05 ? motorLosses(m, torque, rpm, winding) : { iron: 0, copper: 0, inverter: 0 };
  const terminals = torque * rpm * RPM + lost.iron + lost.copper + lost.inverter + aux;
  const cells = batteryLoss(b, terminals, celsius);
  return { road: push * v, pads: friction, gear, ...lost, aux, cells, battery: terminals + cells, rpm, torque };
}

/* ---------- full hybrid ---------- */
/** kW at the wheels that wake the engine, its least and most power, and how much of it reaches the wheels. */
export const HYBRIDS = {
  parallel: { wake: 9.5, least: 12, most: 71, path: () => 0.94 },
  split: { wake: 13, least: 12, most: 71, path: () => 0.93 }, // Toyota
  series: { wake: 15.5, least: 15, most: 73, path: (v, kW) => (v > 75 / 3.6 && kW < 30 ? 0.96 : 0.83) }, // Honda e:HEV
};
/**
 * One step of a full hybrid. `kW`: power at the wheels, negative when braking. `s` = { wh: 0, on: false, since: 0 } and
 * `wh` is the charge above the target. The engine never runs lightly: what is left over charges the battery.
 */
export function hybridStep(s, h, kW, v, dt, { engine = ENGINES.atkinson, fuel = FUELS.e10, aux = 0.35, heat, day } = {}) {
  const motor = 0.9, generator = 0.9, cell = 0.97, gear = 0.97, most = 25;
  const want = Math.max(0, kW);
  if (!s.on && (want > h.wake + 0.04 * s.wh || s.wh < -120 || want > most * motor * gear)) Object.assign(s, { on: true, since: 0 });
  else if (s.on && s.since >= 4 && want < 6 + 0.04 * s.wh && s.wh > -60) s.on = false;
  s.since += dt;
  let power = 0, out; // out: kW leaving the battery
  if (kW < 0) out = aux - Math.min(-kW * 0.9 * regenFade(v) * gear * motor, most);
  else if (!s.on) out = want / (motor * gear) + aux;
  else {
    const path = h.path(v, want), charge = clamp(-0.1 * s.wh, -7.5, 8);
    power = clamp(want / path + aux / generator + (charge > 0 ? charge / generator : (charge * motor * gear) / path), h.least, h.most);
    const extra = power - aux / generator - want / path;
    out = extra > 0 ? -Math.min(extra * generator, most) : (-extra * path) / (motor * gear);
  }
  s.wh -= ((out > 0 ? out / cell : out * cell) * dt) / 3.6;
  const rpm = Math.max(1250, power <= 30 ? 87 * power : Math.min(80 * power, engine.redline));
  const run = power ? runEngine(engine, rpm, power * 1000, { fuel, ...(heat && { heat }), ...(day && { day }) }) : null;
  return { run, power, battery: out, rpm: run ? rpm : 0 };
}
