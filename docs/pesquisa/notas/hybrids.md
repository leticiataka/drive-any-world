# Hybrid powertrains for the car simulator (mild, parallel, power split, series, plug-in)

Final version, 16 December 2026. Tags:

- **M** measured; **P** published by a maker, regulator or model library; **S** simulated by the cited source
- **D** read by us from a chart, with software; **E** our own calculation; **A** our assumption, to be tuned

"Hot city" is the US UDDS cycle with a warm engine, "highway" is HWFET, "US06" is fast and aggressive. Gasoline is 32.05 MJ/L unless stated.

Not repeated here: FASTSim efficiency arrays and EPA coast-down data (`simulators_and_validation.md`), motor and battery losses and the low-speed fade of regenerative braking (`electric.md`).

How sources were read: the PDFs were read directly. The pages from Stellantis, Honda's e:HEV site, Ficha Completa, Toyota, fueleconomy.gov, AFDC and the Argonne 2010 Prius report came through an automatic text summary, so check those figures before quoting them.

**The short answer.** One rule drives every full hybrid: run on electricity below a wheel-power threshold (9.5 to 15.5 kW depending on the car), otherwise start the engine, never run it lightly, and send the surplus to the battery. With published efficiencies this rule reproduced 12 EPA laboratory results of four real hybrids with a 3.8% rms error (E, section 3).

## 1. For each type, what moves the wheels, and how do you explain it?

### Takeaway
The types differ in two things: whether the motor can move the car alone, and whether the engine is tied to the wheels. A mild hybrid cannot drive on electricity. A parallel, a power split and a series hybrid can, for a kilometre or two. A plug-in is a full hybrid with a battery roughly 6 to 20 times larger and a plug.

### Cited Findings
- 12 V mild (P, Nov 2024): one belt-driven machine takes over the jobs of alternator and starter. It stops the engine at standstill, adds torque in acceleration and recovers energy when slowing — [Stellantis, Fiat Pulse and Fastback](https://www.media.stellantis.com/em-en/fiat/press/fiat-launches-bio-hybrid-technology-in-brazil)
- Parallel (P, 2023): engine and motor can each turn the wheels. Losses are lower than in a series hybrid, but engine speed stays tied to the car's speed — [Argonne for NHTSA, p. 73](https://static.nhtsa.gov/nhtsa/downloads/CAFE/2023-NPRM-LD-2b3-2027-2035/Argonne-Databases/Documentation/ANL%20Autonomie%20Model%20Documentation_2023%20NPRM.pdf)
- Power split (M, 2011): a planetary gear joins the engine, generator MG1 and motor MG2, so the engine can keep an efficient speed at any car speed, without a clutch — [Oak Ridge TM-2010/253](https://info.ornl.gov/sites/publications/files/Pub26762.pdf)
- Honda e:HEV (P, read Dec 2026): electric at start and in town. Under more load the engine only turns a generator and the motor turns the wheels. In high-speed cruising a clutch ties the engine to the wheels, like a manual's top gear — [Honda](https://global.honda/en/tech/two_motor_hybrid_system_honda_eHEV/)
- Plug-in (M, 2023): above 17% charge a 2017 Prius Prime runs as an electric car and starts the engine only for strong demand. Near 14% it behaves as a normal hybrid — [Argonne for NHTSA, pp. 68-69](https://static.nhtsa.gov/nhtsa/downloads/CAFE/2023-NPRM-LD-2b3-2027-2035/Argonne-Databases/Documentation/ANL%20Autonomie%20Model%20Documentation_2023%20NPRM.pdf)

### Inferences
What the screen should show (E, from the sources above and the rules in section 3):

| | Stopped | Launch | Steady 60 km/h | Steady 100 km/h | Hill | Braking |
|---|---|---|---|---|---|---|
| Normal car | engine idles | engine | engine | engine | engine | pads only |
| Mild 12 V | engine off | engine | engine | engine | engine | 3 kW to battery, pads do the rest |
| Mild 48 V | engine off | motor helps engine | engine | engine | motor helps briefly | 10 kW to battery |
| Parallel | off | motor, then engine | bursts: engine on about 40% of the time | engine on | engine + motor | up to 25 kW to battery |
| Power split | off | motor, then engine | bursts, about 40% | engine on | engine + motor | same |
| Series + clutch | off | motor only | bursts, about 37% | engine tied to wheels | motor, fed by engine and battery | same |
| Plug-in, charged | off | motor only | motor only | motor only | motor; engine joins if demand is strong | same |

Plain texts in Portuguese, ready to adapt:

- **Híbrido leve:** "Um motorzinho elétrico, do tamanho do alternador, desliga o motor a gasolina no sinal e dá um empurrãozinho na saída. Sozinho ele não move o carro."
- **Paralelo:** "Dois amigos empurram o mesmo carro. No passeio leve, só o elétrico empurra. Na subida, os dois."
- **Toyota (divisor de potência):** "Uma engrenagem especial divide a força da gasolina: uma parte vai direto para as rodas, a outra vira eletricidade. Assim o motor sempre trabalha no ritmo em que gasta menos."
- **Honda e:HEV (série):** "O motor a gasolina vira uma usina: ele gera eletricidade, e quem gira as rodas é o motor elétrico. Só na estrada uma embreagem liga a gasolina direto às rodas."
- **Plug-in:** "É um híbrido com bateria grande e tomada. Carregado, anda como carro elétrico. Descarregado, é um híbrido comum, só que mais pesado."
- **Por que ganha na cidade:** "Motor a gasolina é bom em força média e péssimo em força pequena. O híbrido desliga o motor quando a força é pequena e ainda guarda a energia da freada."
- **A bateria não é combustível grátis:** "Num híbrido sem tomada, toda a energia da bateria veio da gasolina. Ela só muda a hora de usar."

### Gaps
- Nissan e-Power (series, no clutch) was not researched, and no Nissan hybrid is in the Inmetro table of February 2026. Use the series rule without the clutch (A).
- The BYD pages opened give no switching speeds. Treat DM-i as "series + clutch" (A).

## 2. What sizes are the components of real cars?

### Takeaway
Full hybrids carry about 1 to 1.6 kWh and use roughly 10 to 20% of it. Plug-ins sold in Brazil carry 8 to 35 kWh. The engine stays large in all of them; the motor is what changes.

### Cited Findings

| Type | Representative car | Engine | Motor | Battery | Mass | Source |
|---|---|---|---|---|---|---|
| Mild 12 V | Fiat Pulse T200 Hybrid, Nov 2024 | 1.0 turbo, 130 hp | belt, up to 3 kW | lithium 11 Ah + lead-acid 68 Ah, 12 V | not given | [Stellantis](https://www.media.stellantis.com/em-en/fiat/press/fiat-launches-bio-hybrid-technology-in-brazil) (P) |
| Mild 48 V class | Argonne reference, 2023 | any | belt, 10 kW | 0.403 kWh, 7.69 kW | pack 9.4 kg | [Argonne, pp. 111 and 213](https://static.nhtsa.gov/nhtsa/downloads/CAFE/2023-NPRM-LD-2b3-2027-2035/Argonne-Databases/Documentation/ANL%20Autonomie%20Model%20Documentation_2023%20NPRM.pdf) (P) |
| Parallel | Hyundai Elantra Hybrid, EPA 2022 (the list shows the Kia Niro with the same 1.6 and 6-speed layout) | 1.6, 104 hp | not found | not found | 1531 kg test | [EPA list in fastsim 2.1.2](https://pypi.org/project/fastsim/2.1.2/) (P) |
| Power split | Corolla Altis Premium Hybrid 2024 | 1.8, 101 cv on ethanol | 72 cv, 16.6 kgfm | 1.3 kWh | 1450 kg | [Ficha Completa](https://www.fichacompleta.com.br/carros/comparativo/civic-hybrid-2-0-2025-vs-corolla-altis-premium-hybrid-1-8-2024) (P, third party) |
| Series + clutch | Honda Civic Hybrid 2025 | 2.0, 143 cv | 184 cv, 32.1 kgfm | 1.05 kWh | 1449 kg | same page (P, third party) |
| Plug-in | BYD King GS / GL 2026 | 1.5; power not in the sheet | 235 / 209 cv combined | 18.3 / 8.3 kWh | 1620 / 1515 kg | [BYD Brasil, Jul 2026](https://www.byd.com/material/__CN/byd-site/br/fichas-tecnicas-2026/update-13-07-2026/07-13-2026---ficha-txiunica/BYD_King_V2.pdf) (P) |
| Plug-in | BYD Song Pro GS / GL 2026 | 1.5 | 235 / 223 cv combined | 18.3 / 12.96 kWh | 1735 / 1675 kg | [BYD Brasil, Jul 2026](https://www.byd.com/material/__CN/byd-site/br/fichas-tecnicas-2026/update-13-07-2026/07-13-2026---ficha-txiunica/BYD_SongPro_V2.pdf) (P) |
| Full and plug-in | Haval H6 HEV / PHEV19 / PHEV35, 2026 | 1.5 turbo, 150 cv | 177 cv front; for PHEV35 the page shows only a 184 cv rear motor | 1.6 / 19 / 35 kWh | 1699 / 1915 / 2070 kg | [Ficha Completa](https://www.fichacompleta.com.br/carros/comparativo/haval-h6-1-5-hev-2026-vs-haval-h6-1-5-phev19-2026-vs-haval-h6-1-5-phev35-2026-vs-haval-h6-gt-1-5-phev-2026) (P, third party) |

- Usable share of the battery (P, 2023): 10% in mild hybrids, 20% in full hybrids, 70% in plug-ins — [Argonne, p. 217](https://static.nhtsa.gov/nhtsa/downloads/CAFE/2023-NPRM-LD-2b3-2027-2035/Argonne-Databases/Documentation/ANL%20Autonomie%20Model%20Documentation_2023%20NPRM.pdf)
- Swing in a 2010 Prius during city and US06 tests: about 10% of charge (estimated by the lab from test data) — [Argonne 2010](https://publications.anl.gov/anlpubs/2010/06/67317.pdf)
- Best-documented power split, 2010 Prius (M/P): engine 73 kW, MG2 60 kW and 207 Nm, MG1 42 kW, battery 201.6 V x 6.5 Ah (1.3 kWh) and 27 kW. Planetary: ring 78 teeth, sun 30; ring to wheels 3.27; MG2 to ring 2.636. Peak efficiency: motor 96%, inverter above 99%, both together 95% — [Oak Ridge TM-2010/253](https://info.ornl.gov/sites/publications/files/Pub26762.pdf)
- Best-documented series + clutch, 2014 Honda Accord (P): engine 105 kW; motor 124 kW, 307 Nm, peak efficiency 96% — [Honda R&D Technical Review, Oct 2013](https://global.honda/en/technical-review/PDF/025-2/025-2_32e.pdf)
- Engine peak efficiency: Prius 1.8 hybrid engine 40% (P, 2016) — [Toyota](https://pressroom.toyota.com/2016-toyota-prius-technology/). Toyota 2.5 non-hybrid Atkinson 39.8% (M, 2019) — [EPA, SAE 2019-01-0249](https://www.epa.gov/sites/default/files/2020-08/documents/sae-2019-01-0249.pdf)

### Inferences
- The 12 V lithium battery holds about 0.13 kWh. Stopping a 1380 kg car from 60 km/h releases 53 Wh, so a mild hybrid can store only a fraction of it, while a 1.3 kWh battery stores it easily (E).
- Power-split geometry, if you want to animate it (E): the ring gets 72.2% of the engine torque and MG1 27.8%; `w_engine = 0.278·w_MG1 + 0.722·w_ring`.

### Gaps
- No Brazilian 48 V car with confirmed sizes was found. Inmetro lists the Chery Tiggo "PRO HA" only as "hybrid"; that it is a 48 V belt system is our reading, not confirmed.
- The King's engine and motor powers are not in BYD's own sheet.

## 3. Which control rules fit in a few lines?

### Takeaway
Use a wheel-power threshold, a minimum engine power and a gentle pull of the battery back to its target. The threshold matters little: between 5 and 13 kW consumption changes by about 5%. Braking recovery matters a lot: without it the car does about a third fewer km/L in the city.

### Cited Findings
When the engine starts, with the battery at its "hybrid" level:

| Car | Type | Engine starts above (wheel power) | Source |
|---|---|---|---|
| Prius Prime 2017 | power split | 13 kW median (middle half 12 to 15); 15 to 20 kW below 20 km/h | M, D, Fig. 90 of [Argonne 2023](https://static.nhtsa.gov/nhtsa/downloads/CAFE/2023-NPRM-LD-2b3-2027-2035/Argonne-Databases/Documentation/ANL%20Autonomie%20Model%20Documentation_2023%20NPRM.pdf) |
| Honda Accord 2014 | series + clutch | 15.5 kW up to 30 km/h, 17 at 50 to 70, 22 near 100 km/h | D, E, Fig. 8 of [Honda 2013](https://global.honda/en/technical-review/PDF/025-2/025-2_32e.pdf); see note |
| VW Jetta Hybrid 2013 | parallel | 9.5 kW median (middle half 7 to 12) | M, D, Fig. 95 of [Argonne 2023](https://static.nhtsa.gov/nhtsa/downloads/CAFE/2023-NPRM-LD-2b3-2027-2035/Argonne-Databases/Documentation/ANL%20Autonomie%20Model%20Documentation_2023%20NPRM.pdf); tyre radius 0.316 m assumed |
| Optimal control, small SUV | parallel | `5.0 + 0.095 x (plug Wh per km)`: 5 kW with no plug energy, 23 kW at 195 Wh/km | S, D, 2008, slide 7 of [Argonne](https://webarchive.library.unt.edu/eot2008/20090507001321/http://www.transportation.anl.gov/pdfs/HV/552.pdf) |
| Prius 1998 | power split | about 6 kW | estimate by [Argonne 1999](https://www.osti.gov/servlets/purl/11903) |

Note: Honda's axes have no numbers. We scaled power with the published 124 kW motor less 4% gear loss; the chart's proportions agree with the motor data within 0.3%. The speeds assume 20 km/h per tick.

- Engine power once running, Prius Prime: about 110 Nm from 1,400 to 2,500 rpm (16 to 30 kW), 94 Nm at 1,270 rpm (12.5 kW), 121 Nm at 4,250 rpm (54 kW) (M, D, Fig. 92, same Argonne 2023 report).
- Honda: between the electric line and a constant 26 kW at the wheels the engine also charges the battery; above 26 kW the battery helps (D, E, same Honda paper).
- Battery correction, Prius Prime: charges at 9 to 10 kW below 13.5% charge, zero near 14.3%, discharges about 4 kW at 15.3% of an 8.8 kWh pack, so within about 0.1 kWh (M, D, Fig. 91, same Argonne 2023 report).
- Bursts: at medium speed Honda runs the engine, charges, then stops it. Fuel economy rises by up to about 50% at very low power and not at all at high power (P, Honda 2013).
- Clutch: up to 12% better than the generator-motor path in gentle fast driving, worse at high load (P, Honda 2013).
- Mild hybrids: the engine stops as soon as the car stops. With 12 V it restarts when the brake is released; with a stronger belt motor the motor launches the car and gives limited help (P, Argonne 2023, p. 67).
- Motor braking: a 2010 Prius recovered at most about 25 kW (M) — [Argonne 2010](https://publications.anl.gov/anlpubs/2010/06/67317.pdf)

### Inferences
Parameters for the simulator. All full hybrids use a 1380 kg body (project car plus 80 kg, A).

| | Mild 12 V | Mild 48 V | Parallel | Power split | Series + clutch | Plug-in, charged |
|---|---|---|---|---|---|---|
| Engine starts above | always on when moving | always on when moving | 9.5 kW | 13 kW | 15.5 kW | only above motor or battery limit |
| Engine stops | at standstill | at standstill, or braking below 20 km/h (A) | below 6 kW, after 4 s (A) | same | same | same |
| Minimum engine power | – | – | 12 kW | 12 kW | 15 kW | as its type |
| Engine to wheels | gearbox 0.92 | 0.92 | 0.94 (A) | 0.93 (A) | 0.83 by generator and motor; 0.96 with clutch, above 75 km/h and below 30 kW (A) | as its type |
| Battery power limit | 3 kW | 10 kW | 25 kW | 25 kW | 25 kW | 60 kW (A) |
| Working window | ±7 Wh (A, not enforced in our check) | ±20 Wh (same) | about -120 to +40 Wh | same | same | 70% of capacity, then as hybrid |

What the player sees with these values (E):

| | Parallel 9.5 kW | Split 13 kW | Series 15.5 kW |
|---|---|---|---|
| Acceleration that wakes the engine at 20 / 40 / 60 km/h | 1.1 / 0.5 / 0.2 m/s² | 1.6 / 0.7 / 0.4 | 1.9 / 0.9 / 0.5 |
| Slope that wakes it at 60 km/h | 2.4% | 3.9% | 5.1% |
| Steady speed that wakes it | 90 km/h | 103 km/h | 110 km/h |

- Braking by the motor alone, air and tyre drag included (E): full hybrid 2.8 / 1.8 / 1.5 / 1.1 m/s² at 30 / 50 / 60 / 100 km/h; 48 V 1.1 / 0.7 / 0.7 / 0.6; 12 V about 0.3 to 0.4. Cap it at 2 m/s² (A). Harder braking is wasted in the pads.
- Rev counter (E, fit to Fig. 92): `rpm = max(1250, 87·Pe)` up to 30 kW, about `80·Pe` above 40 kW. Engine speed follows power, not car speed. With the Honda clutch closed, use a fixed top gear instead.

**Code, tested (E).** It reuses the motor and battery of the electric mode and adds an engine and a rule. `Pw` is wheel power in kW (negative when braking), `v` in m/s, `s.E` battery energy above target in Wh, `s.mL` fuel.

```js
const FRAC=[0,.005,.015,.04,.06,.10,.14,.20,.40,.60,.80,1];
const ATK =[.08,.10,.26,.33,.355,.37,.38,.38,.35,.34,.33,.32]; // FASTSim 2.1.2, 2016 Prius
const lim=(x,a,b)=>Math.min(Math.max(x,a),b);
const interp=(x,X,Y)=>{let i=1;while(i<X.length-1&&x>X[i])i++;
  return Y[i-1]+(Y[i]-Y[i-1])*lim((x-X[i-1])/(X[i]-X[i-1]),0,1);};
const fade=v=>.98/(1+500*Math.exp(-.99*(v*2.237+1)));          // same as electric.md
const TYPES={
  parallel:{Pon:9.5, Pmin:12,Pmax:71, path:()=>.94},
  split:   {Pon:13,  Pmin:12,Pmax:71, path:()=>.93},
  series:  {Pon:15.5,Pmin:15,Pmax:105,path:(v,P)=>v>75/3.6&&P<30?.96:.83}};
const EM=.90,EG=.90,EB=.97,GEAR=.97,AUX=.35,PBAT=25,MJL=32.05; // motor, generator, battery, gear; kW; MJ/L
function hybridStep(s,h,Pw,v,dt){            // s={E:0,on:false,t:0,mL:0}
  const want=Math.max(0,Pw); let Pe=0,Pb;    // Pe engine; Pb battery, + = discharging
  if(!s.on&&(want>h.Pon+.04*s.E||s.E<-120||want>PBAT*EM*GEAR)){s.on=true;s.t=0;}
  else if(s.on&&s.t>=4&&want<6+.04*s.E&&s.E>-60)s.on=false;
  s.t+=dt;
  if(Pw<0)Pb=AUX-Math.min(-Pw*.9*fade(v)*GEAR*EM,PBAT);        // motor brakes, pads do the rest
  else if(!s.on)Pb=want/(EM*GEAR)+AUX;                          // electric
  else{const p=h.path(v,want),c=lim(-.10*s.E,-7.5,8);           // c: kW to charge (+) or to spare (-)
    Pe=lim(want/p+AUX/EG+(c>0?c/EG:c*EM*GEAR/p),h.Pmin,h.Pmax);
    const extra=Pe-AUX/EG-want/p;
    Pb=extra>0?-Math.min(extra*EG,PBAT):-extra*p/(EM*GEAR);}
  s.E-=(Pb>0?Pb/EB:Pb*EB)*dt/3.6;
  s.mL+=Pe>0?Pe*dt/interp(Pe/h.Pmax,FRAC,ATK)/MJL:0;
  return{Pe,Pb,on:s.on};}
const corrected=(s,E0)=>s.mL-(s.E-E0)*3.6/(.38*EG*EB)/MJL;      // section 5
```

Mild hybrid: keep the project's engine and gearbox and change three things (E, checked in section 4):

```
engine off when v < 0.1 m/s                      (48 V: also when braking below 20 km/h)
braking:  E += (min(-Pw*0.92*fade(v), Pm)*0.80 - aux)*dt/3.6      Pm = 3 kW (12 V) or 10 kW (48 V)
driving:  if E > 0 the battery feeds the electrics (engine load falls by aux/0.75);
          48 V only, when engine demand > 8 kW: subtract min(Pm, demand/2)*0.80 from the engine
```

Plug-in: run `electric.md` while charge is above the reserve (17% in the Prius Prime), then switch to `hybridStep` with the target at the reserve. In electric mode start the engine only if demand passes the motor or battery limit.

**Check of the rule against EPA laboratory results, model year 2022 (E).** No parameter was fitted. We compared two published FASTSim engine curves and kept the better one (the 2016 Prius curve, peak 38%); the other values were set beforehand.

| Model error in km/L | Hot city | Highway | US06 |
|---|---|---|---|
| Corolla Hybrid (split) | 0% | -1% | +1% |
| Prius (split) | -6% | +2% | +2% |
| Accord Hybrid (series + clutch) | 0% | -2% | -6% |
| Elantra Hybrid (parallel) | +7% | -3% | -6% |

- Mean -0.9%, rms 3.8%. With FASTSim's generic Atkinson curve (peak 40%): mean +5.5%, rms 6.7%.
- Start threshold 5 / 9 / 13 / 17 / 22 kW for every car: rms 4.4 / 4.2 / 3.5 / 4.5 / 5.6%.
- ECMS is not needed: Argonne's optimal-control study found that the best strategy behaves like a wheel-power threshold. For reference, ECMS picks at each instant the engine power that minimises `fuel power + s x battery power`, with s near 2.5 to 3 and raised when the battery is low (textbook form, from memory, not checked against a source).

### Gaps
- The rule stops the engine more than an old Prius did. Engine-off time: model 78 to 82% city and 35 to 50% highway; 2010 Prius 63 to 66% and about 7% (M, [Argonne 2010](https://publications.anl.gov/anlpubs/2010/06/67317.pdf)). Forcing the engine on above 70 km/h gives 24% on the highway but makes the Corolla fall 11% short in km/L, so newer cars probably do stop it at speed (E). Do not present engine-off time as a fact about real cars.
- The speed at which Honda closes the clutch is uncertain: 75 km/h if the ticks are 20 km/h, 60 if they are 10 mph.
- No engine-start threshold was found for the Brazilian flex Toyotas, BYD or GWM.
- Cold start is left out. Over the same stretch of the EPA city test a Corolla Hybrid made 53.3 mpg cold and 60.9 warm (M, EPA list).

## 4. Which measured numbers should each type match, city and highway?

### Takeaway
In the Inmetro table full hybrids gain 42 to 51% in km/L in the city and only 4 to 7% on the highway. EPA laboratory pairs show a bigger highway gain, 4 to 34%. So "barely wins on the highway" holds for Brazilian labels and for steady speed, but not for every car and test.

### Cited Findings
Inmetro 2026, km/L, table of 27 February 2026 (P) — [PBEV 2026](https://static.ndmais.com.br/2026/03/Tabela-PBEV-2026_27_FEV-REV05-2-2.pdf). Gains are on gasoline, computed by us (E).

| Type | Pair | Ethanol city / hwy | Gasoline city / hwy | Gain city / hwy |
|---|---|---|---|---|
| Power split | Corolla 2.0 → 1.8 hybrid | 8.3 / 10.1 → 12.5 / 10.7 | 11.6 / 14.6 → 17.5 / 15.2 | +51 / +4% |
| Power split | Corolla Cross 2.0 → 1.8 hybrid | 7.9 / 9.2 → 11.6 / 9.9 | 11.5 / 13.1 → 16.6 / 14.0 | +44 / +7% |
| Power split | Yaris Cross 1.5 → 1.5 hybrid | 8.8 / 10.2 → 13.2 / 10.7 | 12.6 / 14.3 → 17.9 / 15.3 | +42 / +7% |
| Mild 12 V | Fiat Pulse 1.0T | 8.6 / 10.0 → 9.3 / 10.2 | 12.3 / 14.4 → 13.4 / 14.4 | +9 / 0% |
| Mild 12 V | Fiat Fastback 1.0T | 8.5 / 10.1 → 8.9 / 9.8 | 12.1 / 14.3 → 12.6 / 13.9 | +4 / -3% |
| Mild 12 V | Peugeot 208 1.0T | 8.3 / 9.7 → 9.1 / 9.6 | 12.0 / 13.7 → 13.0 / 13.8 | +8 / +1% |
| Mild 12 V | Peugeot 2008 1.0T | 8.5 / 9.8 → 9.0 / 9.6 | 12.0 / 14.1 → 13.0 / 13.7 | +8 / -3% |
| Belt hybrid (48 V not confirmed) | Chery Tiggo 5X 1.5T | 6.6 / 8.0 → 8.1 / 8.5 | 10.0 / 11.7 → 11.4 / 11.8 | +14 / +1% |
| Belt hybrid (48 V not confirmed) | Chery Tiggo 7 1.5T | 6.7 / 8.6 → 7.8 / 8.3 | 10.4 / 12.6 → 11.1 / 11.6 | +7 / -8% |
| Series + clutch | Honda Civic Hybrid 2.0, no pair | – | 18.4 / 15.9 | – |
| Parallel | Kia Niro 1.6, 6-speed dual clutch, no pair | – | 18.3 / 15.9 | – |
| Full | Haval H6 HEV, no pair | – | 14.7 / 11.4 | – |

- Conflict: Fiat claims a city saving of 11.5% for the Fastback and 10.7% for the Pulse (P, 2024) — [Stellantis](https://www.media.stellantis.com/em-en/fiat/press/fiat-launches-bio-hybrid-technology-in-brazil). The Inmetro label shows much less for the Fastback (+4% km/L).

EPA laboratory, model year 2022, unadjusted, km/L, mean of the listed runs (M) — [EPA test car list in fastsim 2.1.2](https://pypi.org/project/fastsim/2.1.2/):

| Pair | Normal city / hwy | Hybrid city / hwy | Gain |
|---|---|---|---|
| Corolla 1.8 CVT → Hybrid | 16.8 / 24.2 | 33.2 / 32.4 | +97 / +34% |
| Camry 2.5 → Hybrid LE | 15.6 / 24.5 | 30.5 / 30.6 | +95 / +25% |
| Accord 1.5T → Hybrid | 17.5 / 23.7 | 29.8 / 29.3 | +71 / +23% |
| RAV4 AWD → Hybrid AWD | 14.9 / 20.6 | 24.5 / 22.8 | +64 / +11% |
| Tucson 2.5 → Hybrid 1.6T | 14.3 / 20.3 | 21.3 / 21.0 | +49 / +4% |

- Slow, warm part of the city test (mean 26 km/h, maximum 55, 12 stops in 6.2 km): Corolla 1.8 39 mpg, Corolla Hybrid 121 mpg (M, same list). Part of that is battery charge used there and repaid in another part.
- Steady speed, midsize cars (S, Argonne, 2016), normal / hybrid in mpg: 43 / 55 at 72 km/h, 45 / 46 at 89, 38 / 38 at 105, 32 / 33 at 121 — [AFDC, data from Oak Ridge](https://afdc.energy.gov/data/10312)

### Inferences
- Our model, same body, label change in km/L: 12 V +7% city and 0% highway, inside the four Inmetro pairs. 48 V +15% and +1%, equal to the Tiggo 5X and above the Tiggo 7.
- Steady speed, project car, normal / power split / series + clutch in km/L: 28.5 / 30.0 / 30.0 at 80, 23.3 / 25.0 / 25.0 at 100, 18.1 / 18.6 / 19.9 at 120 km/h (E). The lead shrinks to between 3 and 10%.
- The simulator's avenue (2.4 km, 60 km/h, three stops, 1.5 m/s², battery balanced, project body, FASTSim engine curves) (E):

| | Fuel | km/L |
|---|---|---|
| Normal 1.6 | 121 mL | 19.8 |
| Mild 12 V | 117 mL | 20.5 |
| Mild 48 V | 109 mL | 21.9 |
| Series + clutch | 88 mL | 27.2 |
| Power split | 83 mL | 29.1 |
| Parallel | 82 mL | 29.4 |
| Plug-in, electric mode | 284 Wh from the battery | 118 Wh/km |

Treat the three full hybrids as a tie: the spread is close to the model's error.

### Gaps
- **Unexplained conflict.** The US Corolla Hybrid makes 33.2 / 32.4 km/L in the laboratory. The Brazilian one, with the label formula undone, makes 23.9 / 21.5 (`simulators_and_validation.md`). Fuel energy explains only about 6%. Our rule matches the US car, so the simulator will look better than the Brazilian label.
- EPA hybrids also have lower drag than their pairs (CdA 0.58 against about 0.7 m² for the Corolla), so not all of the gain is the powertrain.
- No steady-speed measurement of a modern hybrid was found; the figures above are simulated.

## 5. How do you compare a short trip fairly when the battery level changes?

### Takeaway
Convert the battery difference into fuel and add it. Without this, the same avenue trip reads anything from 44 to 92 mL depending on the starting charge. With it, the result stays between 82 and 83 mL.

### Cited Findings
- Official-style tests repeat the cycle until start and end charge agree within 0.5 points, following SAE J1711 (P, 2023) — [Argonne for NHTSA, p. 221](https://static.nhtsa.gov/nhtsa/downloads/CAFE/2023-NPRM-LD-2b3-2027-2035/Argonne-Databases/Documentation/ANL%20Autonomie%20Model%20Documentation_2023%20NPRM.pdf)

### Inferences
- `corrected mL = fuel burned - k x (charge at end - charge at start, in Wh)`, with `k = 3.6 / (0.38 x 0.90 x 0.97) / (MJ per litre)`: 0.34 mL/Wh at 32.05 MJ/L, 0.35 at 31 (E).
- Test of the JavaScript above on the avenue, power split (E):

| Start charge | Fuel burned | Battery change | Corrected | Repeated until balanced |
|---|---|---|---|---|
| -100 Wh | 92 mL | +30 Wh | 82 mL | 83 mL |
| target | 61 mL | -63 Wh | 83 mL | 83 mL |
| +100 Wh | 44 mL | -115 Wh | 83 mL | 83 mL |

- On screen, show both: "Gastou 61 mL e usou 63 Wh da bateria, que vão custar mais uns 22 mL depois."
- For a plug-in, never convert grid electricity this way. Show litres and kWh side by side.

### Gaps
- k assumes the engine will refill the battery at about 33% overall efficiency. Braking energy is cheaper, so k slightly overstates the debt.

## 6. Where does the saving come from?

### Takeaway
In the city, mostly from recovered braking and from not running the engine lightly; switching off at red lights is a small part. On the highway little is recovered, so the gain comes mainly from using the engine better and from a better engine.

### Cited Findings
- Honda Accord against its petrol version, EPA label (P, 2013): city 23 → 47 mpg, highway 34 → 46, combined 27 → 46. The +70% splits into 39 points from hybrid operation, 10 from the engine, 10 from better motor and generator, 8 from the electric brake servo, 3 from air and tyres — [Honda, pp. 39-40](https://global.honda/en/technical-review/PDF/025-2/025-2_32e.pdf)
- Argonne, Corolla 1997 and Prius 1998 (S, 1999) — [An, Stodolsky and Santini](https://www.osti.gov/servlets/purl/11903):

| | City | Highway |
|---|---|---|
| Normal car: fuel burned while idling or braking | 21.6% | 2.5% |
| Normal car: braking energy, share of engine work | 32.0% | 6.1% |
| Mean engine efficiency as share of peak, normal → hybrid | 56 → 82% | 81 → 95% |
| Fuel saved by braking recovery alone | 18.8% | 3.5% |
| Tank-to-wheel efficiency, normal → hybrid | 15.5 → 28.7% | 26.6 → 35.4% |
| Gain in mpg at equal 0-60 mph time, mild / full | +45 / +74% | +2 / +4% |

- US government, hybrids (M, undated page, Oak Ridge data): braking recovery returns 8 to 14% of the fuel energy in the city and 2 to 4% on the highway — [fueleconomy.gov](https://www.fueleconomy.gov/feg/atv-hev.shtml)

### Inferences
Same car body, causes added one after the other (E, Corolla 1.8 road load). The order changes the shares, so read them as rough.

| L/100 km | City | Highway | Share of the saving, city / highway |
|---|---|---|---|
| Normal car | 5.53 | 4.28 | – |
| + engine off when stopped | 5.36 | 4.28 | 7 / 0% |
| + engine only at good load, smaller engine | 4.58 | 3.96 | 33 / 42% |
| + braking recovery | 3.28 | 3.69 | 55 / 36% |
| + Atkinson engine | 3.16 | 3.52 | 5 / 22% |
| Total saving | 43% | 18% | |

### Gaps
- No recent measured split by cause was found. Argonne 1999 gives recovery a smaller role than our model; its battery accepted only 17 kW.

## 7. How should plug-in hybrids be shown honestly?

### Takeaway
Show two modes and never one blended number: electric (kWh/100 km) and empty battery (km/L). Add a "charges every day?" switch, because European plug-ins registered in 2023 emit about 4.6 times their official CO2 in real use.

### Cited Findings
- Europe, on-board data of about 920,000 plug-ins; figures for cars registered in 2023 (M, Sept 2026) — [ICCT](https://theicct.org/wp-content/uploads/2026/09/Report-PHEV-Sep-26.pdf):

| | Official | Real |
|---|---|---|
| CO2, all driving | 29 g/km | 134 g/km |
| Battery in use | 6 | 60 |
| Battery empty (or being charged by the engine) | 161 | 187 |
| Distance with battery in use | 85% | 42% |

- The gap was 3.5 times for cars of 2021, 4.0 for 2022 and 4.6 for 2023. For combustion and hybrid cars it was about 1.2. Longer electric range did not shrink it (M, same source).
- Inmetro 2026 (P), electric city / highway in km per litre-equivalent, electric range, then empty battery on gasoline in km/L — [PBEV 2026](https://static.ndmais.com.br/2026/03/Tabela-PBEV-2026_27_FEV-REV05-2-2.pdf):

| Car | Electric | Range | Empty battery |
|---|---|---|---|
| BYD King GS | 45.6 / 37.3 | 78 km | 16.4 / 12.9 |
| BYD King GL | 43.5 / 33.1 | 35 km | 17.1 / 13.6 |
| BYD Song Pro GS | 38.4 / 30.0 | 62 km | 14.8 / 12.0 |
| Haval H6 PHEV19 | 35.0 / 28.5 | 73 km | 13.5 / 11.9 |

- With an empty battery a good plug-in nearly equals its hybrid twin, EPA 2022, mpg city / highway (M): Prius Prime 78 to 80 / 72 to 75, Prius 78 / 71; RAV4 Prime 54 to 55 / 52 to 53, RAV4 Hybrid 58 / 54 — [EPA list in fastsim 2.1.2](https://pypi.org/project/fastsim/2.1.2/)

### Inferences
- In litres, with ICCT's 22.78 g/km per L/100 km: real 5.9 L/100 km against 1.3 official; 2.6 with the battery in use, 8.2 with it empty (E).
- The avenue needs 284 Wh. A King GS (about 12.8 kWh usable) could repeat it some 45 times; a 1.3 kWh hybrid (about 0.26 kWh usable) not even once without its engine (E).

### Gaps
- The real-use data are European. No Brazilian data on charging habits were found.

## Summary

One threshold rule (engine on above 9.5 to 15.5 kW at the wheels, never below 12 to 15 kW of engine power, battery pulled back to target) reproduced 12 EPA results of four real hybrids within 3.8% rms; code and parameters are in section 3.
Always correct for battery charge (0.35 mL per Wh), show plug-ins as two modes, and treat as uncertain the Honda clutch speed, the 48 V sizes and the gap between Brazilian and US Corolla Hybrid figures.
