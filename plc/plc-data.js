/* plc-data.js — content for PLC Basics (global PLC_DATA). Our own wording; facts from the sources listed at the bottom.
 * ⚠ marks things that vary by maker, model, site or software version, or that we could not confirm from a primary source.
 */
(function () {
  const W = '<span class="flag">⚠</span>';
  const SOURCES = [
    { id: 'rw_ton', t: 'Rockwell Automation — Studio 5000 Logix Designer online help: Timer On Delay (TON)', u: 'https://www.rockwellautomation.com/en-us/docs/studio-5000-logix-designer/39-00/contents-ditamap/instruction-set/timer-and-counter-instructions/timer-on-delay--ton-.html', n: 'TIMER members .EN .TT .DN .PRE .ACC (ms); rung false clears ACC and bits.' },
    { id: 'rw_ctu', t: 'Rockwell Automation — Studio 5000 Logix Designer online help: Count Up (CTU)', u: 'https://www.rockwellautomation.com/en-us/docs/studio-5000-logix-designer/38-01/contents-ditamap/instruction-set/timer-and-counter-instructions/count-up--ctu-.html', n: 'Counts on false-to-true; .CU .DN .OV; prescan sets .CU; RES clears the counter.' },
    { id: 'rw_lit', t: 'Rockwell Automation Literature Library — Logix 5000 Controllers General Instructions; SLC 500 Instruction Set (1747-RM001); SLC 500 Addressing (5000-RM005)', u: 'https://literature.rockwellautomation.com/', n: 'Further reading. Titles found by search; the PDFs could not be fetched from here (403), so nothing in this app is taken from them directly.' },
    { id: 'plcsim_timers', t: 'PLC Simulation Software — PLC timer instructions: TON, TOF, TP and RTO explained', u: 'https://plcsimulationsoftware.com/plc-timers', n: 'TOF and RTO bit behaviour, IEC equivalents. Secondary source.' },
    { id: 'plcsim_addr', t: 'PLC Simulation Software — Allen-Bradley addressing and tag cheat sheet (Logix and SLC)', u: 'https://plcsimulationsoftware.com/vendor-references/allen-bradley/addressing-cheat-sheet', n: 'Tag vs file addressing, default file numbers B3 T4 C5 N7 F8. Secondary source.' },
    { id: 'plcsim_price', t: 'PLC Simulation Software — Studio 5000 price: how much does a licence cost? (2026)', u: 'https://plcsimulationsoftware.com/studio-5000-price', n: 'No published list price; editions; CCW Standard free for Micro800. Secondary source.' },
    { id: 'plcco_lic', t: 'PLC Company — Studio 5000 licence types: every edition compared', u: 'https://www.plc.company/blog/studio-5000-license-types', n: 'Seven editions; Mini/Lite cover CompactLogix, Compact GuardLogix and LogixEdge only; Logix Designer not free. Secondary source.' },
    { id: 'ctl_rsl', t: 'Control.com — Tutorial: RSLogix for SLC and MicroLogix PLCs', u: 'https://control.com/technical-articles/tutorial-rslogix-for-slc-and-micrologix-plcs/', n: 'RSLogix Micro Starter Lite is free (MicroLogix 1000/1100), discontinued around 2017 but still downloadable; RSLinx Classic Lite.' },
    { id: 'ad_3wire', t: 'AutomationDirect — How to connect 3-wire sinking and sourcing devices to PLC input modules', u: 'https://library.automationdirect.com/3-wire-sinking-sourcing-devices-plc-input-modules/', n: 'Sinking/sourcing is DC only; NPN (sinking) device needs a sourcing input and vice versa.' },
    { id: 'ad_sensor', t: 'AutomationDirect — Sensor training (PDF)', u: 'https://cdn.automationdirect.com/static/support/techqa/Sensor_Training.pdf', n: 'Free training material; approach emulated.' },
    { id: 'ne43', t: 'Johdota — 4–20 mA transmitter: wiring, live zero and NAMUR NE 43', u: 'https://johdota.fi/en/guide/4-20ma-transmitter', n: 'Two-wire loop, live zero, fault at ≤ 3.6 mA or ≥ 21 mA.' },
    { id: 'plcacademy', t: 'PLC Academy — PLC ladder logic programming tutorial (basics)', u: 'https://www.plcacademy.com/ladder-logic-tutorial/', n: 'Free tutorial; approach to teaching ladder emulated, not copied.' },
    { id: 'realpars', t: 'RealPars — What is a programmable logic controller (PLC)?', u: 'https://www.realpars.com/blog/what-is-a-plc', n: 'PLC as an industrial computer; PLC vs relay logic. Free article; approach emulated.' },
    { id: 'sce', t: 'Siemens — SCE (Siemens Automation Cooperates with Education) learning resources', u: 'https://www.siemens.com/sce', n: 'Free curriculum for TIA Portal/S7; used as a model for structure only.' },
    { id: 'plcopen', t: 'PLCopen — Standards (IEC 61131-3 programming languages)', u: 'https://www.plcopen.org/standards/', n: 'IEC 61131-3 is the basis for PLC programming languages.' },
    { id: 'ss_wp7', t: 'Strategic Safety — White Paper 7: Safety related control systems', u: 'http://www.strategicsafety.co.uk/pdf/WhitePapers/WhitePaper7-SafetyRelatedControlSystems.pdf', n: 'A standard PLC should not be relied on alone for a safety function; PLC may monitor the safety system.' },
    { id: 'hsg238', t: 'HSE — HSG238 Out of control: why control systems go wrong and how to prevent failure', u: 'https://www.hse.gov.uk/pubns/books/hsg238.htm', n: 'UK guidance on control system failures.' },
    { id: 'l22', t: 'HSE — L22 Safe use of work equipment (PUWER 1998 ACOP and guidance)', u: 'https://www.hse.gov.uk/pubns/books/l22.htm', n: 'Duties on controls, stop controls and isolation of work equipment.' },
    { id: 'hsg85', t: 'HSE — HSG85 Electricity at work: safe working practices', u: 'https://www.hse.gov.uk/pubns/books/hsg85.htm', n: 'Safe isolation and working on or near electrical equipment.' },
    { id: 'wits', t: 'WITS Protocol Standards Association — How Thames Water has adopted the WITS protocol', u: 'https://www.witsprotocol.org/thames-water-adopted-wits-protocol/', n: 'Water Industry Telemetry Standards protocol based on DNP3; RTUs reporting to SCADA.' },
    { id: 'wartens', t: 'Wartens — Telemetry outstation replacement and the PSTN switch-off', u: 'https://wartens.com/uk/news/telemetry-outstation-replacement-pstn-switch-off', n: 'Outstation/RTU role; Openreach analogue lines going digital by 31 January 2027.' },
  ];

  const tbl = (head, rows, cls) => '<div class="scroll"><table class="data ' + (cls || 'how') + '"><thead><tr>' + head.map((h) => '<th class="l">' + h + '</th>').join('') + '</tr></thead><tbody>' + rows.map((r) => '<tr>' + r.map((c) => '<td class="l">' + c + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>';
  const ul = (items) => '<ul class="list">' + items.map((i) => '<li>' + i + '</li>').join('') + '</ul>';
  const c = (t) => '<span class="code">' + t + '</span>';

  // ---------- diagrams (own drawings; every label sits well inside its box) ----------
  const SVG_SCAN = '<svg class="dia" viewBox="0 0 320 250" role="img" aria-label="PLC scan cycle">' +
    '<defs><marker id="plc-ar" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="#5d6b7a"/></marker></defs>' +
    [['1  Read inputs', 'copy every input into memory', 14], ['2  Run the program', 'rung 0 to the end, left to right', 74], ['3  Write outputs', 'copy results to the output cards', 134], ['4  Housekeeping', 'comms, diagnostics, then repeat', 194]].map((b) =>
      '<rect x="40" y="' + b[2] + '" width="220" height="44" rx="8" fill="#eef3f9" stroke="#0b5cad"/>' +
      '<text x="150" y="' + (b[2] + 19) + '" text-anchor="middle" font-size="13" font-weight="700" fill="#1d2733">' + b[0] + '</text>' +
      '<text x="150" y="' + (b[2] + 35) + '" text-anchor="middle" font-size="11" fill="#5d6b7a">' + b[1] + '</text>').join('') +
    '<path d="M150,58 V72 M150,118 V132 M150,178 V192" stroke="#5d6b7a" stroke-width="2" marker-end="url(#plc-ar)"/>' +
    '<path d="M260,216 H292 V36 H264" fill="none" stroke="#5d6b7a" stroke-width="2" marker-end="url(#plc-ar)"/>' +
    '</svg>';

  const sensor = (x, title, sub, pnp) => {
    // simple 3-wire sensor to input card. pnp: sensor switches +24 V to the input (input card sinks to 0 V)
    let s = '<rect x="' + x + '" y="8" width="150" height="208" rx="8" fill="#fbfcfe" stroke="#dde3ea"/>' +
      '<text x="' + (x + 75) + '" y="26" text-anchor="middle" font-size="12" font-weight="700" fill="#1d2733">' + title + '</text>' +
      '<text x="' + (x + 75) + '" y="41" text-anchor="middle" font-size="10" fill="#5d6b7a">' + sub + '</text>' +
      '<text x="' + (x + 8) + '" y="64" font-size="10" fill="#c0392b">+24 V</text>' +
      '<text x="' + (x + 8) + '" y="192" font-size="10" fill="#1d2733">0 V</text>' +
      '<line x1="' + (x + 40) + '" y1="60" x2="' + (x + 142) + '" y2="60" stroke="#c0392b" stroke-width="2"/>' +
      '<line x1="' + (x + 30) + '" y1="188" x2="' + (x + 142) + '" y2="188" stroke="#1d2733" stroke-width="2"/>' +
      '<rect x="' + (x + 14) + '" y="96" width="50" height="56" rx="5" fill="#fff" stroke="#0b5cad"/>' +
      '<text x="' + (x + 39) + '" y="121" text-anchor="middle" font-size="10" font-weight="700" fill="#0b5cad">' + (pnp ? 'PNP' : 'NPN') + '</text>' +
      '<text x="' + (x + 39) + '" y="137" text-anchor="middle" font-size="9" fill="#5d6b7a">sensor</text>' +
      '<line x1="' + (x + 26) + '" y1="60" x2="' + (x + 26) + '" y2="96" stroke="#c0392b" stroke-width="2"/>' +
      '<line x1="' + (x + 52) + '" y1="152" x2="' + (x + 52) + '" y2="188" stroke="#1d2733" stroke-width="2"/>' +
      '<rect x="' + (x + 96) + '" y="96" width="46" height="56" rx="5" fill="#fff" stroke="#5d6b7a"/>' +
      '<text x="' + (x + 119) + '" y="118" text-anchor="middle" font-size="9" font-weight="700" fill="#1d2733">input</text>' +
      '<text x="' + (x + 119) + '" y="131" text-anchor="middle" font-size="9" fill="#5d6b7a">' + (pnp ? 'sinking' : 'sourcing') + '</text>' +
      '<line x1="' + (x + 64) + '" y1="124" x2="' + (x + 96) + '" y2="124" stroke="#1a8a4a" stroke-width="2"/>' +
      '<text x="' + (x + 80) + '" y="117" text-anchor="middle" font-size="9" fill="#1a8a4a">signal</text>' +
      (pnp ? '<line x1="' + (x + 119) + '" y1="152" x2="' + (x + 119) + '" y2="188" stroke="#1d2733" stroke-width="2"/>'
        : '<line x1="' + (x + 119) + '" y1="60" x2="' + (x + 119) + '" y2="96" stroke="#c0392b" stroke-width="2"/>') +
      '<text x="' + (x + 75) + '" y="206" text-anchor="middle" font-size="9" fill="#5d6b7a">' + (pnp ? 'signal = +24 V when on' : 'signal = 0 V when on') + '</text>';
    return s;
  };
  const SVG_SINK = '<svg class="dia" viewBox="0 0 320 222" role="img" aria-label="PNP and NPN sensor wiring">' + sensor(4, 'PNP = sourcing', 'switches +24 V', true) + sensor(166, 'NPN = sinking', 'switches 0 V', false) + '</svg>';

  const SVG_LOOP = '<svg class="dia" viewBox="0 0 320 170" role="img" aria-label="Two-wire 4 to 20 mA loop">' +
    '<rect x="12" y="50" width="82" height="70" rx="8" fill="#eef3f9" stroke="#0b5cad"/>' +
    '<text x="53" y="80" text-anchor="middle" font-size="12" font-weight="700" fill="#1d2733">24 V DC</text><text x="53" y="97" text-anchor="middle" font-size="10" fill="#5d6b7a">supply</text>' +
    '<rect x="120" y="10" width="86" height="56" rx="8" fill="#fff" stroke="#5d6b7a"/>' +
    '<text x="163" y="34" text-anchor="middle" font-size="12" font-weight="700" fill="#1d2733">Transmitter</text><text x="163" y="51" text-anchor="middle" font-size="10" fill="#5d6b7a">sets the current</text>' +
    '<rect x="226" y="98" width="86" height="56" rx="8" fill="#fff" stroke="#5d6b7a"/>' +
    '<text x="269" y="122" text-anchor="middle" font-size="12" font-weight="700" fill="#1d2733">PLC AI</text><text x="269" y="139" text-anchor="middle" font-size="10" fill="#5d6b7a">measures it</text>' +
    '<path d="M94,62 H108 V38 H120" fill="none" stroke="#c0392b" stroke-width="2"/>' +
    '<path d="M206,38 H269 V98" fill="none" stroke="#1a8a4a" stroke-width="2"/>' +
    '<path d="M226,126 H108 V108 H94" fill="none" stroke="#1d2733" stroke-width="2"/>' +
    '<text x="166" y="146" text-anchor="middle" font-size="10" fill="#5d6b7a">same current all round the loop</text>' +
    '</svg>';

  const SVG_TELEM = '<svg class="dia" viewBox="0 0 320 300" role="img" aria-label="Water site control layers">' +
    [['Control room SCADA', 'regional overview, alarms, trends', 10], ['Telemetry link', 'radio, cellular/IP, older: phone line', 70], ['Outstation / RTU', 'collects site signals, logs, reports', 130], ['Site PLC + local HMI', 'runs the pumps and plant', 190], ['Field devices', 'floats, transmitters, starters, VSDs', 250]].map((b, i) =>
      '<rect x="30" y="' + b[2] + '" width="260" height="42" rx="8" fill="' + (i === 1 ? '#fff6e8' : '#eef3f9') + '" stroke="' + (i === 1 ? '#a05a00' : '#0b5cad') + '"/>' +
      '<text x="160" y="' + (b[2] + 18) + '" text-anchor="middle" font-size="13" font-weight="700" fill="#1d2733">' + b[0] + '</text>' +
      '<text x="160" y="' + (b[2] + 34) + '" text-anchor="middle" font-size="10.5" fill="#5d6b7a">' + b[1] + '</text>').join('') +
    '<path d="M160,52 V70 M160,112 V130 M160,172 V190 M160,232 V250" stroke="#5d6b7a" stroke-width="2"/>' +
    '</svg>';

  const PAGES = {
    basics: [
      { h: 'What a PLC is', src: ['realpars', 'sce'], html:
        '<p>A programmable logic controller is a computer built for plant rooms and kiosks: it copes with heat, vibration and electrical noise, and it runs one control program over and over without a desktop operating system getting in the way.</p>' +
        ul(['<b>Inputs</b> tell it what is happening: push buttons, floats, limit switches, pressure and level transmitters, contactor auxiliaries, overload contacts.',
          '<b>The CPU</b> runs the program, which was written on a laptop, downloaded, and then left in <b>Run</b> mode.',
          '<b>Outputs</b> make things happen: contactor and relay coils, solenoid valves, lamps, sounders, speed references to VSDs.']) +
        '<p>For a fitter the useful picture is: <i>a box that replaces a panel full of relays and timers, with lights on every input and output you can read.</i></p>' },
      { h: 'The scan cycle', src: ['realpars', 'plcacademy'], html: SVG_SCAN +
        ul(['The PLC works from a <b>snapshot</b> of the inputs taken at the start of each scan, not from the live terminals.',
          'Rungs are solved in order, top to bottom. A later rung sees what an earlier rung just wrote in the same scan.',
          'If two rungs write the same output with OTE, the <b>last one wins</b>. That is a classic “why won’t it come on?” fault.',
          'A scan typically takes milliseconds. ' + W + ' A pulse shorter than one scan can be missed, which is why fast counting uses dedicated high-speed inputs.',
          W + ' Logix controllers (CompactLogix, ControlLogix) update I/O on their own timing (the RPI) rather than strictly at the start of the scan. The idea above is still the right mental model for learning.']) },
      { h: 'PLC compared with relay logic', src: ['realpars', 'plcacademy'], html: tbl(['', 'Relay panel', 'PLC'], [
        ['Logic lives in', 'wiring between relays, timers and contacts', 'the program in memory'],
        ['Changing it', 'rewire the panel', 'edit and download (authorised people only)'],
        ['Timers and counters', 'one physical device each', 'as many as memory allows'],
        ['Fault finding', 'meter round the circuit', 'I/O LEDs, then the program online'],
        ['Wears out', 'contacts and coils', 'only the I/O and field devices'],
        ['Still used for', 'safety circuits, simple starters', 'sequence, interlocks, telemetry, alarms']]) +
        '<p class="note">Ladder logic was designed to look like a relay drawing so electricians could read it. Rails are the supply, rungs are circuits, contacts and coils are bits in memory.</p>' },
      { h: 'Digital (discrete) inputs and outputs', src: ['ad_3wire', 'plcacademy'], html: ul([
        'A digital input is ON or OFF. In UK and European plant the control voltage is most often 24 V DC. ' + W + ' Some older panels use 110 V AC inputs, so check the drawing before you meter.',
        'Outputs come as <b>relay</b> (any voltage, slow, contacts wear), <b>transistor</b> (DC, fast, sinking or sourcing) or <b>triac</b> (AC). They usually drive an interposing relay or contactor coil, not the motor.',
        '<b>NO and NC are about the field device, not the program.</b> A stop button is wired NC so its input is ON when healthy; a broken wire then looks like “stop pressed”, which fails safe.',
        'Each input and output has an LED on the card. The LED shows what the card sees or is driving, which is the first thing to look at when fault finding.']) },
      { h: 'Sinking, sourcing, PNP and NPN', src: ['ad_3wire', 'ad_sensor'], html: SVG_SINK +
        ul(['Only applies to <b>DC</b> circuits, because current flows one way.',
          '<b>PNP sensor = sourcing</b>: it switches +24 V out on its signal wire. It needs a <b>sinking</b> input, whose common goes to 0 V.',
          '<b>NPN sensor = sinking</b>: it switches its signal wire to 0 V. It needs a <b>sourcing</b> input, whose common goes to +24 V.',
          'Mix them up and nothing is damaged in most cases, but the input never turns on.',
          'Some cards are sink/source: the choice is made by wiring the common to 0 V or +24 V, and all points on that common then work the same way.',
          W + ' PNP is the usual choice in UK and European plant. Always read the sensor label (it will say PNP or NPN, NO or NC).']) },
      { h: '4–20 mA analogue signals', src: ['ne43'], html: SVG_LOOP +
        ul(['A transmitter (level, pressure, flow, temperature) turns its range into a current: <b>4 mA = bottom of range, 20 mA = top</b>.',
          'The 4 mA “live zero” means a healthy loop at the bottom of range still carries current, so 0 mA means a broken wire or no supply rather than an empty tank.',
          'NAMUR NE 43 fault levels: <b>≤ 3.6 mA or ≥ 21 mA</b> means a fault. ' + W + ' Many PLCs and transmitters use these limits, but alarm points are set per site.',
          'A <b>two-wire</b> (loop-powered) transmitter takes its power from the same loop: +24 V → transmitter + → transmitter − → analogue input → 0 V.',
          'Current is the same everywhere in a series loop, so long cable runs don’t change the reading as long as there is enough supply voltage.',
          'Across a 250 Ω resistor, 4–20 mA is 1–5 V (Ohm’s law). Some input cards measure it that way.']) },
      { calc: 'scale' },
    ],

    hardware: [
      { h: 'What is in the panel', src: ['realpars', 'sce'], html: ul([
        '<b>Power supply</b>: usually 24 V DC for the PLC and its I/O.',
        '<b>CPU / controller</b>: runs the program; has a key switch or mode selector (Run / Program / Remote) on many models and status LEDs.',
        '<b>I/O modules (cards)</b>: digital in, digital out, analogue in, analogue out. Each sits in a <b>slot</b>, and the slot number is part of its address.',
        '<b>Rack / chassis / backplane</b>: holds the cards and carries power and data between them. Smaller PLCs clip onto DIN rail instead.',
        '<b>Comms</b>: Ethernet (EtherNet/IP on Allen-Bradley, PROFINET on Siemens), serial, or a link to the telemetry outstation.',
        '<b>Remote I/O</b>: a card rack out in the plant linked back by network cable, so fewer long multicore runs.',
        '<b>Compact vs modular</b>: a compact PLC has the CPU and some I/O in one block (MicroLogix, Micro800). A modular one is built from separate cards (CompactLogix, ControlLogix, SLC 500).']) },
      { h: 'Allen-Bradley families you may meet', src: ['plcsim_price', 'plcco_lic', 'ctl_rsl', 'plcsim_addr'], html: tbl(['Family', 'Software', 'Addressing'], [
        ['Micro800 (Micro810/820/850/870)', 'Connected Components Workbench (CCW)', 'variables (tag style)'],
        ['MicroLogix 1000/1100/1400 ' + W, 'RSLogix 500 or RSLogix Micro', 'files: I:0/0, B3:0/0'],
        ['SLC 500 ' + W, 'RSLogix 500', 'files: I:1/0, T4:0'],
        ['CompactLogix', 'Studio 5000 Logix Designer', 'tags'],
        ['ControlLogix', 'Studio 5000 Logix Designer (Standard edition or higher)', 'tags'],
        ['PLC-5 ' + W, 'RSLogix 5', 'files (older)']]) +
        '<p class="note">' + W + ' MicroLogix, SLC 500 and PLC-5 are older families. They are still found on sites, but check Rockwell’s product lifecycle status before assuming spares are available.</p>' },
      { h: 'Software and licences (checked December 2026)', src: ['plcsim_price', 'plcco_lic', 'ctl_rsl'], html: ul([
        '<b>Connected Components Workbench, Standard Edition</b>: free from Rockwell, for Micro800 controllers only. A good way to practise real AB-style ladder at home.',
        '<b>RSLogix Micro Starter Lite</b>: free, for MicroLogix 1000 and 1100. ' + W + ' Discontinued around 2017 but still downloadable at the time of writing; you may also need RSLinx Classic Lite for comms.',
        '<b>Studio 5000 Logix Designer</b> (CompactLogix, ControlLogix): <b>not free in any edition</b>. Editions are Mini, Lite, Standard, Standard Networx, Full, Professional and Service. Mini and Lite only cover CompactLogix, Compact GuardLogix and LogixEdge. Sold as a subscription or a perpetual licence; Rockwell does not publish a list price, so get a quote from a distributor. ' + W + ' Editions and terms change; check with Rockwell or your distributor.',
        '<b>Logix Emulate</b> (a software controller for testing): an add-on for some editions, not available for Mini or Lite ' + W + '.',
        'Never connect a personal laptop to a work PLC or network. Use your company’s approved laptop and follow its change-control rules.']) },
      { h: 'Status LEDs', src: ['rw_lit', 'realpars'], html: '<p>' + W + ' Names and colours vary by model, so treat this as a typical pattern and check the controller manual.</p>' + tbl(['LED', 'Usually means'], [
        ['RUN', 'Green when the controller is in Run mode and executing the program. Off in Program mode.'],
        ['OK', 'Green = healthy. Red or flashing red = a controller fault (the program may have stopped).'],
        ['FORCE', 'Amber when I/O forces are present. Forces override the real inputs or outputs, so take this seriously.'],
        ['I/O', 'Green = talking to all its I/O. Flashing = one or more modules not communicating.'],
        ['BAT', 'Red = battery low or missing (some controllers need it to keep the program through a power cut).'],
        ['Card point LEDs', 'One per input or output; lit when that point is ON. Some cards also have a fault LED per channel.']]) },
      { h: 'Siemens, Schneider and Mitsubishi in brief', src: ['sce'], html: tbl(['Make', 'Common ranges and software', 'Address style'], [
        ['Siemens', 'S7-1200 and S7-1500 (TIA Portal); older S7-300/400 (STEP 7 Classic)', 'I0.0 input, Q0.0 output, M0.0 memory bit; byte.bit, bits 0–7 ' + W],
        ['Schneider Electric', 'Modicon M221/M241 (EcoStruxure Machine Expert), M340/M580 (Control Expert) ' + W, '%I0.0 / %Q0.0 style ' + W],
        ['Mitsubishi', 'MELSEC FX and iQ series (GX Works) ' + W, 'X0 input, Y0 output, M0 relay; FX I/O numbered in octal ' + W]]) +
        '<p class="note">The ideas (scan, I/O, contacts, coils, timers) carry straight across makes. Only names and addresses change. Siemens SCE has free self-study material for TIA Portal.</p>' },
    ],
    address: [
      { h: 'Tag-based: Studio 5000 (CompactLogix, ControlLogix)', src: ['plcsim_addr', 'rw_ton'], html: ul([
        'You create <b>tags</b> with names and data types, e.g. ' + c('Pump1_Run') + ' (BOOL), ' + c('Wet_Well_Level') + ' (REAL), ' + c('T_Start') + ' (TIMER).',
        '<b>Controller-scoped</b> tags can be used by every program; <b>program-scoped</b> tags only inside their own program.',
        'Physical I/O appears as module tags named from the slot, e.g. ' + c('Local:1:I.Data.0') + ' for input 0 of the card in slot 1. ' + W + ' The exact form depends on the module type and whether it is local or remote.',
        'Good practice is an <b>alias</b> tag such as ' + c('Start_PB') + ' pointing at the module tag, so the program reads in plain words.',
        'Structure members use a dot: ' + c('T_Start.DN') + ', ' + c('T_Start.ACC') + ', ' + c('C_Starts.PRE') + '. Bits of a DINT: ' + c('Status.5') + '. Arrays: ' + c('Level[3]') + '.',
        'Logix timers count in <b>milliseconds</b>: a 5 s preset is 5000.']) },
      { h: 'File-based: RSLogix 500 (MicroLogix, SLC 500)', src: ['plcsim_addr', 'rw_lit'], html: tbl(['File', 'Holds', 'Example'], [
        ['O0', 'Outputs', c('O:0/3') + ' output word 0 (slot 0), bit 3'],
        ['I1', 'Inputs', c('I:0/0') + ' MicroLogix built-in input 0; ' + c('I:1/0') + ' SLC card in slot 1'],
        ['S2', 'Status (processor flags)', c('S:1/15') + ' first-scan bit ' + W],
        ['B3', 'Binary (internal bits)', c('B3:0/5') + ' word 0, bit 5'],
        ['T4', 'Timers', c('T4:0') + ', ' + c('T4:0/DN') + ', ' + c('T4:0.ACC')],
        ['C5', 'Counters', c('C5:0') + ', ' + c('C5:0/DN') + ', ' + c('C5:0.ACC')],
        ['R6', 'Control (file and sequencer instructions)', c('R6:0')],
        ['N7', 'Integers (16-bit)', c('N7:0') + ', bit ' + c('N7:0/3')],
        ['F8', 'Floating point ' + W, c('F8:0')]]) +
        ul(['These file numbers are the defaults. A program can add more (B10, N11…), so check the data file list in the project.',
          W + ' RSLogix 500 timers have a time base (for example 1.0 s or 0.01 s, and 0.001 s on some MicroLogix), so the preset is a count of time-base units, not always milliseconds.',
          'Symbols and descriptions can be attached to addresses, which is how you find out that ' + c('I:0/2') + ' is the wet-well high float.']) },
      { h: 'Siemens S7 side note', src: ['sce'], html: ul([
        'Bit addresses are <b>byte.bit</b> with bits 0–7: ' + c('I0.0') + ' to ' + c('I0.7') + ', then ' + c('I1.0') + '. Outputs ' + c('Q0.0') + ', memory bits ' + c('M0.0') + '.',
        'Bytes, words and double words: ' + c('IB0') + ', ' + c('IW64') + ', ' + c('MD10') + '. ' + W + ' Analogue channel addresses depend on the hardware configuration.',
        'In S7-1200/1500, timers and counters are IEC function blocks with their own instance data block: ' + c('"T_Start".Q') + ' is the done output, ' + c('.ET') + ' the elapsed time. ' + W + ' S7-300/400 also had numbered S5 timers (T1, T2…).',
        'Siemens draws the same contacts and coils; the instruction names differ (see below).']) },
      { h: 'Instruction names across makes', src: ['plcsim_timers', 'plcsim_addr', 'rw_ton', 'rw_ctu'], html: tbl(['Allen-Bradley', 'Symbol', 'IEC / Siemens ' + W], [
        ['XIC examine if closed', c('-| |-'), 'normally open contact'],
        ['XIO examine if open', c('-|/|-'), 'normally closed contact'],
        ['OTE output energise', c('-( )-'), 'coil'],
        ['OTL output latch', c('-(L)-'), 'set coil (S)'],
        ['OTU output unlatch', c('-(U)-'), 'reset coil (R)'],
        ['TON timer on delay', 'box', 'TON'],
        ['TOF timer off delay', 'box', 'TOF'],
        ['RTO retentive timer on', 'box', 'TONR (Siemens)'],
        ['CTU count up', 'box', 'CTU'],
        ['CTD count down', 'box', 'CTD'],
        ['RES reset', c('-(RES)-'), 'reset input on the timer/counter block']]) },
      { h: 'One rung, three ways', src: ['plcsim_addr'], html: '<p>The start/stop latch from Practice, with Start on input 0, Stop on input 1 and the motor on output 0:</p>' + tbl(['Style', 'Rung'], [
        ['Logix tags', c('BST XIC(Start_PB) NXB XIC(Motor_Run) BND XIC(Stop_PB) OTE(Motor_Run)')],
        ['RSLogix 500', c('BST XIC I:0/0 NXB XIC O:0/0 BND XIC I:0/1 OTE O:0/0')],
        ['Siemens', c('(I0.0 OR Q0.0) AND I0.1 = Q0.0')]]) +
        '<p class="note">The Logix line is in “neutral text”, the plain-text form Studio 5000 uses for rungs ' + W + '. The Practice editor uses the same form.</p>' },
    ],

    languages: [
      { h: 'IEC 61131-3 languages', src: ['plcopen', 'plcco_lic'], html: tbl(['Language', 'Looks like', 'Good for'], [
        ['Ladder Diagram (LD)', 'relay drawing: rails, rungs, contacts, coils', 'interlocks, motor control; easiest for electricians and fitters to read online'],
        ['Function Block Diagram (FBD)', 'blocks wired together', 'analogue control, PID loops, process plant'],
        ['Structured Text (ST)', 'text like Pascal', 'maths, data handling, loops'],
        ['Sequential Function Chart (SFC)', 'steps and transitions', 'sequences such as filter backwash or batch steps'],
        ['Instruction List (IL)', 'assembler-like text', W + ' deprecated in later editions of the standard; rarely seen now']]) +
        '<p class="note">' + W + ' Studio 5000 offers ladder in every edition; FBD, ST and SFC are included in some editions and paid add-ons in others. Siemens calls ladder LAD and structured text SCL.</p>' },
      { h: 'Reading ladder', src: ['plcacademy', 'rw_ton'], html: ul([
        'Power flows from the <b>left rail</b> to the right along each <b>rung</b>. Instructions in a line are AND; a <b>branch</b> (parallel path) is OR.',
        '<b>XIC</b> is true when its bit is 1. <b>XIO</b> is true when its bit is 0. They describe the <b>bit in memory</b>, not whether the field contact is NO or NC.',
        'So a healthy NC stop button (input ON) is examined with <b>XIC</b>. This is the point beginners trip on most.',
        'Outputs sit on the right. <b>OTE</b> follows the rung: on when true, off when false. <b>OTL/OTU</b> set and reset a bit that stays put until told otherwise, including, on many controllers, through a power cycle ' + W + '.',
        'Online, Studio 5000 highlights true instructions and powered paths (green by default) ' + W + '. The Practice tab does the same.']) },
      { h: 'Instruction reference (Allen-Bradley)', src: ['rw_ton', 'rw_ctu', 'plcsim_timers'], html: tbl(['Instr.', 'What it does'], [
        ['XIC', 'True if the bit is 1.'],
        ['XIO', 'True if the bit is 0.'],
        ['OTE', 'Writes the rung result to the bit, every scan.'],
        ['OTL', 'Rung true: sets the bit to 1. Rung false: leaves it alone.'],
        ['OTU', 'Rung true: sets the bit to 0. Rung false: leaves it alone.'],
        ['TON', 'Rung true: ACC counts up; .TT on while timing; .DN on when ACC reaches PRE. Rung false: ACC and bits reset straight away.'],
        ['TOF', 'Rung true: .DN on at once, ACC 0. Rung false: times; .DN goes off when ACC reaches PRE. Use .DN to keep something running after a stop.'],
        ['RTO', 'Like TON, but keeps ACC when the rung goes false (adds up run time). Only RES clears it.'],
        ['CTU', 'Adds 1 to ACC on each false-to-true change of the rung. .DN on when ACC ≥ PRE.'],
        ['CTD', 'Takes 1 off ACC on each false-to-true change. .DN on while ACC ≥ PRE.'],
        ['RES', 'Rung true: clears the timer or counter named (ACC and status bits).']]) +
        '<p class="note">.EN shows the rung condition. Logix: ACC and PRE in ms for timers. ' + W + ' RES on a counter clears its status bits; check the instruction help for exact bit behaviour on your controller.</p>' },
      { h: 'Function blocks and structured text in brief', src: ['plcopen', 'plcsim_timers'], html:
        '<p>The same start/stop latch written two other ways:</p>' +
        '<p><b>Structured text</b></p><pre class="pre">Motor_Run := (Start_PB OR Motor_Run) AND Stop_PB;</pre>' +
        '<p><b>Function block diagram</b>: an OR block takes Start_PB and Motor_Run; its output and Stop_PB feed an AND block; the AND output drives Motor_Run.</p>' +
        '<p>A timer in ST is a function block call, e.g. <span class="code">T_Start(IN := Auto_Sel, PT := T#5S);</span> then use <span class="code">T_Start.Q</span>. ' + W + ' Syntax varies by software; Logix ST uses its own timer instructions.</p>' },
      { h: 'Good habits', src: ['plcacademy', 'hsg238'], html: ul([
        'One OTE per output. Writing the same coil on two rungs means only the last one counts.',
        'Name tags and add descriptions so the next person can follow it at 3 a.m.',
        'Keep stops and trips fail-safe: NC field contacts examined with XIC.',
        'Don’t use OTL for things that must drop out on a power cut or fault unless that is really intended.',
        'Safety functions do not belong in standard PLC code (see Safety).']) },
    ],
    water: [
      { h: 'How a water site is controlled', src: ['wartens', 'wits'], html: SVG_TELEM +
        ul(['<b>Field devices</b>: floats, ultrasonic or pressure level transmitters, flow meters, pressure switches, motor starters and VSDs.',
          '<b>Site PLC</b>: does the local control (pump starts and stops, interlocks, sequences) and keeps the site running if the telemetry link is lost.',
          '<b>Local HMI</b>: touch screen at the panel for operators and fitters: status, alarms, setpoints, hand/auto.',
          '<b>Outstation / RTU</b> (remote terminal unit): collects levels, pump states and alarms and sends them to the control centre. On small sites it may do the control itself; on larger sites it talks to the PLC.',
          '<b>SCADA</b>: the control-room system that shows many sites at once, raises alarms, keeps trends and can send commands and setpoints.',
          W + ' The split between PLC and RTU varies by site age and by water company. Your site drawings and functional design spec are the real reference.']) },
      { h: 'Telemetry in UK water', src: ['wits', 'wartens'], html: ul([
        '<b>WITS</b> (Water Industry Telemetry Standards) is a DNP3-based protocol agreed across the UK water industry so RTUs from different makers report to SCADA in the same way.',
        'Older outstations used dial-up or leased copper lines. Openreach is moving traditional phone lines to digital (target 31 January 2027), so many sites are moving to IP over cellular or broadband. ' + W + ' Your company’s programme and dates may differ.',
        'A good RTU keeps time-stamped events through a comms outage and sends them when the link returns.',
        'Typical signals sent: pump running and tripped, levels, flows, power fail, high-level alarms, intruder and door switches. ' + W + ' Signal lists are site-specific.']) },
      { h: 'Pump control ideas', src: ['wartens'], html: tbl(['Term', 'Meaning'], [
        ['Duty', 'The pump that runs first on demand.'],
        ['Standby', 'Takes over if the duty pump is tripped or unavailable.'],
        ['Assist', 'Second pump started at a higher level when one is not keeping up.'],
        ['Duty rotation', 'Changes which pump is duty (each start, each day, or by run hours) to share wear. ' + W + ' Method set in the functional design.'],
        ['Available', 'Healthy, not tripped, in Auto, isolator on. Usually a combination of several signals.'],
        ['Starts per hour', 'Limit to protect the motor and starter. ' + W + ' Value from the motor/pump maker.'],
        ['Hand / Off / Auto', 'Selector at the panel. ' + W + ' On some sites Hand runs the pump through hardwired logic, bypassing the PLC; on others it goes through the PLC. Check before relying on it.']]) },
      { h: 'Level control', src: ['ne43'], html: ul([
        '<b>Floats</b> give fixed switch points (low, high, high-high). Simple and robust; used as the primary control on small sumps or as backup on bigger ones.',
        '<b>Ultrasonic or radar</b> transmitters above the liquid, or <b>hydrostatic pressure</b> transducers below, give a continuous 4–20 mA level. Start and stop levels are then setpoints in the PLC, easy to change from HMI or SCADA.',
        'A common arrangement is a level transmitter for control plus a separate high-level float alarm, so one failed instrument does not cause a spill unnoticed. ' + W,
        'Watch for: a stuck float, rag on a pressure transducer, foam or spiders fooling an ultrasonic, and a 4–20 mA signal at 3.6 mA or below (broken loop).']) },
      { h: 'Practise it', html: '<p>The Practice tab has <b>Sump level</b> and <b>Duty/standby pumps</b> exercises built on these ideas. <a href="#" data-tab="practice">Open Practice</a></p>' },
    ],

    safety: [
      { h: 'Interlock or safety function?', src: ['ss_wp7', 'l22'], html: tbl(['', 'Control interlock', 'Safety function'], [
        ['Example', 'don’t start the pump on low wet-well level', 'emergency stop; guard interlock on a machine'],
        ['Purpose', 'protects the plant and the process', 'protects people'],
        ['Done by', 'standard PLC logic', 'safety relay, safety controller or hardwired circuit designed to the right standard'],
        ['Can be changed by', 'authorised controls staff under change control', 'only through a formal safety design and validation process']]) +
        '<p class="note">' + W + ' The design standards (BS EN ISO 13849-1, BS EN 62061, BS EN 60204-1) are for designers. For a fitter the key point is knowing which is which.</p>' },
      { h: 'Never rely on a standard PLC for an e-stop', src: ['ss_wp7', 'l22', 'hsg238'], html: ul([
        'A standard PLC can fail in ways nobody can predict: a stuck output transistor, a program error, a forced bit, a bad download.',
        'Emergency stops and guard interlocks should act through a <b>safety relay or safety-rated controller</b> that removes power from the contactor directly, usually with duplicated (dual-channel) contacts and monitoring.',
        'The PLC can still be <b>told</b> the e-stop has been pressed (so it can alarm and reset its sequence), but it must not be the only thing stopping the machine.',
        W + ' Safety PLCs (for example Allen-Bradley GuardLogix, Siemens F-CPUs) are designed for safety functions. They are a different product with their own rules; a standard CompactLogix is not one.']) },
      { h: 'Isolation is not the PLC', src: ['hsg85', 'l22'], html: ul([
        'A PLC output being OFF, a pump showing “stopped” on SCADA, or an e-stop being pressed is <b>not</b> isolation.',
        'Water sites start pumps <b>automatically</b> from level, timers and telemetry. Assume anything can start at any moment until it is isolated.',
        'Isolate at the proper point, lock off with your own lock, prove dead with an approved tester, and follow your company’s permit and safe system of work.',
        'Remember stored energy: pressurised pipework, hydraulic accumulators, standing water columns, and VSD capacitors.']) },
      { h: 'No unauthorised changes or forcing', src: ['hsg238', 'l22'], html: ul([
        '<b>Online edits</b>, <b>downloads</b> and <b>forces</b> change how plant behaves. Only authorised people should make them, under your company’s change-control procedure.',
        'A <b>force</b> makes the PLC treat an input or output as ON or OFF whatever the real signal is. It can start plant, hide a fault, or defeat an interlock. Check the FORCE LED and ask before working on plant with forces present.',
        'Never bypass an interlock with a link wire or a force to “get it running”. Report it and get it fixed properly.',
        'Looking is fine: going online to <b>read</b> status with approved software and permission helps fault finding without changing anything.',
        'Keep a copy of the program version that was running. Changes should be recorded and the backup updated.']) },
    ],
    faults: [
      { h: 'Where to start', src: ['realpars', 'hsg85'], html: '<ol class="steps">' + [
        'Read the HMI or SCADA alarm first. It often names the fault (overload trip, low level, comms fail).',
        'Check the obvious: isolator on, selector in Auto, e-stop reset, overload reset, MCBs and fuses.',
        'Decide whether it is mechanical, electrical or control. Is the PLC asking the pump to run?',
        'Look at the I/O LEDs: they split the problem into “field side” and “program side”.',
        'Ask a controls engineer to go online if the logic is not doing what you expect. Don’t edit or force.'].map((s) => '<li>' + s + '</li>').join('') + '</ol>' },
      { h: 'Using input and output LEDs', src: ['ad_3wire', 'realpars'], html: tbl(['What you see', 'Likely meaning', 'Next check'], [
        ['Sensor operates, input LED does not change', 'Field side: sensor, wiring, supply, or PNP/NPN mismatch', 'Sensor’s own LED, 24 V at sensor, signal at the terminal'],
        ['Input LED changes, HMI/program does not', 'Program side: wrong address, card fault or comms', 'Controls engineer online; card status LED'],
        ['Output LED on, contactor not pulled in', 'Field side after the card', 'Output fuse, interposing relay, coil voltage, hardwired interlocks in the coil circuit (overload, e-stop)'],
        ['Output LED off when it should be on', 'Logic condition not met', 'Which interlock is missing? HMI status, or read the rung online'],
        ['Input LED flickering', 'Loose wire, failing sensor, chattering float', 'Terminal tightness, cable damage, sensor mounting']]) },
      { h: 'Checking sensors', src: ['ad_3wire', 'ad_sensor'], html: ul([
        '3-wire DC sensors are commonly brown = +24 V, blue = 0 V, black = signal ' + W + ' (check the sensor datasheet).',
        'Measure supply first (brown to blue), then signal to 0 V: a PNP sensor should read about +24 V when on, near 0 V when off.',
        'Most sensors have their own LED. Sensor LED on but PLC input LED off points to the cable or terminals.',
        'Check NO/NC: an NC sensor is ON when nothing is detected. The label tells you.']) },
      { h: '4–20 mA loop checks', src: ['ne43'], html: ul([
        'Use the scaling calculator (Basics tab) to work out what current you <b>should</b> see for the actual level or pressure.',
        'A mA clamp meter reads loop current without breaking the circuit. Otherwise break the loop at a terminal and measure in series. ' + W + ' Some transmitters have test terminals; follow the manual and your permit.',
        '<b>0 mA</b>: open circuit, blown fuse or no supply. <b>About 3.6 mA or less / 21 mA or more</b>: transmitter reporting a fault or over-range. <b>Steady but wrong</b>: calibration, wrong range set, blockage, or the instrument mounted in the wrong place.',
        'Check the loop supply voltage at the transmitter terminals: too little and the reading collapses at the top of the range.',
        'A loop calibrator can inject a known current to prove the PLC card and scaling, separating instrument faults from PLC faults.']) },
      { h: 'Reading online status (watch, don’t touch)', src: ['rw_ton', 'plcsim_addr'], html: ul([
        'Online, true instructions and powered paths are highlighted. Follow the rung from the left: the first instruction that is not true is what is stopping the output.',
        'Use <b>cross-reference</b> to find every rung that uses a tag. If an output never comes on, check whether something else also writes to it.',
        'Watch timer and counter values (.ACC) change live to see if a delay or count is the hold-up.',
        'Check for forces (FORCE LED, or forces shown in the software).',
        'Practice reading power flow safely in the Practice tab first. <a href="#" data-tab="practice">Open Practice</a>']) },
    ],
  };

  const GLOSS = [
    ['Analogue input (AI)', 'Card input that reads a varying signal such as 4–20 mA or 0–10 V.'],
    ['Alias tag', 'Logix tag that points at another tag, often a plain name for a module I/O point.'],
    ['Assist pump', 'Extra pump started at a higher level when the duty pump cannot keep up.'],
    ['Backplane / chassis / rack', 'Frame that holds PLC cards and connects them.'],
    ['BOOL / DINT / REAL', 'Logix data types: one bit; 32-bit whole number; floating-point number.'],
    ['Branch', 'Parallel path on a rung: logical OR. BST starts it, NXB adds a path, BND ends it.'],
    ['CCW', 'Connected Components Workbench: Rockwell software for Micro800; Standard Edition is free.'],
    ['Change control', 'Procedure for approving, recording and backing up program changes.'],
    ['Contact', 'Ladder input instruction (XIC/XIO) that examines a bit.'],
    ['Coil', 'Ladder output instruction (OTE, OTL, OTU) that writes a bit.'],
    ['Cross-reference', 'Software list of every place a tag is used.'],
    ['DNP3', 'Telemetry protocol; WITS is the UK water industry’s profile of it.'],
    ['Download / upload', 'Send a program from laptop to PLC / read it back from the PLC.'],
    ['Duty / standby', 'Pump that runs first / pump that takes over if the duty pump is unavailable.'],
    ['Force', 'Overriding an input or output so the PLC ignores the real signal. Dangerous; authorised use only.'],
    ['FBD', 'Function block diagram language.'],
    ['HMI', 'Human-machine interface: the touch screen at the panel.'],
    ['I/O', 'Inputs and outputs.'],
    ['IEC 61131-3', 'International standard for PLC programming languages.'],
    ['Interlock', 'Logic that stops something happening unless conditions are right.'],
    ['Interposing relay', 'Relay driven by a PLC output to switch a bigger or different-voltage load.'],
    ['Ladder (LD)', 'Graphical PLC language based on relay drawings.'],
    ['Latch / seal-in', 'Rung that holds itself on after the start signal goes, using its own output.'],
    ['Live zero', 'The 4 mA bottom of a 4–20 mA signal, so 0 mA means a fault.'],
    ['Neutral text', 'Plain-text form of a ladder rung, e.g. XIC(A) OTE(B).'],
    ['NO / NC', 'Normally open / normally closed: the state of a field contact when not operated.'],
    ['Online', 'Laptop connected to the running PLC, showing live status.'],
    ['Outstation', 'Site telemetry unit (RTU) that reports to SCADA.'],
    ['PNP / NPN', 'Sensor output type: switches +24 V (sourcing) / switches 0 V (sinking).'],
    ['Prescan', 'Pass the controller makes when entering Run, setting instructions to a known state.'],
    ['PUWER', 'Provision and Use of Work Equipment Regulations 1998 (UK).'],
    ['RPI', 'Requested packet interval: how often a Logix controller and an I/O module exchange data.'],
    ['RTU', 'Remote terminal unit: telemetry outstation.'],
    ['Rung', 'One line of ladder logic, solved left to right.'],
    ['Safety relay', 'Monitored relay unit designed for e-stop and guard circuits.'],
    ['Scaling', 'Converting raw counts or mA into engineering units (m, bar, l/s).'],
    ['Scan', 'One pass of read inputs, solve program, write outputs.'],
    ['SCADA', 'Supervisory control and data acquisition: control-room system for many sites.'],
    ['Sinking / sourcing', 'Whether a device or input connects the signal to 0 V or to +24 V.'],
    ['Slot', 'Position of a card in the rack; part of its address.'],
    ['ST', 'Structured text language.'],
    ['Studio 5000', 'Rockwell’s Logix Designer software for CompactLogix and ControlLogix (licensed).'],
    ['Tag', 'Named piece of data in a Logix controller.'],
    ['Telemetry', 'Remote monitoring and control of sites over a comms link.'],
    ['VSD', 'Variable speed drive (inverter).'],
    ['WITS', 'Water Industry Telemetry Standards: DNP3-based UK water telemetry protocol.'],
  ];
  window.PLC_DATA = { SOURCES, PAGES, GLOSS, W };
})();
