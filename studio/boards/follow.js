// Replay one fine sitting. The listener records decisions after the lift.
import { visit } from './trio.js'

const [name = 'broken', id] = Deno.args
let record
visit(name, 2.4, (r) => {
  if (record) return
  if (id ? r.id === Number(id) : r.reason === 'resistance' && r.reading?.shorten > .1) record = r
})
if (!record) throw Error('Choose an existing pass in the order')
console.log(JSON.stringify(record, null, 2))
