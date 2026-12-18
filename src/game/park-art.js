// All coordinates are in the same oblique projection, with the ground beneath
// each prop at (0, 0). Keeping props local also lets a change animate in place.
const cream = '#fff6da'
const pine = '#35584d'
const bark = '#875d42'
const honey = '#edb74d'
const red = '#dc6e50'
const blue = '#488296'
const shade = '#47694e'
const path = (d, fill) => `<path d="${d}" fill="${fill}"/>`
const line = (d, color, width = 2) => `<path d="${d}" stroke="${color}" stroke-width="${width}" fill="none"/>`
const oval = (x, y, rx, ry, color, opacity = 1) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${color}" opacity="${opacity}"/>`
const box = (x, y, w, h, r, color) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${color}"/>`
const at = (x, y, art, scale = 1, flip = false) =>
  `<g transform="translate(${x} ${y}) scale(${flip ? -scale : scale} ${scale})">${art}</g>`
const built = art => `<g class="built">${art}</g>`
const shadow = (rx, ry, dx = 3) => oval(dx, 0, rx, ry, shade, .22)
const row = (count, draw) => Array.from({ length: count }, (_, i) => draw(i)).join('')

const foliage = [
  ['#497963', '#689961', '#8eb761', '#b7cf79'],
  ['#3a7166', '#488c71', '#69aa79', '#94c18a'],
  ['#808e46', '#abb750', '#cace63', '#e4df7d'],
  ['#426e59', '#5a8c57', '#7aa756', '#a5c561']
]

function leaves(tone) {
  const [deep, mid, light, tip] = foliage[tone]
  return path('M-31 4Q-38 -12 -27 -23Q-27 -35 -15 -39Q-9 -49 4 -46Q18 -47 23 -32Q34 -26 32 -14Q44 2 30 13Q23 22 9 19Q-3 25 -15 18Q-28 19 -31 4', deep)
    + path('M-33 1Q-36 -13 -27 -23Q-27 -35 -15 -39Q-9 -49 4 -46Q18 -47 23 -32Q34 -25 30 -10Q25 -1 18 -4Q11 11 -3 8Q-14 16 -20 9Q-29 12 -33 1', mid)
    + path('M-32 -6Q-35 -15 -27 -23Q-27 -35 -15 -39Q-9 -49 4 -46Q16 -46 19 -36Q14 -30 6 -32Q6 -24 -3 -23Q-4 -14 -17 -14Q-18 -6 -32 -6', light)
    + line('M-18 -30l4 -3M-5 -39l4 -1M-25 -15l2 -3M-4 -8l3 -2M9 -18l1 -2', tip, 3)
    + line('M10 7l5 -3M26 -9l1 -4M-20 4l5 1', light, 3)
}

function tree(tone = 0, tall = false) {
  return shadow(41, 14, 16)
    + path('M-6 1L-3 -38H2L5 -2L10 2L1 1L-8 3Z', bark)
    + line('M-2 -2v-25', '#b68354', 2.5)
    + (tall
      ? `<g transform="translate(0 -52) scale(.66 1.55)">${leaves(tone)}</g>`
      : at(0, -50, leaves(tone)))
    + line('M0 -27l-12 -14M1 -21l14 -18M1 -29v-19', bark, 3.5)
    + line('M-9 -37v-9M13 -37l7 -3', bark, 2.5)
    + line('M-10 1l-4 -4M-10 2l1 -7M9 0l3 -6', foliage[tone][0])
}

function shrub(tone = 1) {
  return shadow(21, 6)
    + `<g transform="translate(0 -7) scale(.59 .39)">${leaves(tone)}</g>`
}

function border(x, y, count, tilt = .5, color = red) {
  return row(count, i => at(x + i * 26, y + Math.round(i * tilt * 26),
    shrub([3, 1, 0][i % 3])
    + line('M-12 -4l-1 -8M-6 -1l1 -7M5 -3l-1 -12M12 -9l1 -10', pine, 1.4)
    + oval(-13, -13, 3, 3, i % 2 ? cream : color)
    + oval(-5, -8, 2.5, 2.5, honey)
    + oval(4, -16, 3, 3, i % 2 ? color : cream)
    + oval(14, -19, 2.5, 2.5, color)))
}

function fence(x, y, count, flip = false) {
  const xEnd = count * 13
  return at(x, y, `<g transform="matrix(1 .51 0 1 0 0)">`
    + line(`M0 -5H${xEnd}M0 -14H${xEnd}`, '#997453', 4)
    + line(`M0 -6H${xEnd}M0 -15H${xEnd}`, '#e2b77a', 2)
    + row(count + 1, i => at(13 * i, 0,
      path('M-3 0v-19l3 -3l3 3V0Z', '#efc88a')
      + line('M2 -18V0', '#ab7752')))
    + '</g>', 1, flip)
}

function cottage(wall, roof, door) {
  const windowPane = box(-5, -8, 10, 16, 1, cream)
    + box(-3.5, -6, 7, 12, .3, '#537275')
    + line('M0 -7V7M-4 -1H4', cream, 1)
    + line('M-6 8H6', bark, 1.5)
  return path('M-39 -19L0 2L34 -16L-3 -33Z', '#9e986a')
    + path('M0 0L30 -15V-64L15 -87L0 -48Z', '#cb996e')
    + `<g transform="matrix(1 .5 0 1 0 0)">`
    + box(-38, -49, 38, 49, 0, wall)
    + path('M-38 -49H0V-43H-38Z', '#bb885c')
    + at(-28, -32, windowPane)
    + at(-11, -32, windowPane)
    + at(-28, -12, windowPane)
    + box(-17, -21, 12, 21, 1, cream) + box(-15, -19, 9, 19, 1, door)
    + oval(-12, -9, 1.2, 1.2, honey)
    + line('M-18 0H-5', '#8e8575', 3)
    + '</g><g transform="matrix(1 -.5 0 1 0 0)">'
    + at(15, -35, windowPane) + at(15, -12, windowPane)
    + oval(15, -58, 4, 4, cream) + oval(15, -58, 2.5, 2.5, pine) + '</g>'
    + path('M-42 -66L0 -45L16 -84L-26 -105Z', roof)
    + line('M-41 -67L0 -46L16 -84L32 -62', '#955845', 4)
    + line('M-26 -105L16 -84L32 -63', '#f5b07d', 3)
    + line('M-36 -73l32 16M-33 -81l32 16M-30 -89l32 16M-27 -97l32 16', '#ffba83', 1.4)
    + path('M-18 -89V-110L-10 -106V-85Z', '#ba6949')
    + path('M-10 -106L-5 -109V-91L-10 -85Z', '#894f3c')
    + line('M-19 -110l9 4l6 -3', '#874c38', 4)
}

function person(coat, pose = 'walk', hair = '#5c4132', skin = '#ebac78') {
  const sitting = pose === 'sit'
  const legs = sitting ? 'M-3 -15l-6 5v9M3 -15l-3 6v9' : 'M-2 -15l-5 13M2 -15l5 13'
  return shadow(10, 3)
    + line(legs, '#425559', 4.5)
    + line(sitting ? 'M-9 -1h-3M0 0h-3' : 'M-7 -1h-3M7 -1H4', '#293f3c', 3.5)
    + path('M-7 -13L-6 -24Q-5 -30 1 -29Q7 -29 7 -23L8 -13Q2 -10 -7 -13', coat)
    + line('M3 -24L1 -17L-5 -16', skin, 3)
    + line('M4 -24L2 -18', coat, 4)
    + oval(-1, -33, 6.7, 7.4, skin)
    + path('M-8 -34Q-10 -41 -2 -42Q9 -43 6 -32L3 -29L1 -36Q-3 -34 -8 -34', hair)
    + oval(-5, -32, .9, 1, pine)
    + (sitting ? line('M-9 -33h5l1 2h2', pine, 1.2) : '')
}

function bench(coat) {
  return shadow(30, 9)
    + line('M-22 -8V0M12 -6V4M22 -11V-3M-12 -18V-8', pine, 3.5)
    + path('M-26 -10L10 -4L27 -12L-9 -18Z', '#eda756')
    + line('M-25 -9L11 -3L26 -11', bark, 3)
    + line('M-10 -15v-16M23 -10v-16', pine, 3)
    + path('M-13 -32L26 -26V-14L-13 -20Z', '#c87940')
    + line('M-13 -32L26 -26M-13 -26L26 -20', '#ffbf68', 2)
    + (coat ? at(-3, 2, person(coat, 'sit', '#f6f0de'), .91) : '')
}

function lamp() {
  return shadow(8, 3) + line('M0 0v-49', pine, 3)
    + box(-3, -10, 6, 10, 1.5, pine)
    + path('M-6 -60H6L4 -46H-4Z', pine)
    + path('M-4 -58H4L2 -49H-2Z', '#ffebad')
    + path('M-8 -60L0 -67L8 -60Z', pine)
    + oval(0, -66, 1.8, 2, pine)
}

function dog() {
  return shadow(15, 3)
    + line('M-8 -7l-3 6M5 -7l2 6M-9 -9q-9 -1 -8 -8', '#ae633f', 3.5)
    + oval(-1, -9, 11, 5.8, '#cc7d42')
    + path('M3 -12L6 -22L11 -17L18 -15Q17 -8 10 -9L5 -5Z', '#eda44f')
    + oval(7, -15, 3, 5, bark)
    + oval(12, -15, 1, 1, pine) + oval(18, -14, 1.5, 1.5, pine)
    + line('M4 -11l5 3', blue, 2.5)
}

function bike() {
  return shadow(29, 4)
    + line('M-6 -12a10 11 0 1 1 -20 0a10 11 0 1 1 20 0M26 -12a10 11 0 1 1 -20 0a10 11 0 1 1 20 0', pine, 2.5)
    + line('M-16 -12L-9 -25L0 -12Z M-9 -25H12L0 -12M16 -12L10 -32H15', red, 2.8)
    + line('M-13 -27h7M11 -32h6', pine, 3)
}

function island(id, clip) {
  const edge = 'M27 237L362 64Q380 55 398 64L733 237Q748 245 733 253L398 426Q380 435 362 426L27 253Q12 245 27 237Z'
  const tracks = 'M158 142C260 197 335 252 382 247S489 183 604 129M173 352C260 309 312 255 382 247S515 304 596 346'
  const grass = { A: '#b4cf84', B: '#aacc8e', C: '#cbcf81', D: '#bfcd82', E: '#a2c588' }
  return `<defs><clipPath id="${clip}"><path d="${edge}"/></clipPath></defs>`
    + `<g opacity=".1">${at(3, 33, path(edge, '#433622'))}</g>`
    + at(0, 26, path(edge, '#956743'))
    + path('M20 245L380 421L740 245V271Q740 276 733 279L398 452Q380 461 362 452L27 279Q20 276 20 271Z', '#d29b61')
    + path('M380 421L740 245V271Q740 276 733 279L398 452Q388 457 380 457Z', '#b27d4e')
    + row(16, i => {
      const x = 44 + i * 44
      return oval(x, Math.round(448 - Math.abs(x - 380) * .514) + i % 5, 3 + i % 3, 2, '#ffcf88', .53)
    })
    + at(0, 9, path(edge, '#69925a'))
    + `<g clip-path="url(#${clip})">`
    + path(edge, grass[id])
    + path('M232 142L373 69L615 194Q551 222 533 248C470 204 413 250 345 220Q288 170 232 142Z', '#a3c77c')
    + path('M226 346Q371 262 422 327Q449 359 551 335L380 423Z', '#c6d889')
    + row(65, i => {
      const x = 60 + (i * 113) % 630
      const dy = 156 - Math.abs(x - 380) * .46
      const y = Math.round(245 + dy * ((i * 21) % 37 / 18 - 1))
      return at(x, y, i % 3
        ? line('M0 0l-3 -3M2 -1l1 -4M5 0l3 -2', i % 2 ? '#94b46a' : '#e2e898', 1.8)
        : oval(0, 0, 11, 3, '#fffcbd', .27))
    })
    + row(18, i => {
      const x = 68 + i * 36
      const y = Math.round(245 + (144 - Math.abs(x - 380) * .43) * Math.sin(2 * i))
      return at(x, y, line('M0 1l-1 -4M9 -1l1 -5', '#729950', 1.5)
        + oval(-1, -4, 2.3, 2.1, cream) + oval(10, -7, 2.3, 2.1, honey))
    })
    + line('M292 107L386 142Q481 197 593 201', '#e1c88c', 21)
    + line('M292 107L386 142Q481 197 593 201', '#f6e1ad', 16)
    + line(tracks, '#d1b783', 37)
    + oval(392, 310, 79, 33, '#dbbf83') + oval(392, 308, 79, 32, '#f1d8a4')
    + path('M334 286Q366 266 346 247L432 249Q412 270 453 287Z', '#f1d8a4')
    + line(tracks, '#f8e5b8', 32)
    + row(13, i => at(202 + i * 27, 247 + Math.round(Math.abs(6.4 - i) * 12.4),
      oval(0, 0, 4, 1.7, '#eacb91') + oval(-9, -2, 2, 1.2, '#eacb91')))
    + row(7, i => at(203 + i * 48, 167 + Math.round(64 * Math.sin(i * .5)),
      oval(0, 0, 6, 2.5, '#fff1d0') + oval(7, 4, 3, 1.5, '#fff1d0')))
    + '</g>'
}

function water() {
  const pond = 'M120 235C107 202 185 194 219 215C250 228 327 212 312 247C294 281 230 253 197 266C167 276 130 258 120 235Z'
  const duck = oval(0, 1, 12, 3, cream, .52) + oval(0, -2, 7, 4, cream)
    + oval(5, -7, 4, 4, pine) + path('M8 -8L13 -6H8Z', honey)
  return line(pond, '#e9d496', 11)
    + path(pond, '#509697') + at(0, 5, path(pond, '#86c7c3'))
    + line('M135 231h23M168 255h20M188 223h15M243 241h22M276 249h12M213 249h6', '#d8ede0', 2.4)
    + at(196, 242, duck) + at(165, 235, duck, .7)
    + oval(281, 236, 10, 4, '#5c9d73') + oval(277, 233, 4, 3, '#ffddd3')
    + line('M164 213l-4 -13M168 212l4 -17M160 215l-5 -10', '#61844e', 3)
    + line('M160 201l-1 -6M172 196l1 -7', bark, 4)
}

function gathering() {
  const table = path('M-49 -3L-7 -27L49 0L5 26Z', cream)
    + line('M-32 -7L15 16M-18 -15L30 9M-2 -18L39 2M-35 0L-1 -18M-21 7L13 -11M-7 14L27 -4M5 20L39 2', '#e6996c', 4)
    + box(-8, -12, 19, 15, 3, '#b77641') + line('M-5 -13q6 -14 13 0', bark)
    + oval(-16, 3, 4, 4, red)
  return at(218, 238, table, 1.15) + at(253, 230, person(blue), .92)
    + at(177, 252, person(red), .94, true) + at(199, 260, person(honey), .68)
    + line('M131 237v-95Q198 186 281 183v86', bark, 3)
    + row(10, i => at(135 + i * 15, 144 + 8.3 * i - .43 * i * i,
      path('M0 0l12 4l-8 13Z', [honey, red, cream, blue][i % 4])))
}

function playground() {
  return oval(214, 237, 91, 43, '#af8759') + oval(214, 233, 91, 43, '#efd599')
    + line('M141 237l15 -50l16 54M156 187l50 9l14 49M206 196l-11 48', blue, 5)
    + line('M173 192v34l13 3v-35', bark, 1.8)
    + line('M172 226l15 3', red, 5)
    + line('M236 232v-46M250 237v-47M236 202l14 4M236 214l14 4M236 226l14 4', pine, 4)
    + path('M236 185l16 4Q259 237 286 237L269 247Q245 242 236 185Z', honey)
    + line('M236 185Q245 242 269 247M252 189Q259 237 286 237', red, 5)
    + at(222, 261, person(red), .63)
    + at(289, 233, person(blue), .59)
}

function garden() {
  const bed = path('M-39 -7L2 -27L38 -7V1L-4 21L-39 2Z', '#a27048')
    + path('M-39 -7L2 -27L38 -7L-4 13Z', '#87563e')
    + line('M-39 -7L2 -27L38 -7L-4 13Z', '#e9b675', 3)
  return at(174, 233, bed) + border(161, 224, 2, -.3, '#f1abaf')
    + at(237, 264, bed) + border(220, 256, 2, -.3, '#bc90cd')
    + at(216, 233, person(honey), .9) + at(271, 246, person(blue), .74)
}

function brook(clip) {
  const stream = 'M130 189Q164 221 221 227T265 310Q269 329 301 370'
  return `<g clip-path="url(#${clip})">` + line(stream, '#eedcae', 53)
    + line(stream, '#82c7c5', 44)
    + '</g>'
    + line('M133 201l21 13M208 220l20 3M271 331l12 18M259 282l-4 13', cream)
    + row(10, i => at(229 + i * 8, 323 - i * 5.5,
      line('M-10 -14L10 13', '#ab764b', 9) + line('M-10 -14L10 13', '#e1aa6d', 7)))
    + line('M218 308v-17l71 -49v17M241 337v-18l72 -49v17', bark, 4)
    + at(265, 296, person(red), .96, true)
    + at(219, 309, person(blue), .91)
}

function shelter() {
  return shadow(83, 30, 8)
    + line('M-68 7v-76M8 -26v-77M69 -3v-77M-6 29v-77', bark, 4)
    + '<g transform="translate(0 -21)">'
    + path('M-79 -51L8 -92L79 -60L-9 -20Z', '#a9613e')
    + path('M-79 -56L-43 -71L45 -111L79 -65L-9 -25Z', '#d07a3f')
    + row(8, i => at(-10 + 11 * i, -25 - 5 * i,
      path('M0 0L-33 -46L-22 -51L11 -5V1Q5 10 0 6Z', i % 2 ? cream : honey)))
    + line('M-43 -71L45 -111', bark, 3)
    + path('M-79 -56L9 -96L45 -111L-43 -71Z', '#e69948')
    + '</g>'
}

function shadeWalk() {
  return row(3, i => at(286 + 79 * i, 298 - 32 * i, built(
    shadow(57, 20, 6)
    + line('M-47 -5v-65M37 -30v-63M14 12v-61', bark, 4)
    + path('M-47 -69Q-4 -69 37 -91Q9 -55 14 -45Q-13 -69 -47 -69', '#365e5f')
    + path('M-47 -69Q0 -71 37 -91Q8 -57 14 -49Z', i % 2 ? '#5da39c' : '#78c2b6')
    + line('M-47 -69L14 -49L37 -91', cream, 2))))
}

export function parkArt(id, design = 'existing', options = {}) {
  const clip = 'park-' + String(options.prefix || id + '-' + design).replace(/[^a-z0-9_-]/gi, '')
  const activity = { A: water, B: brook, C: gathering, D: playground, E: garden }[id] || water
  const colors = [red, blue, honey]
  const seats = at(32, -12, bench(blue)) + at(-32, 14, bench(red))
  const moved = design === 'relocate'
  const town = row(id === 'E' ? 4 : 3, i => at(424 + i * 48, 132 + i * 25,
    cottage(['#ffe5af', '#f8c08c', cream, '#f3bd89'][i], [red, '#a95745', '#df7856', red][i], colors[i % 3])))
  const visitors = id === 'B'
    ? at(452, 226, person(blue), .92) + at(482, 210, person(red), .9, true)
    : at(487, 212, person(id === 'D' ? red : blue), .9)
  return `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 760 480" preserveAspectRatio="xMidYMid meet" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round">`
    + island(id, clip)
    + fence(340, 89, 9, true)
    + at(358, 112, tree(1), 1.07) + at(319, 117, tree(0, true), .88)
    + town
    + border(383, 129, 3) + border(512, 189, 2)
    + at(275, 154, tree(3), .87) + border(237, 151, 2)
    + at(337, 169, bench()) + at(385, 174, lamp(), .88)
    + at(413, 188, shrub(2))
    + at(299, 214, person(honey), .91, true)
    + (id === 'B' ? at(325, 216, bike(), .78) : at(331, 215, dog(), .84))
    + at(159, 188, tree(2), .84)
    + at(119, 212, tree(1, true), .85)
    + visitors
    + activity(clip)
    + at(591, 213, tree(0), .9)
    + at(643, 239, tree(1, true))
    + at(548, 253, tree(3), 1.12)
    + border(573, 246, 3)
    + (id === 'B' && !moved ? at(582, 270, bike()) : '')
    + (moved ? at(587, 268, built(seats)) : '')
    + fence(705, 255, 8, true)
    + border(659, 271, 2, -.5)
    + at(91, 251, tree(3))
    + at(134, 284, tree(0, true), .79)
    + border(67, 263, 4)
    + fence(64, 269, 7)
    + at(179, 304, lamp(), .76)
    + at(509, 283, lamp())
    + at(497, 304, person(honey), 1.04, true)
    + at(518, 310, person(red), .69, true)
    + (design === 'path' ? shadeWalk() : '')
    + (!moved ? at(392, 311, seats) : '')
    + (design === 'seating' ? at(392, 311, built(shelter())) : '')
    + (design === 'trees' ? at(307, 344, built(tree(1)), 1.12)
      + at(383, 369, built(tree(0)), .94)
      + at(467, 335, built(tree(2)), 1.02) : '')
    + border(256, 348, 3, .5, '#fb9a76')
    + border(477, 370, 3, -.52)
    + fence(249, 360, 7)
    + fence(525, 354, 8, true)
    + at(346, 399, shrub(2), 1.2)
    + border(373, 409, 3, -.55)
    + '</svg>'
}
