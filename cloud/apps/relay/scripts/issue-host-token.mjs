import { createPrivateKey, createPublicKey } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { calculateJwkThumbprint, SignJWT } from 'jose'

const [command, keyFile, issuer, hostId] = process.argv.slice(2)
if (!keyFile || !['jwks', 'token'].includes(command)) {
  throw new Error('Usage: node scripts/issue-host-token.mjs jwks <private.pem> | token <private.pem> <issuer> <host-id>')
}

const key = createPrivateKey(readFileSync(keyFile))
if (key.asymmetricKeyDetails?.namedCurve !== 'prime256v1') {
  throw new Error('A P-256 private key is required.')
}
const jwk = createPublicKey(key).export({ format: 'jwk' })
const kid = await calculateJwkThumbprint(jwk)

if (command === 'jwks') {
  process.stdout.write(`${JSON.stringify({ keys: [{ ...jwk, kid, alg: 'ES256', use: 'sig' }] })}\n`)
} else {
  const issuerUrl = new URL(issuer)
  if (!['https:', 'http:'].includes(issuerUrl.protocol) || !/^[\w-]{16}$/.test(hostId ?? '')) {
    throw new Error('Use the configured Relay issuer URL and a 16-character Relay host ID.')
  }
  const token = await new SignJWT({ prof: hostId, relayHostId: hostId, purpose: 'host-control' })
    .setProtectedHeader({ alg: 'ES256', kid, typ: 'JWT' })
    .setIssuer(issuer)
    .setAudience('orca-relay')
    .setSubject(hostId)
    .setIssuedAt()
    .setExpirationTime('24h')
    .sign(key)
  process.stdout.write(`${token}\n`)
}
