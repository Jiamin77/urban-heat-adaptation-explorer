// The drawings have no external references or SVG ids, so several can share a screen.
const ink = '#30483e'
const paper = '#fff9de'
const path = (colour, d, width = 0, stroke = ink) =>
  `<path d="${d}" fill="${colour}" stroke="${width ? stroke : 'none'}" stroke-width="${width}"/>`
const line = (d, width = 2, colour = ink) => path('none', d, width, colour)
const oval = (x, y, rx, ry, colour, width = 0) =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${colour}" stroke="${width ? ink : 'none'}" stroke-width="${width}"/>`
const dot = (x, y, r, colour, width) => oval(x, y, r, r, colour, width)
const group = (transform, art) => `<g transform="${transform}">${art}</g>`
const svg = (size, art) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 ${size} ${size}" aria-hidden="true" focusable="false" stroke-linejoin="round" stroke-linecap="round">${art}</svg>`

function leaves(mood) {
  const tilt = mood === 'resting' ? -3 : mood === 'curious' ? 9 : 0
  return group(`rotate(${tilt} 80 43)`, [
    line('M80 44Q73 27 87 19', 8),
    line('M80 44Q73 27 87 19', 2.8, '#98ba58'),
    path('#8fc763', 'M77 31C61 43 39 33 33 13Q69 3 77 31Z', 4),
    path('#609e5a', 'M38 17Q60 20 73 31Q52 41 38 17'),
    line('M76 31Q63 21 48 19', 2.3),
    line('M45 15Q54 13 60 16', 2.8, '#dcf29b'),
    path('#a9d75e', 'M80 27C82 3 106 3 126 6C124 26 103 43 80 27Z', 4),
    path('#67b459', 'M84 27Q102 26 121 13Q110 36 84 27'),
    line('M81 28Q93 19 111 14M99 18L105 21', 2.4),
    line('M90 15Q97 9 105 10', 3.5, '#e5f699')
  ].join(''))
}

function shoe(x, y, angle, flip = 1) {
  return group(`translate(${x} ${y}) rotate(${angle}) scale(${flip} 1)`,
    path('#a86a45', 'M-6-13Q7-16 8-7Q18-7 18 2Q16 10-7 7Q-14 4-6-13Z', 4) +
    line('M-7 2Q4 5 15 1', 2.8, '#ebae6d') + line('M3-5L7-2', 2.5, paper))
}

function hand(x, y, angle) {
  return group(`translate(${x} ${y}) rotate(${angle})`,
    path('#f6be73', 'M-8 16Q-13 8-10-2C-9-11 4-12 6-5Q9-1 7 4Q16 6 9 15L4 20Z', 4) +
    line('M-5-1Q-4-4-1-4', 3, paper))
}

function sproutFace(mood) {
  const warm = mood === 'warm'
  const curious = mood === 'curious'
  const eye = x => oval(x, 83, 5.9, 8.3, '#293d35') +
    dot(x - 1.5, 79.8, 2.2, 'white') + dot(x + 2, 86.2, 1, '#c7dea7')
  const eyes = {
    proud: line('M49 85Q57 68 65 85M95 85Q103 68 111 85', 5),
    resting: line('M49 81Q56 93 65 81M95 81Q103 93 111 81', 4.4),
    warm: line('M50 77L64 84L50 89M110 77L96 84L110 89', 4.5)
  }
  const brows = {
    curious: 'M45 69Q51 61 59 64M98 69Q104 66 109 70',
    concerned: 'M49 72Q58 72 62 66M98 66Q102 72 111 72',
    warm: 'M50 70L59 68M101 68L110 70'
  }
  const lips = {
    curious: oval(79, 94, 4.8, 5.4, '#774d38', 2.7),
    concerned: line('M72 97Q80 88 88 97', 3.8),
    resting: line('M73 93Q80 100 87 93', 3.5),
    warm: path('#ee8d77', 'M71 92Q80 89 89 92C90 108 72 108 71 92Z', 3)
  }
  const cheek = x => oval(x, 94, warm ? 13 : 10, 5.9, warm ? '#f58b66' : '#f5a078') +
    dot(x - 3, 94, 1.2, '#b16e48') + dot(x + 2, 92, 1.2, '#b16e48') + dot(x + 4, 96, 1.2, '#b16e48')
  return [
    cheek(47), cheek(113),
    eyes[mood] || group(curious ? 'translate(3 -2)' : 'translate(0 0)', eye(57) + eye(103)),
    brows[mood] ? line(brows[mood], 3.3) : '',
    lips[mood] || path('#634736', 'M70 91Q80 94 90 91Q88 104 80 104Q72 104 70 91Z', 3) +
      path('#f79582', 'M74 98Q81 94 86 98Q80 107 74 98'),
    warm ? path('#91cee3', 'M124 62C117 73 114 79 124 81C134 80 132 73 124 62Z', 3) : ''
  ].join('')
}

function star(x, y, scale = 1) {
  return group(`translate(${x} ${y}) scale(${scale})`,
    path('#ffda6b', 'M0-11Q2-2 9 0Q2 2 0 11Q-2 2-9 0Q-2-2 0-11Z', 2.5))
}

export function sprout(mood = 'happy') {
  if (!['happy', 'curious', 'concerned', 'warm', 'proud', 'resting'].includes(mood)) mood = 'happy'
  const proud = mood === 'proud'
  const wave = proud || mood === 'happy'
  const tired = mood === 'resting' || mood === 'warm'
  const chin = mood === 'concerned' || mood === 'curious'
  return svg(160, [
    oval(80, 148, 48, 7, '#354a401e'),
    shoe(60, 144, proud ? -9 : 6, -1), shoe(99, wave ? 136 : 144, wave ? -26 : -6),
    hand(23, proud ? 84 : 113, proud ? -45 : -121),
    !chin ? hand(137, wave ? 78 : 113, wave ? 35 : 121) : '',
    path('#eaa864', 'M80 39Q125 38 131 86C136 118 114 138 80 138S24 118 29 86Q35 37 80 39Z', 4.5),
    path('#ffda94', 'M76 44C43 44 31 78 31 93Q31 125 76 127C108 127 126 106 124 80Q118 44 76 44'),
    path('#ffe9b7', 'M41 91Q42 63 79 64T119 92Q112 112 80 112T41 91'),
    path('#a46d43', 'M28 63C31 28 114 22 129 51Q138 68 123 65Q84 52 37 68Q27 71 28 63Z', 4.2),
    path('#ce904d', 'M33 61C37 35 114 25 126 58Q84 46 33 61'),
    line('M44 52Q53 44 65 44', 4.5, '#f2c171'),
    line('M74 47L72 51M86 43L88 47M101 47L104 50M56 55L58 52M117 51L119 54', 2.7, '#8e5b39'),
    leaves(mood),
    sproutFace(mood),
    path('#559674', 'M38 108Q77 123 122 107L117 119Q81 132 43 120Z', 3.7),
    path('#7bbb83', 'M53 120L29 130L38 134L35 142Q55 140 60 123Z', 3.5),
    path('#9ad18b', 'M53 118Q77 119 106 113Q89 127 74 132Z', 3.1),
    dot(56, 120, 6, '#f6cd64', 3),
    chin ? hand(112, 106, -35) : '',
    mood === 'concerned' ? hand(48, 106, 35) : '',
    !tired && !chin ? star(17, 45, .84) + star(144, 52, .57) : '',
    proud ? star(138, 30) + star(9, 65, .53) : ''
  ].join(''))
}

const gold = '#f2c663'
const palettes = {
  // Background, complexion, shadow, hair, clothing
  A: ['#d1dfbb', '#f8cea7', '#e69e80', '#edeae0', '#9d8aba'],
  B: ['#f6dfa6', '#bc7750', '#945233', '#493c38', '#789db9'],
  C: ['#dfd7ed', '#d59164', '#ab6040', '#443536', '#df8268'],
  D: ['#c9e4ea', '#ffd4a7', '#ed9e79', '#b36238', '#669f78'],
  E: ['#f4cbb9', '#edb588', '#cf7955', '#58504a', '#85a960'],
  planner: ['#c1dad0', '#f2bf95', '#d68663', '#3d4141', '#527e91'],
  voice: ['#f6d6d9', '#995b3f', '#783e2b', '#433535', '#edb351'],
  keeper: ['#e5e4b6', '#f4c89b', '#df926d', '#804735', '#c56851'],
  guardian: ['#d0daed', '#b87a54', '#95533c', '#544842', '#4e8b7e']
}

function hairdo(id, hair) {
  const part = d => path(hair, d, 2.8)
  switch (id) {
    case 'A':
      return part('M22 47C5 32 26 5 52 14C79 9 94 40 77 47Q55 39 48 25Q43 38 22 47Z') +
        line('M24 35Q33 32 39 23M60 23Q64 30 74 34', 3, '#bbbcb6')
    case 'B':
      return part('M22 48Q13 38 19 29Q13 18 26 18Q29 6 42 13Q52 3 62 12Q76 8 77 21Q92 28 77 48L71 33Q62 36 54 29Q41 37 34 32L28 35Z') +
        line('M29 23Q32 17 39 20M46 19Q50 14 56 18', 3, '#796058') +
        path('#7795ac', 'M19 39C22-1 78-1 81 39L76 36C69 5 31 5 24 36Z', 2.4) +
        oval(19, 48, 6, 11, gold, 2.6) + oval(81, 48, 6, 11, gold, 2.6)
    case 'C':
      return part('M22 54C8 34 24 8 49 14C75 7 91 34 78 54L73 39Q60 41 49 24Q39 41 26 41Z') +
        line('M29 32Q33 25 40 24M59 23Q65 30 70 30', 3, '#735346') +
        dot(50, 40, 2.5, '#ad392d')
    case 'D':
      return part('M22 48Q10 34 24 25L18 20L33 20Q38 8 55 16Q66 8 74 25Q87 31 78 49L70 34L61 39L54 30Q49 39 35 40L38 33Z') +
        path(gold, 'M19 31Q23 9 47 9T79 29Q51 24 19 31Z', 2.7) +
        path('#da8954', 'M20 31Q55 16 90 28Q90 37 59 32Q45 30 20 31Z', 2.4) +
        line('M30 23Q34 17 40 16', 3, paper)
    case 'E':
      return part('M22 50L18 30L80 28L77 50L69 35Q57 39 40 33L29 38Z') +
        path('#eabf70', 'M24 30L31 11Q49 6 68 12L76 30Z', 2.8) +
        path('#619679', 'M28 21Q52 16 72 22L74 29H25Z', 1.8) +
        path('#f6d98e', 'M9 32C15 21 84 21 91 32C95 38 77 35 53 34C21 33 5 40 9 32Z', 2.8) +
        path('#9fc378', 'M67 23Q66 11 80 11Q80 24 67 23Z', 2.1)
    case 'planner':
      return part('M20 53C9 27 28 9 49 12C72 8 87 31 79 53L73 42L63 29Q48 41 26 39Z') +
        line('M30 30Q42 19 54 20', 3, '#717674')
    case 'voice':
      return part('M22 49C13 44 14 25 25 24C24 11 36 7 44 14C51 5 65 9 67 16Q87 14 78 49L70 35Q61 39 56 30Q46 37 36 31Q35 39 27 39Z') +
        path('#80bbaf', 'M19 31Q47 2 80 30L78 38Q47 14 21 39Z', 2.5) +
        path('#90d2ba', 'M67 23Q60 4 73 9Q83 16 67 23Q85 15 85 25Q81 34 67 23Z', 2)
    case 'keeper':
      return part('M22 48Q13 40 22 25L16 18Q29 19 39 12Q55 5 66 17Q87 17 78 49Q74 35 62 29Q44 41 26 33Z') +
        line('M32 24Q43 23 51 17', 3, '#c78759')
    case 'guardian':
      return part('M22 49Q11 21 34 17Q51 3 66 17Q85 19 78 50L69 31Q49 37 30 31Z') +
        path('#ac92ba', 'M20 36C15-1 85-1 80 36Z', 2.8) +
        path('#ccb7d5', 'M17 28Q49 22 83 28V38Q48 34 17 38Z', 2.8) +
        line('M36 19L38 15M49 18V13M62 19L60 15', 2.4, '#f2dff6')
  }
}

export function portrait(id) {
  if (!Object.hasOwn(palettes, id)) id = 'A'
  const [bg, skin, shade, hair, shirt] = palettes[id]
  const eye = x => oval(x, 50, 3.2, 4.5, '#292f2b') + dot(x - .7, 48.5, 1, 'white')
  const glasses = dot(36, 51, 10, '#ffffff16', 2.5) + dot(64, 51, 10, '#ffffff16', 2.5) +
    line('M46 50Q50 47 54 50M26 49L22 46M74 49L78 46', 2.5)
  const back = {
    A: dot(56, 17, 14, hair, 2.6),
    C: oval(50, 52, 35, 36, hair, 2.6),
    planner: path(hair, 'M18 69L19 39H80L84 69Q58 82 18 69Z', 2.8),
    voice: dot(25, 25, 16, hair, 2.6) + dot(75, 25, 16, hair, 2.6)
  }
  const details = {
    A: glasses + line('M28 63L32 62M68 62L72 63', 1.8, shade) +
      dot(21, 60, 3.8, paper, 1.8) + dot(79, 60, 3.8, paper, 1.8),
    C: dot(21, 61, 4, gold, 2) + dot(79, 61, 4, gold, 2),
    D: [29, 35, 65, 71].map(x => dot(x, 58, 1.25, '#b16343')).join(''),
    E: line('M29 43L39 41M61 41L71 43', 3, hair),
    planner: glasses,
    voice: dot(20, 62, 5.2, 'none', 2.2) + dot(80, 62, 5.2, 'none', 2.2),
    keeper: path(hair, 'M23 52Q29 64 41 59Q50 55 59 59Q71 64 77 52Q76 76 50 77Q23 75 23 52Z', 2),
    guardian: glasses
  }
  return svg(100, [
    dot(50, 50, 49, bg), back[id] || '',
    path(shirt, 'M17 85Q26 72 50 72Q74 72 83 85A48 48 0 0 1 17 85Z', 2.7),
    path(shade, 'M40 68H60V78Q50 93 40 78Z', 2.4),
    ['planner', 'B', 'keeper'].includes(id)
      ? path(paper, 'M39 73L50 85L40 90L31 77ZM61 73L50 85L60 90L69 77Z', 2.2)
      : line('M35 79Q50 99 65 79', 3.4, paper),
    id === 'E' ? line('M31 79L35 92M69 79L65 92', 7, '#3e6459') : '',
    oval(22, 50, 7.5, 8.5, skin, 2.6), oval(78, 50, 7.5, 8.5, skin, 2.6),
    path(skin, 'M22 44Q22 15 50 15Q78 15 78 44V51C78 83 22 83 22 51Z', 2.8),
    oval(32, 58, 6, 3.5, '#f186746e'), oval(68, 58, 6, 3.5, '#f186746e'),
    line('M31 43Q36 40 40 42M60 42Q64 40 69 43', 2.4),
    eye(36), eye(64), line('M49 52L47 56L51 57', 2.3, shade),
    hairdo(id, hair), details[id] || '',
    ['C','D','voice'].includes(id)
      ? path(paper, 'M42 62Q50 64 58 62Q50 75 42 62Z', 2.2)
      : line('M44 63Q50 69 56 63', 2.7, id === 'keeper' ? paper : ink)
  ].join(''))
}
