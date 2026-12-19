// SPDX-License-Identifier: MIT
type Point = [number,number]

function point(raw: unknown): Point {
  if (!Array.isArray(raw) || raw.length !== 2 || !raw.every(Number.isSafeInteger))
    throw Error('Invalid coordinate')
  return [raw[0], 900 - raw[1]]
}

// Degree elevation: each cubic handle is 2/3 of the way to the quadratic control.
function handle(a: Point, q: Point) {
  return a.map((x,i) => Number(((x + 2*q[i])/3).toFixed(6))).join(',')
}

export function outline(s: string) {
  const token = /([MCQZ])((?:-?\d+,-?\d+(?: (?=-?\d)|(?=[MCQZ]|$)))*)/y
  let pos = 0, out = '', curves = 0
  let current: Point | undefined
  while (pos < s.length) {
    const m = token.exec(s)
    if (!m) throw Error('Invalid path at ' + pos)
    pos = token.lastIndex
    const [,cmd,args] = m
    const pts = args ? args.split(' ').map(v => point(v.split(',').map(Number))) : []
    if (cmd === 'M' && !current && pts.length === 1) {
      current = pts[0]
      curves = 0
      out += 'M' + current
    } else if (cmd === 'Z' && current && curves && !args) {
      current = undefined
      out += 'Z'
    } else if (cmd === 'C' && current && pts.length === 3) {
      out += 'C' + pts.join(' ')
      current = pts[2]
      curves++
    } else if (cmd === 'Q' && current && pts.length === 2) {
      out += 'C' + handle(current,pts[0]) + ' ' + handle(pts[1],pts[0]) + ' ' + pts[1]
      current = pts[1]
      curves++
    } else throw Error('Invalid path command at ' + m.index)
  }
  if (current || !out) throw Error('Empty or open contour')
  return out
}

export function median(raw: unknown) {
  if (!Array.isArray(raw)) throw Error('Missing median')
  const pts = raw.map(point)
  let length = 0
  for (let i=1; i<pts.length; i++)
    length += Math.hypot(pts[i][0]-pts[i-1][0], pts[i][1]-pts[i-1][1])
  if (!(length > 0)) throw Error('Empty median')
  return {path:'M' + pts.join('L'), length}
}
