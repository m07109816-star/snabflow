import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const order = JSON.parse(readFileSync('src/order.json', 'utf8'))
const matched = order.items.filter(i => i.status === 'matched')
assert.equal(order.items.length, 10)
assert.equal(new Set(order.items.map(i => i.id)).size, 10)
assert.equal(matched.length, 9)
assert.equal(order.processedCount, matched.length)
assert.equal(order.paymentStatus, 'unpaid')
for (const i of matched) {
  assert.equal(i.unitPriceKopecks * i.quantity, i.lineTotalKopecks)
  assert.ok(i.supplierName && i.shippingEta)
}
const pending = order.items.find(i => i.status === 'pending')
assert.equal(pending.id, 10)
assert.equal(pending.lineTotalKopecks, null)
assert.equal(pending.unitPriceKopecks, null)
const sum = matched.reduce((v,i) => v + i.lineTotalKopecks, 0)
assert.equal(sum, 13178600)
assert.equal(order.totalKopecks, sum)
assert.equal(readFileSync('public/' + order.invoice.filename).subarray(0,5).toString(), '%PDF-')
console.log('Order 853933 verified: 9 matched, 1 pending, 131786 RUB, PDF available.')
