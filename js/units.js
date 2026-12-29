// Metric or US units. The physics always runs in metric; only what people read changes.
import { num } from './num.js';

const KEY = 'drive-any-world-units';
const MILE = 1.609344, FOOT = 0.3048, POUND = 0.45359237, GALLON = 3.785412, OUNCE = 29.57353; // km, m, kg, L, mL

let us = load();
export const isUS = () => us;

function load() {
  try {
    return localStorage.getItem(KEY) === 'us';
  } catch {
    return false; // blocked storage: start in metric
  }
}
export function useUS(on) {
  us = on;
  try {
    localStorage.setItem(KEY, on ? 'us' : 'metric');
  } catch {}
}

/** A speed as a plain number in the chosen unit, for axes. */
export const speedValue = (kmh) => (us ? kmh / MILE : kmh);
export const speedUnit = () => (us ? 'mph' : 'km/h');
export const speed = (kmh, digits = 0) => `${num(speedValue(kmh), digits)} ${speedUnit()}`;
export const economy = (kmPerL, digits = 1) => (us ? `${num((kmPerL * GALLON) / MILE, digits)} mpg` : `${num(kmPerL, digits)} km/L`);
/** From liters per 100 km. */
export const consumption = (liters, digits = 1) =>
  us ? `${num((liters * MILE) / GALLON, digits && 2)} gal/100 mi` : `${num(liters, digits)} L/100 km`;
export const distance = (m) => (us ? `${num(m / FOOT)} ft` : `${num(m)} m`);
export const mass = (kg) => (us ? `${num(kg / POUND)} lb` : `${num(kg)} kg`);
export const torque = (newtonMeters) => (us ? `${num(newtonMeters / 1.355818)} lb-ft` : `${num(newtonMeters)} Nm`);
/** The unit fuel is sold in. */
export const fuelUnit = () => (us ? 'gallon' : 'liter');
export const volume = (mL) => (us ? `${num(mL / OUNCE, 1)} fl oz` : `${num(mL)} mL`);
export const perHour = (liters) => (us ? `${num(liters / GALLON, 2)} gallons per hour` : `${num(liters, 1)} L per hour`);
