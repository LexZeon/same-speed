// 🟢 HOW IT WORKS: This file defines the playable course and camera presets.
// 🟣 BEGINNER TIP: Start here when changing obstacle layouts; avoid editing physics code for level-design changes.
//
// How to read a map: every cell between | bars is one beat of the music, 4 blocks long.
// The player should jump when they cross a bar. The last row is the floor.
//   =  floor         (space in the floor row is a hole)
//   #  block you can stand on
//   ^  spike         v  spike hanging down
//   *  jump pad, launches the box by itself
//
// Each section starts with a gate. `look` switches effects on or off, and they stay that way in later sections.
// `view` picks a camera from VIEWS. `dark` 1 is white on black, 0 is black on white.
// Leave the first two or three beats empty when the view changes, so people can find their feet.
// 🔴 DEBUG: After editing, run `node test.js`. It checks that the course is finishable and reports how much timing room each section allows.

// yaw 0 is the side, 90 is behind the box, 180 is the other side, 270 is in front.
// pitch is degrees looking down. size is half the picture height, in blocks, at the box.
// need is how many blocks must fit to each side. ahead and lead move the box off centre. up raises the camera.
const VIEWS = {
  side:  { yaw: 0,   pitch: 2,  fov: 18, size: 4.4, up: 1.7, ahead: .4,  lead: 0, need: 7.5, roll: 0 },
  near:  { yaw: 16,  pitch: 7,  fov: 40, size: 3.9, up: 1.5, ahead: .42, lead: 0, need: 6.5, roll: 0 },
  low:   { yaw: 62,  pitch: 8,  fov: 56, size: 2.7, up: 1.3, ahead: .25, lead: 4, need: 2.6, roll: 0 },
  chase: { yaw: 90,  pitch: 27, fov: 56, size: 3,   up: 1.2, ahead: 0,   lead: 5, need: 2.2, roll: 0 },
  high:  { yaw: 90,  pitch: 50, fov: 48, size: 4.8, up: .6,  ahead: 0,   lead: 4, need: 3.4, roll: 0 },
  flip:  { yaw: 180, pitch: 5,  fov: 34, size: 4.1, up: 1.6, ahead: .42, lead: 0, need: 7,   roll: 0 },
  front: { yaw: 236, pitch: 15, fov: 52, size: 3.8, up: 1.2, ahead: .3,  lead: 2, need: 4,   roll: 0 },
};

const LEVEL = [
  { name: 'Black box', view: 'side', dark: 0, look: {}, map: [
    '    |    |    |    |    |    |    |    |    |    |    |    ',
    '    |    |    |    |  ^ |    |  ^ |    | ^^ |    |  ^ |    ',
    '====|====|====|====|====|====|====|====|====|====|====|====',
  ]},
  { name: 'Stretch', look: { stretch: 1, smear: 1 }, map: [
    '    |    |    |    |    |    |    |    ',
    '    |    | ^^ |    |  ^ |  ^ |    |    ',
    '====|====|====|====|====|====|====|====',
  ]},
  { name: 'Dust trail', look: { dust: 1, antenna: 1 }, map: [
    '    |    |    |    |    |    |    |    ',
    '    |    |  ##|####|##  |    |    |    ',
    '====|====|====|====|====|====|=   |====',
  ]},
  { name: 'Foreground motion', look: { front: 1, wake: 1 }, map: [
    '    |    |    |    |    |    |    |    |    |    |    |    ',
    '    |    |    |  ##|##  |    |    |    |    |    |    |    ',
    '    |    |  ##|####|##^^|    |    | ^^ |    |  ^ |  ^ |    ',
    '====|====|====|====|====|====|====|====|====|====|====|====',
  ]},
  { name: 'Combined 2D', view: 'near', dark: 1, look: {}, map: [
    '    |    |    |    |    |    |    |    |    | ## |    |    ',
    '    |    |    |    |    |    |    |  ##|#   | vv |    |    ',
    '    |    |    | ^^ |    |  ^ |    |* ##|#   |    | ^^ |    ',
    '====|====|====|====|=   |====|====|====|====|====|====|====',
  ]},
  { name: 'Low camera', view: 'low', dark: 0, look: { front: 0, wake: 0 }, map: [
    '    |    |    |    |    |    |    |    |    |    |    |    ',
    '    |    |    |  ^ |    |  ^ |    | ^^ |    |  ^ |  ^ |    ',
    '====|====|====|====|====|====|====|====|====|====|====|====',
  ]},
  { name: 'Dynamic FOV', view: 'chase', look: { fov: 1 }, map: [
    '    |    |    |    |    |    |    |    |    |    |    |    ',
    '    |    |    |    |    |  ^ |    |    |    |    |  ^ |    ',
    '====|====|====|=   |====|====|====|=   |====|=   |====|====',
  ]},
  { name: 'Camera lag', view: 'near', look: { lag: 1, wake: 1 }, map: [
    '    |    |    |    |    |    |    |    |    |    |    |    ',
    '    |    |    |    |    |  ^ |  ^ |    |    |    |    |    ',
    '    |    |    |  ##|####|####|####|##  |    | ^^ |    |    ',
    '====|====|====|====|====|====|====|====|====|====|====|====',
  ]},
  { name: 'Radial streaks', view: 'chase', dark: 1, look: { streaks: 1 }, map: [
    '    |    |    |    |    |    |    |    |    |    |    |    ',
    '    |    |    | ^^ |  ^ |    | ^^ |  ^ |    |    |  ^ |    ',
    '====|====|====|====|====|====|====|====|====|=   |====|====',
  ]},
  { name: 'Camera banking', view: 'chase', look: { bend: 1 }, map: [
    '    |    |    |    |    |    |    |    |    |    |    |    ',
    '    |    |    |    |  ^ |  ^ |    |  ##|##  |    | ^^ |    ',
    '====|====|====|=   |====|====|====|====|====|====|====|====',
  ]},
  { name: 'Peripheral blur', view: 'low', dark: 0, look: { blur: 1, walls: 1, bend: .4 }, map: [
    '    |    |    |    |    |  ^ |    |    |    |    |    |    ',
    '    |    |    |    |####|####|    |    |    |    |    |    ',
    '    |    |    |*   |####|####|    | ^^ |    |  ^ |  ^ |    ',
    '====|====|====|====|====|====|====|====|====|====|====|====',
  ]},
  { name: 'Environmental compression', view: 'chase', look: { rails: 1, walls: 0, bend: 0, streaks: .5 }, map: [
    '    |    |    |    |    |    |    |    |    |    |    |    ',
    '    |    |    |  ^ |  ^ |    | ^^ |    |    |  ^ |  ^ |    ',
    '====|====|====|====|====|====|====|====|=   |====|====|====',
  ]},
  { name: 'Oncoming traffic', view: 'high', dark: 1, look: { traffic: 1, rails: 0, streaks: 0 }, map: [
    '    |    |    |    |    |    |    |    |    |    |    |    ',
    '    |    |    | ^^ |    |  ^ |  ^ |    |    | ^^ |  ^ |    ',
    '====|====|====|====|====|====|====|=   |====|====|====|====',
  ]},
  { name: 'Combined 3D', view: 'flip', dark: 0, look: { traffic: 0, streaks: 1, walls: .6, front: 1 }, map: [
    '    |    |    |    |    ',
    '    |    |    | ^^ |  ^ ',
    '====|====|====|====|====',
  ]},
  { name: 'Combined 3D', view: 'chase', dark: 1, look: { bend: 1, rails: .6, front: 0 }, map: [
    '    |    |    |    |    ',
    '    |    |    |  ^ |    ',
    '====|====|====|====|=   ',
  ]},
  { name: 'Combined 3D', view: 'front', dark: 0, look: { bend: 0, rails: 0, traffic: 1 }, map: [
    '    |    |    |    |    ',
    '    |    |    |  ^ |  ^ ',
    '====|====|====|====|====',
  ]},
  { name: 'Combined 3D', view: 'low', dark: 1, look: { rails: 1, walls: 0 }, map: [
    '    |    |    |    |    |    ',
    '    |    |    | ^^ |  ^ |    ',
    '====|====|====|====|====|====',
  ]},
  { name: 'Finish', view: 'side', dark: 0, finish: 1, look: { stretch: 0, smear: 0, dust: 0, antenna: 0, wake: 0, front: 0, fov: 0, lag: 0, streaks: 0, blur: 0, walls: 0, rails: 0, traffic: 0, bend: 0 }, map: [
    '    |    |    |    |    |    ',
    '====|====|====|====|====|====',
  ]},
];
