/* ============================================================
   COMPASS ABACUS — 10 Levels & 20 Puzzle Challenges
   ============================================================ */

(function (global) {
  'use strict';

  const LEVELS = [
    {
      id: 1,
      title: 'Basic Abacus Introduction',
      kicker: 'VOYAGE 1 · HARBOR CALIBRATION',
      shortDesc: 'Learn Heaven (5) and Earth (1) beads on a 3-column brass rig.',
      briefing: 'Welcome aboard the HMS Meridian! Slide upper Teal Heaven beads (worth 5) down to the center beam and lower Gold Earth beads (worth 1) up to the beam to set exact nautical values.',
      tip: 'Tip: You can either drag beads smoothly along the brass rod or click any bead to snap it into position.',
      columns: 3,
      timeLimit: 90,
      hazard: 'Calm Harbor',
      difficulty: 1,
      startPressure: 0,
      mistakePressure: 25,
      pressureCreep: 0,
      storm: false,
      challenges: [
        {
          globalId: 1,
          title: 'First Bearing Calibration',
          mode: 'total',
          prompt: 'Set the azimuth-needle abacus rig to exactly 47° to clear the harbor channel.',
          equation: 'Target Bearing = 47°  (4 Tens, 7 Ones)',
          targetTotal: 47,
          azimuthTarget: 47,
          hint: 'In the 10s rod, slide 4 Earth beads UP. In the 1s rod, slide the Heaven bead (5) DOWN and 2 Earth beads UP (5 + 2 = 7).'
        },
        {
          globalId: 2,
          title: 'Shoal Depth Sounding',
          mode: 'total',
          prompt: 'The lookout reports 168 fathoms ahead. Plot 168 on the abacus rig.',
          equation: 'Target Depth = 168  (1 Hundred, 6 Tens, 8 Ones)',
          targetTotal: 168,
          azimuthTarget: 168,
          hint: '100s rod: 1 Earth bead UP. 10s rod: Heaven (5) + 1 Earth (1) = 6. 1s rod: Heaven (5) + 3 Earth (3) = 8.'
        }
      ]
    },
    {
      id: 2,
      title: 'Simple Addition',
      kicker: 'VOYAGE 2 · OPEN CHANNEL',
      shortDesc: 'Combine two nautical legs to plot the ship’s cumulative heading.',
      briefing: 'Charts now list consecutive legs. Add the two readings together and set their sum on your 3-column abacus rig before the ledger timer runs out.',
      tip: 'Tip: Add column by column from Hundreds to Ones, or set the first number and add the second directly on the beads!',
      columns: 3,
      timeLimit: 90,
      hazard: 'Light Swell',
      difficulty: 1,
      startPressure: 0,
      mistakePressure: 25,
      pressureCreep: 0,
      storm: false,
      challenges: [
        {
          globalId: 3,
          title: 'Twin Lighthouse Leg',
          mode: 'total',
          prompt: 'Sail 24° past the outer buoy, then add 35° toward the twin lighthouses.',
          equation: '24 + 35 = ?',
          targetTotal: 59,
          azimuthTarget: 59,
          hint: '20 + 30 = 50 in the 10s rod (Heaven bead), and 4 + 5 = 9 in the 1s rod (Heaven + 4 Earth beads).'
        },
        {
          globalId: 4,
          title: 'Trade Wind Sum',
          mode: 'total',
          prompt: 'Combine the morning heading (124°) with the afternoon trade wind shift (+153°).',
          equation: '124 + 153 = ?',
          targetTotal: 277,
          azimuthTarget: 277,
          hint: '124 + 153 = 277: 2 Hundreds, 7 Tens (5+2), and 7 Ones (5+2).'
        }
      ]
    },
    {
      id: 3,
      title: 'Basic Subtraction',
      kicker: 'VOYAGE 3 · EBBING TIDES',
      shortDesc: 'Subtract tidal drop and leeway drift from your starting course.',
      briefing: 'Cross-currents push the hull off course. Subtract the drift or tidal drop from your initial reading to restore the true bearing.',
      tip: 'Tip: Watch the live Azimuth Compass needle rotate toward the teal target marker as your beads approach the answer.',
      columns: 3,
      timeLimit: 85,
      hazard: 'Tidal Drift',
      difficulty: 2,
      startPressure: 0,
      mistakePressure: 25,
      pressureCreep: 0,
      storm: false,
      challenges: [
        {
          globalId: 5,
          title: 'Ebbing Tide Correction',
          mode: 'total',
          prompt: 'High tide measured 86 units, then fell by 32 units. Set the remaining depth.',
          equation: '86 − 32 = ?',
          targetTotal: 54,
          azimuthTarget: 54,
          hint: '80 − 30 = 50 in the 10s column, and 6 − 2 = 4 in the 1s column (Total: 54).'
        },
        {
          globalId: 6,
          title: 'Leeway Drift Offset',
          mode: 'total',
          prompt: 'Your charted course was 295°, but westward leeway subtracted 148°. Plot the net bearing.',
          equation: '295 − 148 = ?',
          targetTotal: 147,
          azimuthTarget: 147,
          hint: '295 − 100 = 195; 195 − 40 = 155; 155 − 8 = 147.'
        }
      ]
    },
    {
      id: 4,
      title: 'Multiple Column Addition',
      kicker: 'VOYAGE 4 · 4-ROD FLEET RIG',
      shortDesc: 'Upgrade to a 4-column rig (1000s–1s) and balance multi-column targets.',
      briefing: 'The Meridian expands to a 4-column rig! You will sum four-digit supply manifests and balance each individual rod simultaneously.',
      tip: 'Tip: For Column Balance puzzles, check the teal target label above each rod—every column must match!',
      columns: 4,
      timeLimit: 95,
      hazard: 'Heavy Cargo',
      difficulty: 2,
      startPressure: 0,
      mistakePressure: 25,
      pressureCreep: 0,
      storm: false,
      challenges: [
        {
          globalId: 7,
          title: 'Three-Hold Fleet Sum',
          mode: 'total',
          prompt: 'Add the forward hold (1,245) and aft hold (1,432) ballast weights on your 4-rod rig.',
          equation: '1245 + 1432 = ?',
          targetTotal: 2677,
          azimuthTarget: 157,
          hint: 'Add column by column: 1+1=2 (1000s), 2+4=6 (100s), 4+3=7 (10s), 5+2=7 (1s) → 2677.'
        },
        {
          globalId: 8,
          title: 'Balanced Hold Columns',
          mode: 'columns',
          prompt: 'Balance every column independently: 1000s = 3, 100s = 1+4, 10s = 9−2, 1s = 2+6.',
          equation: '1000s: 3 | 100s: 1+4 | 10s: 9−2 | 1s: 2+6',
          targetColumns: [3, 5, 7, 8],
          targetTotal: 3578,
          azimuthTarget: 338,
          hint: 'Set the 4 rods from left to right to 3, 5, 7, and 8 (total 3,578).'
        }
      ]
    },
    {
      id: 5,
      title: 'Mixed Addition & Subtraction',
      kicker: 'VOYAGE 5 · TACKING THE STRAIT',
      shortDesc: 'Chain multi-step addition and subtraction across 4 abacus columns.',
      briefing: 'Winds shift rapidly through the narrow strait. Solve chained addition and subtraction routes accurately without spiking boiler pressure.',
      tip: 'Tip: Break each chain left to right: compute the first pair, then apply the third term.',
      columns: 4,
      timeLimit: 90,
      hazard: 'Shifting Currents',
      difficulty: 3,
      startPressure: 0,
      mistakePressure: 25,
      pressureCreep: 0,
      storm: false,
      challenges: [
        {
          globalId: 9,
          title: 'Tacking Channel',
          mode: 'total',
          prompt: 'Start with 348 nautical miles, add 215 miles under full sail, then subtract 174 miles of back-current.',
          equation: '348 + 215 − 174 = ?',
          targetTotal: 389,
          azimuthTarget: 29,
          hint: 'First 348 + 215 = 563. Then 563 − 174 = 389.'
        },
        {
          globalId: 10,
          title: 'Merchant Ledger Balance',
          mode: 'total',
          prompt: 'Your manifest holds 1,850 crates. Unload 625 at Port Coral and load 419 at Port Azure.',
          equation: '1850 − 625 + 419 = ?',
          targetTotal: 1644,
          azimuthTarget: 204,
          hint: '1850 − 625 = 1225. Adding 419 yields 1644.'
        }
      ]
    },
    {
      id: 6,
      title: 'Compass Navigation Challenges',
      kicker: 'VOYAGE 6 · AZIMUTH ARITHMETIC',
      shortDesc: 'Plot clockwise turns and wrap bearings cleanly around the 360° compass rose.',
      briefing: 'Now the Azimuth Compass governs the helm! Calculate true compass headings, remembering that a full circle wraps at 360° (so 360° becomes 0°).',
      tip: 'Tip: If a clockwise turn passes 360°, subtract 360 to find your true 0°–359° compass bearing.',
      columns: 3,
      timeLimit: 85,
      hazard: 'Crosswinds',
      difficulty: 3,
      startPressure: 0,
      mistakePressure: 25,
      pressureCreep: 0,
      storm: false,
      challenges: [
        {
          globalId: 11,
          title: 'Clockwise Course Turn',
          mode: 'total',
          prompt: 'Sailing at 245° (WSW), the captain orders a +85° clockwise turn. Set the new compass heading.',
          equation: '245° + 85° = ? (0°–359°)',
          targetTotal: 330,
          azimuthTarget: 330,
          hint: '245 + 85 = 330°. Set 3 Hundreds, 3 Tens, 0 Ones.'
        },
        {
          globalId: 12,
          title: 'North Meridian Wrap',
          mode: 'total',
          prompt: 'Sailing at 315° (NW), turn clockwise +110° across North (360° wraps back to 0°).',
          equation: '(315° + 110°) mod 360° = ?',
          targetTotal: 65,
          azimuthTarget: 65,
          hint: '315 + 110 = 425°. Wrap around 360°: 425 − 360 = 65°.'
        }
      ]
    },
    {
      id: 7,
      title: 'Pressure Gauge Challenges',
      kicker: 'VOYAGE 7 · OVERPRESSURED BOILERS',
      shortDesc: 'Calculate rapidly under rising boiler pressure and higher mistake penalties.',
      briefing: 'The steam rig is running hot! You begin with 30 PSI already on the Central Pressure Gauge, pressure creeps upward over time, and mistakes surge +30 PSI.',
      tip: 'Tip: Correct locks vent -20 PSI between challenges—solve swiftly and double-check before clicking Lock Bearing!',
      columns: 4,
      timeLimit: 75,
      hazard: 'High Boiler Pressure',
      difficulty: 4,
      startPressure: 30,
      mistakePressure: 30,
      pressureCreep: 2,
      storm: false,
      challenges: [
        {
          globalId: 13,
          title: 'Boiler Valve Balance',
          mode: 'columns',
          prompt: 'Balance all 4 pressure valves quickly! 1000s: 2+2, 100s: 8−3, 10s: 3+5, 1s: 9−7.',
          equation: '1000s: 2+2 | 100s: 8−3 | 10s: 3+5 | 1s: 9−7',
          targetColumns: [4, 5, 8, 2],
          targetTotal: 4582,
          azimuthTarget: 262,
          hint: 'Set the 4 rods from left to right to 4, 5, 8, and 2 (4,582).'
        },
        {
          globalId: 14,
          title: 'Emergency Steam Vent',
          mode: 'total',
          prompt: 'Vent the main manifold: add 480 and 375, then release 290 PSI units before 100 PSI!',
          equation: '(480 + 375) − 290 = ?',
          targetTotal: 565,
          azimuthTarget: 205,
          hint: '480 + 375 = 855. Then 855 − 290 = 565.'
        }
      ]
    },
    {
      id: 8,
      title: 'Declination Storm Challenges',
      kicker: 'VOYAGE 8 · MAGNETIC SQUALLS',
      shortDesc: 'Factor magnetic declination offsets and survive storm gusts that jostle beads.',
      briefing: 'Lightning strikes the Meridian! Magnetic storms introduce a Declination Offset (East adds degrees, West subtracts) AND periodic Storm Gusts that can nudge an unlocked bead if you linger.',
      tip: 'Tip: Watch for the flashing SQUALL GUST warning—if a gust shifts a bead, re-check your rig before submitting!',
      columns: 3,
      timeLimit: 80,
      hazard: 'Declination Storm',
      difficulty: 4,
      startPressure: 10,
      mistakePressure: 25,
      pressureCreep: 0,
      storm: true,
      challenges: [
        {
          globalId: 15,
          title: 'Eastward Magnetic Storm',
          mode: 'total',
          declination: 18,
          declinationLabel: '+18° E',
          prompt: 'Your true chart course is 184°. Apply the storm’s +18° East declination offset to set the compass rig.',
          equation: '184° + 18° (East Declination) = ?',
          targetTotal: 202,
          azimuthTarget: 202,
          hint: '184 + 18 = 202°. Set 2 Hundreds, 0 Tens, 2 Ones.'
        },
        {
          globalId: 16,
          title: 'Westward Squall Correction',
          mode: 'total',
          declination: -39,
          declinationLabel: '−39° W',
          prompt: 'Your true chart course is 275°. Apply the −39° West declination correction.',
          equation: '275° − 39° (West Declination) = ?',
          targetTotal: 236,
          azimuthTarget: 236,
          hint: '275 − 39 = 236°. Set 2 Hundreds, 3 Tens, 6 Ones.'
        }
      ]
    },
    {
      id: 9,
      title: 'Advanced Calculation Puzzles',
      kicker: 'VOYAGE 9 · DEEP OCEAN TRENCH',
      shortDesc: 'Master multiplication expressions, multi-step arithmetic, and storm gusts.',
      briefing: 'Deep waters demand sharp mental arithmetic. Solve weighted multiplicative routes and storm-shaken 4-column locks under tighter boiler margins.',
      tip: 'Tip: Remember order of operations—evaluate products/divisions inside parentheses first!',
      columns: 4,
      timeLimit: 85,
      hazard: 'Severe Storm',
      difficulty: 5,
      startPressure: 15,
      mistakePressure: 30,
      pressureCreep: 1,
      storm: true,
      challenges: [
        {
          globalId: 17,
          title: 'Weighted Current Vector',
          mode: 'total',
          declination: 15,
          declinationLabel: '+15° E',
          prompt: 'Calculate three thruster bursts of 145 units plus 218 current boost, minus 96 drag, then add the +15° East storm declination.',
          equation: '(145 × 3) + 218 − 96 + 15 = ?',
          targetTotal: 572,
          azimuthTarget: 212,
          hint: '145 × 3 = 435. Then 435 + 218 = 653. Subtract 96 = 557. Add +15° declination = 572.'
        },
        {
          globalId: 18,
          title: 'Storm-Adjusted 4-Column Lock',
          mode: 'columns',
          declination: 0,
          declinationLabel: 'SQUALL GUSTS',
          prompt: 'Compute each rod’s target amid the squall: 1000s = 1+2, 100s = 4×2, 10s = 15−9, 1s = 3×3.',
          equation: '1000s: 1+2 | 100s: 4×2 | 10s: 15−9 | 1s: 3×3',
          targetColumns: [3, 8, 6, 9],
          targetTotal: 3869,
          azimuthTarget: 269,
          hint: 'From left to right: 3, 8, 6, and 9 (3,869). Watch out for storm gusts!'
        }
      ]
    },
    {
      id: 10,
      title: 'Final Master Navigator Challenge',
      kicker: 'VOYAGE 10 · THE GRAND MERIDIAN',
      shortDesc: 'Combine compass wrap, declination storms, rising pressure, and 4-rod precision.',
      briefing: 'The final trial of the HMS Meridian! Conquer compass wrap + magnetic declination, rising boiler pressure, and storm gusts to earn the title of Grand Master Navigator.',
      tip: 'Tip: Stay calm during squalls—verify every bead digit readout before locking your final bearing!',
      columns: 4,
      timeLimit: 90,
      hazard: 'Hurricane & Boiler',
      difficulty: 5,
      startPressure: 25,
      mistakePressure: 30,
      pressureCreep: 2,
      storm: true,
      challenges: [
        {
          globalId: 19,
          title: 'Meridian Crossing',
          mode: 'total',
          declination: 27,
          declinationLabel: '+27° E',
          prompt: 'Sailing at 295°, turn clockwise +120° (wrapping at 360°), then add +27° East storm declination.',
          equation: '((295° + 120°) mod 360°) + 27° = ?',
          targetTotal: 82,
          azimuthTarget: 82,
          hint: '295 + 120 = 415°. Modulo 360° gives 55°. Add +27° East declination = 82°.'
        },
        {
          globalId: 20,
          title: 'Grand Admiral’s Final Seal',
          mode: 'columns',
          declination: 0,
          declinationLabel: 'HURRICANE GUSTS',
          prompt: 'Unlock the Meridian Seal by balancing all 4 rods: 1000s = 24÷4, 100s = (3×3)−2, 10s = (12+7)−14, 1s = 16÷2.',
          equation: '1000s: 24÷4 | 100s: (3×3)−2 | 10s: 19−14 | 1s: 16÷2',
          targetColumns: [6, 7, 5, 8],
          targetTotal: 6758,
          azimuthTarget: 278,
          hint: 'From left to right: 24÷4=6, 9−2=7, 19−14=5, 16÷2=8 → 6, 7, 5, 8.'
        }
      ]
    }
  ];

  global.CompassLevels = LEVELS;
})(window);
