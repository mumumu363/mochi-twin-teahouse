// Stage data for "Mochi and the Twin Teahouse".
// Every stage is ONE scene description. The left panel draws it as written;
// the right panel draws the same description with the stage's difference
// patches applied. Because both panels come from the same object list and
// the same painters, the only things that can differ between the pictures
// are the differences listed here -- there is no accidental drift to hunt.

function obj(id, kind, x, y, s, color, extra) {
  return Object.assign({ id, kind, x, y, s: s || 1, color, flip: false, count: 3, pattern: 'plain' }, extra || {});
}

// A difference patch: which object it touches, how the right panel changes
// it, a short label for the found-list, and the click radius that counts.
function diff(id, objectId, type, alt, label, r) {
  return { id, objectId, type, alt, label, r: r || 44 };
}

export const PANEL = { w: 600, h: 540 };

export const STAGES = [
  {
    id: 'garden',
    name: '1. Teahouse Garden',
    short: 'Garden',
    theme: 'garden',
    time: 180,
    hints: 3,
    blurb: 'Morning tea in the garden.',
    objects: [
      obj('mochi', 'mochi', 108, 402, 1.25, '#e4572e'),
      obj('cat', 'cat', 498, 455, 1.05, '#f2a541', { pattern: 'stripes' }),
      obj('lantern-l', 'lantern', 72, 116, 1.05, '#d64541', { pattern: 'stripes' }),
      obj('lantern-r', 'lantern', 530, 116, 1.05, '#2a9d8f'),
      obj('chime', 'windchime', 302, 100, 1.05, '#3a86ff'),
      obj('bird', 'bird', 412, 152, 0.95, '#ffcf56'),
      obj('kite', 'kite', 182, 148, 0.95, '#ef476f'),
      obj('sign', 'sign', 148, 248, 1, '#9c6644'),
      obj('fan', 'fan', 228, 282, 0.95, '#ffd166'),
      obj('book', 'book', 392, 292, 0.95, '#4361ee'),
      obj('umbrella', 'umbrella', 462, 292, 1.05, '#e4572e', { pattern: 'stripes' }),
      obj('flower-l', 'flower', 64, 318, 1.05, '#ef476f', { count: 5 }),
      obj('cake', 'cake', 178, 340, 0.95, '#f7a8b8'),
      obj('jar', 'jar', 528, 352, 0.95, '#457b9d', { pattern: 'dots' }),
      obj('plant', 'plant', 192, 480, 1, '#3f9d4e', { count: 3 }),
      obj('dango', 'dango', 252, 402, 1.05, '#f7a8b8', { count: 3 }),
      obj('teapot', 'teapot', 330, 398, 1.05, '#5a9367'),
      obj('teacup', 'teacup', 392, 412, 1, '#2a9d8f'),
      obj('bucket', 'bucket', 448, 402, 0.9, '#b08968'),
      obj('cushion', 'cushion', 408, 478, 1.05, '#7b5ea7', { pattern: 'stripes' }),
      obj('stone', 'stone', 292, 486, 0.9, '#9aa5a1'),
      obj('bamboo', 'bamboo', 552, 262, 1, '#57a773'),
    ],
    diffs: [
      diff('g-scarf', 'mochi', 'color', '#118ab2', 'Mochi scarf turns blue', 52),
      diff('g-lantern', 'lantern-l', 'pattern', 'dots', 'Lantern stripes become dots'),
      diff('g-chime', 'chime', 'hide', null, 'Wind chime is gone'),
      diff('g-bird', 'bird', 'flip', null, 'Bird faces the other way'),
      diff('g-dango', 'dango', 'count', 2, 'One dango is missing'),
      diff('g-cup', 'teacup', 'color', '#ef476f', 'Teacup turns pink'),
      diff('g-cushion', 'cushion', 'pattern', 'dots', 'Cushion pattern changes'),
      diff('g-umbrella', 'umbrella', 'color', '#ffd166', 'Parasol turns yellow', 50),
      diff('g-jar', 'jar', 'hide', null, 'Blue jar is gone'),
      diff('g-flower', 'flower-l', 'count', 3, 'Two flowers are missing'),
    ],
  },
  {
    id: 'porch',
    name: '2. The Engawa Porch',
    short: 'Porch',
    theme: 'porch',
    time: 190,
    hints: 3,
    blurb: 'Tatami, doors, small things.',
    objects: [
      obj('mochi', 'mochi', 492, 402, 1.25, '#118ab2'),
      obj('cat', 'cat', 108, 458, 1.05, '#8d99ae', { pattern: 'stripes' }),
      obj('lantern-l', 'lantern', 84, 112, 1, '#ffd166', { pattern: 'dots' }),
      obj('lantern-r', 'lantern', 516, 112, 1, '#ef476f'),
      obj('scroll', 'scroll', 300, 150, 1.05, '#f4f1de'),
      obj('clock', 'clock', 168, 150, 0.95, '#9c6644'),
      obj('bird', 'bird', 432, 158, 0.9, '#06d6a0'),
      obj('fan', 'fan', 96, 268, 0.95, '#ef476f'),
      obj('book-a', 'book', 196, 282, 0.95, '#e4572e'),
      obj('book-b', 'book', 258, 282, 0.95, '#2a9d8f'),
      obj('jar', 'jar', 348, 278, 0.9, '#7b5ea7', { pattern: 'stripes' }),
      obj('plant', 'plant', 448, 282, 0.95, '#3f9d4e', { count: 4 }),
      obj('cake', 'cake', 150, 392, 1, '#ffffff'),
      obj('dango', 'dango', 228, 398, 1, '#8ac926', { count: 3 }),
      obj('teapot', 'teapot', 302, 394, 1.05, '#d64541'),
      obj('teacup', 'teacup', 366, 410, 1, '#ffd166'),
      obj('cushion-a', 'cushion', 238, 482, 1.05, '#2a9d8f', { pattern: 'dots' }),
      obj('cushion-b', 'cushion', 352, 482, 1.05, '#e4572e', { pattern: 'stripes' }),
      obj('flower', 'flower', 548, 330, 1, '#ff8fa3', { count: 4 }),
      obj('bucket', 'bucket', 64, 372, 0.9, '#457b9d'),
      obj('kite', 'kite', 520, 238, 0.85, '#3a86ff'),
      obj('mask', 'mask', 402, 168, 0.9, '#f4f1de'),
    ],
    diffs: [
      diff('p-scarf', 'mochi', 'color', '#ffd166', 'Mochi scarf turns yellow', 52),
      diff('p-lantern', 'lantern-r', 'color', '#06d6a0', 'Pink lantern turns green'),
      diff('p-scroll', 'scroll', 'pattern', 'stripes', 'Scroll gains red stripes'),
      diff('p-clock', 'clock', 'move', [0, 26], 'Clock hangs lower'),
      diff('p-bird', 'bird', 'hide', null, 'Green bird is gone'),
      diff('p-book', 'book-b', 'color', '#ffd166', 'Shelf book turns yellow'),
      diff('p-plant', 'plant', 'count', 2, 'Plant loses two blooms'),
      diff('p-cake', 'cake', 'color', '#f7a8b8', 'Rice cakes turn pink'),
      diff('p-dango', 'dango', 'count', 4, 'An extra dango appears'),
      diff('p-cushion', 'cushion-a', 'pattern', 'stripes', 'Cushion dots become stripes'),
      diff('p-mask', 'mask', 'flip', null, 'Mask tilts the other way'),
    ],
  },
  {
    id: 'festival',
    name: '3. Festival Stall',
    short: 'Festival',
    theme: 'festival',
    time: 200,
    hints: 3,
    blurb: 'Lanterns, prizes, busy counter.',
    objects: [
      obj('mochi', 'mochi', 104, 410, 1.2, '#ffd166'),
      obj('cat', 'cat', 526, 470, 1, '#ffffff', { pattern: 'dots' }),
      obj('lantern-a', 'lantern', 70, 150, 0.95, '#d64541', { pattern: 'stripes' }),
      obj('lantern-b', 'lantern', 196, 132, 0.95, '#ffd166'),
      obj('lantern-c', 'lantern', 330, 150, 0.95, '#2a9d8f', { pattern: 'dots' }),
      obj('lantern-d', 'lantern', 462, 132, 0.95, '#ef476f'),
      obj('lantern-e', 'lantern', 552, 162, 0.9, '#3a86ff'),
      obj('drum', 'drum', 238, 300, 1.1, '#d64541'),
      obj('mask-a', 'mask', 128, 272, 0.95, '#f4f1de'),
      obj('mask-b', 'mask', 352, 272, 0.95, '#ffd166'),
      obj('fan', 'fan', 452, 282, 0.95, '#06d6a0'),
      obj('kite', 'kite', 540, 292, 0.9, '#ffd166'),
      obj('dango', 'dango', 196, 412, 1.05, '#f7a8b8', { count: 4 }),
      obj('cake', 'cake', 278, 418, 1, '#8ac926'),
      obj('teacup', 'teacup', 352, 428, 1, '#ef476f'),
      obj('jar', 'jar', 424, 414, 0.95, '#ff8c42', { pattern: 'stripes' }),
      obj('bucket', 'bucket', 500, 402, 0.9, '#2a9d8f'),
      obj('flower', 'flower', 64, 330, 1, '#ffd166', { count: 5 }),
      obj('plant', 'plant', 160, 486, 0.95, '#3f9d4e', { count: 3 }),
      obj('cushion', 'cushion', 322, 488, 1, '#4361ee', { pattern: 'dots' }),
      obj('sign', 'sign', 448, 482, 0.95, '#9c6644'),
      obj('bird', 'bird', 292, 214, 0.85, '#ef476f'),
    ],
    diffs: [
      diff('f-scarf', 'mochi', 'color', '#ef476f', 'Mochi scarf turns pink', 52),
      diff('f-lantern-b', 'lantern-b', 'color', '#7b5ea7', 'Yellow lantern turns purple'),
      diff('f-lantern-c', 'lantern-c', 'pattern', 'stripes', 'Lantern dots become stripes'),
      diff('f-drum', 'drum', 'pattern', 'dots', 'Drum face gains dots', 50),
      diff('f-mask', 'mask-a', 'hide', null, 'White mask is gone'),
      diff('f-fan', 'fan', 'flip', null, 'Fan opens the other way'),
      diff('f-kite', 'kite', 'color', '#06d6a0', 'Kite turns green'),
      diff('f-dango', 'dango', 'count', 3, 'One dango is missing'),
      diff('f-cake', 'cake', 'color', '#ffffff', 'Green cakes turn white'),
      diff('f-jar', 'jar', 'move', [30, 0], 'Jar slides sideways'),
      diff('f-flower', 'flower', 'count', 3, 'Two flowers are missing'),
      diff('f-bird', 'bird', 'hide', null, 'Pink bird is gone'),
    ],
  },
  {
    id: 'snow',
    name: '4. Snowy Window',
    short: 'Snow',
    theme: 'snow',
    time: 210,
    hints: 4,
    blurb: 'A bright winter morning.',
    objects: [
      obj('mochi', 'mochi', 300, 412, 1.3, '#d64541'),
      obj('cat', 'cat', 96, 462, 1.05, '#f2a541', { pattern: 'stripes' }),
      obj('lantern-l', 'lantern', 76, 116, 1, '#ef476f', { pattern: 'dots' }),
      obj('lantern-r', 'lantern', 524, 116, 1, '#ffd166', { pattern: 'stripes' }),
      obj('chime', 'windchime', 188, 104, 0.95, '#90e0ef'),
      obj('clock', 'clock', 420, 142, 0.95, '#5a9367'),
      obj('bird', 'bird', 140, 222, 0.9, '#4361ee'),
      obj('snowman', 'snowman', 478, 300, 1.05, '#d64541'),
      obj('plant', 'plant', 84, 322, 0.95, '#2d6a4f', { count: 3 }),
      obj('book', 'book', 196, 300, 0.95, '#7b5ea7'),
      obj('jar', 'jar', 268, 296, 0.9, '#90e0ef', { pattern: 'dots' }),
      obj('fan', 'fan', 356, 292, 0.9, '#f7a8b8'),
      obj('cake', 'cake', 150, 408, 1, '#f7a8b8'),
      obj('dango', 'dango', 448, 412, 1, '#ffffff', { count: 3 }),
      obj('teapot', 'teapot', 512, 428, 1, '#457b9d'),
      obj('teacup', 'teacup', 196, 448, 0.95, '#d64541'),
      obj('cushion-a', 'cushion', 120, 500, 1, '#118ab2', { pattern: 'stripes' }),
      obj('cushion-b', 'cushion', 478, 496, 1, '#ffd166', { pattern: 'dots' }),
      obj('flower', 'flower', 548, 210, 0.95, '#ef476f', { count: 4 }),
      obj('bucket', 'bucket', 392, 452, 0.9, '#9c6644'),
      obj('umbrella', 'umbrella', 64, 210, 0.9, '#4361ee', { pattern: 'dots' }),
      obj('extra-bird', 'bird', 330, 196, 0.8, '#ffd166'),
    ],
    diffs: [
      diff('s-scarf', 'mochi', 'color', '#2a9d8f', 'Mochi scarf turns teal', 54),
      diff('s-lantern', 'lantern-l', 'pattern', 'stripes', 'Lantern dots become stripes'),
      diff('s-chime', 'chime', 'hide', null, 'Wind chime is gone'),
      diff('s-clock', 'clock', 'color', '#d64541', 'Clock turns red'),
      diff('s-bird', 'bird', 'flip', null, 'Blue bird faces away'),
      diff('s-snowman', 'snowman', 'color', '#118ab2', 'Snowman scarf turns blue', 50),
      diff('s-plant', 'plant', 'count', 5, 'Plant gains two blooms'),
      diff('s-book', 'book', 'color', '#06d6a0', 'Book turns green'),
      diff('s-jar', 'jar', 'hide', null, 'Pale jar is gone'),
      diff('s-cake', 'cake', 'count', 2, 'One rice cake is missing'),
      diff('s-dango', 'dango', 'color', '#8ac926', 'White dango turns green'),
      diff('s-cushion', 'cushion-b', 'pattern', 'stripes', 'Cushion dots become stripes'),
      diff('s-extra', 'extra-bird', 'add', null, 'A yellow bird appears'),
    ],
  },
];

// Resolve what one object looks like in one panel. Panel 0 is the original,
// panel 1 carries every difference patch for the stage.
export function objectInPanel(stage, object, panel) {
  const view = Object.assign({}, object);
  if (panel === 0) {
    const added = stage.diffs.find((d) => d.objectId === object.id && d.type === 'add');
    if (added) view.hidden = true;
    return view;
  }
  const patch = stage.diffs.find((d) => d.objectId === object.id);
  if (!patch) return view;
  if (patch.type === 'hide') view.hidden = true;
  if (patch.type === 'color') view.color = patch.alt;
  if (patch.type === 'pattern') view.pattern = patch.alt;
  if (patch.type === 'count') view.count = patch.alt;
  if (patch.type === 'flip') view.flip = !view.flip;
  if (patch.type === 'move') { view.x += patch.alt[0]; view.y += patch.alt[1]; }
  if (patch.type === 'size') view.s *= patch.alt;
  return view;
}

// Where a difference sits, in panel coordinates, for markers and clicks.
// A moved object is marked halfway between its two homes so one ring
// covers the change in both panels.
export function differenceSpot(stage, patch) {
  const object = stage.objects.find((o) => o.id === patch.objectId);
  if (!object) return { x: 300, y: 270, r: patch.r };
  if (patch.type === 'move') {
    return { x: object.x + patch.alt[0] / 2, y: object.y + patch.alt[1] / 2, r: patch.r + 14 };
  }
  return { x: object.x, y: object.y, r: patch.r };
}
