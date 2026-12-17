// Schematic city plan in the same 1000 × 660 drawing coordinates as the park pins.
// All paths are illustrative. Districts deliberately use different street grids.
const quarters = [
  [-21, 1, 'M-15 -15H340L380 97L188 116L126 114L-15 72Z'],
  [12, .94, 'M-15 72L126 114L140 249L-15 287Z'],
  [-12, .83, 'M126 114L250 110L354 100L376 180L140 249Z'],
  [23, 1.18, 'M-15 286L140 249L154 343L128 414L-15 450Z'],
  [-32, .9, 'M140 249L313 201L353 316L307 394L128 414L154 343Z'],
  [-13, 1.17, 'M-15 450L128 414L165 552L123 607L-15 626Z'],
  [37, .84, 'M128 415L306 393L165 552Z'],
  [-18, 1, 'M306 393L385 375L468 432L402 504L330 549L206 598L165 552Z'],
  [-43, 1.26, 'M-15 625L123 607L165 552L205 598L222 675H-15Z'],
  [13, .88, 'M205 598L330 549L402 504L468 432L522 461L468 676H222Z'],
  [23, .75, 'M340 -15H573L529 109L428 106L380 97Z'],
  [-31, .92, 'M573 -15H843L695 121L650 184L529 109Z'],
  [-15, 1.15, 'M843 -15H1015V85L838 124L695 121Z'],
  [21, .75, 'M354 100L428 106L529 109L512 146L430 229L375 181Z'],
  [-36, .84, 'M512 146L529 109L650 184L531 256L430 229Z'],
  [28, .72, 'M375 181L430 229L531 256L384 376L313 202Z'],
  [-39, .78, 'M531 256L646 353L468 432L384 376Z'],
  [31, .92, 'M531 256L650 184L743 305L646 353Z'],
  [-26, 1, 'M650 184L695 121L838 124L888 223L743 305Z'],
  [15, 1.21, 'M838 124L1015 85V282L888 323L888 223Z'],
  [29, .9, 'M743 305L888 223L888 323L821 419L646 353Z'],
  [-24, 1.16, 'M888 323L1015 282V432L821 419Z'],
  [31, .95, 'M468 432L646 353L590 531L522 461Z'],
  [-15, .94, 'M646 353L821 419L794 513L590 531Z'],
  [18, .8, 'M522 461L590 531L575 676H468Z'],
  [23, 1.1, 'M590 531L794 513L842 675H575Z'],
  [-41, .96, 'M821 419L1015 432V675H842L794 513Z']
];

// Reuse terraces, courtyards and service lanes without a node per building.
const townBlock = `<g id="town-block">
    <rect width="174" height="110" fill="#eeeee9"/>
    <path stroke="#fff" stroke-width="3" fill="none" d="M0 2H174M1 0V110M49 0V73H174M0 36H122V0M82 36V110M138 74V110M35 73V110M0 73H49M114 36V74M0 90H35M144 0V74"/>
    <path fill="#e1e1dc" d="M6 7h38v6H12v15h-6ZM17 25h21v-8h6v14H17ZM54 8h28v18h-7V14H54ZM54 20h14v11H54ZM88 8h29v6H88ZM88 19h22v11H88ZM128 8h10v21h-10ZM149 8h19v8h-19ZM149 22h19v19h-6V28h-13ZM6 42h12v17h19v9H6ZM24 42h19v11H24ZM54 41h6v27h-6ZM69 41h8v27h-8ZM87 42h22v7H87ZM87 53h22v14H87ZM119 41h20v26h-6V48h-14ZM119 53h8v14h-8ZM149 46h18v8h-18ZM149 59h18v9h-18ZM6 78h23v7H6ZM6 95h23v10H6ZM40 78h36v6H40ZM40 90h9v15h-9ZM55 90h21v15H55ZM87 78h18v27H87ZM111 78h21v6h-21ZM111 89h21v16h-7V95h-14ZM144 79h22v6h-22ZM144 90h22v14h-22Z"/>
    <path fill="#d7e6d1" d="M18 15h16v8H18ZM62 41h5v27h-5ZM108 98h14v7h-14Z"/>
  </g>`;

function quarter([angle, scale, outline], i) {
  const pattern = `<pattern id="blocks${i}" width="174" height="110" patternUnits="userSpaceOnUse"
    patternTransform="rotate(${angle}) scale(${scale})">
    <use href="#town-block"/>
  </pattern>`;
  return pattern + `<path fill="url(#blocks${i})" stroke="#fff" stroke-width="4" d="${outline}"/>`;
}

const roads = [
  'M-20 67Q74 115 153 115C230 116 335 91 424 105L479 104Q529 99 574 132L654 184Q722 236 746 311Q741 367 669 394L522 447C404 476 344 371 306 266Q291 223 308 194L347 101L301 -10',
  'M-10 285L128 251Q160 245 189 235L286 208Q370 169 426 202L515 248Q554 269 580 302L630 345C683 380 758 380 835 421L1006 518',
  'M52 -15C102 75 132 85 132 168L134 223Q135 240 149 292C178 369 103 392 139 485L181 586L235 669',
  'M-10 448L128 415L235 410Q325 399 383 375Q399 367 432 364Q493 360 535 400L634 526L701 666',
  'M43 671L159 561L227 471L363 357Q395 334 402 294Q411 251 431 229L508 148L582 -13',
  'M379 375L409 342M479 285L553 239L702 145M798 101Q880 45 1015 36',
  'M845 -12L692 123L642 192L580 293Q525 381 508 458L468 676',
  'M1010 285L907 323Q864 334 809 329Q705 319 622 361L526 405Q484 424 459 450L403 510L333 549Q261 583 168 600L-10 628',
  'M1010 416L935 440L805 508C751 548 655 515 583 540C521 564 395 628 318 675',
  'M462 -10L420 128L410 192L394 244M440 352Q440 387 476 442L551 551Q567 578 573 672',
  'M849 -10C810 121 889 144 891 258L899 341Q920 459 834 565L760 679',
  'M678 -10L594 79L532 134L478 204L428 253M610 668L589 579Q582 521 600 475L638 363',
  'M202 -10L270 75L349 161L433 212M74 670L86 538L116 490L97 406M943 -10L925 167L983 329L1010 358'
].join(' ');

const river = 'M439 -14C432 57 331 17 366 79S403 174 348 202S370 274 326 306S286 387 226 334S106 332 101 367S62 400 -10 389';
const canal = 'M1010 182L909 221L788 234L730 268L633 283L546 348L422 403L313 343L260 384L199 403L162 476L144 534L-10 584M1010 343L955 329L895 294L841 297L768 247';
const rail = 'M-10 320Q85 246 160 270L288 306Q339 317 386 229L427 158Q447 130 494 152L632 235C716 279 726 309 761 351L1004 598M425 159L538 -20M-10 623L181 475Q300 378 391 423C508 477 557 392 607 315L650 246';
const greens = 'M-4 189L36 160L66 189L25 215L-4 228ZM105 24L147 13L170 40L164 65L143 67ZM317 2L346 -5L391 5L369 39L333 31ZM494 66L534 10L553 17L527 77ZM613 98L670 44L714 77L665 119L637 129ZM939 121L1004 96L1007 149L980 160L947 157ZM817 265L840 274L862 256L884 281L848 304L809 298ZM69 340L103 318L118 343L92 379L61 388ZM42 502L87 486L81 526L33 543L15 513ZM150 642L174 615L204 666L149 668ZM417 516L454 475L476 489L456 543L416 556ZM302 584L335 566L350 597L307 615ZM645 584L763 556L772 590L747 628L700 640L665 628ZM946 526L978 508L1012 542L1010 607L960 611L929 564ZM577 357L612 330L623 349L571 375Z';

const sites = [
  [475, 310, -14, 'M-57 -14Q-50 -48 -12 -38L48 -29Q61 -24 55 3L29 37L-31 31Z'],
  [231, 176, -20, 'M-59 -27L-30 -35L10 -25L48 -25L60 14L40 31L-35 26Z'],
  [749, 174, 23, 'M-60 -18L-26 -36L35 -32L59 -6L40 39L-28 35L-48 9Z'],
  [725, 465, 8, 'M-58 -24L11 -40L52 -31L57 14Q52 42 4 33L-47 39Z'],
  [305, 490, -31, 'M-56 -5L-26 -38L34 -31L54 -9L46 24L3 39L-55 17Z']
];

function park([x, y, angle, shape]) {
  return `<g transform="translate(${x} ${y}) rotate(${angle})">
    <path d="${shape}" fill="#b5d9ac" stroke="#fff" stroke-width="4" />
    <path d="${shape}" fill="url(#grove)"/>
    <path d="M-43 -9Q-16 -27 19 -12T36 9Q5 27 -21 13T-43 -9ZM-30 8L-45 14M24 -9L41 -17M-12 -17L-9 -26" fill="none" stroke="#fcfff1" stroke-width="2.4"/>
  </g>`;
}

function label(x, y, angle, text, size = 12) {
  const district = size > 12;
  return `<text text-anchor="middle" transform="translate(${x} ${y}) rotate(${angle})"
    font-size="${size}" letter-spacing="${district ? 2.5 : .2}" font-weight="${district ? 600 : 400}"
    fill="${district ? '#748080' : '#83908e'}" stroke="#fff" stroke-width="2.5"
    paint-order="stroke">${text}</text>`;
}

export function basemap() {
  return `<g aria-hidden="true" pointer-events="none" stroke-linejoin="round" font-family="Arial,sans-serif">
    <defs>
      ${townBlock}
      <pattern id="grove" width="32" height="28" patternUnits="userSpaceOnUse">
        <g fill="#73ae79" opacity=".45">
          <circle cx="7" cy="6" r="4"/><circle cx="15" cy="21" r="3"/><circle cx="26" cy="11" r="3"/>
        </g>
      </pattern>
    </defs>
    <rect width="1000" height="660" fill="#efefe9"/>
    ${quarters.map(quarter).join('')}
    <path d="${greens}" fill="#cde4bf"/>
    <path d="${greens}" fill="url(#grove)" opacity=".5"/>
    <g fill="none">
      <path d="${river}" stroke="#d2e3cd" stroke-width="30"/>
      <path d="${river}" stroke="#a7d7e8" stroke-width="17"/>
      <path d="M708 -8Q675 42 576 34T453 58L385 132" stroke="#addaea" stroke-width="7"/>
      <path d="${canal}" stroke="#f9fbfd" stroke-width="12"/>
      <path d="${canal}" stroke="#acdaea" stroke-width="8"/>
      <path d="${roads}" stroke="#dbdad3" stroke-width="11"/>
      <path d="${roads}" stroke="white" stroke-width="8"/>
      <path d="${rail}" stroke="#c1c0b9" stroke-width="4"/>
      <path d="${rail}" stroke="white" stroke-width="2" stroke-dasharray="6 4"/>
    </g>
    ${sites.map(park).join('')}
    ${label(204, 322, 0, 'SALFORD', 17)}
    ${label(489, 192, 0, 'MANCHESTER', 20)}
    ${label(803, 291, 0, 'ANCOATS', 16)}
    ${label(381, 586, 0, 'HULME', 16)}
    ${label(818, 567, 0, 'ARDWICK', 16)}
    ${label(53, 273, -15, 'Chapel St')}
    ${label(229, 115, -5, 'The Crescent')}
    ${label(320, 160, -66, 'Trinity Way')}
    ${label(628, 226, -32, 'Oldham Rd')}
    ${label(825, 374, 24, 'Great Ancoats St')}
    ${label(534, 514, 55, 'Oxford Rd')}
    ${label(225, 593, -13, 'Hulme Hall Rd')}
    ${label(207, 417, -4, 'Regent Rd')}
    ${label(699, 537, -3, 'Hyde Rd')}
    ${label(537, 71, -55, 'Cheetham Hill Rd')}
    ${label(834, 234, -6, 'Rochdale Canal')}
    ${label(72, 393, -23, 'River Irwell')}
  </g>`;
}
