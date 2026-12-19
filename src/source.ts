// SPDX-License-Identifier: MIT
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'

export const revision = '5bcfadee2ecdea8f87bea22fef6985017b116191'
export const files = [
  ['data/graphicsJa.txt','graphicsJa.txt','60d53220b3b09935c912a8cf1b7d3ba256af0803b7b0abb3b1bb1ba5f1c3e795'],
  ['licenses/ARPHICPL.TXT','licenses/APL/english/ARPHICPL.TXT','3a5e90c0957524a89e48203febcd4492ca4393678abaa7e5b4d70f3ff32b386d'],
  ['licenses/COPYING.txt','licenses/COPYING.txt','19baa5148c9709776a95d78bf451a909086d7eb424b548c044c70fc1bf8330f2']
] as const

export function sha(bytes: Buffer) {
  return createHash('sha256').update(bytes).digest('hex')
}

export function inputs() {
  return files.map(([path,,hash]) => {
    const bytes = readFileSync(path)
    if (sha(bytes) !== hash) throw Error('Unexpected SHA-256: ' + path)
    return bytes.toString('utf8')
  })
}
