// Pure physics: no page, no drawing. Everything in SI units unless the name says otherwise.
// Run the checks with `npm test`.
import { WORLDS } from './worlds.js';

export const CAR = {
  wheelRadius: 0.3, // m
  gears: [13.9, 7.9, 5.3, 4, 3.2], // total ratio, gearbox × final drive
  driveline: 0.92, // share of engine power that reaches the wheels
  rotating: 1.05, // spinning parts make the car feel 5% heavier
  frontShare: 0.6, // share of the weight on the front wheels
  solidVolume: 0.45, // m³ of water a flooded car pushes aside (estimate)
  cabinVolume: 3.2, // m³ of air a sealed cabin keeps (estimate)
  draggedVolume: 1.5, // m³ of fluid that has to speed up along with the car (estimate)
  viscousLength: 66, // m, order-of-magnitude size of the viscous drag term
  door: 1, // m² of one door (estimate)
};

// Set so that a real 1.6 with a manual gearbox gets its measured economy on the US highway test.
// docs/calibration.md shows the comparison and test/calibration.test.js repeats it.
export const ENGINE = {
  displacement: 1.6e-3, // m³
  torque: 140, // N·m
  minRpm: 1200, maxRpm: 6000, idleRpm: 800,
  maxPressure: 11e5, // Pa, highest mean effective pressure
  indicated: 0.407, // share of the fuel's heat that becomes work inside the cylinders, at its best
  friction: 0.55, // scales the friction and pumping terms in engineLosses()
  accessories: 500, // W
  maxPower: 70400, // W
};

export const FUEL = { energy: 31e6 }; // J per liter, gasoline with 10% ethanol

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
  windows: false, airCon: false, roof: 'none', wing: 'none',
  ground: 'dry', truck: 0, altitude: 0, depth: 5, // truck: gap in meters, 0 = no truck
};

const RPM = Math.PI / 30; // rpm to rad/s

/* ---------- engine and gearbox ---------- */
export const rpmAt = (v, gear) => (v / CAR.wheelRadius) * CAR.gears[gear] / RPM;
export const speedAt = (rpm, gear) => (rpm * RPM * CAR.wheelRadius) / CAR.gears[gear];

/** Air density at an altitude, as a share of the density at sea level (NASA Glenn model, up to 11 km). */
export function thinAir(altitude) {
  const celsius = 15.04 - 0.00649 * altitude;
  const kPa = 101.29 * ((celsius + 273.1) / 288.08) ** 5.256;
  return kPa / (0.2869 * (celsius + 273.1)) / 1.2254;
}
const breath = (s) => (s.world === 'road' ? thinAir(s.altitude) : 1); // thinner air, less oxygen, less torque
const extraLoad = (s) => (s.airCon ? EVERYDAY.airCon : 0);

/** Torque left for the wheels at full throttle (N·m). */
export const torqueAt = (rpm, s = DEFAULTS) =>
  Math.max(0, ENGINE.torque * breath(s) * (rpm < 4500 ? 1 : 1 - (0.2 * (rpm - 4500)) / 1500) - extraLoad(s) / (rpm * RPM));

/** Power the engine spends on itself: friction plus pumping air past the throttle (W). */
export function engineLosses(rpm, load) {
  const k = rpm / 1000;
  const flow = (ENGINE.displacement * rpm) / 120; // m³ swept per second, four-stroke
  return ENGINE.friction * ((0.97 + 0.15 * k + 0.05 * k ** 2) * 1e5 + 0.6e5 * (1 - Math.min(load, 1))) * flow;
}

/** Willans line: fuel power needed to deliver `power` at the crankshaft (W). */
export function burn(power, rpm, s = DEFAULTS) {
  const flow = (ENGINE.displacement * rpm) / 120;
  const accessories = ENGINE.accessories + extraLoad(s);
  const load = Math.min((power + accessories) / flow / (ENGINE.maxPressure * breath(s)), 1.2);
  const idling = 1 - 0.25 * Math.exp(-load / 0.12); // a barely working engine loses more heat to its walls
  const enriched = 1 - 0.8 * Math.max(0, load - 0.85); // extra fuel near full load
  const efficiency = ENGINE.indicated * idling * enriched;
  const losses = engineLosses(rpm, load) + accessories;
  return { fuel: (power + losses) / efficiency, losses, efficiency };
}

/** Largest push at the wheels in one gear (N). Zero when the revs are out of range. */
export function pushInGear(v, gear, s = DEFAULTS) {
  let rpm = rpmAt(v, gear);
  if (rpm > ENGINE.maxRpm) return 0;
  if (rpm < ENGINE.minRpm) {
    if (gear > 0) return 0;
    rpm = ENGINE.minRpm; // slipping clutch when setting off
  }
  return ((torqueAt(rpm, s) * CAR.gears[gear]) / CAR.wheelRadius) * CAR.driveline;
}

/** Largest push with the chosen gear (1 to 5) or the best one (0 = automatic). */
export const maxPush = (v, s) =>
  s.gear ? pushInGear(v, s.gear - 1, s) : Math.max(...CAR.gears.map((_, gear) => pushInGear(v, gear, s)));

/** The gear that delivers `force` with the least fuel, or null when none can. */
export function bestGear(v, force, s) {
  let best = null;
  CAR.gears.forEach((ratio, gear) => {
    if (s.gear && s.gear - 1 !== gear) return;
    const limit = pushInGear(v, gear, s);
    if (!limit || force > limit * 1.001) return;
    const rpm = Math.max(rpmAt(v, gear), ENGINE.minRpm);
    const power = ((force * CAR.wheelRadius) / (ratio * CAR.driveline)) * rpm * RPM;
    const b = burn(power, rpm, s);
    if (!best || b.fuel < best.fuel) best = { gear, rpm, power, ...b };
  });
  return best;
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
  const rho = w.rho * breath(s);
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

/* ---------- one instant of driving ---------- */
/**
 * What happens right now. `drive` = { mode: 'hold' | 'pedal', v, pedal (0 to 100), braking }.
 * `state` names the situation; text.js turns it into a sentence.
 */
export function evaluate(drive, s) {
  const { mode, v, pedal, braking } = drive;
  const f = forces(v, s);
  const limit = maxPush(v, s);
  let push = 0, brake = 0, accel = 0, possible = true, slipping = false, engine = null, state, asked = 0;
  if (mode === 'hold') {
    asked = f.total;
    if (f.normal <= 0) {
      possible = false;
      accel = -f.total / f.inertia;
      state = 'floating';
    } else if (f.total <= 0) {
      brake = -f.total;
      state = v < 0.3 ? 'stopped' : 'free';
    } else if (f.total <= Math.min(limit, f.grip)) {
      push = f.total;
      engine = bestGear(v, push, s);
      state = v < 0.3 ? 'ready' : 'steady';
    } else {
      possible = false;
      push = Math.min(limit, f.grip);
      accel = (push - f.total) / f.inertia;
      if (limit) state = f.grip < limit ? 'gripLimit' : 'powerLimit';
      else state = s.gear && rpmAt(v, s.gear - 1) < ENGINE.minRpm ? 'stall' : 'overrev';
    }
  } else {
    asked = braking ? 0 : (pedal / 100) * limit;
    push = Math.min(asked, f.grip);
    slipping = asked > f.grip && asked > 0;
    if (pedal === 0 && v > 2 && !braking && f.normal > 0) {
      const gear = s.gear ? s.gear - 1 : CAR.gears.reduce((b, _, g) => (rpmAt(v, g) >= ENGINE.minRpm ? g : b), 0);
      const rpm = Math.min(Math.max(rpmAt(v, gear), ENGINE.idleRpm), 6500);
      push = -Math.min(engineLosses(rpm, 0) / v, f.grip); // engine braking
    }
    brake = braking ? f.brakeGrip : 0;
    accel = (push - f.total - brake) / f.inertia;
    if (v <= 0.02 && push <= f.total + brake) {
      accel = 0;
      state = f.normal <= 0 ? 'floatingStill' : pedal ? 'stuck' : 'parked';
    } else if (f.normal <= 0) state = 'drifting';
    else if (braking) state = 'braking';
    else if (slipping) state = 'wheelspin';
    else if (s.gear && !limit) state = 'wrongGear';
    else if (Math.abs(accel) < 0.025) state = 'terminal';
    else state = accel > 0 ? 'accelerating' : 'slowing';
    if (push > 0) engine = bestGear(v, push, s);
  }
  return {
    f, limit, push, brake, accel, possible, slipping, engine, state, asked,
    fuel: engine ? engine.fuel : 0,
    fuelCut: !engine && possible && v > 2,
    enginesNeeded: (f.total * v) / CAR.driveline / (ENGINE.maxPower * breath(s)),
  };
}

/** Kilometers per liter at a steady speed, or null when the car cannot hold it. */
export function economy(kmh, s) {
  const v = kmh / 3.6;
  const now = evaluate({ mode: 'hold', v, pedal: 0, braking: false }, s);
  return now.possible && now.engine ? (v * FUEL.energy) / now.fuel / 1000 : null;
}

/** Settings that only exist in some worlds. */
const roadOnly = ['ground', 'truck', 'altitude'], liquidOnly = ['sealed'];

/**
 * What each change from the standard car does to the fuel burned per kilometer at this speed.
 * Returns liters per 100 km for this car and for the standard one, and the share each change adds:
 * 0.05 means 5% more fuel than the same car without it. null means the car only gets there with it.
 */
export function effects(kmh, s) {
  const world = WORLDS[s.world];
  const liters = (car) => {
    const e = economy(kmh, car);
    return e && 100 / e;
  };
  const now = liters(s);
  const changed = Object.keys(DEFAULTS).filter((key) =>
    s[key] !== DEFAULTS[key] && !['world', 'depth'].includes(key) &&
    !(roadOnly.includes(key) && s.world !== 'road') && !(liquidOnly.includes(key) && !world.liquid));
  return {
    now,
    standard: liters({ ...DEFAULTS, world: s.world }),
    changes: changed.map((key) => {
      const without = liters({ ...s, [key]: DEFAULTS[key] });
      return { key, share: now && without ? now / without - 1 : null };
    }),
  };
}

/** Seconds from 0 to `kmh` with the pedal down, or null if it never gets there. */
export function sprint(kmh, s, pedal = 100) {
  const dt = 0.005;
  let v = 0;
  for (let t = 0; t < 600; t += dt) {
    if (v * 3.6 >= kmh) return t;
    v = Math.max(0, v + evaluate({ mode: 'pedal', v, pedal, braking: false }, s).accel * dt);
  }
  return null;
}
