// Áttekintő lap az összes rajzról: npx vite build --ssr scripts/rajzok.tsx --outDir /tmp/rajz && node /tmp/rajz/rajzok.js ki.html
import { readFileSync, writeFileSync } from 'node:fs'
import { renderToStaticMarkup } from 'react-dom/server'
import { Figure, solve } from '../src/figure'
import { POSES } from '../src/poses'
for (const [k, m] of Object.entries(POSES)) m.poses.forEach((p, i) => { const o = solve(p, m.front).over; if (o > 1.5) console.log('nem ér el:', k, i, o.toFixed(1)) })
writeFileSync(process.argv[2], `<meta charset=utf8><style>${readFileSync('src/style.css', 'utf8')} body{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;padding:8px;font-size:13px}</style>` + Object.entries(POSES).map(([k, m]) => `<div>${k}${renderToStaticMarkup(<Figure m={{ ...m, name: k, alt: k }} play={false} />)}</div>`).join(''))
