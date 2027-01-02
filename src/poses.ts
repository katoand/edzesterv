import type { Move, Pose, Prop } from './figure'

const r = (d: number) => d * Math.PI / 180
type V = [number, number]
/** Egyenes test a bokától a vállig; a = a test szöge a talajhoz képest. */
const plank = (ankle: V, a: number, hand: V, foot = 40): Pose => ({ hip: [ankle[0] + 71.9 * Math.cos(r(a)), ankle[1] - 71.9 * Math.sin(r(a))], t: 90 - a, hd: -6, h1: hand, f1: ankle, a1: foot })
const knees = (a: number, hand: V): Pose => ({ hip: [45 + 36 * Math.cos(r(a)), 133 - 36 * Math.sin(r(a))], t: 90 - a, hd: -6, h1: hand, f1: [11, 122], a1: 200 })
const stand: Pose = { hip: [60, 62.3], h1: [66, 62], h2: [64, 62], f1: [64, 134], f2: [57, 134] }
const fStand = { hip: [75, 62.2] as V, f1: [-10, 134] as V }
const seat: Prop = { k: 'chair', x: 28, y: 104, back: 'l' }
const fSeat: Prop = { k: 'chair', x: 50, w: 50, y: 103, top: 52, front: true }
const hinge1: Pose = { hip: [62, 62.3], h1: [70, 62], f1: [64, 134], f2: [60, 134] }
const hinge2: Pose = { hip: [44, 72], t: 68, hd: -12, h1: [78, 98], f1: [64, 134], f2: [60, 134] }
const br1: Pose = { hip: [72, 132], t: -90, h1: [72, 135], f1: [106, 134] }
const br2: Pose = { hip: [68.6, 114.8], t: -112, hd: 22, h1: [72, 135], f1: [106, 134] }
const bug: Pose = { hip: [72, 132], t: -90, h1: [26, 87], h2: [31, 87], f1: [108, 96], f2: [106, 98], a1: -70 }
const quad: Pose = { hip: [46, 97], t: 80, hd: 2, h1: [92, 134], h2: [88, 134], f1: [10, 134], f2: [14, 134], a1: 180 }
const sp1: Pose = { hip: [66, 70], h1: [70, 68], f1: [98, 134], f2: [34, 128], a2: 45 }
const sp2: Pose = { ...sp1, hip: [66, 98], h1: [70, 96] }
const hold: Prop = { k: 'chair', x: 98, y: 100, back: 'l', top: 56 }
const sit: Pose = { hip: [50, 97], h1: [63, 47], f1: [87, 134], f2: [83, 134] }

export const POSES: Record<string, Omit<Move, 'name' | 'alt'>> = {
  'guggolas-szek': { poses: [{ hip: [50, 97], t: 14, h1: [102, 62], f1: [86, 134], f2: [80, 134] }, { hip: [80, 63], h1: [88, 61], f1: [86, 134], f2: [80, 134] }], props: [seat], arrow: [{ j: 'hip', off: [-20, -16], bow: -6 }] },
  'guggolas-szek-szeles': { front: true, poses: [{ hip: [75, 67], h1: [-4, 42], f1: [-28, 134] }, { hip: [75, 95], tl: .92, h1: [-4, 70], f1: [-28, 134], l1: .8 }], props: [{ ...fSeat, top: 60 } as Prop], arrow: [{ j: 'hip', off: [42, -12] }] },
  'guggolas-goblet': { poses: [{ hip: [78, 64], h1: [94, 30], f1: [84, 134], f2: [78, 134] }, { hip: [50, 101], t: 30, hd: -15, h1: [91, 74], f1: [84, 134], f2: [78, 134] }], props: [{ k: 'db', at: 'h1', dir: 'v' }], arrow: [{ j: 'hip', off: [-20, -18], bow: -6 }] },
  'guggolas-tamasz': { poses: [{ hip: [64, 64], h1: [94, 50], f1: [72, 134], f2: [66, 134] }, { hip: [42, 86], t: 28, hd: -14, h1: [94, 50], f1: [72, 134], f2: [66, 134] }], props: [{ k: 'chair', x: 20, y: 93, back: 'l' }, { k: 'table', x: 90, y: 54, w: 36 }], arrow: [{ j: 'hip', off: [-18, -14], bow: -6 }] },
  'fekvo-pult': { poses: [plank([18, 128], 57, [112, 60]), plank([18, 128], 44, [112, 60])], props: [{ k: 'table', x: 106, y: 64, w: 38 }], arrow: [{ j: 'sh', off: [-16, -20] }] },
  'fekvo-alacsony': { poses: [plank([14, 128], 35, [124, 100]), plank([14, 128], 22, [124, 100])], props: [{ k: 'table', x: 112, y: 104, w: 36 }], arrow: [{ j: 'sh', off: [-26, -16] }] },
  'fekvo-terd': { poses: [knees(33, [115, 134]), knees(14, [115, 134])], arrow: [{ j: 'sh', off: [-26, -16] }] },
  'fekvo-fal': { poses: [plank([48, 134], 78, [116, 28], 0), plank([48, 134], 66, [116, 28], 0)], props: [{ k: 'wall', x: 120 }], arrow: [{ j: 'sh', off: [-24, 14] }] },
  'evezes-szalag': { poses: [{ hip: [44, 97], h1: [86, 68], f1: [104, 128], f2: [102, 130], a1: -75 }, { hip: [44, 97], t: -4, h1: [54, 74], f1: [104, 128], f2: [102, 130], a1: -75 }], props: [{ ...seat, x: 24 } as Prop, { k: 'band', a: 'h1', b: 't1' }], arrow: [{ j: 'h1', off: [4, -14] }] },
  'evezes-egykezes': { poses: [{ hip: [62, 78], t: 76, hd: -8, h1: [105, 112], h2: [110, 109], e2: .4, f1: [52, 134], f2: [28, 109], a2: 180 }, { hip: [62, 78], t: 76, hd: -8, h1: [84, 82], h2: [110, 109], e2: .4, f1: [52, 134], f2: [28, 109], a2: 180 }], props: [{ k: 'table', x: 18, y: 114, w: 110 }, { k: 'db', at: 'h1' }], arrow: [{ j: 'h1', off: [22, 4], bow: 4 }] },
  'csipoemeles': { poses: [br1, br2], arrow: [{ j: 'hip', off: [0, -16] }] },
  'csipoemeles-miniband': { poses: [br1, br2], props: [{ k: 'mini' }], arrow: [{ j: 'hip', off: [-6, -16] }] },
  'csipoemeles-suly': { poses: [{ ...br1, h1: [64, 119] }, { ...br2, h1: [61, 101] }], props: [{ k: 'db', at: 'hip', dir: 'e', off: [3, -16] }], arrow: [{ j: 'hip', off: [-24, -24] }] },
  'dead-bug': { poses: [bug, { ...bug, h2: [-14, 116], f1: [140, 124] }], arrow: [{ j: 'f1', off: [4, -16], bow: -6 }, { j: 'h2', off: [-6, -8], bow: 8 }] },
  'dead-bug-sarok': { poses: [bug, { ...bug, f1: [110, 133] }], arrow: [{ j: 'f1', off: [18, -6], bow: -4 }] },
  'pull-apart': { front: true, poses: [{ ...fStand, h1: [-12, 34], la: .42 }, { ...fStand, h1: [-57, 24] }], props: [{ k: 'band', a: 'h1', b: 'h2' }], arrow: [{ j: 'h1', off: [0, 24] }, { j: 'h2', off: [0, 24] }] },
  'lapockazaras': { poses: [stand, { ...stand, t: -5, h1: [62, 46], h2: [64, 46] }], arrow: [{ j: 'e1', off: [-10, 10] }] },
  'rdl-szalag': { poses: [hinge1, hinge2], props: [{ k: 'band', a: 'h1', b: [68, 138] }], arrow: [{ j: 'hip', off: [-14, -4] }, { j: 'sh', off: [6, -24], bow: 8 }] },
  'rdl-sulyzo': { poses: [hinge1, hinge2], props: [{ k: 'db', at: 'h1' }], arrow: [{ j: 'hip', off: [-14, -4] }, { j: 'sh', off: [6, -24], bow: 8 }] },
  'good-morning': { poses: [{ ...hinge1, h1: [73, 30] }, { ...hinge2, h1: [95, 69] }], arrow: [{ j: 'hip', off: [-14, -4] }, { j: 'sh', off: [6, -24], bow: 8 }] },
  'fellepes': { poses: [{ hip: [58, 66], t: 8, h1: [68, 62], f1: [92, 108], f2: [48, 134] }, { hip: [90, 38], h1: [95, 36], f1: [92, 108], f2: [99, 108] }], props: [{ k: 'box', x: 78, y: 114, w: 42 }], arrow: [{ j: 'hip', off: [-20, -12] }] },
  'osztott-guggolas': { poses: [{ ...sp1, h1: [96, 52] }, { ...sp2, h1: [96, 54] }], props: [hold], arrow: [{ j: 'hip', off: [-20, -10] }] },
  'osztott-guggolas-suly': { poses: [sp1, sp2], props: [{ k: 'db', at: 'h1' }], arrow: [{ j: 'hip', off: [-22, -20] }] },
  'statikus-kitores': { poses: [{ ...sp1, h1: [96, 52] }, { ...sp1, hip: [66, 83], h1: [96, 54] }], props: [hold], arrow: [{ j: 'hip', off: [-20, -10] }] },
  'nyomas-szalag': { poses: [sit, { ...sit, h1: [60, 7] }], props: [seat, { k: 'band', a: 'h1', b: [60, 104] }], arrow: [{ j: 'h1', off: [18, 0] }] },
  'nyomas-sulyzo': { poses: [sit, { ...sit, h1: [60, 7] }], props: [seat, { k: 'db', at: 'h1' }], arrow: [{ j: 'h1', off: [22, 0] }] },
  'oldalemeles': { front: true, poses: [{ ...fStand, h1: [-20, 64] }, { ...fStand, h1: [-57, 22] }], props: [{ k: 'db', at: 'h1' }, { k: 'db', at: 'h2' }], arrow: [{ j: 'h1', off: [-4, 12], bow: 10 }, { j: 'h2', off: [4, 12], bow: -10 }] },
  'lehuzas-szalag': { poses: [{ ...sit, h1: [80, 18] }, { ...sit, t: -6, h1: [62, 62] }], props: [seat, { k: 'wall', x: 126, top: -32 }, { k: 'band', a: 'h1', b: [126, -24] }], arrow: [{ j: 'h1', off: [20, 8] }] },
  'y-t': { front: true, poses: [{ ...fStand, h1: [-10, 36], la: .42 }, { ...fStand, h1: [-38, -16] }, { ...fStand, h1: [-57, 21] }], props: [{ k: 'band', a: 'h1', b: 'h2' }], arrow: [] },
  'bird-dog': { poses: [quad, { ...quad, h1: [137.5, 84], f2: [-25.6, 94], a2: 100 }], arrow: [{ j: 'h1', off: [6, 2], bow: 10 }, { j: 'f2', off: [-4, 2], bow: -10 }] },
  'bird-dog-konnyu': { poses: [quad, { ...quad, f1: [-25.6, 94], a1: 100, a2: 180 }], arrow: [{ j: 'f1', off: [-4, 2], bow: -10 }] },
  'vadliemeles': { poses: [{ ...stand, h1: [86, 50], f1: [60, 134], f2: [56, 134] }, { ...stand, hip: [64, 55], h1: [86, 50], h2: [68, 54], f1: [65, 126], f2: [61, 126], a1: 50 }], props: [{ k: 'chair', x: 88, y: 100, back: 'l', top: 54 }], fixed: [{ from: [38, 114], to: [38, 88] }] },
  'vadliemeles-suly': { poses: [{ ...stand, f1: [60, 134], f2: [56, 134] }, { ...stand, hip: [64, 55], h1: [70, 54], h2: [68, 54], f1: [65, 126], f2: [61, 126], a1: 50 }], props: [{ k: 'db', at: 'h1' }], fixed: [{ from: [36, 114], to: [36, 88] }] },
  'oldalazo-lepes': { front: true, poses: [{ hip: [66, 82], tl: .94, h1: [-4, 58], f1: [-12, 134], l1: .8 }, { hip: [80, 82], tl: .94, h1: [-4, 58], f1: [-26, 134], f2: [26, 134], l1: .82 }], props: [{ k: 'mini' }], arrow: [{ j: 'f2', off: [0, -18] }] },
  'oldalfekvo-labemeles': { lying: true, poses: [{ hip: [70, 114], t: -90, h1: [46, 133], e1: 1, h2: [-22, 119], e2: -1, kn1: [105.5, 115], kn2: [105.5, 120.5], f1: [141, 116], f2: [141, 126], a1: 75, a2: 75 }, { hip: [70, 114], t: -90, h1: [46, 133], e1: 1, h2: [-22, 119], e2: -1, kn1: [99, 92.5], kn2: [105.5, 120.5], f1: [128, 71.5], f2: [141, 126], a1: 50, a2: 75 }], props: [{ k: 'mini' }], arrow: [{ j: 'f1', off: [15, -6], bow: -6 }] },
  'allo-labemeles-fal': { front: true, poses: [{ ...fStand, h1: [-50, 36], h2: [14, 62], e2: -1 }, { ...fStand, h1: [-50, 36], h2: [14, 62], e2: -1, f1: [-8, 134], f2: [45, 123], a2: 30 }], props: [{ k: 'wall', x: 15 }], arrow: [{ j: 'f2', off: [6, -12], bow: -4 }] },
  'kagylo': { lying: true, poses: [{ hip: [70, 114], t: -90, h1: [46, 133], e1: 1, h2: [-22, 119], e2: -1, kn1: [97, 130], kn2: [98, 135], f1: [129, 116], f2: [131, 122], a1: 30, a2: 30 }, { hip: [70, 114], t: -90, h1: [46, 133], e1: 1, h2: [-22, 119], e2: -1, kn1: [99, 88], kn2: [98, 135], f1: [129, 115], f2: [131, 122], a1: 30, a2: 30 }], props: [{ k: 'mini' }], fixed: [{ from: [136, 98], to: [115, 76], bow: -5 }] },
  'ulo-terdtavolitas': { front: true, poses: [{ hip: [75, 97], h1: [-26, 96], f1: [-9, 134], l1: .56 }, { hip: [75, 97], h1: [-26, 96], f1: [-13, 134], l1: .76 }], props: [fSeat, { k: 'mini' }], arrow: [{ j: 'k1', off: [-12, 0] }, { j: 'k2', off: [12, 0] }] },
  'helyben-jaras': { poses: [stand, { ...stand, h1: [44, 58], h2: [84, 40], f1: [86, 102], a1: 15, a2: 0 }], labels: ['Kiindulás', 'Térdemelés'], arrow: [{ j: 'k1', off: [12, -6] }] },
  'vall-csipo-korzes': { front: true, still: true, poses: [{ ...fStand, h1: [-22, 62] }], circles: [[46, 16, 9], [104, 16, 9], [75, 64, 27]] },
  'mellkasnyitas': { front: true, poses: [{ ...fStand, h1: [-7, 38], la: .5 }, { ...fStand, h1: [-58, 27] }], arrow: [{ j: 'h1', off: [0, 16] }, { j: 'h2', off: [0, 16] }] },
  'lablendites': { poses: [{ ...stand, h1: [90, 50], f1: [96, 120], a1: -20, a2: 0 }, { ...stand, h1: [90, 50], t: 4, f1: [26, 120], a1: 40, a2: 0 }], labels: ['Előre', 'Hátra'], props: [{ k: 'chair', x: 92, y: 100, back: 'l', top: 54 }], arrow: [{ j: 'f1', off: [0, -2], bow: 16 }] },
  'lablendites-oldal': { front: true, labels: ['Kiindulás', 'Oldalra'], poses: [{ ...fStand, h1: [-50, 36], h2: [14, 62], e2: -1 }, { ...fStand, h1: [-50, 36], h2: [14, 62], e2: -1, f1: [-8, 134], f2: [48, 121], a2: 30 }], props: [{ k: 'wall', x: 15 }], arrow: [{ j: 'f2', off: [6, -12], bow: -4 }] },
  'seta-legzes': { still: true, labels: ['Lassú séta', 'Mély légzés'], poses: [{ hip: [60, 65], t: 3, h1: [46, 58], h2: [80, 56], f1: [82, 133], f2: [38, 129], a1: -12, a2: 38 }, { ...stand, h1: [71, 48], h2: [64, 62] }] },
  'nyujtas-mell': { front: true, still: true, poses: [{ ...fStand, h1: [-47, -8], e1: -1, h2: [20, 64], e2: -1 }], props: [{ k: 'wall', x: 17 }], fixed: [{ from: [112, 30], to: [134, 30] }] },
  'nyujtas-csipo': { still: true, poses: [{ hip: [60, 74], t: -4, h1: [90, 50], h2: [64, 70], f1: [92, 134], f2: [26, 128], a2: 45 }], props: [{ k: 'chair', x: 94, y: 100, back: 'l', top: 54 }], fixed: [{ from: [34, 70], to: [50, 73] }] },
  'nyujtas-fari': { front: true, still: true, poses: [{ hip: [75, 97], tl: .84, h1: [-32, 92], h2: [17, 92], kn1: [-35, 101], f1: [14, 103], f2: [12, 134], l2: .58, a1: 0 }], props: [fSeat] },
  'nyujtas-comb-vadli': { still: true, poses: [{ hip: [50, 73], t: 36, hd: -12, h1: [106, 60], f1: [92, 131], f2: [50, 134], a1: -60 }], props: [{ k: 'chair', x: 106, y: 100, back: 'l', top: 63 }], fixed: [{ from: [44, 58], to: [26, 64] }] },
}
