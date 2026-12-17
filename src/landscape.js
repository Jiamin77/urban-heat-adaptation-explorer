// Decorative, self-contained park panoramas. Ground coordinates anchor each figure.
const group = (x, y, scale, art) => `<g transform="translate(${x} ${y}) scale(${scale})">${art}</g>`
const path = (fill, d) => `<path fill="${fill}" d="${d}"/>`
const stroke = (colour, width, d) =>
  `<path fill="none" stroke="${colour}" stroke-width="${width}" d="${d}"/>`
const ink = '#173f3c'

function tree(x, y, s, leaf, light) {
  return group(x, y, s, [
    path(leaf, 'M-46-66Q-70-64-65-84Q-83-99-61-111Q-69-130-43-135Q-40-157-18-154Q3-178 24-154Q44-158 47-139Q66-138 62-116Q85-102 64-84Q67-67 46-71Q36-53 19-64Q2-49-10-63Q-35-51-46-66'),
    path(light, 'M-55-132Q-46-141-37-138Q-35-151-16-151Q2-173 23-152Q43-156 44-136Q65-135 59-115Q79-106 66-91Q60-103 42-97Q39-116 24-109Q18-121 8-114Q15-127-4-132Q-8-142-24-137Q-38-126-55-132'),
    path(light, 'M-63-96Q-61-112-47-111Q-41-123-31-116Q-20-124-13-110Q-23-113-29-107Q-46-109-47-98Q-54-102-63-96M16-82Q20-99 34-94Q50-96 51-81Q45-87 37-82Q25-90 16-82'),
    path(ink, 'M-15 1Q-6-6-6-51L-28-79L-52-87L-28-83L-32-99L-23-78L-5-60L-10-108L-2-81L2-120L3-60L24-82L31-106L29-84L51-95L26-78L5-51Q3-8 15 1L1-2Z'),
  ].join(''))
}

function poplar(x, y, s, colour) {
  return group(x, y, s, path(colour, 'M0-12C-25-13-19-45-14-52Q-14-76-3-100Q8-104 11-68Q18-53 15-43Q27-17 0-12') +
    path('#376959', 'M-3 0L-1-24L-9-43L-1-32L0-74L2-38L12-53L2-31L3 0Z'))
}

function bench(x, y, s) {
  return group(x, y, s, `<g transform="skewY(3)">
    ${path('#789858', 'M7-4L-34 7H57L89-4Z')}
    ${stroke(ink, 4, 'M7 0L13-13L8-40M24 0L21-13M68 0L74-13L69-40M85 0L82-13')}
    ${path('#a35432', 'M0-41H79L83-20H4ZM4-16H84L96-12V-8H15L4-12Z')}
    ${path('#e8934c', 'M0-41H79L80-36H1ZM2-34H80L81-29H3ZM3-27H82L83-22H4ZM4-16H84L96-12H15Z')}
    ${stroke(ink, 2.5, 'M8-25L21-22V-13M71-25L84-22V-13')}
  </g>`)
}

function walker(x, y, s, jacket, senior = false) {
  return group(x, y, s, [
    path('#947451', 'M-2-27L-4-33Q-3-39 3-37L4-31L1-27Z'),
    path(senior ? '#fcf8e5' : ink, 'M-3-30Q-7-38 0-39Q5-39 4-35L0-34Z'),
    stroke(ink, 3, 'M-1-16L-4-2H-2M1-16L3-9L7-2H9'),
    path(jacket, 'M-6-14L-4-26Q0-31 4-26L6-14Z'),
    stroke('#99563b', 2, 'M3-25L7-18L10-17'),
    senior ? stroke(ink, 1.5, 'M9-17H12L10-1') : '',
  ].join(''))
}

function activity(id) {
  switch (id) {
    case 'B':
      return bench(133, 133, .58) + walker(276, 142, 1, '#d57143') +
        walker(300, 135, .89, ink) + walker(327, 116, .46, '#fef5d4') +
        path('#623e32', 'M285 124H295V132H285Z') + stroke(ink, 1.5, 'M289 124V122H292V124')
    case 'C':
      return bench(106, 151, .96) + bench(341, 141, .79) +
        walker(209, 145, .95, ink) + walker(232, 146, 1, '#c76037') + walker(221, 148, .88, '#eda944')
    case 'D':
      return stroke(ink, 4, 'M99 148L118 91L139 148M177 148L196 91L217 148') +
        stroke('#cf6234', 6, 'M109 91H204') + stroke(ink, 1.5, 'M137 93L135 128H165L167 93') +
        stroke('#d78437', 5, 'M133 128H168') + walker(230, 141, .64, '#e7852b') +
        walker(273, 139, .93, '#a9563e') + bench(345, 146, .72)
    case 'E':
      return tree(195, 133, .56, '#488760', '#8eb75b') + bench(117, 154, .82) +
        tree(377, 140, .42, '#367757', '#91b651') + walker(329, 116, .5, '#b75939')
    default:
      return bench(110, 154, 1) + walker(272, 135, .78, '#ba5936', true) +
        walker(291, 134, .82, '#36635e', true)
  }
}

function skyline(offset) {
  const windows = Array.from({length: 11}, (_, i) => `M${206 + i * 7} 86v5m0 4v5`).join('')
  return group(offset, 0, 1, [
    path('#b5cdc5', 'M90 109V58H131V70H166V55H179V75H212V67H232V88H268V64H284V71H302V36H320V73H344V82H357V45H378V77H432V110Z'),
    stroke('#f9f0d6', 1.5, 'M306 38v35M311 38v35M316 38v35M362 48v24M368 48v24M374 48v24'),
    path('#89ada8', 'M154 106V78H170V50H176V47H191V69H212V94H298V69H321V84H333V72H349V86H372V65H390V110Z'),
    path('#bc9073', 'M199 108V82L214 75L228 82L243 75L258 82L273 75L286 82V108ZM225 80L227 47H232L234 80ZM243 81L244 58H249L251 81Z'),
    stroke('#966e59', 3, 'M225 47h9M243 58h7'),
    stroke('#f6d4a6', 3, windows),
    path('#729783', 'M124 118V92Q188 84 220 95Q239 90 258 100Q271 85 293 94Q308 78 322 96Q335 89 346 97Q362 84 422 91V116Z'),
  ].join(''))
}

function verge(x, s) {
  return group(x, 186, s, [
    path('#23624f', 'M-19 1V-42Q-4-54 14-34Q34-39 42-23Q58-32 72-13Q81-20 99 1Z'),
    path(ink, 'M-5 0V-16Q9-25 23-14Q13-26 18-42Q33-35 34-14Q36-30 48-32Q46-14 40-10Q53-18 58-15L48-7Q68-15 79 1Z'),
    stroke('#f1c460', 4, 'M58-27l2 2M65-19l2-3M78-26l3 1M85-15h3M103-12h3'),
  ].join(''))
}

export function landscape(id) {
  const i = Math.max(0, 'ABCDE'.indexOf(id))
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 520 186" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <rect width="520" height="186" fill="#f8edce"/>
    <circle cx="${[342,247,339,271,318][i]}" cy="40" r="24" fill="#f5b754"/>
    ${path('#fff9e8', 'M100 36Q128 32 143 34Q159 15 172 30Q183 25 194 35L215 36ZM268 56Q286 52 306 53Q314 44 324 50Q332 33 347 49Q360 48 367 54L394 56Z')}
    ${stroke('#456761', 1.4, 'M226 27q6-1 9 3q1-5 7-6M250 18q5-1 7 2q1-4 6-5M270 30q3-1 6 2q0-3 5-4')}
    ${skyline([0,18,-28,30,-12][i])}
    ${path('#cddd87', 'M0 98Q163 91 289 105Q388 99 520 96V186H0Z')}
    ${path('#a5c56c', 'M0 104Q180 115 284 109Q217 118 99 117L241 129L0 138ZM520 101Q365 108 302 128Q435 129 520 119ZM520 128Q274 167 0 144V186H520Z')}
    ${path('#f9e6bc', 'M281 104C448 116 124 123 302 186H420C114 129 477 112 288 104Z')}
    ${path('#ebcd99', 'M281 104C448 116 124 123 302 186H326C125 126 451 116 281 104')}
    ${path('#82ac61', 'M0 121L174 110L64 125L183 121L57 139L171 132L0 178ZM303 119L454 108L481 138L378 144L425 132L351 134L460 115ZM520 145L342 158L429 160L368 169L520 184Z')}
    ${poplar(143, 111, .76, '#6f9d5b') + poplar(180, 110, .6, '#83aa64') + poplar(387, 112, .86, '#659960')}
    ${tree(117, 119, .47, '#4d865f', '#96bc66') + tree(411, 121, .51, '#4b875d', '#86af5a')}
    ${tree(40, 137, .76, '#337554', '#6ca453') + tree(502, 136, .81, '#488656', '#739e4f')}
    ${activity(id)}
    ${tree(65, 155, 1.21, '#1a5949', '#397d50') + tree(462, 158, 1.02, '#225f4d', '#52934f')}
    ${stroke('#f3ebac', 2, 'M94 162h16M128 174h24M181 167h7M201 161h14M218 172h6M231 148h8M340 137h8M362 147h10M402 155h20M205 118h16')}
    ${verge(0, 1.08)}
    <g transform="translate(520 0) scale(-1 1)">${verge(0, 1.22)}</g>
  </svg>`
}
