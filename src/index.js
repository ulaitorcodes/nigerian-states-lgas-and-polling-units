const states      = require('../data/states.json')
const lgas        = require('../data/lgas.json')
const wards       = require('../data/wards.json')
const pollingUnits = require('../data/polling-units-by-ward.json')

// ── States ──────────────────────────────────────────────────────────────────

/** Returns all 37 Nigerian states including FCT */
function getStates() {
  return states.map(({ id, state_name }) => ({ id, name: state_name }))
}

/** Lookup a state by id or name (case-insensitive) */
function getState(identifier) {
  const match = states.find(
    s => s.id === String(identifier) ||
         s.state_name.toLowerCase() === String(identifier).toLowerCase()
  )
  return match ? { id: match.id, name: match.state_name } : null
}

// ── LGAs ────────────────────────────────────────────────────────────────────

/** Returns all LGAs for a given state id */
function getLGAsByState(stateId) {
  return lgas
    .filter(l => l.state_id === String(stateId))
    .map(({ id, local_government_name, state_id }) => ({
      id,
      name: local_government_name,
      stateId: state_id,
    }))
}

/** Returns a single LGA by id */
function getLGA(lgaId) {
  const match = lgas.find(l => l.id === String(lgaId))
  return match
    ? { id: match.id, name: match.local_government_name, stateId: match.state_id }
    : null
}

// ── Wards ────────────────────────────────────────────────────────────────────

/** Returns all wards for a given LGA id */
function getWardsByLGA(lgaId) {
  return wards
    .filter(w => w.lga_id === String(lgaId))
    .map(({ id, ward_name, lga_id }) => ({
      id,
      name: ward_name,
      lgaId: lga_id,
    }))
}

/** Returns a single ward by id */
function getWard(wardId) {
  const match = wards.find(w => w.id === String(wardId))
  return match ? { id: match.id, name: match.ward_name, lgaId: match.lga_id } : null
}

// ── Polling Units ────────────────────────────────────────────────────────────

/** Returns all polling units for a given ward id */
function getPollingUnitsByWard(wardId) {
  const units = pollingUnits[String(wardId)]
  if (!units) return []
  return units.map((u, i) => ({
    id: `${wardId}-${i + 1}`,
    name: u.name,
    wardId: String(wardId),
  }))
}

// ── Cascading Helper ─────────────────────────────────────────────────────────

/**
 * One-shot cascading lookup.
 * Pass stateId alone, or add lgaId, or all three for the full chain.
 */
function getLocationChain({ stateId, lgaId, wardId } = {}) {
  const result = {}
  if (!stateId) return result

  result.state = getState(stateId)
  result.lgas  = getLGAsByState(stateId)

  if (lgaId) {
    result.lga   = getLGA(lgaId)
    result.wards = getWardsByLGA(lgaId)
  }

  if (wardId) {
    result.ward         = getWard(wardId)
    result.pollingUnits = getPollingUnitsByWard(wardId)
  }

  return result
}

// ── Search ───────────────────────────────────────────────────────────────────

/**
 * Search states, LGAs or wards by partial name (case-insensitive).
 * type: 'state' | 'lga' | 'ward'
 */
function search(query, type = 'state') {
  const q = query.toLowerCase()

  if (type === 'state') {
    return states
      .filter(s => s.state_name.toLowerCase().includes(q))
      .map(({ id, state_name }) => ({ id, name: state_name }))
  }

  if (type === 'lga') {
    return lgas
      .filter(l => l.local_government_name.toLowerCase().includes(q))
      .map(({ id, local_government_name, state_id }) => ({
        id, name: local_government_name, stateId: state_id,
      }))
  }

  if (type === 'ward') {
    return wards
      .filter(w => w.ward_name.toLowerCase().includes(q))
      .map(({ id, ward_name, lga_id }) => ({
        id, name: ward_name, lgaId: lga_id,
      }))
  }

  return []
}

// ── Stats ─────────────────────────────────────────────────────────────────────

/** Returns dataset statistics */
function getStats() {
  return {
    totalStates: states.length,
    totalLGAs: lgas.length,
    totalWards: wards.length,
    totalWardsCoveredByPollingUnits: Object.keys(pollingUnits).length,
    totalPollingUnits: Object.values(pollingUnits).reduce((sum, arr) => sum + arr.length, 0),
  }
}

module.exports = {
  getStates,
  getState,
  getLGAsByState,
  getLGA,
  getWardsByLGA,
  getWard,
  getPollingUnitsByWard,
  getLocationChain,
  search,
  getStats,
}