/* lk-data.js — materials reused from the baseplate designer, plus the
 * transmission-angle guidance credited in the app. Densities are the same
 * figures already published in baseplate/bp-data.js.
 */
(function (root) {
  'use strict';

  var MATERIALS = [
    {
      id: 's275',
      name: 'S275 Mild Steel',
      short: 'S275',
      density: 7850,
      source: 'EN 1993-1-1 design density for structural steel, 7850 kg/m³. Same figure as the baseplate designer.'
    },
    {
      id: 'ss304',
      name: '304 Stainless',
      short: '304',
      density: 7900,
      source: 'BS EN 10088-1 density for 304 (1.4301), 7900 kg/m³, as published by the British Stainless Steel Association. Same figure as the baseplate designer.'
    },
    {
      id: 'ss316',
      name: '316 Stainless',
      short: '316',
      density: 8000,
      source: 'BS EN 10088-1 density for 316 (1.4401), 8000 kg/m³, as published by the British Stainless Steel Association. Same figure as the baseplate designer.'
    },
    {
      id: 'alu',
      name: 'Aluminium',
      short: 'Alu',
      density: 2700,
      source: 'EN 1999-1-1 unit mass for the aluminium alloys covered by that Eurocode, 2700 kg/m³. Same figure as the baseplate designer.'
    }
  ];

  /* Thresholds taken from METU OpenCourseWare notes on the four-bar
     mechanism (fetched). The notes state that the optimum transmission
     angle is 90°, and that if the greatest departure from 90° exceeds
     40° or 50° the linkage may lock, depending on the job. When in
     doubt they advise keeping that departure within 40° or 50°. */
  var TRANSMISSION = {
    sourceTitle: 'METU OpenCourseWare, Four-bar mechanism notes',
    sourceUrl: 'https://ocw.metu.edu.tr/pluginfile.php/5791/mod_resource/content/9/ch7/7-1.htm',
    optimumDeg: 90,
    goodDeviationDeg: 40,
    fairDeviationDeg: 50,
    royMechTitle: 'RoyMech, Linkages',
    royMechUrl: 'https://roymech.org/Useful_Tables/Mechanics/Linkages',
    royMechNote: 'RoyMech advises keeping the transmission angle above about 45° to 50° when a four-bar is used to transfer torque.'
  };

  function materialById(id) {
    for (var i = 0; i < MATERIALS.length; i++) if (MATERIALS[i].id === id) return MATERIALS[i];
    return MATERIALS[0];
  }

  root.LinkageData = {
    MATERIALS: MATERIALS,
    TRANSMISSION: TRANSMISSION,
    materialById: materialById
  };
})(typeof window !== 'undefined' ? window : global);
