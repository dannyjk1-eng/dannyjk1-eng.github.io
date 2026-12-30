# Linkage Designer

Standalone offline designer for a four-bar, crank and slider, or bell crank (by DJK).

## Features
- Four-bar: ground, crank, coupler and rocker lengths, input angle, drag slider, Play / Pause with 0.5× / 1× / 2× speed, Grashof class, output swing, transmission angle, adjustable coupler point C, and assembly flip.
- When the input can only rock, the slider is limited to the reachable angles.
- Links and moving pins cannot pass through the base plate / ground line. Dragging or Play clamps at contact, warns `Hits base plate at X°`, and shows the usable range.
- Crank and slider: crank, connecting rod, optional offset, stroke and slider position.
- Bell crank: both arms, included angle, input travel or swing, input force, output travel and ideal output force. Play sweeps the input back and forth across the swing.
- Fabrication: link width, pin diameter and the same materials as the baseplate designer. Clash check for unjoined links in the same plane. Rejects a pin that does not fit the link width.
- Drawing from Datum A at the input ground pivot, pin table, cut list, DXF of the cut links, Print / Save PDF, and copy pin coordinates. Service worker cache `linkage-designer-v5`.

## Data
Transmission-angle bands follow METU OpenCourseWare four-bar notes: keep the greatest departure from 90° within 40° or 50°. RoyMech advises staying above about 45° to 50°. The rating is a guide and depends on the job.

Material densities are the same figures already used in `baseplate/`.

## Safety
2D geometry only. No strength check and no friction. Reference only — verify the finished linkage before cutting.
