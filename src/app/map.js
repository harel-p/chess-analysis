const tilesPerScene = 6,
  scenesPerWorld = 3,
  perWorld = tilesPerScene * scenesPerWorld
const sceneFor = (l) => Math.floor((l - 1) / tilesPerScene)
if (!pStats.trailVersion) {
  pStats.points = Math.floor((goal(pStats.level) * pStats.points) / (3 + ((pStats.level - 1) % 6)))
  pStats.trailVersion = 2
}
const region = (l) => Math.floor((l - 1) / perWorld)
let mapIndex = 0
const worldColors = [
  ['#215446', '#4d9675', '#0e302c', '#c6ef87'],
  ['#87402b', '#de884a', '#4b2424', '#ffe290'],
  ['#375d83', '#8bcfea', '#172e50', '#b7f8ff'],
  ['#6c4679', '#cc81b7', '#3f224c', '#ffc3ec'],
  ['#313165', '#776fc7', '#151631', '#cac6ff'],
]
function palette(n) {
  if (n < worldColors.length) return worldColors[Math.max(n, 0)]
  let h = (n * 137.508 + 58) % 360
  return ['hsl(' + h + ' 42% 30%)', 'hsl(' + h + ' 55% 70%)', 'hsl(' + h + ' 48% 16%)']
}
function worldEdge(n) {
  return 'color-mix(in srgb, ' + palette(n)[0] + ' 50%, ' + palette(n - 1)[0] + ')'
}
// Each bend spans three moves. Keep the same route after a reload.
function pathPoint(n) {
  const row = ((n % 6) + 6) % 6,
    cycle = Math.floor(n / 6)
  let x = [152, 97, 149, 208, 264, 211][row] + Math.round(6 * Math.sin(cycle * 3 + row * 0.6))
  return [x, 264 - 48 * n]
}
// Lathe a turned pawn around its vertical axis, then project and shade its faces.
let pawnMesh = ''
function turnedPawn() {
  if (pawnMesh) return pawnMesh
  let profile = [
    [1, 0],
    [15, 0],
    [17, 2],
    [17, 5],
    [15, 7],
    [14, 8],
    [14, 10],
    [11, 12],
    [8, 16],
    [6, 22],
    [6, 26],
    [10, 27],
    [11, 29],
    [10, 31],
    [6, 32],
  ]
  for (let i = -5; i <= 8; i++) {
    let a = (i * Math.PI) / 16
    profile.push([10.8 * Math.cos(a), 41 + 10.8 * Math.sin(a)])
  }
  let faces = [],
    segments = 36
  function vertex([r, h], i) {
    let a = (i * 2 * Math.PI) / segments,
      z = r * Math.cos(a)
    return [r * Math.sin(a), z * 0.38 - h * 0.925, z * 0.925 + h * 0.38]
  }
  for (let j = 1; j < profile.length; j++) {
    let [r, h] = profile[j - 1],
      [R, H] = profile[j],
      s = Math.hypot(R - r, H - h)
    for (let i = 0; i < segments; i++) {
      let a = ((i + 0.5) * 2 * Math.PI) / segments,
        nx = ((H - h) * Math.sin(a)) / s,
        ny = (r - R) / s,
        nz = ((H - h) * Math.cos(a)) / s
      if (nz * 0.925 + ny * 0.38 < 0) continue
      let light = Math.max(0, -0.55 * nx + 0.73 * ny + 0.4 * nz),
        shine = Math.pow(Math.max(0, -0.36 * nx + 0.58 * ny + 0.73 * nz), 18)
      let color = [47, 117, 82].map((v, k) =>
        Math.min(255, Math.round(v + [112, 99, 58][k] * light + shine * 78 + (j < 4 ? 9 : 0))),
      )
      let points = [
        vertex(profile[j - 1], i),
        vertex(profile[j - 1], i + 1),
        vertex(profile[j], i + 1),
        vertex(profile[j], i),
      ]
      let d = points.map((p) => p[0].toFixed(2) + ',' + p[1].toFixed(2)).join(' ')
      faces.push([
        points.reduce((sum, p) => sum + p[2], 0),
        '<polygon points="' +
          d +
          '" fill="rgb(' +
          color +
          ')" stroke="rgb(' +
          color +
          ')" stroke-width=".55" stroke-linejoin="round"/>',
      ])
    }
  }
  pawnMesh = faces
    .sort((a, b) => a[0] - b[0])
    .map((f) => f[1])
    .join('')
  return pawnMesh
}
// A permanent address on the trail, independent of the colour palette.
function souvenir(id) {
  const ink = '#292338',
    cream = '#fff1c6',
    gold = '#ffc459',
    red = '#ef6651',
    jade = '#54c398',
    deep = '#20726c',
    pink = '#ff9eae',
    ice = '#b8eff9',
    blue = '#5095ce',
    purple = '#9566b9',
    lilac = '#dbc0ff',
    sun = '#fff08a',
    wood = '#99533a'
  const path = (d, f) => '<path d="' + d + '" fill="' + f + '"/>'
  const pen = (d, c, w = 3) =>
    '<path d="' +
    d +
    '" fill="none" stroke="' +
    c +
    '" stroke-width="' +
    w +
    '" stroke-linecap="round" stroke-linejoin="round"/>'
  const oval = (x, y, r, h, c) =>
    '<ellipse cx="' + x + '" cy="' + y + '" rx="' + r + '" ry="' + h + '" fill="' + c + '"/>'
  const dot = (x, y, r, c) => oval(x, y, r, r, c)
  const box = (x, y, w, h, r, c) =>
    '<rect x="' +
    x +
    '" y="' +
    y +
    '" width="' +
    w +
    '" height="' +
    h +
    '" rx="' +
    r +
    '" fill="' +
    c +
    '"/>'
  const g = (t, s) => '<g transform="' + t + '">' + s + '</g>'
  const action = (s, kind) => '<g data-act="' + kind + '">' + s + '</g>'
  const orbit = (n, s) =>
    Array.from({ length: n }, (_, i) => g('rotate(' + (i * 360) / n + ')', s)).join('')
  const face = (x, y) =>
    g(
      'translate(' + x + ' ' + y + ')',
      dot(-5, 0, 2, ink) + dot(5, 0, 2, ink) + pen('M-2 3q2 3 4 0', ink, 1.5),
    )
  const star = (x, y, r, c) =>
    g(
      'translate(' + x + ' ' + y + ') scale(' + r / 10 + ')',
      path('M0-11L3-3 10 0 3 3 0 11-3 3-10 0-3-3Z', c),
    )
  const glints = star(-31, -22, 7, sun) + star(30, -30, 5, cream) + star(40, -9, 3, cream)
  const grass = oval(0, 18, 41, 10, deep) + oval(-3, 15, 37, 9, jade)
  const snow = oval(0, 20, 44, 12, blue) + oval(0, 16, 44, 11, ice) + oval(-5, 13, 34, 8, cream)
  const cloud =
    oval(0, 14, 39, 11, lilac) +
    dot(-19, 8, 13, cream) +
    dot(1, 4, 19, cream) +
    dot(23, 12, 11, cream) +
    oval(1, 13, 30, 7, cream)
  const cactus =
    pen('M0 20V-22M-1 5Q-21 6-21-5V-11M1-3Q19-3 19-11V-19', deep, 13) +
    pen('M-2 16V-22M-19-10V-4M17-18V-11', jade, 5)
  const sand = oval(0, 18, 43, 11, '#c86a3d') + oval(-3, 14, 39, 10, '#edaa5c')
  const petal = path('M0 0Q-18-15 0-29Q18-15 0 0', pink)
  switch (id) {
    case 4:
      return [
        'Send the garden mail',
        grass +
          box(-6, -4, 12, 27, 2, wood) +
          box(-28, -25, 52, 29, 11, red) +
          box(-26, -22, 27, 26, 9, '#852e35') +
          action(
            box(-31, -13, 31, 18, 2, cream) +
              pen('M-30-12L-16-2-1-12', wood, 1.6) +
              dot(-15, -3, 3, red),
            'mail',
          ) +
          pen('M13-10V-36', cream) +
          path('M13-37H31V-26H13Z', gold),
      ]
    case 5:
      return [
        'Start the frog choir',
        grass +
          action(
            oval(0, 4, 26, 20, jade) +
              [-14, 14]
                .map((x) => dot(x, -11, 11, jade) + dot(x, -12, 7, cream) + dot(x, -11, 4, ink))
                .join('') +
              oval(0, 12, 17, 10, sun) +
              pen('M-11 4Q0 11 11 4', ink, 2) +
              oval(-21, 18, 10, 5, deep) +
              oval(21, 18, 10, 5, deep),
            'croak',
          ) +
          action(dot(25, -26, 4, ice) + dot(35, -35, 3, ice), 'rise'),
      ]
    case 6:
      return [
        'Tip the cactus hat',
        sand +
          cactus +
          face(0, -7) +
          action(
            oval(-1, -26, 28, 6, wood) +
              oval(-1, -29, 27, 5, gold) +
              box(-13, -43, 24, 15, 6, gold) +
              box(-13, -35, 24, 6, 1, red),
            'tip',
          ),
      ]
    case 7:
      return [
        'Launch the canyon balloon',
        action(
          pen('M-17-1L-8 13H8L17-1', cream, 2) +
            box(-10, 10, 20, 13, 3, wood) +
            box(-11, 10, 22, 4, 1, gold) +
            path('M-8 4C-61-54 61-54 8 4Z', red) +
            path('M-5 4Q-28-33 0-38Q28-33 5 4Z', gold) +
            path('M0-38Q-7-15 0 4Q7-15 0-38', cream) +
            face(0, -16),
          'soar',
        ),
      ]
    case 8:
      return [
        'Rattle the tail',
        sand +
          oval(-4, 8, 31, 14, deep) +
          oval(-5, 4, 27, 9, jade) +
          oval(-6, 3, 15, 4, deep) +
          pen('M-14 4Q-24-24 1-18', jade, 12) +
          oval(0, -18, 14, 10, jade) +
          face(1, -19) +
          pen('M12-15L19-13M19-13l4-2m-4 2 3 3', red, 2) +
          action(
            pen('M20 7Q34 8 34-7', deep, 7) +
              dot(34, -9, 6, gold) +
              dot(34, -16, 5, cream) +
              dot(34, -22, 4, gold),
            'rattle',
          ),
      ]
    case 9:
      return [
        'Spin the wind pump',
        sand +
          pen('M-15 20L0-19 15 20M-10 8H10M-13 17L8 3', cream, 4) +
          g(
            'translate(0 -15)',
            action(
              orbit(8, path('M0-4L-3-27 7-24 4-6Z', gold) + path('M-3-27L7-24 6-19-2-21Z', red)),
              'spin',
            ) +
              dot(0, 0, 6, wood) +
              dot(0, 0, 3, cream),
          ),
      ]
    case 10:
      return [
        'Wake the volcano',
        sand +
          path('M-40 14L-12-23H12L39 14L13 23H-16Z', '#623648') +
          path('M-40 14L-12-23L-7-17-14 9-16 23Z', '#ad5245') +
          path('M-19-13L-12-23H12L22-8 10-11 5 4-3-13-11-6-9-14Z', red) +
          oval(0, -22, 13, 4, gold) +
          action(dot(-7, -29, 4, gold) + dot(5, -34, 3, red) + dot(12, -28, 2, cream), 'erupt'),
      ]
    case 11:
      return [
        'Uncover a buried fossil',
        sand +
          path('M-38 7L-24-26 14-29 35-9 27 17-9 23Z', '#d47c4a') +
          action(
            pen('M5 14C-30 15-25-28 0-22C26-20 19 11 1 6Q-10 3-3-8Q6-11 5-3', cream, 5) +
              pen('M-12 7l-5 6M-19-2h-7M-15-14l-6-5M0-22v-5M12-14l6-4', gold, 3),
            'roll',
          ) +
          action(glints, 'blink'),
      ]
    case 12:
      return [
        'Slide the penguin',
        snow +
          action(
            oval(0, -4, 18, 25, ink) +
              oval(0, 2, 13, 17, cream) +
              path('M-13-12L-29 5-14 1M12-12L27-19 16 0', ink) +
              dot(-6, -14, 2, cream) +
              dot(6, -14, 2, cream) +
              path('M-6-10H6L0-4Z', gold) +
              oval(-9, 19, 9, 4, gold) +
              oval(9, 19, 9, 4, gold) +
              pen('M-14-4Q1 0 15-4L24 5', red, 5),
            'skate',
          ),
      ]
    case 13:
      return [
        'Ring the ice chimes',
        pen('M-33-21L0-36 33-21M-37-21H37', cream, 4) +
          [-26, -13, 0, 13, 26]
            .map((x, i) =>
              g(
                'translate(' + x + ' -20)',
                action(
                  path(
                    'M-6 0H6V16L0 ' + (45 - Math.abs(x) * 0.59) + ' -6 16Z',
                    i % 2 ? blue : ice,
                  ) + path('M-5 2H0V23Z', cream),
                  'chime',
                ),
              ),
            )
            .join(''),
      ]
    case 14:
      return [
        'Take the cable car',
        pen('M-46-19L46-42', ink) +
          action(
            pen('M-9-28L0-16 7-32', cream) +
              box(-26, -19, 52, 41, 11, red) +
              box(-22, -15, 44, 20, 6, ice) +
              pen('M0-15V5', red) +
              face(-11, -7) +
              box(-17, 11, 34, 4, 2, cream),
            'cable',
          ),
      ]
    case 15:
      return [
        'Find the fish under the ice',
        snow +
          oval(0, 12, 23, 7, '#205879') +
          pen('M-34 10Q-44-34-1-26L0 9', gold, 2) +
          action(
            path('M-12 4Q0-11 13 4Q0 18-12 4L-20 11V-4Z', red) +
              dot(6, 3, 3, cream) +
              dot(7, 3, 1, ink),
            'fish',
          ),
      ]
    case 16:
      return [
        'Shake the snow globe',
        dot(0, -9, 31, ice) +
          dot(0, -8, 27, blue) +
          path('M-24 4L-9-16 1-5 11-24 25 4Q0 32-24 4', cream) +
          action(
            Array.from({ length: 13 }, (_, i) =>
              dot(19 * Math.cos(i * 7), -9 + 18 * Math.sin(i * 5), 1.8, cream),
            ).join(''),
            'blizzard',
          ) +
          box(-23, 14, 46, 10, 4, wood) +
          box(-16, 14, 32, 4, 2, gold),
      ]
    case 17:
      return [
        'Signal the polar station',
        snow +
          path('M-16 18L-9-18H9L16 18Z', cream) +
          path('M-13 3L13-5 14 3-15 11Z', red) +
          box(-12, -30, 24, 15, 2, gold) +
          path('M-17-30L0-42 17-30Z', red) +
          g('translate(0 -23)', action(path('M0 0L44-12V12Z', sun), 'beam')) +
          box(-15, -18, 30, 4, 1, ink),
      ]
    case 18:
      return [
        'Make the teacup float',
        oval(0, 19, 34, 8, lilac) +
          action(
            pen('M21-9C47-19 42 11 20 6', cream, 6) +
              path('M-26-11H26Q22 33-19 15Z', cream) +
              oval(0, -11, 26, 8, gold) +
              oval(0, -11, 21, 6, wood) +
              face(0, 4),
            'float',
          ) +
          action(pen('M-6-20q-6-4 0-9t0-9M7-21q6-4 0-10', cream, 2), 'steam'),
      ]
    case 19:
      return [
        'Open the moonflower',
        oval(0, 17, 41, 10, deep) +
          g(
            'translate(0 -5)',
            action(
              orbit(7, petal) +
                orbit(7, g('rotate(24) scale(.67)', path('M0 0Q-18-15 0-29Q18-15 0 0', cream))),
              'bloom',
            ) +
              dot(0, 0, 10, gold) +
              face(0, -1),
          ),
      ]
    case 20:
      return [
        'Release the paper crane',
        action(
          path('M-39-27L11 9-7 21Z', pink) +
            path('M-7 21L24-33 20-2Z', lilac) +
            path('M-7 21L27-17 38-12 28-10 14 14Z', cream) +
            path('M-7 21L-17 0-42 4Z', red),
          'fly',
        ) + action(glints, 'twinkle'),
      ]
    case 21:
      return [
        'Bounce the mushroom family',
        grass +
          [-23, 0, 23]
            .map((x, i) =>
              g(
                'translate(' +
                  x +
                  ' ' +
                  (i === 1 ? -6 : 4) +
                  ') scale(' +
                  (i === 1 ? 1 : 0.61) +
                  ')',
                action(
                  box(-10, -8, 20, 30, 8, cream) +
                    face(0, 5) +
                    path('M-24-6Q-18-34 0-34T24-6Q0 3-24-6Z', i === 1 ? red : pink) +
                    dot(-9, -20, 5, cream) +
                    dot(7, -26, 4, cream) +
                    dot(14, -13, 3, cream),
                  'bounce',
                ),
              ),
            )
            .join(''),
      ]
    case 22:
      return [
        'Send a lantern wish',
        action(
          pen('M-10-29Q0-48 10-29M0 15V31', gold, 3) +
            box(-11, -31, 22, 8, 3, ink) +
            oval(0, -5, 24, 22, red) +
            oval(0, -5, 14, 22, gold) +
            star(0, -6, 9, cream) +
            box(-11, 14, 22, 6, 2, ink) +
            path('M0 23L-5 32H5Z', red),
          'wish',
        ) + action(glints, 'blink'),
      ]
    case 23:
      return [
        'Uncork the little storm',
        path('M-11-29H11V-15C46 5 21 25 0 25S-46 5-11-15Z', lilac) +
          path('M-23 0Q-13-6 0 0T23 0C26 29-27 29-23 0', purple) +
          path('M2-16L-10 5H0L-4 17 12-4H3L9-16Z', sun) +
          box(-14, -29, 28, 5, 2, cream) +
          action(box(-9, -37, 18, 10, 2, wood), 'pop') +
          action(dot(-19, -29, 3, pink) + dot(17, -23, 5, ice), 'bubble'),
      ]
    case 24:
      return [
        'Aim the brass telescope',
        pen('M-23 23L0-7 23 23M0-7V26', gold, 5) +
          action(
            g(
              'translate(0 -11) rotate(-28)',
              box(-35, -5, 60, 11, 3, wood) +
                box(-17, -10, 49, 20, 3, gold) +
                box(21, -13, 9, 26, 3, cream) +
                box(30, -9, 4, 18, 2, ice) +
                box(-39, -8, 7, 16, 2, lilac),
            ),
            'scope',
          ) +
          dot(0, -5, 6, cream),
      ]
    case 25:
      return [
        'Set Saturn spinning',
        dot(0, -4, 26, gold) +
          path('M-25-10Q3 0 25-12L26-2Q3 10-25 0Z', '#ef9863') +
          path('M-20 11Q0 19 20 10Q0 34-20 11', red) +
          action(
            g(
              'rotate(-20)',
              pen('M-25-12C-56-10-57 10 0 10S55-10 23-12', lilac, 6) + dot(34, 6, 5, cream),
            ),
            'orbit',
          ),
      ]
    case 26:
      return [
        'Launch a pocket rocket',
        cloud +
          action(
            path('M-6 6L0 25 7 6Z', gold) +
              path('M-10-7L-23 13-6 8H7L23 13 10-7Z', red) +
              path('M-10 7Q-18-22 0-44Q18-22 10 7Z', cream) +
              path('M-9-29L0-44 9-29Z', red) +
              dot(0, -14, 8, ink) +
              dot(0, -14, 5, ice),
            'launch',
          ),
      ]
    case 27:
      return [
        'Wake the sleeping moon',
        action(
          path('M10-38A31 31 0 1 0 26 13Q-14 20 10-38Z', gold) +
            pen('M-19-7Q-14-2-10-8', ink, 2) +
            oval(-16, 0, 5, 2, pink),
          'rock',
        ) + action(star(19, -18, 10, cream) + star(32, -28, 5, ice), 'wink'),
      ]
    case 28:
      return [
        'Call the little visitors',
        action(
          dot(0, -10, 22, ice) +
            oval(0, -8, 13, 17, jade) +
            face(0, -15) +
            oval(0, 3, 43, 14, purple) +
            oval(0, 0, 43, 10, lilac) +
            [-29, -10, 10, 29].map((x) => dot(x, 1, 4, sun)).join(''),
          'saucer',
        ) + action(path('M-6 14L-20 32H20L6 14Z', ice), 'beam'),
      ]
    case 29:
      return [
        'Turn the sky key',
        g(
          'rotate(-32)',
          action(
            pen('M-8 0H34V12M22 0V9', gold, 8) +
              dot(-19, 0, 17, gold) +
              dot(-19, 0, 11, ink) +
              star(-19, 0, 8, cream),
            'unlock',
          ),
        ) + action(glints, 'twinkle'),
      ]
    default: {
      let dots = Array.from({ length: 7 }, (_, i) => [
        i * 12 - 36,
        Math.round(21 * Math.sin((id + 1) * (i + 1) * 0.73)),
      ])
      return [
        'Trace constellation ' + (id - 29),
        pen('M' + dots.join('L'), ice, 1.3) +
          dots
            .map(([x, y], i) =>
              action(star(x, y, 4 + ((i + id) % 4), i % 2 ? cream : gold), 'chime'),
            )
            .join(''),
      ]
    }
  }
}
const reactions = {
  mail: 'translate(-15px,-17px) rotate(-12deg)',
  rise: 'translate(4px,-12px) scale(1.6)',
  croak: 'scale(1.18,.8)',
  tip: 'translate(9px,-10px) rotate(24deg)',
  soar: 'translate(-9px,-20px) rotate(-8deg)',
  rattle: 'rotate(29deg)',
  spin: 'rotate(360deg)',
  erupt: 'translateY(-23px) scale(1.8)',
  roll: 'rotate(-24deg) scale(1.16)',
  blink: 'scale(1.38)',
  skate: 'translate(17px,-5px) rotate(20deg)',
  chime: 'rotate(23deg)',
  cable: 'translate(19px,-5px)',
  fish: 'translateY(-36px) rotate(-45deg)',
  blizzard: 'rotate(360deg)',
  beam: 'scaleX(-1)',
  float: 'translateY(-12px) rotate(-12deg)',
  steam: 'translateY(-9px) scale(1.3)',
  bloom: 'rotate(50deg) scale(1.35)',
  fly: 'translate(9px,-21px) scale(1,.67)',
  twinkle: 'rotate(14deg) scale(1.35)',
  bounce: 'translateY(-15px) scale(.91,1.15)',
  wish: 'translateY(-14px) rotate(11deg)',
  pop: 'translate(5px,-19px) rotate(42deg)',
  bubble: 'translateY(-16px)',
  scope: 'rotate(31deg)',
  orbit: 'rotate(180deg)',
  launch: 'translateY(-27px)',
  rock: 'rotate(-18deg)',
  wink: 'scale(.25)',
  saucer: 'translate(-15px,-10px) rotate(-14deg)',
  unlock: 'rotate(90deg)',
}
function activateSouvenir(toy) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  toy.querySelectorAll('[data-act]').forEach((el, i) => {
    let key = el.dataset.act,
      spin = ['spin', 'blizzard'].includes(key),
      fast = ['rattle', 'croak', 'wink'].includes(key)
    el.animate(
      [
        { transform: 'none' },
        { transform: reactions[key], offset: spin ? 1 : 0.48 },
        ...(spin ? [] : [{ transform: 'none' }]),
      ],
      {
        duration: fast ? 225 : 790,
        iterations: fast ? 4 : 1,
        delay: Math.min(i * 58, 340),
        easing: 'ease-in-out',
      },
    )
  })
}
function landmark(k, scene) {
  let i = scene * 2,
    art = []
  if (i < 4) {
    let board = '',
      hours = ''
    for (let i = 0; i < 64; i++)
      board +=
        '<rect x="' +
        (i % 8) * 7 +
        '" y="' +
        Math.floor(i / 8) * 7 +
        '" width="7.2" height="7.2" fill="' +
        ((i + Math.floor(i / 8)) % 2 ? '#427568' : '#ffe3a6') +
        '"/>'
    for (let i = 0; i < 12; i++)
      hours +=
        '<path transform="rotate(' +
        i * 30 +
        ')" d="M0 -16v3" stroke="#614325" stroke-width="1.6"/>'
    let clock = (x) =>
      '<g transform="translate(' +
      x +
      ' 0)"><circle r="19" fill="#fff2ca" stroke="#b77740" stroke-width="3"/>' +
      hours +
      '<path class="hands" d="M-8 -6L0 0V-11" fill="none" stroke="#433b35" stroke-linecap="round" stroke-width="2.8"/><circle r="2" fill="#a14a31"/></g>'
    art = [
      [
        'Splash in the pond',
        '<path fill="#b7cc85" d="M-51 6Q-50-18-14-22T50-6Q62 9 33 21T-20 22Q-49 23-51 6"/> <path fill="#56b9b2" d="M-48 4Q-47-16-14-19T47-5Q57 8 31 17T-20 19Q-44 20-48 4"/><ellipse cx="5" cy="4" rx="28" ry="10" fill="none" stroke="#c5f5d6" stroke-width="1.6" class="ripples"/><g class="toy"><path fill="#fff2c4" d="M-16-6Q-5-2 2-6Q6-14 12-9L13 0Q8 12-8 6Z"/><circle cx="8" cy="-10" r="7" fill="#ffdf8b"/><circle cx="10" cy="-11" r="1.2"/><path d="M14-11L22-8L14-6Z" fill="#ff883a"/></g><path d="M-34 0v-27m5 26v-21" stroke="#bed986" stroke-width="2"/><path d="M-34-20v-10m5 14v-8" stroke="#ffb15d" stroke-linecap="round" stroke-width="4"/><ellipse cx="31" cy="8" rx="9" ry="4" fill="#96d278"/><path d="M27 5l4-7 2 6 5-1-7 6Z" fill="#ffb6ae"/>',
      ],
      [
        'Flip the park chessboard',
        '<path d="M-29 4v17m58-17v17M0 5v29" stroke="#895231" stroke-width="7"/><path d="M-48 0L0 30 48 0V6L0 36-48 6Z" fill="#dc9657"/><g class="flipToy"><path fill="#ffd389" d="M0-30L48 0 0 30-48 0Z"/><g transform="matrix(.74 .45 -.74 .45 0 -25.2)">' +
          board +
          '</g><g transform="translate(1 -5) scale(.45)"><path d="M-14 8Q0-7-8-17H8Q1-8 14 8Z" fill="#252b2c"/><circle cy="-22" r="9" fill="#252b2c"/></g></g>',
      ],
      [
        'Wind the chess clocks',
        '<g transform="rotate(12)"><path d="M-24-24v-8m48 8v-8m-55 0h14m34 0h14" stroke="#ffde8d" stroke-width="5" stroke-linecap="round"/><rect x="-50" y="-24" width="100" height="54" rx="9" fill="#935430"/><rect x="-50" y="-24" width="100" height="47" rx="9" fill="#e4a441"/>' +
          clock(-23) +
          clock(23) +
          '</g>',
      ],
      [
        'Wake the knight portrait',
        '<g transform="rotate(-12)"><rect x="-30" y="-37" width="60" height="76" rx="4" fill="#9d633b" stroke="#f0be69" stroke-width="5"/><rect x="-24" y="-31" width="48" height="62" fill="#89b8ac"/><circle cx="10" cy="-19" r="8" fill="#fff2bd"/><path d="M-24 6L-8-6 24 14V31H-24Z" fill="#387468"/><g class="toy"><path transform="translate(-21 -19) scale(.86)" d="' +
          figures.n +
          '" fill="#f9ebc9" stroke="#513c32" stroke-width="2"/><path d="M-16 12H14L18 18H-19Z" fill="#eed3a1"/></g></g>',
      ],
    ]
  }
  return [0, 1]
    .map((side) => {
      let [title, body] = art[i + side] || souvenir(i + side)
      let x = side ? 57 : 303,
        y = side ? 76 : 207
      return (
        '<g class="curio" tabindex="0" role="button" aria-label="' +
        title +
        '" data-toy="' +
        (i + side) +
        '" transform="translate(' +
        x +
        ' ' +
        y +
        ')"><title>' +
        title +
        '</title><ellipse cy="18" rx="48" ry="18" fill="#071f23" opacity=".24"/><g class="trinket">' +
        body +
        '</g></g>'
      )
    })
    .join('')
}
function ground(k, scene) {
  let out = ''
  for (let i = 0; i < 5; i++)
    for (let j = 0; j < 5; j++) {
      let x = i * 84 + (j % 2) * 42,
        y = j * 72
      out += '<path d="M' + x + ' ' + y + 'l42 36-42 36-42-36Z" fill="#fff5c2" opacity=".034"/>'
    }
  // Border details follow the terrain. Keep the playable route clear.
  let specs = [
    '<path d="M0 0v-12" stroke="#a27143" stroke-width="4"/><path d="M-13-7L0-40 13-7Z" fill="#83be7f"/><path d="M0-40V-7H13Z" fill="#326849"/>',
    '<path d="M-17-4L-10-20-2-31 9-28 14-10 21-3 9 2Z" fill="#d97943"/><path d="M-17-4L-10-20-2-31 9-28 0-20-6 0Z" fill="#f8b068"/><path d="M8-18L15-8 8-6 0-9Z" fill="#9e452e"/>',
    '<path d="M-14-6L-9-24 0-36 9-20 11-6 0 2Z" fill="#97d3f0"/><path d="M0-36L-4-14 0 2-14-6-9-24Z" fill="#ecfbff"/><path d="M-4-14L9-20 11-6 0 2Z" fill="#5590c9"/>',
    '<path d="M0 0L-3-23M-3-10L9-22" stroke="#88b7b4" stroke-width="3"/><path d="M-2-12Q-27-18-13-34L-3-28 5-36Q13-19-2-12Z" fill="#f8a6ba"/><path d="M3-1Q-2-12 17-15Q16-4 3-1" fill="#58aa98"/>',
    '<path d="M0-29L3-18 11-15 3-12 0 0-3-12-11-15-3-18Z" fill="#ffe5a1"/><circle cx="12" cy="-29" r="2" fill="#fff6d6"/><circle cx="-11" cy="-6" r="2" fill="#9db6ff"/>',
  ]
  let n = 0
  for (let [x, y] of [
    [32, 160],
    [61, 191],
    [306, 133],
    [337, 90],
    [328, 272],
    [30, 38],
  ]) {
    let u = scene * 13 + n++,
      size = 0.5 + (0.42 * (1 + Math.sin(u * 4.7))) / 2
    if (Math.cos(u * 2.2) < -0.6) continue
    out +=
      '<g transform="translate(' +
      (x + Math.round(6 * Math.cos(u))) +
      ' ' +
      y +
      ') scale(' +
      size +
      ')">' +
      (k < 4 ? '<ellipse rx="14" ry="5" fill="#081919" opacity=".19"/>' : '') +
      specs[k] +
      '</g>'
  }
  return out
}
function worldScene(scene, total, shown = pStats.level) {
  let index = Math.floor(scene / scenesPerWorld),
    part = scene % scenesPerWorld,
    k = Math.min(index, 4)
  let [base, light, deep] = palette(index),
    first = scene * tilesPerScene + 1
  function point(i) {
    let [x, y] = pathPoint(first - 1 + i)
    return [x, y + 288 * scene]
  }
  let svg = '<svg viewBox="0 0 360 288" aria-hidden="true"'
  let art =
    svg + '>' + ground(k, scene) + landmark(k, scene) + '</svg>' + svg + ' class="mapTrail">'
  let tiles = '',
    buttons = '',
    token = ''
  for (let i = 0; i < tilesPerScene; i++) {
    let level = first + i,
      done = level < shown,
      active = level === shown
    let [x, y] = point(i)
    if (scene !== total - 1 || i !== tilesPerScene - 1) {
      let [prev] = point(i - 1),
        [next, ny] = point(i + 1),
        [after] = point(i + 2)
      let d = `M${x} ${y} C${x + (next - prev) / 6} ${y - 16} ${next - (after - x) / 6} ${ny + 16} ${next} ${ny}`
      art += `<path data-link="${level}" d="${d}" fill="none" stroke="#faf5de" opacity="${done ? 1 : 0.68}" stroke-width="3" stroke-dasharray="${done ? 'none' : '2 8'}" stroke-linecap="round"/>`
    }
    let tile = 'M-30 -5L-6 -20Q0 -24 6 -20L30 -5Q37 0 30 5L6 20Q0 24 -6 20L-30 5Q-37 0-30-5Z'
    let mark = active
      ? ''
      : done
        ? '<path d="M-9 -1l6 6 13-13" stroke="#f3ffe4" fill="none" stroke-linecap="round" stroke-width="4"/>'
        : '<text text-anchor="middle" y="5" font-family="system-ui" font-size="16" font-weight="700" fill="#fff5d1">' +
          level +
          '</text>'
    tiles += `<g data-level="${level}" transform="translate(${x} ${y})">
<path d="${tile}" transform="translate(0 9)" fill="#0f1b22" opacity=".32"/>
<path d="${tile}" transform="translate(0 5)" fill="${done ? '#337454' : '#ac763e'}" stroke="${done ? '#256443' : '#845531'}" stroke-width="2"/>
<path d="${tile}" fill="${active ? '#ffce77' : done ? '#68af75' : deep}" stroke="${done ? '#bce39d' : '#f1cb84'}" stroke-width="2"/>
<path d="${tile}" transform="scale(.84)" fill="none" stroke="#ffe7ac" opacity=".28"/>${mark}</g>`
    if (active)
      token = `<g class="pawnObject" transform="translate(${x} ${y})"><ellipse class="shadow" rx="19" ry="8" cy="1" opacity=".36" fill="#292720"/><g class="model">${turnedPawn()}</g></g>`
    if (active && by('puzzlePanel').hidden)
      buttons +=
        '<button class="mapHit" aria-label="Play level ' +
        level +
        '" style="left:' +
        x / 3.6 +
        '%;top:' +
        y / 2.88 +
        '%"></button>'
  }
  return `<div class="worldScene" style="--base:${base};--north-edge:${part === scenesPerWorld - 1 ? worldEdge(index + 1) : base};--south-edge:${part ? base : worldEdge(index)}" aria-label="Levels ${first}–${first + tilesPerScene - 1}"><div class="worldArt">${art}</svg>${svg} class="levelTiles">${tiles}${token}</svg>${buttons}</div></div>`
}
function showWorld(index) {
  let [base, light, deep] = palette(index),
    card = by('worldCard')
  card.style.setProperty('--deep', deep)
  card.style.setProperty('--base', base)
  card.style.setProperty('--glow', light)
  by('terrain').dataset.world = index

  if (by('puzzlePanel').hidden && !replaying) refreshMap()
}
function scenery(index, level = pStats.level) {
  let terrain = by('terrain'),
    count = Math.max(worldColors.length, region(pStats.level) + 2)
  terrain.style.setProperty('--north', worldEdge(count))
  terrain.style.setProperty('--south', worldEdge(0))
  let total = count * scenesPerWorld
  terrain.innerHTML = Array.from({ length: total }, (_, i) =>
    worldScene(total - 1 - i, total, level),
  ).join('')
  terrain.dataset.level = level
  terrain.scrollTop = levelScroll(terrain, level)
  showWorld(index)
  terrain.querySelector('.mapHit')?.addEventListener('click', () => by('startPuzzles').click())
}
function windToy(e) {
  let toy = e.target.closest?.('.curio')
  if (!toy || replaying) return
  if (e.type === 'keydown' && !['Enter', ' '].includes(e.key)) return
  e.preventDefault()
  if (toy.classList.contains('playing')) return
  toy.classList.add('playing')
  activateSouvenir(toy)
  setTimeout(() => toy.classList.remove('playing'), 1150)
  if (!audioReady()) return
  let t = ctx.currentTime
  switch (+toy.dataset.toy) {
    case 0:
      ring(t, 580, 310, 0.14, 0.16)
      ring(t + 0.16, 630, 340, 0.14, 0.15)
      break
    case 1:
      knock(t, 490, 0.66)
      knock(t + 0.42, 675, 0.75)
      break
    case 2:
      for (let i = 0; i < 6; i++) knock(t + 0.13 * i, 480 + (i % 2) * 180, 0.42)
      break
    case 3:
      ring(t, 340, 730, 0.27, 0.1)
      ring(t + 0.18, 712, 275, 0.32, 0.09)
      break
    default: {
      let i = +toy.dataset.toy,
        f = 260 + ((i * 103) % 670)
      if ([4, 6, 9, 11, 14, 21, 29].includes(i)) knock(t, f, 0.54)
      else ring(t, f, i % 2 ? f * 0.57 : f * 1.42, 0.16, 0.09)
      if (i === 8) for (let j = 0; j < 6; j++) knock(t + 0.05 * j, 660, 0.29)
      else ring(t + 0.12, f * 1.13, f * (i % 3 === 0 ? 1.68 : 0.76), 0.22, 0.06)
    }
  }
}
by('terrain').addEventListener('click', windToy)
by('terrain').addEventListener('keydown', windToy)
function levelScroll(t, level) {
  // Keep the pawn just below center as each step enters the viewport.
  let scene = sceneFor(level),
    y = pathPoint(level - 1)[1] + 288 * scene
  let distance = (t.childElementCount - 1 - scene + (y - 152) / 288) * worldStep(t)
  return Math.min(t.scrollHeight - t.clientHeight, Math.max(0, distance))
}
function worldStep(t) {
  return (t.scrollHeight - t.clientHeight) / (t.childElementCount - 1)
}
by('terrain').addEventListener(
  'scroll',
  (e) => {
    let t = e.currentTarget
    if (replaying || !t.clientHeight || !t.childElementCount) return
    let last = t.childElementCount - 1
    let scene = Math.max(0, Math.min(last, last - Math.round(t.scrollTop / worldStep(t))))
    let index = Math.floor(scene / scenesPerWorld)
    if (by('puzzlePanel').hidden) mapIndex = index
    if (Number(t.dataset.world) !== index) showWorld(index)
    else syncReturn()
  },
  { passive: true },
)
window.addEventListener('resize', () => {
  let t = by('terrain')
  if (!replaying && !travelFrame && t.clientHeight && t.childElementCount && !practiceMode) {
    if (by('returnLevel').hidden) t.scrollTop = levelScroll(t, pStats.level)
    syncReturn()
  }
})
function syncReturn() {
  const t = by('terrain'),
    button = by('returnLevel')
  if (replaying || practiceMode || !t.clientHeight || t.childElementCount < 2) return
  const distance = levelScroll(t, pStats.level) - t.scrollTop
  const away = Math.abs(distance) > Math.min(48, worldStep(t) * 0.15)
  by('worldCard').classList.toggle('browsing', away)
  button.hidden = !away
  button.classList.toggle('above', distance < 0)
}
by('returnLevel').onclick = returnToLevel
function returnToLevel() {
  let t = by('terrain')
  t.scrollTo({
    top: levelScroll(t, pStats.level),
    behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
  })
}
