// Pure physics: no page, no drawing. Everything in SI units unless the name says otherwise.
// What happens inside engines and gearboxes is in powertrain.js. Run the checks with `npm test`.
import { WORLDS } from './worlds.js';
import {
  DAY, ENGINES, FUELS, FUEL_CUT, GEARBOXES, RPM, SPEEDING_UP,
  engineBrake, forceFrom, fullTorque, gearboxDrag, perLiter, runEngine, spinningMass, spool, torqueFor,
} from './powertrain.js';

export const CAR = {
  wheelRadius: 0.3, // m
  rotating: 1.03, // the spinning wheels make the car feel 3% heavier. The engine adds its own part, see spinningMass()
  slowestRpm: 1200, // in gear, the engine shudders below this. Setting off, the clutch slips instead
  electricity: 230 / 0.55, // W the engine spends on 230 W of lights, pumps and computers: the alternator keeps 55%
  frontShare: 0.6, // share of the weight on the front wheels
  solidVolume: 0.45, // m³ of water a flooded car pushes aside (estimate)
  cabinVolume: 3.2, // m³ of air a sealed cabin keeps (estimate)
  draggedVolume: 1.5, // m³ of fluid that has to speed up along with the car (estimate)
  viscousLength: 66, // m, order-of-magnitude size of the viscous drag term
  door: 1, // m² of one door (estimate)
};

/** Gears each engine usually comes with, compared with those of the 1.6: longer where there is torque to spare. */
export const TYPICAL_GEARS = { '1.0': 1.1, '1.6': 1, '2.0': 0.92, '1.0 turbo': 0.9, 'diesel 1.6': 0.7 };

/** Drag area, Cd × frontal area (m²), of each body shape. */
export const DRAG_AREA = { teardrop: 0.3, hatch: 0.66, suv: 1.25 };

/** Everyday choices. docs/everyday-numbers.md says where each number comes from. Areas in m². */
export const EVERYDAY = {
  openWindows: 0.1, // extra drag area
  airCon: 1500, // W the compressor takes from the engine
  roof: { none: 0, rack: 0.1, box: 0.26, bikes: 0.42, tree: 0.56 }, // extra drag area
  wing: { none: { drag: 0, lift: 0 }, gt: { drag: 0.06, lift: 0.75 }, f1: { drag: 1.4, lift: 8.25 } }, // extra drag area and downforce area
  draft: { saving: 0.55, reach: 25 }, // behind a truck, see shelter()
};

/** What the tires meet on the road. mu: friction. crr: rolling resistance added to the tire's own. */
export const GROUNDS = {
  dry: { mu: 0.9, crr: 0 },
  rain: { mu: 0.6, crr: 0.002 },
  gravel: { mu: 0.6, crr: 0.01 },
  snow: { mu: 0.2, crr: 0.015 },
  ice: { mu: 0.1, crr: 0 },
  sand: { mu: 0.6, crr: 0.29 },
};

export const DEFAULTS = {
  world: 'road', shape: 'hatch', mass: 1300, slope: 0, headwind: 0, tirePsi: 32, allWheel: false, sealed: false, gear: 0,
  engine: '1.6', fuel: 'e10', gearbox: 'manual', gearing: 1, // names from powertrain.js. gearing: below 1 every gear is longer, above 1 shorter
  windows: false, airCon: false, roof: 'none', wing: 'none',
  ground: 'dry', truck: 0, altitude: 0, depth: 5, // truck: gap in meters, 0 = no truck
};

const WHEEL = CAR.wheelRadius, SLOWEST = CAR.slowestRpm;
const clamp = (x, low, high) => Math.min(high, Math.max(low, x));

/** Air density at an altitude, as a share of the density at sea level (NASA Glenn model, up to 11 km). */
export function thinAir(altitude) {
  const celsius = 15.04 - 0.00649 * altitude;
  const kPa = 101.29 * ((celsius + 273.1) / 288.08) ** 5.256;
  return kPa / (0.2869 * (celsius + 273.1)) / 1.2254;
}
const heightOf = (s) => (s.world === 'road' ? s.altitude : 0);

/* ---------- engine and gearbox ---------- */
const STEP = 50; // rpm between two points of a torque curve
const known = new Map();

/** Engine, fuel, gearbox and air of this car. The torque curve takes a while to work out, so it is remembered. */
export function underHood(s) {
  const altitude = heightOf(s);
  const key = `${s.engine} ${s.fuel} ${s.gearbox} ${s.gearing} ${s.airCon} ${altitude}`;
  if (known.has(key)) return known.get(key);
  const engine = ENGINES[s.engine], box = GEARBOXES[s.gearbox], scale = TYPICAL_GEARS[s.engine] * s.gearing;
  const fuel = engine.diesel ? FUELS.diesel : FUELS[s.fuel];
  const celsius = DAY.celsius - 0.00649 * altitude, share = thinAir(altitude) / thinAir(0);
  const day = { celsius, kPa: (DAY.kPa * share * (celsius + 273.15)) / (DAY.celsius + 273.15) }; // same share of air as around the car
  const hood = {
    engine, box, fuel, day,
    ratios: box.ratios?.map((ratio) => ratio * scale), range: box.range?.map((ratio) => ratio * scale), // a CVT has a range
    extra: CAR.electricity + (s.airCon ? EVERYDAY.airCon : 0), // W the engine gives to the alternator and the air conditioning
    joules: perLiter(fuel), // in a liter
    curve: [], // most torque left for the gearbox, every STEP rpm
    power: 0, powerRpm: 0, // most power that reaches the wheels
    catalog: { torque: 0, power: 0 }, // what a spec sheet would say
  };
  for (let rpm = 0; rpm <= engine.redline + STEP; rpm += STEP) {
    const at = clamp(rpm, 500, engine.redline), torque = fullTorque(engine, at, { fuel, day });
    const left = Math.max(0, torque - hood.extra / (at * RPM)), power = (left - gearboxDrag(box, at)) * (1 - box.share) * at * RPM;
    hood.curve.push(left);
    if (power > hood.power) Object.assign(hood, { power, powerRpm: at });
    hood.catalog.torque = Math.max(hood.catalog.torque, torque);
    hood.catalog.power = Math.max(hood.catalog.power, torque * at * RPM);
  }
  if (known.size > 200) known.clear();
  known.set(key, hood);
  return hood;
}

/** Most torque the engine leaves for the gearbox (N·m), with the turbo's pressure built up. */
export function mostTorque(rpm, { curve }) {
  const x = rpm / STEP, i = Math.min(Math.floor(x), curve.length - 2);
  return curve[i] + (curve[i + 1] - curve[i]) * (x - i);
}
const turning = (v, ratio) => ((v / WHEEL) * ratio) / RPM; // rpm the wheels ask of the engine
export const rpmAt = (v, gear, s = DEFAULTS) => turning(v, underHood(s).ratios[gear]);

// A `way` to drive is { gear, ratio, rpm }. The gear of a CVT is null.
const cvtAt = (v, rpm, [shortest]) => ({ gear: null, ratio: Math.min(shortest, (rpm * RPM * WHEEL) / Math.max(v, 1e-6)), rpm });
const pushOf = ({ ratio, rpm }, torque, { box }) => forceFrom(box, ratio, rpm, torque, WHEEL);

/** The gears that work at this speed. In 1st the clutch may slip, so the engine doesn't stall. Of a CVT, the ratio with most power. */
function waysAt(v, s, { engine, ratios, range, powerRpm }) {
  if (range) {
    const slowest = Math.max(SLOWEST, turning(v, range[1])), fastest = Math.max(slowest, turning(v, range[0]));
    return slowest > engine.redline ? [] : [cvtAt(v, clamp(powerRpm, slowest, fastest), range)];
  }
  const chosen = s.gear && Math.min(s.gear, ratios.length) - 1;
  return ratios.map((ratio, gear) => ({ gear, ratio, rpm: gear ? turning(v, ratio) : Math.max(turning(v, ratio), SLOWEST) }))
    .filter(({ gear, rpm }) => (!s.gear || gear === chosen) && rpm >= SLOWEST && rpm <= engine.redline);
}

/** Largest push at the wheels (N) in the chosen gear, or in the best one when the page chooses. */
export function maxPush(v, s) {
  const hood = underHood(s);
  let most = 0;
  for (const way of waysAt(v, s, hood)) most = Math.max(most, pushOf(way, mostTorque(way.rpm, hood), hood));
  return most;
}

/** The engine at these revs, with `torque` (N·m) leaving the crankshaft. Powers in W. `losses`: what it spends on itself. */
export function runAt(rpm, torque, hood) {
  const { engine, fuel, day, extra } = hood, power = torque * rpm * RPM, taken = extra / (rpm * RPM);
  const run = runEngine(engine, rpm, power, { fuel, day, extra });
  const losses = run.flows.friction + run.flows.pumping + extra;
  const load = run.load ?? (torque + taken) / (mostTorque(rpm, hood) + taken); // a diesel always breathes in all it can
  return { rpm, power, losses, fuel: run.fuel, efficiency: (power + losses) / run.fuel, load: Math.min(1, load) };
}

/** The gear that delivers `force` with the least fuel, or null when none can. */
export function bestGear(v, force, s) {
  const hood = underHood(s), { box, engine, range } = hood, ways = waysAt(v, s, hood);
  const run = (way) => {
    const torque = torqueFor(box, way.ratio, way.rpm, force, WHEEL);
    return torque <= mostTorque(way.rpm, hood) * 1.001 ? { ...way, ...runAt(way.rpm, torque, hood) } : null;
  };
  if (!range) return ways.map(run).reduce((best, now) => (now && (!best || now.fuel < best.fuel) ? now : best), null);
  if (!ways.length) return null;
  // A CVT starts from the slowest revs and lets the engine turn faster for as long as that saves fuel.
  let before = null, best = null;
  for (let rpm = Math.max(SLOWEST, turning(v, range[1])); rpm <= Math.min(engine.redline, turning(v, range[0])); rpm *= 1.05) {
    const now = run(cvtAt(v, rpm, range));
    if (best && (!now || now.fuel >= best.fuel)) {
      if (!now || !before) return best;
      const lowest = (0.5 * (before.fuel - now.fuel)) / (before.fuel - 2 * best.fuel + now.fuel); // of the parabola through the last three
      return run(cvtAt(v, best.rpm * 1.05 ** lowest, range)) || best;
    }
    if (now) [before, best] = [best, now];
  }
  return best || run(ways[0]);
}

/* ---------- forces on the car ---------- */
/** Speed at which smooth or badly worn tires, or deep water, start to aquaplane (m/s). NASA TN D-2056. */
export const aquaplaneSpeed = (psi) => 10.35 * Math.sqrt(psi) * 0.44704;

/** Friction and extra rolling resistance under the tires right now. */
export function groundAt(v, s) {
  if (s.world !== 'road') return { mu: WORLDS[s.world].mu, crr: 0, aquaplaning: false };
  const { mu, crr } = GROUNDS[s.ground];
  if (s.ground === 'sand') return { mu, crr: crr * (s.tirePsi / 32) ** 0.6, aquaplaning: false }; // soft tires sink less
  if (s.ground !== 'rain') return { mu, crr, aquaplaning: false };
  const limit = aquaplaneSpeed(s.tirePsi);
  const film = Math.min(1, Math.max(0, (v - limit) / 2)); // the tires let go within 2 m/s
  return { mu: mu * (1 - 0.5 * Math.min(1, v / limit)) * (1 - film) + 0.05 * film, crr, aquaplaning: v > limit };
}

/** Drag area of the car with everything bolted on to it (m²). */
export const dragArea = (s) =>
  DRAG_AREA[s.shape] + (s.windows ? EVERYDAY.openWindows : 0) + EVERYDAY.roof[s.roof] + EVERYDAY.wing[s.wing].drag;

/** Share of the wind that still reaches the car behind a truck: 1 in the open, 0.45 at the truck's bumper. */
export const shelter = (s) =>
  s.world === 'road' && s.truck ? 1 - EVERYDAY.draft.saving * Math.exp(-s.truck / EVERYDAY.draft.reach) : 1;

export function forces(v, s) {
  const w = WORLDS[s.world];
  const rho = w.rho * (s.world === 'road' ? thinAir(s.altitude) : 1);
  const angle = Math.atan(s.slope / 100);
  const airtight = w.liquid && s.sealed && !s.windows; // an open window lets the water in
  const buoyancy = rho * (CAR.solidVolume + (airtight ? CAR.cabinVolume : 0)) * w.g;
  const weight = s.mass * w.g;
  const netWeight = weight - buoyancy;
  const airspeed = v + s.headwind / 3.6;
  const pressure = 0.5 * rho * airspeed * Math.abs(airspeed) * shelter(s); // negative when it comes from behind
  const downforce = EVERYDAY.wing[s.wing].lift * Math.max(0, pressure);
  const normal = Math.max(0, netWeight * Math.cos(angle) + downforce);
  const { mu, crr: extra, aquaplaning } = groundAt(v, s);
  const crr = 0.01 * (32 / s.tirePsi) ** 0.45 + extra;
  const viscous = CAR.viscousLength * w.viscosity * airspeed;
  const drag = pressure * dragArea(s) + viscous;
  const rolling = crr * normal;
  const slope = normal > 0 ? netWeight * Math.sin(angle) : 0;
  return {
    drag, viscous, rolling, slope, total: drag + rolling + slope,
    rho, airspeed, dragArea: dragArea(s), shelter: shelter(s), crr, mu, aquaplaning,
    normal, weight, buoyancy, netWeight, downforce, angle,
    grip: mu * normal * (s.allWheel ? 1 : CAR.frontShare), // most the driven wheels can push
    brakeGrip: mu * normal, // all four wheels brake
    door: w.liquid ? rho * w.g * s.depth * CAR.door : 0, // how hard the liquid pushes on a door
    inertia: CAR.rotating * s.mass + rho * ((w.liquid && !airtight ? CAR.cabinVolume : 0) + CAR.draggedVolume),
  };
}

/** Highest steady speed (km/h) and the force against the car there, or null if it cannot move. */
export function topSpeed(s) {
  const { max } = WORLDS[s.world];
  let top = null;
  for (let kmh = 0; kmh <= max; kmh += max / 800) {
    const f = forces(kmh / 3.6, s);
    if (f.normal > 0 && f.total <= Math.min(maxPush(kmh / 3.6, s), f.grip)) top = { kmh, force: f.total };
  }
  return top;
}

/* ---------- the pedal and the gears ---------- */
/**
 * What the car remembers from one instant to the next: gear, seconds left of a shift, turbo pressure (0 to 1) and seconds with the foot off.
 * `ratio`: of a CVT, the one found the last time someone looked at the fuel too. Finding the best one at every step would be slow.
 */
export const atRest = () => ({ gear: 0, gap: 0, boost: 0, lifted: 0, ratio: null });

/** Revs that ask for the next gear: a light foot shifts early, a heavy one near the redline. Rule of a measured 6-speed automatic. */
export const shiftUpAt = (pedal, { redline }) => 1700 + (redline - 1800) * clamp((pedal - 25) / 70, 0, 1);

/** The gear for this pedal and this speed. It only shifts up when the next gear can take it, or it would have to shift right back. */
function nextGear({ v, pedal, braking, gear }, s, hood) {
  const { engine, box, ratios } = hood, top = ratios.length - 1, pressing = pedal > 0 && !braking;
  if (s.gear) return Math.min(s.gear - 1, top);
  const { total, inertia } = forces(v, s), up = shiftUpAt(pedal, engine);
  const after = v - (Math.max(0, total) / inertia) * box.gap; // the car slows down while nothing pushes it
  const holds = (g) => {
    const rpm = turning(after, ratios[g]);
    return rpm >= 1.05 * SLOWEST && turning(after, ratios[g - 1]) >= 0.88 * up &&
      (pedal / 100) * pushOf({ ratio: ratios[g], rpm }, mostTorque(rpm, hood), hood) > 1.1 * total; // 10% of push in hand
  };
  let g = Math.min(gear, top);
  while (pressing && g < top && turning(v, ratios[g]) > up && holds(g + 1)) g++;
  while (g > 0 && (turning(v, ratios[g]) < SLOWEST || (pressing && turning(v, ratios[g - 1]) < 0.85 * up))) g--;
  return g;
}

/** Changes gear and moves the turbo and the foot `dt` seconds ahead. The speed belongs to whoever calls. */
export function shiftGears(drive, s, dt) {
  const hood = underHood(s), { engine, box, fuel, day, ratios, range } = hood, { v, pedal, braking } = drive;
  const pressing = pedal > 0 && !braking;
  drive.lifted = pressing ? 0 : drive.lifted + dt;
  drive.gap = Math.max(0, drive.gap - dt);
  if (ratios && !drive.gap) {
    const gear = nextGear(drive, s, hood);
    if (gear !== drive.gear && pressing && v > 1) drive.gap = box.gap;
    drive.gear = gear;
  }
  if (!engine.turbo) return;
  const turns = ratios ? turning(v, ratios[Math.min(drive.gear, ratios.length - 1)]) : Math.min(hood.powerRpm, turning(v, range[0]));
  const rpm = clamp(turns, SLOWEST, engine.redline);
  const whole = fullTorque(engine, rpm, { fuel, day }), alone = fullTorque(engine, rpm, { fuel, day, boost: 0 });
  const wanted = pressing && !drive.gap ? ((pedal / 100) * whole - alone) / (whole - alone || 1) : 0; // a light foot needs no turbo
  drive.boost = spool(engine, drive.boost, clamp(wanted, 0, 1), rpm, dt);
}

/** The pedal asks for a share of the most the car can push in this gear or, with a CVT, at this speed. `waiting`: for the turbo. */
function underFoot({ v, gear = 0, boost = 1, ratio: last }, share, s, hood, withFuel) {
  const { engine, box, fuel, day, extra, ratios, range } = hood;
  let way, limit = 0;
  if (range) {
    const slowest = Math.max(SLOWEST, turning(v, range[1])), fastest = Math.max(slowest, turning(v, range[0]));
    limit = maxPush(v, s);
    const quick = clamp(last ? Math.min(turning(v, last), engine.redline) : hood.powerRpm, slowest, fastest);
    if (share && limit) way = withFuel ? bestGear(v, share * limit, s) : cvtAt(v, quick, range);
    way ||= cvtAt(v, slowest, range);
  } else {
    const g = Math.min(gear, ratios.length - 1), turns = turning(v, ratios[g]), rpm = g ? turns : Math.max(turns, SLOWEST);
    way = { gear: g, ratio: ratios[g], rpm };
    if (rpm >= SLOWEST && rpm <= engine.redline * 1.01) limit = pushOf(way, mostTorque(rpm, hood), hood);
  }
  const { ratio, rpm } = way, asked = share && limit ? torqueFor(box, ratio, rpm, share * limit, WHEEL) : 0;
  const ready = engine.turbo && asked ? Math.max(0, fullTorque(engine, rpm, { fuel, day, boost }) - extra / (rpm * RPM)) : asked;
  return { gear: way.gear, ratio, rpm, limit, torque: Math.min(asked, ready), waiting: ready < 0.9 * asked };
}

/** Torque (N·m) that holds the car back with the foot off: the engine turned by the wheels, what hangs on it and the gearbox. */
export const heldBack = (rpm, { engine, box, day, extra }) =>
  engineBrake(engine, Math.min(rpm, engine.redline), { day }) + extra / (rpm * RPM) + gearboxDrag(box, rpm);

/** Extra fuel while the speed goes up. */
export const richer = (accel) => (accel > 0.15 ? SPEEDING_UP : 1);

/** Revs below which the injectors open again, so that the engine doesn't stall. */
const wakesAt = ({ box }) => (box.gap ? FUEL_CUT.manual : FUEL_CUT.automatic);

/** Rolling for free: revs in the longest gear that keeps the injectors closed, or null when the car is too slow for that. */
function freeRevs(v, s, hood) {
  const { ratios, range, engine } = hood, wake = wakesAt(hood);
  const turns = range
    ? [Math.max(wake, turning(v, range[1]))].filter((rpm) => rpm <= turning(v, range[0]))
    : ratios.filter((_, gear) => !s.gear || gear === Math.min(s.gear, ratios.length) - 1).map((ratio) => turning(v, ratio));
  const fine = turns.filter((rpm) => rpm >= wake && rpm <= engine.redline);
  return fine.length ? Math.min(...fine) : null;
}

/* ---------- one instant of driving ---------- */
/** Holding a speed: the engine gives exactly what the forces ask for, if it can. */
function holdSpeed(v, s, f, hood, withFuel) {
  const limit = maxPush(v, s), now = { limit, asked: f.total };
  if (f.normal <= 0) return { ...now, possible: false, accel: -f.total / f.inertia, state: 'floating' };
  if (f.total <= 0) {
    const rpm = v > 2 ? freeRevs(v, s, hood) : null;
    return { ...now, brake: -f.total, state: v < 0.3 ? 'stopped' : 'free', rpm, fuelCut: rpm !== null };
  }
  if (f.total <= Math.min(limit, f.grip))
    return { ...now, push: f.total, state: v < 0.3 ? 'ready' : 'steady', engine: withFuel && v >= 0.3 ? bestGear(v, f.total, s) : null };
  const push = Math.min(limit, f.grip), { ratios } = hood;
  const tooSlow = s.gear && ratios && turning(v, ratios[Math.min(s.gear, ratios.length) - 1]) < SLOWEST;
  const state = limit ? (f.grip < limit ? 'gripLimit' : 'powerLimit') : tooSlow ? 'stall' : 'overrev';
  return { ...now, possible: false, push, accel: (push - f.total) / f.inertia, state };
}

/** Pressing the pedal, lifting off or braking: the forces decide what happens to the speed. */
function pressPedal(drive, s, f, hood, withFuel) {
  const { v, pedal, braking, gap = 0, lifted = Infinity } = drive, { engine, box, range } = hood;
  const pressing = pedal > 0 && !braking, way = underFoot(drive, pressing ? pedal / 100 : 0, s, hood, withFuel), { ratio, limit } = way;
  const turns = turning(v, ratio), inGear = gap <= 0 && turns >= SLOWEST * 0.999 && turns <= engine.redline * 1.01; // clutch closed
  const varies = range && ratio < range[0] * 0.999 && ratio > range[1] * 1.001; // a CVT keeps the revs while the speed changes
  const spin = inGear && !varies ? spinningMass(engine, ratio, WHEEL) : 0;
  let force = 0; // at the wheels, before the engine keeps what it needs to spin itself faster
  if (pressing && gap <= 0) force = pushOf(way, way.torque, hood);
  else if (!pressing && !braking && inGear && f.normal > 0) force = -Math.min((heldBack(turns, hood) * ratio) / WHEEL, f.grip);
  let push = force && f.total + ((force - f.total) * f.inertia) / (f.inertia + spin);
  const slipping = push > f.grip;
  push = Math.min(push, f.grip);
  const brake = braking ? f.brakeGrip : 0;
  let accel = (push - f.total - brake) / f.inertia, state;
  if (v <= 0.02 && push <= f.total + brake) {
    accel = 0;
    state = f.normal <= 0 ? 'floatingStill' : pedal ? 'stuck' : 'parked';
  } else if (f.normal <= 0) state = 'drifting';
  else if (braking) state = 'braking';
  else if (gap > 0) state = 'shifting';
  else if (slipping) state = 'wheelspin';
  else if (pressing && !limit) state = 'wrongGear';
  else if (pressing && accel > 0 && turning(v, range ? range[1] : ratio) >= engine.redline * 0.999) { // the limiter
    [push, accel, state] = [f.total, 0, 'overrev'];
  } else if (Math.abs(accel) < 0.025) state = 'terminal';
  else state = way.waiting ? 'spooling' : accel > 0 ? 'accelerating' : 'slowing';
  const now = { limit, asked: Math.max(0, force), push, brake, accel, slipping, spin: force && !slipping ? spin : 0, state };
  if (!withFuel) return now;
  if (pressing && gap <= 0 && limit) {
    const run = runAt(way.rpm, torqueFor(box, ratio, way.rpm, push + now.spin * accel, WHEEL), hood), more = richer(accel);
    return { ...now, engine: { gear: way.gear, ratio, ...run, fuel: run.fuel * more, efficiency: run.efficiency / more } };
  }
  if (gap > 0) return { ...now, rpm: Math.max(turns, engine.idle) };
  return inGear ? { ...now, rpm: turns, fuelCut: lifted >= FUEL_CUT.after && turns > wakesAt(hood) } : now;
}

/**
 * What happens right now. `drive` = { mode: 'hold' | 'pedal', v, pedal (0 to 100), braking, ...atRest() }.
 * `state` names the situation; text.js turns it into a sentence. Without `fuel` it only works out the movement, which is faster.
 */
export function evaluate(drive, s, { fuel = true } = {}) {
  const f = forces(drive.v, s), hood = underHood(s);
  const now = {
    f, limit: 0, push: 0, brake: 0, accel: 0, asked: 0, spin: 0, possible: true, slipping: false, state: '',
    engine: null, rpm: null, load: 0, fuel: 0, fuelCut: false, // engine: null when it isn't pushing
    enginesNeeded: (f.total * drive.v) / hood.power,
    ...(drive.mode === 'hold' ? holdSpeed(drive.v, s, f, hood, fuel) : pressPedal(drive, s, f, hood, fuel)),
  };
  if (!fuel || !now.possible || now.fuelCut) return now;
  const { rpm, load, fuel: burning } = now.engine || runAt(hood.engine.idle, 0, hood); // with nothing to push, it idles
  return Object.assign(now, { rpm: now.rpm ?? rpm, load, fuel: burning });
}

/** Kilometers per liter at a steady speed, or null when the car cannot hold it. */
export function economy(kmh, s) {
  const v = kmh / 3.6;
  const now = evaluate({ mode: 'hold', v, pedal: 0, braking: false }, s);
  return now.possible && now.engine ? (v * underHood(s).joules) / now.fuel / 1000 : null;
}

/** Settings that only exist in some worlds, with some engines or with some gearboxes. */
const exists = {
  ground: (s) => s.world === 'road', truck: (s) => s.world === 'road', altitude: (s) => s.world === 'road',
  sealed: (s) => WORLDS[s.world].liquid, fuel: (s) => !ENGINES[s.engine].diesel, gear: (s) => !GEARBOXES[s.gearbox].range,
};

/** Settings that differ from the standard car and matter to this one. */
export const changed = (s) => Object.keys(DEFAULTS).filter((key) =>
  s[key] !== DEFAULTS[key] && !['world', 'depth'].includes(key) && (!exists[key] || exists[key](s)));

/**
 * What each change from the standard car does to the fuel burned per kilometer at this speed.
 * Returns liters per 100 km for this car and for the standard one, and the share each change adds:
 * 0.05 means 5% more fuel than the same car without it. null means the car only gets there with it.
 */
export function effects(kmh, s) {
  const liters = (car) => {
    const e = economy(kmh, car);
    return e && 100 / e;
  };
  const now = liters(s);
  return {
    now,
    standard: liters({ ...DEFAULTS, world: s.world }),
    changes: changed(s).map((key) => {
      const without = liters({ ...s, [key]: DEFAULTS[key] });
      return { key, share: now && without ? now / without - 1 : null };
    }),
  };
}

/** Seconds from 0 to `kmh` with the pedal down, or null if it never gets there. */
export function sprint(kmh, s, pedal = 100, dt = 0.005) {
  const drive = { mode: 'pedal', v: 0, pedal, braking: false, ...atRest() };
  let before = 0;
  for (let t = 0, check = 5; t < 600; t += dt) {
    if (drive.v * 3.6 >= kmh) return t;
    if (t > check) {
      if (drive.v - before < 0.02) return null; // no longer getting faster
      [before, check] = [drive.v, check + 5];
    }
    shiftGears(drive, s, dt);
    drive.v = Math.max(0, drive.v + evaluate(drive, s, { fuel: false }).accel * dt);
  }
  return null;
}
