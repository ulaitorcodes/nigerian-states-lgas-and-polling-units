const {
  getStates, getState,
  getLGAsByState, getLGA,
  getWardsByLGA, getWard,
  getPollingUnitsByWard,
  getLocationChain,
  search, getStats,
} = require('../src/index')

let passed = 0
let failed = 0

function assert(label, condition, detail = '') {
  if (condition) {
    console.log(`  ✅ ${label}`)
    passed++
  } else {
    console.error(`  ❌ ${label}${detail ? ' — ' + detail : ''}`)
    failed++
  }
}

console.log('\n📊 polling-units — Test Suite\n')

console.log('── Stats ──')
const stats = getStats()
assert('totalStates is 37', stats.totalStates === 37)
assert('totalLGAs > 700', stats.totalLGAs > 700)
assert('totalWards > 8000', stats.totalWards > 8000)
assert('totalPollingUnits > 100000', stats.totalPollingUnits > 100000)
console.log('  ℹ️ ', JSON.stringify(stats))

console.log('\n── States ──')
const allStates = getStates()
assert('getStates() returns 37', allStates.length === 37)
assert('state has id + name', !!allStates[0].id && !!allStates[0].name)
assert('getState by id', getState('5')?.name === 'LAGOS')
assert('getState by name is case-insensitive', getState('rivers')?.name === 'RIVERS')
assert('getState unknown returns null', getState('999') === null)

console.log('\n── LGAs ──')
const lagosLGAs = getLGAsByState('5')
assert('getLGAsByState returns array', Array.isArray(lagosLGAs))
assert('Lagos has LGAs', lagosLGAs.length > 0)
assert('LGA has id, name, stateId', !!lagosLGAs[0].id && !!lagosLGAs[0].name && !!lagosLGAs[0].stateId)
assert('getLGA by id', getLGA('1') !== null)

console.log('\n── Wards ──')
const wards = getWardsByLGA(lagosLGAs[0].id)
assert('getWardsByLGA returns array', Array.isArray(wards))
assert('getWard by id', getWard('1') !== null)

console.log('\n── Polling Units ──')
const pus = getPollingUnitsByWard('1')
assert('getPollingUnitsByWard returns array', Array.isArray(pus))
assert('polling unit has id, name, wardId', !!pus[0]?.id && !!pus[0]?.name && !!pus[0]?.wardId)
assert('unknown ward returns []', getPollingUnitsByWard('99999').length === 0)

console.log('\n── getLocationChain ──')
const chain1 = getLocationChain({ stateId: '11' })
assert('stateId only → has state + lgas', !!chain1.state && Array.isArray(chain1.lgas))
assert('stateId only → no wards', chain1.wards === undefined)

const riversLGAs = getLGAsByState('11')
const chain2 = getLocationChain({ stateId: '11', lgaId: riversLGAs[0].id })
assert('+ lgaId → has wards', Array.isArray(chain2.wards) && chain2.wards.length > 0)

const chain3 = getLocationChain({ stateId: '11', lgaId: riversLGAs[0].id, wardId: chain2.wards[0].id })
assert('+ wardId → has pollingUnits', Array.isArray(chain3.pollingUnits))
assert('empty options → empty object', Object.keys(getLocationChain({})).length === 0)

console.log('\n── Search ──')
assert('search state', search('lag', 'state').some(s => s.name === 'LAGOS'))
assert('search lga', search('ikeja', 'lga').length > 0)
assert('search no match → []', search('xyzxyzxyz', 'state').length === 0)

console.log(`\n${'─'.repeat(40)}`)
console.log(`Results: ${passed} passed, ${failed} failed`)
if (failed > 0) process.exit(1)