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
};

export const ENGINE = {
  displacement: 1.6e-3, // m³
  torque: 140, // N·m
  minRpm: 1200, maxRpm: 6000, idleRpm: 800,
  maxPressure: 11e5, // Pa, highest mean effective pressure
  indicated: 0.36, // share of the fuel's heat that becomes work inside the cylinders
  accessories: 500, // W
  maxPower: 70400, // W
};

export const FUEL = { energy: 31e6 }; // J per liter, Brazilian gasoline blend

/** Drag area, Cd × frontal area (m²), of each body shape. */
export const DRAG_AREA = { teardrop: 0.3, hatch: 0.66, suv: 1.25 };

export const DEFAULTS = {
  world: 'road', shape: 'hatch', mass: 1300, slope: 0, headwind: 0, tirePsi: 32, allWheel: false, sealed: false, gear: 0,
};

const RPM = Math.PI / 30; // rpm to rad/s

/* ---------- engine and gearbox ---------- */
export const rpmAt = (v, gear) => (v / CAR.wheelRadius) * CAR.gears[gear] / RPM;
export const speedAt = (rpm, gear) => (rpm * RPM * CAR.wheelRadius) / CAR.gears[gear];
export const torqueAt = (rpm) => ENGINE.torque * (rpm < 4500 ? 1 : 1 - (0.2 * (rpm - 4500)) / 1500);

/** Power the engine spends on itself: friction plus pumping air past the throttle (W). */
export function engineLosses(rpm, load) {
  const k = rpm / 1000;
  const flow = (ENGINE.displacement * rpm) / 120; // m³ swept per second, four-stroke
  return ((0.97 + 0.15 * k + 0.05 * k ** 2) * 1e5 + 0.6e5 * (1 - Math.min(load, 1))) * flow;
}

/** Willans line: fuel power needed to deliver `power` at the crankshaft (W). */
export function burn(power, rpm) {
  const flow = (ENGINE.displacement * rpm) / 120;
  const load = Math.min((power + ENGINE.accessories) / flow / ENGINE.maxPressure, 1.2);
  const efficiency = ENGINE.indicated * (1 - 0.8 * Math.max(0, load - 0.85)); // extra fuel near full load
  const losses = engineLosses(rpm, load) + ENGINE.accessories;
  return { fuel: (power + losses) / efficiency, losses, efficiency };
}

/** Largest push at the wheels in one gear (N). Zero when the revs are out of range. */
export function pushInGear(v, gear) {
  let rpm = rpmAt(v, gear);
  if (rpm > ENGINE.maxRpm) return 0;
  if (rpm < ENGINE.minRpm) {
    if (gear > 0) return 0;
    rpm = ENGINE.minRpm; // slipping clutch when setting off
  }
  return ((torqueAt(rpm) * CAR.gears[gear]) / CAR.wheelRadius) * CAR.driveline;
}

/** Largest push with the chosen gear (1 to 5) or the best one (0 = automatic). */
export const maxPush = (v, s) =>
  s.gear ? pushInGear(v, s.gear - 1) : Math.max(...CAR.gears.map((_, gear) => pushInGear(v, gear)));

/** The gear that delivers `force` with the least fuel, or null when none can. */
export function bestGear(v, force, s) {
  let best = null;
  CAR.gears.forEach((ratio, gear) => {
    if (s.gear && s.gear - 1 !== gear) return;
    const limit = pushInGear(v, gear);
    if (!limit || force > limit * 1.001) return;
    const rpm = Math.max(rpmAt(v, gear), ENGINE.minRpm);
    const power = ((force * CAR.wheelRadius) / (ratio * CAR.driveline)) * rpm * RPM;
    const b = burn(power, rpm);
    if (!best || b.fuel < best.fuel) best = { gear, rpm, power, ...b };
  });
  return best;
}

/* ---------- forces on the car ---------- */
export function forces(v, s) {
  const w = WORLDS[s.world];
  const angle = Math.atan(s.slope / 100);
  const pushedAside = CAR.solidVolume + (w.liquid && s.sealed ? CAR.cabinVolume : 0);
  const buoyancy = w.rho * pushedAside * w.g;
  const weight = s.mass * w.g;
  const netWeight = weight - buoyancy;
  const normal = Math.max(0, netWeight * Math.cos(angle));
  const airspeed = v + s.headwind / 3.6;
  const dragArea = DRAG_AREA[s.shape];
  const quadratic = 0.5 * w.rho * dragArea * airspeed * Math.abs(airspeed);
  const viscous = CAR.viscousLength * w.viscosity * airspeed;
  const crr = 0.01 * (32 / s.tirePsi) ** 0.45;
  const drag = quadratic + viscous;
  const rolling = crr * normal;
  const slope = normal > 0 ? netWeight * Math.sin(angle) : 0;
  const inside = w.liquid && !s.sealed ? CAR.cabinVolume : 0;
  return {
    drag, quadratic, viscous, dragArea, crr, rolling, slope, total: drag + rolling + slope,
    normal, weight, buoyancy, netWeight, angle, airspeed,
    grip: w.mu * normal * (s.allWheel ? 1 : CAR.frontShare), // most the driven wheels can push
    brakeGrip: w.mu * normal, // all four wheels brake
    inertia: CAR.rotating * s.mass + w.rho * (inside + CAR.draggedVolume),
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
    enginesNeeded: (f.total * v) / CAR.driveline / ENGINE.maxPower,
  };
}

/** Kilometers per liter at a steady speed, or null when the car cannot hold it. */
export function economy(kmh, s) {
  const v = kmh / 3.6;
  const now = evaluate({ mode: 'hold', v, pedal: 0, braking: false }, s);
  return now.possible && now.engine ? (v * FUEL.energy) / now.fuel / 1000 : null;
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
