// The six worlds. Physical constants come first; the rest are the colors that paint the scene and the page.
// rho: fluid density (kg/m³) · viscosity (Pa·s) · g: gravity (m/s²) · mu: tire friction · max: slider limit (km/h)
// Venus and Mars: NASA planetary fact sheets. Honey at about 22 °C: Anton Paar viscosity tables.
export const WORLDS = {
  road: {
    place: 'on the road', fluid: 'Air', rho: 1.2, viscosity: 0, g: 9.81, mu: 0.9, max: 200, cruise: 100,
    streaks: 24, streak: 'rgba(255,255,255,.9)', streakWidth: 2,
    sky: ['#6db7e8', '#d5ecf8'], far: '#a5ccd6', near: '#86b56c', ground: '#70767c', lane: '#454a50', dash: '#f4f4f4',
    title: '#0d2638', band: ['#e4f1fa', '#18242d'],
    night: {
      sky: ['#0c1c2a', '#2b4c63'], far: '#1f3a49', near: '#27452f', ground: '#33383d', lane: '#1f2226', dash: '#c9ccd0',
      title: '#fff', streak: 'rgba(170,205,230,.55)',
    },
  },
  water: {
    place: 'underwater', fluid: 'Water', liquid: true, rho: 1000, viscosity: 0.001, g: 9.81, mu: 0.6, max: 40, cruise: 10,
    streaks: 28, streak: 'rgba(255,255,255,.5)', streakWidth: 2,
    sky: ['#3aa0cf', '#0e527b'], far: '#17658f', near: '#115074', ground: '#c2ad74', lane: '#9f8b59', dash: '#e8dcb2',
    title: '#fff', band: ['#dcedf5', '#12252f'],
  },
  honey: {
    place: 'in honey', fluid: 'Honey', liquid: true, rho: 1420, viscosity: 10, g: 9.81, mu: 0.6, max: 40, cruise: 5,
    streaks: 16, streak: 'rgba(255,241,196,.8)', streakWidth: 5,
    sky: ['#f8c552', '#dc8d12'], far: '#cd8111', near: '#b56c0b', ground: '#6b3f08', lane: '#8a540f', dash: '#f3cd74',
    title: '#3a2103', band: ['#fdf0d3', '#2b210f'],
  },
  moon: {
    place: 'on the Moon', fluid: 'Air', rho: 0, viscosity: 0, g: 1.62, mu: 0.9, max: 220, cruise: 100,
    streaks: 0, streak: '#fff', streakWidth: 1,
    sky: ['#07080b', '#1b1e25'], far: '#3c4048', near: '#5a5e66', ground: '#a3a5a8', lane: '#85878b', dash: '#e6e6e6',
    title: '#fff', band: ['#ececee', '#1f2125'],
  },
  mars: {
    place: 'on Mars', fluid: 'Air', rho: 0.016, viscosity: 0, g: 3.73, mu: 0.9, max: 220, cruise: 100,
    streaks: 6, streak: 'rgba(110,50,22,.4)', streakWidth: 1.5,
    sky: ['#c98a5e', '#f2d3ae'], far: '#cb8559', near: '#b05c33', ground: '#8f4322', lane: '#733319', dash: '#e3b08a',
    title: '#3b1608', band: ['#f9e8dc', '#2b1d16'],
  },
  venus: {
    place: 'on Venus', fluid: 'Air', rho: 65, viscosity: 0, g: 8.87, mu: 0.9, max: 80, cruise: 40,
    streaks: 26, streak: 'rgba(90,55,12,.45)', streakWidth: 2.5,
    sky: ['#bb7c22', '#f2cb6c'], far: '#b98326', near: '#94641c', ground: '#5c3d18', lane: '#46300f', dash: '#d7ab57',
    title: '#2d1c05', band: ['#f8ecd0', '#292010'],
  },
};

// How the road world changes with what covers the ground. At night these colors are darkened (see landscape.js).
export const SURFACES = {
  rain: {
    place: 'in heavy rain', sky: ['#7892a5', '#c6d3db'], far: '#8ea6b0', near: '#6a8f5f', ground: '#5b6268', lane: '#30353a', dash: '#e3e7ea',
    streak: 'rgba(255,255,255,.5)',
  },
  gravel: { place: 'on gravel', near: '#93ad6b', ground: '#a4937a', lane: '#8d7d66', dash: 'transparent' },
  snow: {
    place: 'on snow', sky: ['#93b4cb', '#e6eff5'], far: '#c3d5df', near: '#eaf1f5', ground: '#f2f6f9', lane: '#dbe5eb', dash: 'transparent',
    streak: 'rgba(96,132,158,.45)',
  },
  ice: {
    place: 'on ice', sky: ['#7fb4da', '#dff0f9'], far: '#b5d1de', near: '#dfecf2', ground: '#cfe4ee', lane: '#9fc9dd', dash: 'rgba(255,255,255,.75)',
    streak: 'rgba(70,118,150,.4)',
  },
  sand: { place: 'in the sand', sky: ['#4fa8e6', '#dcf0fa'], far: '#e6ca96', near: '#dab272', ground: '#e8cc95', lane: '#d8b676', dash: 'transparent' },
};
