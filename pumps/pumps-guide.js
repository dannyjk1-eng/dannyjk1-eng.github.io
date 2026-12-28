/* pumps-guide.js — Field Guide markup and inline SVG diagrams. */
(function (root) {
  'use strict';

  function figFlow() {
    return '<svg viewBox="0 0 360 220" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Flow and wet-well drawdown">' +
      '<rect width="360" height="220" fill="#f8fafc"/>' +
      '<text x="12" y="18" font-size="12" font-weight="700" fill="#0f172a">Flow from velocity, and from a drawdown</text>' +
      '<circle cx="58" cy="78" r="26" fill="#dbeafe" stroke="#0b5cad" stroke-width="2"/>' +
      '<text x="58" y="82" text-anchor="middle" font-size="12" font-weight="700" fill="#0f172a">A</text>' +
      '<text x="58" y="118" text-anchor="middle" font-size="10" fill="#334155">pipe area</text>' +
      '<text x="100" y="70" font-size="13" font-weight="700" fill="#0f172a">Q = A × v</text>' +
      '<text x="100" y="88" font-size="10" fill="#475569">A in m², v in m/s</text>' +
      '<text x="100" y="102" font-size="10" fill="#475569">then × 1000 for L/s</text>' +
      '<rect x="28" y="138" width="64" height="66" fill="#e0f2fe" stroke="#0369a1" stroke-width="2"/>' +
      '<rect x="28" y="164" width="64" height="40" fill="#7dd3fc"/>' +
      '<line x1="100" y1="164" x2="128" y2="164" stroke="#0f172a"/>' +
      '<line x1="100" y1="190" x2="128" y2="190" stroke="#0f172a"/>' +
      '<line x1="122" y1="164" x2="122" y2="190" stroke="#0f172a"/>' +
      '<text x="130" y="182" font-size="11" fill="#0f172a">drop</text>' +
      '<text x="176" y="160" font-size="13" font-weight="700" fill="#0f172a">Q = V / t</text>' +
      '<text x="176" y="178" font-size="10" fill="#475569">V = plan area × drop</text>' +
      '<text x="176" y="194" font-size="10" fill="#475569">t = pump-down seconds</text>' +
      '</svg>';
  }

  function figBernoulli() {
    return '<svg viewBox="0 0 360 230" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Bernoulli heads and the system curve">' +
      '<rect width="360" height="230" fill="#f8fafc"/>' +
      '<text x="12" y="18" font-size="12" font-weight="700" fill="#0f172a">Three heads, then the system curve</text>' +
      '<rect x="12" y="32" width="106" height="62" rx="6" fill="#eff6ff" stroke="#93c5fd"/>' +
      '<text x="65" y="52" text-anchor="middle" font-size="11" font-weight="700" fill="#0b5cad">Elevation</text>' +
      '<text x="65" y="70" text-anchor="middle" font-size="10" fill="#334155">static lift z</text>' +
      '<text x="65" y="84" text-anchor="middle" font-size="10" fill="#334155">metres</text>' +
      '<rect x="127" y="32" width="106" height="62" rx="6" fill="#ecfdf5" stroke="#6ee7b7"/>' +
      '<text x="180" y="52" text-anchor="middle" font-size="11" font-weight="700" fill="#0f766e">Pressure</text>' +
      '<text x="180" y="70" text-anchor="middle" font-size="10" fill="#334155">p / ρg</text>' +
      '<text x="180" y="84" text-anchor="middle" font-size="10" fill="#334155">metres of fluid</text>' +
      '<rect x="242" y="32" width="106" height="62" rx="6" fill="#fff7ed" stroke="#fdba74"/>' +
      '<text x="295" y="52" text-anchor="middle" font-size="11" font-weight="700" fill="#c2410c">Velocity</text>' +
      '<text x="295" y="70" text-anchor="middle" font-size="10" fill="#334155">v² / 2g</text>' +
      '<text x="295" y="84" text-anchor="middle" font-size="10" fill="#334155">usually small</text>' +
      '<line x1="28" y1="200" x2="340" y2="200" stroke="#334155"/>' +
      '<line x1="28" y1="112" x2="28" y2="200" stroke="#334155"/>' +
      '<line x1="28" y1="168" x2="340" y2="168" stroke="#94a3b8" stroke-dasharray="4 3"/>' +
      '<text x="34" y="186" font-size="10" fill="#475569">static head</text>' +
      '<path d="M28 168 C 90 166, 160 150, 230 132 S 310 112, 336 108" fill="none" stroke="#0f766e" stroke-width="2.2"/>' +
      '<text x="188" y="108" font-size="10" fill="#0f766e">friction + fittings</text>' +
      '<text x="12" y="220" font-size="10" fill="#475569">TDH ≈ static + friction + minor losses</text>' +
      '</svg>';
  }

  function figCurve() {
    return '<svg viewBox="0 0 360 242" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="How to read a pump curve">' +
      '<rect width="360" height="242" fill="#f8fafc"/>' +
      '<text x="12" y="18" font-size="12" font-weight="700" fill="#0f172a">Reading the H–Q plot</text>' +
      '<rect x="128" y="40" width="78" height="128" fill="#bbf7d0" opacity="0.7"/>' +
      '<line x1="36" y1="168" x2="340" y2="168" stroke="#334155"/>' +
      '<line x1="36" y1="40" x2="36" y2="168" stroke="#334155"/>' +
      '<path d="M36 52 C 90 56, 150 74, 210 104 S 300 146, 328 160" fill="none" stroke="#0b5cad" stroke-width="2.2"/>' +
      '<path d="M36 150 C 120 146, 210 128, 328 86" fill="none" stroke="#0f766e" stroke-width="2.2"/>' +
      '<circle cx="176" cy="124" r="5" fill="#be123c"/>' +
      '<text x="186" y="118" font-size="10" font-weight="700" fill="#9f1239">Duty</text>' +
      '<text x="136" y="54" font-size="10" fill="#166534">BEP band</text>' +
      '<text x="42" y="48" font-size="10" fill="#0b5cad">shut-off</text>' +
      '<text x="248" y="184" font-size="10" fill="#0b5cad">runout</text>' +
      '<text x="300" y="78" font-size="10" fill="#0f766e">system</text>' +
      '<text x="12" y="198" font-size="10" fill="#334155">BEP is the efficiency peak. POR often 70–120% of BEP flow. ⚠</text>' +
      '<text x="12" y="214" font-size="10" fill="#334155">A VFD slides the curve: Q∝N, H∝N². Parallel pumps add flow.</text>' +
      '<text x="12" y="230" font-size="10" fill="#334155">NPSHr and power come from the maker sheet.</text>' +
      '</svg>';
  }

  function figWell() {
    return '<svg viewBox="0 0 360 258" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Wet well and rising main essentials">' +
      '<rect width="360" height="258" fill="#f8fafc"/>' +
      '<text x="12" y="18" font-size="12" font-weight="700" fill="#0f172a">Wet well and rising main</text>' +
      '<rect x="20" y="36" width="100" height="150" fill="#e0f2fe" stroke="#0369a1" stroke-width="2"/>' +
      '<rect x="20" y="118" width="100" height="68" fill="#7dd3fc"/>' +
      '<rect x="52" y="124" width="32" height="36" rx="4" fill="#1e3a5f"/>' +
      '<text x="68" y="146" text-anchor="middle" font-size="9" fill="#fff">pump</text>' +
      '<polygon points="60,160 76,160 82,174 54,174" fill="#64748b"/>' +
      '<text x="68" y="200" text-anchor="middle" font-size="9" fill="#0f172a">duckfoot</text>' +
      '<line x1="104" y1="44" x2="104" y2="150" stroke="#475569" stroke-width="2"/>' +
      '<text x="78" y="52" font-size="9" fill="#334155">rails</text>' +
      '<path d="M84 124 H 150 V 72 H 300" fill="none" stroke="#0f172a" stroke-width="3"/>' +
      '<rect x="168" y="62" width="28" height="20" fill="#fef3c7" stroke="#b45309"/>' +
      '<text x="182" y="56" text-anchor="middle" font-size="9" fill="#92400e">NRV</text>' +
      '<rect x="210" y="62" width="28" height="20" fill="#e2e8f0" stroke="#334155"/>' +
      '<text x="224" y="56" text-anchor="middle" font-size="9" fill="#334155">iso.</text>' +
      '<circle cx="300" cy="72" r="8" fill="#fff" stroke="#0b5cad" stroke-width="2"/>' +
      '<text x="300" y="52" text-anchor="middle" font-size="9" fill="#0b5cad">air valve</text>' +
      '<text x="300" y="96" text-anchor="middle" font-size="9" fill="#475569">high point</text>' +
      '<text x="140" y="148" font-size="10" fill="#334155">Eccentric reducer on suction:</text>' +
      '<text x="140" y="162" font-size="10" fill="#334155">flat on top, so air is not trapped.</text>' +
      '<text x="140" y="180" font-size="10" fill="#334155">Sewage air valves are long-body.</text>' +
      '<text x="140" y="194" font-size="10" fill="#334155">Clean-water valves are shorter.</text>' +
      '<text x="140" y="212" font-size="10" fill="#92400e">Duckfoot claws OEM-specific. ⚠</text>' +
      '<text x="12" y="236" font-size="10" fill="#475569">Guide rails let the pump lift out without entering the well.</text>' +
      '<text x="12" y="250" font-size="10" fill="#475569">NRV stops reverse flow; isolation valve lets you strip it.</text>' +
      '</svg>';
  }

  root.PumpGuide = { figFlow: figFlow, figBernoulli: figBernoulli, figCurve: figCurve, figWell: figWell };
})(typeof window !== 'undefined' ? window : global);
