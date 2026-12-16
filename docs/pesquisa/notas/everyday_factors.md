# Everyday factors that change drag, rolling resistance, grip and power (simulator switches and sliders)

> SAFETY SAVE 1 (2026-12-15): verified source facts only. Table with model values follows in the next save.

## Windows open and air conditioning

### Cited Findings
- ORNL 2013 (SAE 2013-01-0551), 2009 Ford Explorer and 2009 Toyota Corolla: from 64 to 113 km/h both cars burned more with A/C at maximum (compressor 100% duty) than with windows down. Corolla: equal at 120.7 km/h (75 mph), windows worse at 128.7 km/h (80 mph). Explorer: A/C stayed worse at higher speeds. A/C fuel penalty nearly constant with speed, lower at idle — [OSTI abstract](https://www.osti.gov/biblio/1092236-effects-air-conditioner-use-real-world-fuel-economy)
- Same data with compressor at 50% duty (DOE Fact #990, 2017): Corolla crossover above about 60 mph (97 km/h); Explorer near 80 mph (129 km/h) — [energy.gov](https://www.energy.gov/node/2698173)
- ORNL 2014: all four windows down cost the Corolla 4 to 8.5% of fuel economy, the Explorer 1 to 4% — [ORNL](https://www.ornl.gov/news/ornl-study-pegs-fuel-economy-costs-common-practices/)
- KIA Ceed 1.6 CVVT hatchback on dynamometer (2020), without -> with A/C: 50 km/h 4.612 -> 5.745 L/100 km; 90 km/h 5.206 -> 5.701; 130 km/h 7.633 -> 7.831. Full-throttle 80-120 km/h: 11.9 s -> 13.9 s. Compressor power (Fig. 8, read off chart): about 3-3.5 kW at 2200-3000 rpm, peak 6.24 kW near 5355 rpm — [Skrucany et al., Applied Engineering Letters](https://scidar.kg.ac.rs/bitstream/123456789/10627/1/10.18485-aeletters.2020.5.1.2.pdf)
- JARI 2013, eight gasoline cars, JC08 cycle: A/C raised fuel use 5% to 50% depending on temperature/humidity and settings — [JARI](https://img.jari.or.jp/v=1641539213/files/user/pdf/JRJ20130301_q.pdf)
- Hatchback CFD study (SAE Brasil 2015-36-0158): 12 window combinations, all raised drag; abstract gives no numbers — [SAE](https://saemobilus.sae.org/content/2015-36-0158)

## Roof loads and trailer

### Cited Findings
- ORNL 2014 at 60 mph: roof box Corolla 42.5 -> 33 mpg (-22%), Explorer 24.9 -> 22.9 mpg (-9%); hitch tray Corolla 0%, Explorer about 1%; 3,500 lb enclosed trailer on Explorer -30% city to -50% at 80 mph. Baselines: Corolla 57.5 mpg at 40 mph, 30.9 at 80 mph; Explorer 17.7 at 80 mph — [ORNL](https://www.ornl.gov/news/ornl-study-pegs-fuel-economy-costs-common-practices/)
- ADAC, 26 Feb 2020, ten roof boxes on VW Touran 2.0 TDI at 130 km/h: 6.1 L/100 km base, +0.94 (best) to +1.29 L (worst), average above 18% — [ADAC](https://presse.adac.de/meldungen/adac-ev/tests/dachboxen-im-adac-test.html)
- Consumer Reports, 65 mph: 2019 Altima 48 mpg; empty roof rack -11%; rack + carrier -19%. 2019 RAV4 41 mpg; empty rack about -2%; with pod -13% — [Consumer Reports](https://www.consumerreports.org/fuel-economy-efficiency/how-rooftop-carriers-affect-fuel-economy)
- Consumer Reports bike test quoted by SlashGear: two bikes on roof RAV4 -19%, Altima -28%; on hitch RAV4 -12%, Altima -25%; empty roof rack 11%, empty hitch 3% — [SlashGear](https://www.slashgear.com/2243558/bike-rack-switch-major-impact-mpg/)
- Review range 0-25% extra fuel for roof racks (2016) — [LBNL](https://newscenter.lbl.gov/2016/04/25/roof-racks-drag-fuel-economy/)
- GM wind tunnel, Dec 2017, 2018 GMC Terrain: antlers + red nose +3% Cd; roof bow +15% Cd; Christmas tree +70% Cd and -30% highway mpg, about 90 lbf on the tree — [AutoConnectedCar](https://www.autoconnectedcar.com/2017/12/holiday-decorations-can-be-a-major-drag-on-your-vehicle/); wreath on grille no change — [The Drive](https://www.thedrive.com/article/17049/gmc-tests-how-the-holidays-can-impact-drag-on-the-new-terrain.md)

## Wings, downforce, Formula 1

### Cited Findings
- Pat Symonds, Autosport Aug 2025: 2025 F1 lift coefficient about -5.5 on 1.5 m2 frontal area; real car over 12 kN at 50 m/s and over 34 kN at 180 mph — [Autosport](https://www.autosport.com/f1/news/what-f1-technical-directors-mean-when-they-talk-about-points-of-downforce-/10742951/)
- Symonds, 2023, history of Cl (1.5 m2 reference): Lotus 72 0.38 (Cd 0.74); 1981 Ensign 2.76 (Cd 1.13); end 2004 3.2; 2013 4.6; 2014 3.7; 2021 about 5.5 — [Autosport](https://www.autosport.com/f1/news/the-numbers-that-reveal-f1s-aerodynamic-efficiency-improvements/10520755/)
- Student paper 2011 estimates an F1 car could hold the ceiling at 111 mph — [Univ. of Leicester](https://journals.le.ac.uk/index.php/pst/article/download/1903/1804/2902)
- GT2 race car CFD (2012): Cd about 0.41-0.43, Cl about -0.45 to -0.48; rear wing gives over 80% of downforce for 7-8% of drag — [AFMC 2012](https://people.eng.unimelb.edu.au/imarusic/proceedings/18/399%20-%20Boretti.pdf)

## Drafting behind a truck

### Cited Findings
- MythBusters (popular test; figures taken from a student report), Dodge Magnum behind Freightliner at 55 mph: 32.0 mpg alone; 35.5 at 100 ft; 38.5 at 50 ft; 40.5 at 20 ft; 44.5 at 10 ft; 41.0 at 2 ft — [NVCC report](https://pressbooks.nvcc.edu/app/uploads/sites/11/2018/05/Drafting-Behind-Big-Rigs-Mythbusters-Report.pdf)
- PATH/USC 1998, two full-size Ford Windstar minivans: trailing drag ratio 0.63-0.75 at 0.23-1.0 car length — [PATH UCB-ITS-PRR-98-5](https://escholarship.org/content/qt50q2p3sn/qt50q2p3sn.pdf?t=krnjpj)
- NRC Canada 2026 (SAE 2026-01-0613): traffic wakes cut passenger-vehicle drag by up to about 20%, effect persists to hundreds of metres — [SAE](https://saemobilus.sae.org/papers/wind-tunnel-study-traffic-wake-impacts-road-vehicle-aerodynamics-2026-01-0613)
- Gap rule: at least 2 s; at least double in the wet; up to ten times on ice — [UK Highway Code rule 126](https://www.gov.uk/guidance/the-highway-code/general-rules-techniques-and-advice-for-all-drivers-and-riders-103-to-158)

## Wet, snow, ice, gravel, sand, mud, aquaplaning

### Cited Findings
- Wong, Theory of Ground Vehicles 4th ed. (2008), Table 1.2, peak / sliding: dry asphalt 0.8-0.9 / 0.75; wet asphalt 0.5-0.7 / 0.45-0.6; wet concrete 0.8 / 0.7; gravel 0.6 / 0.55; dry earth 0.68 / 0.65; wet earth 0.55 / 0.4-0.5; hard-packed snow 0.2 / 0.15; ice 0.1 / 0.07. Table 1.1 rolling resistance: asphalt 0.013; rolled gravel 0.02; tarmacadam 0.025; unpaved road 0.05; field 0.1-0.35. Rough sealcoat +33% versus new concrete — [Wiley excerpt](https://catalogimages.wiley.com/images/db/pdf/9780470170380.excerpt.pdf)
- Wong 2nd ed. (1993) via hpwizard: passenger car on medium-hard soil 0.08, on sand 0.30. Bosch Handbook 1996 friction, new tyre at 50/90/130 km/h: dry 0.85/0.80/0.75; 0.2 mm water 0.65/0.60/0.55; 1 mm 0.55/0.30/0.20; 2 mm 0.50/0.05/0.00; black ice 0.10 or less. Worn 1.6 mm tread: wet 0.50/0.20/0.20; 1 mm 0.40/0.10/0.10; 2 mm 0.25/0.05/0.00 — [hpwizard](https://hpwizard.com/tire-friction-coefficient.html)
- Aquaplaning: V = 9*sqrt(p) knots = 10.35*sqrt(p) mph, p in psi; for smooth tyres or water deeper than the tread; checked for 24-150 psi (1963) — [NASA TN D-2056](https://ntrs.nasa.gov/api/citations/19640000612/downloads/19640000612.pdf)

## Altitude, temperature

### Cited Findings
- Atmosphere model: T = 15.04 - 0.00649h; p = 101.29*((T+273.1)/288.08)^5.256; rho = p/(0.2869*(T+273.1)) (h in m, p in kPa) — [NASA Glenn](https://www.grc.nasa.gov/www/k-12/airplane/atmosmet.html)
- Naturally aspirated engines lose about 3% power per 1,000 ft; turbos can compensate up to their limit (2019, turbo maker) — [Garrett](https://www.garrettmotion.com/news/newsroom/article/how-to-turbocharge-at-elevation-counteracting-lower-air-density/)

## Tyre pressure

### Cited Findings
- Michelin relation: Crr = Crr_iso*(p/p_iso)^-0.4*(Fz/Fz_iso)^(0.85-1 for the coefficient, 0.85 for force); measured class averages on drum at 80 km/h and 6 kN: 220->250 kPa gives -6.5% (A), -8.2% (B), -6.9% (C); 250->280 kPa gives -4.2%, -5.7%, -5% (2021) — [Chalmers thesis](https://odr.chalmers.se/bitstreams/88b7fc7d-c913-4ed3-a794-21c700f18add/download)
- ORNL 2014: 50% and 75% of recommended pressure cost from negligible to 10% fuel economy — [ORNL](https://www.ornl.gov/news/ornl-study-pegs-fuel-economy-costs-common-practices/)
