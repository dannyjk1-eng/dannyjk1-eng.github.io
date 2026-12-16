/* exercises.js — practice exercises for PLC Basics (global PLC_EXERCISES).
 * ADDING AN EXERCISE IS DATA ONLY. Copy one object below and change it. The engine (plc-sim.js) is generic.
 * Fields:
 *   id      unique, short, never reuse (progress is saved against it)
 *   title   shown in the list
 *   level   'beginner' | 'intermediate' | 'advanced'
 *   brief   what the logic must do (HTML allowed)
 *   io      every tag the exercise uses, in address order:
 *             { tag, kind: 'in' | 'out' | 'bit' | 'timer' | 'counter', desc, init (inputs: 1 = ON at start), pre (timer ms / counter count) }
 *           Addresses (I:0/0, Local:1:I.Data.0, I0.0 …) are generated from this order, so you never type them.
 *   tests   automated check, run from a fresh start: each step sets inputs, runs for t ms (default 200), then checks tags.
 *             { set: { Tag: 1 }, t: 5000, expect: { Tag: 1, 'T1.DN': 0, 'C1.ACC': 2 }, why: 'shown on pass/fail' }
 *   hints   shown one at a time when a check fails
 *   answer  model answer, one string per rung, in neutral text: XIC(Tag) XIO OTE OTL OTU TON(T,pre,0) TOF RTO CTU(C,pre,0) CTD RES, branches BST … NXB … BND
 *   explain why the model answer works
 * Then run: node /workspace/plc-research/test-answers.js  (every model answer must pass) and bump the cache in sw.js.
 */
(function (root) {
  const EX = [
    {
      id: 'latch', title: 'Start/stop latch (seal-in)', level: 'beginner',
      brief: 'A motor starts when <b>Start_PB</b> is pressed and keeps running after it is released. <b>Stop_PB</b> stops it. Stop_PB is wired <b>normally closed</b>, so its input is ON until somebody presses it (a broken wire then acts like a stop). If both are pressed, Stop must win.',
      io: [
        { tag: 'Start_PB', kind: 'in', desc: 'Start push button (NO)' },
        { tag: 'Stop_PB', kind: 'in', desc: 'Stop push button (NC: ON when not pressed)', init: 1 },
        { tag: 'Motor_Run', kind: 'out', desc: 'Motor contactor coil' },
      ],
      tests: [
        { expect: { Motor_Run: 0 }, why: 'Motor is off at power-up' },
        { set: { Start_PB: 1 }, expect: { Motor_Run: 1 }, why: 'Pressing Start runs the motor' },
        { set: { Start_PB: 0 }, expect: { Motor_Run: 1 }, why: 'Motor keeps running when Start is released (seal-in)' },
        { set: { Stop_PB: 0 }, expect: { Motor_Run: 0 }, why: 'Pressing Stop (contact opens, input OFF) stops the motor' },
        { set: { Stop_PB: 1 }, expect: { Motor_Run: 0 }, why: 'Motor stays off when Stop is released' },
        { set: { Start_PB: 1, Stop_PB: 0 }, expect: { Motor_Run: 0 }, why: 'Stop wins when both are pressed' },
      ],
      hints: [
        'Put a branch (BST … NXB … BND) around Start_PB so the output can hold itself in.',
        'The second path of the branch is an XIC of the output itself: Motor_Run.',
        'Stop_PB is NC, so the input is ON when healthy. Use XIC(Stop_PB) in series after the branch, not XIO.',
      ],
      answer: ['BST XIC(Start_PB) NXB XIC(Motor_Run) BND XIC(Stop_PB) OTE(Motor_Run)'],
      explain: 'The branch gives two ways for power to reach the coil: the Start button, or the motor’s own run bit (the seal-in, like a contactor’s auxiliary contact). The NC stop input sits in series, so opening it breaks the rung whatever the branch is doing.',
    },
    {
      id: 'ton-delay', title: 'Start delay (on-delay timer)', level: 'beginner',
      brief: 'When the <b>Auto_Sel</b> switch is turned on, wait 5 seconds, then run the pump. Turning Auto_Sel off stops the pump at once. If it is switched off during the delay, the delay starts again from zero next time.',
      io: [
        { tag: 'Auto_Sel', kind: 'in', desc: 'Auto selector switch (maintained)' },
        { tag: 'Pump_Run', kind: 'out', desc: 'Pump contactor' },
        { tag: 'T_Start', kind: 'timer', desc: 'Start delay timer, preset 5 s', pre: 5000 },
      ],
      tests: [
        { set: { Auto_Sel: 1 }, t: 2000, expect: { Pump_Run: 0, 'T_Start.TT': 1 }, why: 'Pump waits while the timer is timing' },
        { t: 3500, expect: { Pump_Run: 1, 'T_Start.DN': 1 }, why: 'Pump runs once 5 s has passed' },
        { set: { Auto_Sel: 0 }, expect: { Pump_Run: 0, 'T_Start.ACC': 0 }, why: 'Switching off stops the pump and clears the timer' },
        { set: { Auto_Sel: 1 }, t: 3000, expect: { Pump_Run: 0 }, why: 'The delay starts from zero again' },
        { t: 2500, expect: { Pump_Run: 1 }, why: 'Pump runs after the full 5 s' },
      ],
      hints: [
        'Rung 0: XIC(Auto_Sel) driving TON(T_Start).',
        'Rung 1: use the timer’s done bit T_Start.DN to drive Pump_Run.',
        'A TON resets itself when its rung goes false, so you don’t need a RES here.',
      ],
      answer: ['XIC(Auto_Sel) TON(T_Start,5000,0)', 'XIC(T_Start.DN) OTE(Pump_Run)'],
      explain: 'A TON accumulates time only while its rung is true and sets .DN when ACC reaches PRE. When the rung goes false, ACC and the bits are cleared, which is why the delay restarts.',
    },
    {
      id: 'dol', title: 'DOL starter with overload', level: 'intermediate',
      brief: 'A direct-on-line starter. Start/stop latch as before, plus the overload relay’s auxiliary contact <b>OL_OK</b> (wired NC, so ON when healthy). An overload trip must drop the contactor, light <b>Trip_Lamp</b> and stop Start from working. After the overload is reset the motor must <b>not</b> restart by itself. <b>Run_Lamp</b> shows when the contactor is pulled in.',
      io: [
        { tag: 'Start_PB', kind: 'in', desc: 'Start push button (NO)' },
        { tag: 'Stop_PB', kind: 'in', desc: 'Stop push button (NC)', init: 1 },
        { tag: 'OL_OK', kind: 'in', desc: 'Overload aux contact 95–96 (NC: ON when healthy)', init: 1 },
        { tag: 'K1_Contactor', kind: 'out', desc: 'Main contactor coil' },
        { tag: 'Run_Lamp', kind: 'out', desc: 'Running lamp' },
        { tag: 'Trip_Lamp', kind: 'out', desc: 'Overload tripped lamp' },
      ],
      tests: [
        { expect: { K1_Contactor: 0, Trip_Lamp: 0 }, why: 'Off and healthy at power-up' },
        { set: { Start_PB: 1 }, expect: { K1_Contactor: 1, Run_Lamp: 1 }, why: 'Start pulls in the contactor and lights Run' },
        { set: { Start_PB: 0 }, expect: { K1_Contactor: 1 }, why: 'Contactor holds in after Start is released' },
        { set: { OL_OK: 0 }, expect: { K1_Contactor: 0, Run_Lamp: 0, Trip_Lamp: 1 }, why: 'An overload trip drops the contactor and lights Trip' },
        { set: { Start_PB: 1 }, expect: { K1_Contactor: 0 }, why: 'Start does nothing while tripped' },
        { set: { Start_PB: 0, OL_OK: 1 }, expect: { K1_Contactor: 0, Trip_Lamp: 0 }, why: 'Resetting the overload does not restart the motor' },
        { set: { Start_PB: 1 }, expect: { K1_Contactor: 1 }, why: 'Start works again after reset' },
        { set: { Start_PB: 0, Stop_PB: 0 }, expect: { K1_Contactor: 0, Run_Lamp: 0 }, why: 'Stop drops the contactor' },
      ],
      hints: [
        'Start from the latch exercise, then add XIC(OL_OK) in series with the stop.',
        'Because OL_OK is inside the latch, a trip breaks the seal-in, so there is no automatic restart.',
        'Trip_Lamp is simply XIO(OL_OK). Run_Lamp follows XIC(K1_Contactor).',
      ],
      answer: [
        'BST XIC(Start_PB) NXB XIC(K1_Contactor) BND XIC(Stop_PB) XIC(OL_OK) OTE(K1_Contactor)',
        'XIC(K1_Contactor) OTE(Run_Lamp)',
        'XIO(OL_OK) OTE(Trip_Lamp)',
      ],
      explain: 'Putting the overload contact in series inside the latch breaks the seal-in on a trip, so the operator has to press Start again. On a real starter the overload contact is also wired directly in the contactor coil circuit, so it works even if the PLC fails. ⚠ Follow your site drawings.',
    },
    {
      id: 'sump', title: 'Sump level: high and low floats', level: 'intermediate',
      brief: 'A wet-well pump starts when the level reaches the <b>high float</b> and keeps pumping until the level drops below the <b>low float</b>. It must not restart until the level reaches the high float again. Float_High is ON when the level is at or above it; Float_Low is ON while the level is above it.',
      io: [
        { tag: 'Float_High', kind: 'in', desc: 'High level float (ON = level high)' },
        { tag: 'Float_Low', kind: 'in', desc: 'Low level float (ON = level above low)' },
        { tag: 'Pump_Run', kind: 'out', desc: 'Pump contactor' },
      ],
      tests: [
        { expect: { Pump_Run: 0 }, why: 'Empty sump: pump off' },
        { set: { Float_Low: 1 }, expect: { Pump_Run: 0 }, why: 'Level above low float only: still off' },
        { set: { Float_High: 1 }, expect: { Pump_Run: 1 }, why: 'Level reaches high float: pump starts' },
        { set: { Float_High: 0 }, expect: { Pump_Run: 1 }, why: 'Level falls below high: keeps pumping' },
        { set: { Float_Low: 0 }, expect: { Pump_Run: 0 }, why: 'Level below low float: pump stops' },
        { set: { Float_Low: 1 }, expect: { Pump_Run: 0 }, why: 'Level rising again: no restart until high' },
        { set: { Float_High: 1 }, expect: { Pump_Run: 1 }, why: 'High float again: pump starts' },
      ],
      hints: [
        'This is a latch: the high float is the “start”, the low float is the “stop”.',
        'Seal in with XIC(Pump_Run) in a branch around XIC(Float_High).',
        'Float_Low goes OFF when the level drops below it, so use XIC(Float_Low) in series.',
      ],
      answer: ['BST XIC(Float_High) NXB XIC(Pump_Run) BND XIC(Float_Low) OTE(Pump_Run)'],
      explain: 'Same shape as a start/stop latch. The gap between the two floats stops the pump short-cycling. ⚠ Real sites often add a high-high alarm float, a dry-run cut-out and limits on starts per hour.',
    },
    {
      id: 'tof-runon', title: 'Cooling fan run-on (off-delay timer)', level: 'intermediate',
      brief: 'A cooling fan must run whenever <b>Motor_Running</b> is ON, and keep running for 10 seconds after the motor stops (shortened for practice). If the motor restarts during the run-on, the fan just keeps going and the 10 s starts again from the next stop.',
      io: [
        { tag: 'Motor_Running', kind: 'in', desc: 'Motor running feedback (contactor aux)' },
        { tag: 'Fan_Run', kind: 'out', desc: 'Cooling fan contactor' },
        { tag: 'T_RunOn', kind: 'timer', desc: 'Run-on timer, preset 10 s', pre: 10000 },
      ],
      tests: [
        { expect: { Fan_Run: 0 }, why: 'Fan off at power-up' },
        { set: { Motor_Running: 1 }, expect: { Fan_Run: 1 }, why: 'Fan runs with the motor' },
        { set: { Motor_Running: 0 }, t: 5000, expect: { Fan_Run: 1, 'T_RunOn.TT': 1 }, why: 'Fan still running 5 s after the stop' },
        { t: 5500, expect: { Fan_Run: 0 }, why: 'Fan stops 10 s after the motor' },
        { set: { Motor_Running: 1 }, expect: { Fan_Run: 1 }, why: 'Fan runs with the motor again' },
        { set: { Motor_Running: 0 }, t: 4000, expect: { Fan_Run: 1 }, why: 'Run-on started' },
        { set: { Motor_Running: 1 }, expect: { Fan_Run: 1 }, why: 'Motor restarts during the run-on' },
        { set: { Motor_Running: 0 }, t: 9000, expect: { Fan_Run: 1 }, why: 'Run-on restarted from zero' },
        { t: 1500, expect: { Fan_Run: 0 }, why: 'Fan stops after the full 10 s' },
      ],
      hints: [
        'Use a TOF, not a TON: TOF delays the turn-OFF.',
        'A TOF’s .DN bit is ON while the rung is true and for the preset time after it goes false.',
        'Rung 1: XIC(T_RunOn.DN) OTE(Fan_Run).',
      ],
      answer: ['XIC(Motor_Running) TOF(T_RunOn,10000,0)', 'XIC(T_RunOn.DN) OTE(Fan_Run)'],
      explain: 'TOF sets .DN as soon as its rung goes true. When the rung goes false it times, and clears .DN when ACC reaches PRE. A true rung during timing resets ACC.',
    },
    {
      id: 'alarm-ack', title: 'Alarm with acknowledge', level: 'intermediate',
      brief: 'When <b>Level_HiHi</b> comes on, sound the <b>Horn</b> and light the <b>Beacon</b>. Pressing <b>Ack_PB</b> silences the horn, but the beacon stays on while the fault is present. The beacon goes out when the fault has cleared <b>and</b> it has been acknowledged. If the fault clears before anyone acknowledges it, horn and beacon stay on until Ack is pressed, so a brief fault is never missed. Use the internal bits <b>Alarm</b> and <b>Acked</b>.',
      io: [
        { tag: 'Level_HiHi', kind: 'in', desc: 'High-high level switch (ON = alarm)' },
        { tag: 'Ack_PB', kind: 'in', desc: 'Acknowledge push button' },
        { tag: 'Horn', kind: 'out', desc: 'Sounder' },
        { tag: 'Beacon', kind: 'out', desc: 'Alarm beacon' },
        { tag: 'Alarm', kind: 'bit', desc: 'Alarm latched' },
        { tag: 'Acked', kind: 'bit', desc: 'Alarm acknowledged' },
      ],
      tests: [
        { expect: { Horn: 0, Beacon: 0 }, why: 'Quiet when healthy' },
        { set: { Level_HiHi: 1 }, expect: { Horn: 1, Beacon: 1 }, why: 'Fault: horn and beacon on' },
        { set: { Ack_PB: 1 }, expect: { Horn: 0, Beacon: 1 }, why: 'Ack silences the horn; beacon stays while the fault is present' },
        { set: { Ack_PB: 0 }, expect: { Horn: 0, Beacon: 1 }, why: 'Still silenced after Ack is released' },
        { set: { Level_HiHi: 0 }, expect: { Horn: 0, Beacon: 0 }, why: 'Fault cleared after ack: all off' },
        { set: { Level_HiHi: 1 }, expect: { Horn: 1, Beacon: 1 }, why: 'A new fault sounds again' },
        { set: { Level_HiHi: 0 }, expect: { Horn: 1, Beacon: 1 }, why: 'Fault clears before ack: alarm stays on' },
        { set: { Ack_PB: 1 }, expect: { Horn: 0, Beacon: 0 }, why: 'Ack after a cleared fault resets everything' },
        { set: { Ack_PB: 0 }, expect: { Horn: 0, Beacon: 0 }, why: 'Stays reset' },
      ],
      hints: [
        'Latch Alarm with OTL when Level_HiHi is on. Latch Acked with OTL when Alarm and Ack_PB are both on.',
        'Unlatch both (OTU, in an output branch) when the fault has gone AND Acked is on.',
        'Horn = Alarm and not Acked. Beacon = Alarm.',
      ],
      answer: [
        'XIC(Level_HiHi) OTL(Alarm)',
        'XIC(Alarm) XIC(Ack_PB) OTL(Acked)',
        'XIO(Level_HiHi) XIC(Acked) BST OTU(Alarm) NXB OTU(Acked) BND',
        'XIC(Alarm) XIO(Acked) OTE(Horn)',
        'XIC(Alarm) OTE(Beacon)',
      ],
      explain: 'OTL/OTU hold their state until told otherwise, so the alarm is remembered even if the fault only flickers. ⚠ Real alarm schemes (and SCADA) often flash the beacon until acknowledged; the idea is the same.',
    },
    {
      id: 'ctu-starts', title: 'Count pump starts (counter)', level: 'intermediate',
      brief: 'Count every start of a pump using <b>Pump_Running</b> (contactor auxiliary). After 3 starts, light <b>Service_Lamp</b>, which stays on until a fitter presses <b>Reset_PB</b>. Reset clears the count back to zero.',
      io: [
        { tag: 'Pump_Running', kind: 'in', desc: 'Pump running feedback' },
        { tag: 'Reset_PB', kind: 'in', desc: 'Service reset push button' },
        { tag: 'Service_Lamp', kind: 'out', desc: 'Service due lamp' },
        { tag: 'C_Starts', kind: 'counter', desc: 'Start counter, preset 3', pre: 3 },
      ],
      tests: [
        { set: { Pump_Running: 1 }, expect: { 'C_Starts.ACC': 1, Service_Lamp: 0 }, why: 'First start counted' },
        { set: { Pump_Running: 0 }, expect: { 'C_Starts.ACC': 1 }, why: 'Stopping does not count' },
        { set: { Pump_Running: 1 }, t: 1000, expect: { 'C_Starts.ACC': 2 }, why: 'Second start counted once, even though it stays on' },
        { set: { Pump_Running: 0 } },
        { set: { Pump_Running: 1 }, expect: { 'C_Starts.ACC': 3, Service_Lamp: 1 }, why: 'Third start lights Service' },
        { set: { Pump_Running: 0 }, expect: { Service_Lamp: 1 }, why: 'Lamp stays on' },
        { set: { Reset_PB: 1 }, expect: { Service_Lamp: 0, 'C_Starts.ACC': 0 }, why: 'Reset clears the count and the lamp' },
        { set: { Reset_PB: 0, Pump_Running: 1 }, expect: { 'C_Starts.ACC': 1, Service_Lamp: 0 }, why: 'Counting starts again' },
      ],
      hints: [
        'CTU adds one each time its rung goes from false to true, not every scan.',
        'Use C_Starts.DN (ON when ACC ≥ PRE) for the lamp.',
        'RES(C_Starts) on its own rung with XIC(Reset_PB).',
      ],
      answer: ['XIC(Pump_Running) CTU(C_Starts,3,0)', 'XIC(C_Starts.DN) OTE(Service_Lamp)', 'XIC(Reset_PB) RES(C_Starts)'],
      explain: 'The counter remembers whether its rung was true last scan (.CU) and only counts on a false-to-true change. RES clears ACC and .DN.',
    },
    {
      id: 'duty-standby', title: 'Duty/standby pumps with changeover', level: 'advanced',
      brief: 'Two pumps share one sump. A <b>Demand</b> bit latches on at the high float and drops at the low float (as in the sump exercise). <b>Duty_P2</b> selector: OFF = Pump 1 is duty, ON = Pump 2 is duty. On demand only the duty pump runs. If the duty pump is not available (tripped or isolated, <b>Px_Avail</b> OFF), the standby pump runs instead. When the duty pump becomes available again it takes over. Never run both.',
      io: [
        { tag: 'Float_High', kind: 'in', desc: 'High level float' },
        { tag: 'Float_Low', kind: 'in', desc: 'Low level float' },
        { tag: 'P1_Avail', kind: 'in', desc: 'Pump 1 available (healthy, in auto)', init: 1 },
        { tag: 'P2_Avail', kind: 'in', desc: 'Pump 2 available (healthy, in auto)', init: 1 },
        { tag: 'Duty_P2', kind: 'in', desc: 'Duty selector (OFF = P1 duty, ON = P2 duty)' },
        { tag: 'P1_Run', kind: 'out', desc: 'Pump 1 contactor' },
        { tag: 'P2_Run', kind: 'out', desc: 'Pump 2 contactor' },
        { tag: 'Demand', kind: 'bit', desc: 'Pumping demand (level control)' },
      ],
      tests: [
        { expect: { P1_Run: 0, P2_Run: 0 }, why: 'Empty sump: both off' },
        { set: { Float_Low: 1, Float_High: 1 }, expect: { P1_Run: 1, P2_Run: 0 }, why: 'Demand with P1 duty: only P1 runs' },
        { set: { Float_High: 0 }, expect: { P1_Run: 1, P2_Run: 0 }, why: 'Keeps pumping down to the low float' },
        { set: { Float_Low: 0 }, expect: { P1_Run: 0, P2_Run: 0 }, why: 'Low float: both off' },
        { set: { Duty_P2: 1, Float_Low: 1, Float_High: 1 }, expect: { P1_Run: 0, P2_Run: 1 }, why: 'P2 selected as duty: only P2 runs' },
        { set: { P2_Avail: 0 }, expect: { P1_Run: 1, P2_Run: 0 }, why: 'Duty P2 trips: standby P1 takes over' },
        { set: { P2_Avail: 1 }, expect: { P1_Run: 0, P2_Run: 1 }, why: 'P2 available again: it takes back duty' },
        { set: { P1_Avail: 0, P2_Avail: 0 }, expect: { P1_Run: 0, P2_Run: 0 }, why: 'Neither available: nothing runs' },
        { set: { P1_Avail: 1, P2_Avail: 1, Duty_P2: 0 }, expect: { P1_Run: 1, P2_Run: 0 }, why: 'Back to P1 duty' },
        { set: { Float_High: 0, Float_Low: 0 }, expect: { P1_Run: 0, P2_Run: 0 }, why: 'Pumped down: both off' },
      ],
      hints: [
        'Rung 0 is the sump latch, but driving the bit Demand instead of a pump.',
        'P1 runs if Demand AND ((P1 is duty AND P1 available) OR (P2 is duty AND P2 NOT available AND P1 available)).',
        'Branch paths can hold several instructions in series: BST XIO(Duty_P2) XIC(P1_Avail) NXB XIC(Duty_P2) XIO(P2_Avail) XIC(P1_Avail) BND. Pump 2 is the mirror image.',
      ],
      answer: [
        'BST XIC(Float_High) NXB XIC(Demand) BND XIC(Float_Low) OTE(Demand)',
        'XIC(Demand) BST XIO(Duty_P2) XIC(P1_Avail) NXB XIC(Duty_P2) XIO(P2_Avail) XIC(P1_Avail) BND OTE(P1_Run)',
        'XIC(Demand) BST XIC(Duty_P2) XIC(P2_Avail) NXB XIO(Duty_P2) XIO(P1_Avail) XIC(P2_Avail) BND OTE(P2_Run)',
      ],
      explain: 'Level control and pump selection are kept apart: one rung decides whether pumping is needed, the next two decide which pump. ⚠ Real stations usually add automatic duty rotation, an assist pump at a higher level, start staggering and a high-level alarm to telemetry. Those are good next exercises.',
    },
  ];
  if (typeof module !== 'undefined' && module.exports) module.exports = EX; else root.PLC_EXERCISES = EX;
})(typeof window !== 'undefined' ? window : this);
