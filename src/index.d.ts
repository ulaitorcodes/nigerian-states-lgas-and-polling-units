// ── Core Types ───────────────────────────────────────────────────────────────

export interface State {
  id: string
  name: string
}

export interface LGA {
  id: string
  name: string
  stateId: string
}

export interface Ward {
  id: string
  name: string
  lgaId: string
}

export interface PollingUnit {
  id: string
  name: string
  wardId: string
}

export interface LocationChain {
  state?: State
  lgas?: LGA[]
  lga?: LGA
  wards?: Ward[]
  ward?: Ward
  pollingUnits?: PollingUnit[]
}

export interface LocationChainOptions {
  stateId?: string | number
  lgaId?: string | number
  wardId?: string | number
}

export interface DataStats {
  totalStates: number
  totalLGAs: number
  totalWards: number
  totalWardsCoveredByPollingUnits: number
  totalPollingUnits: number
}

export type SearchType = 'state' | 'lga' | 'ward'

// ── Functions ────────────────────────────────────────────────────────────────

export declare function getStates(): State[]
export declare function getState(identifier: string | number): State | null

export declare function getLGAsByState(stateId: string | number): LGA[]
export declare function getLGA(lgaId: string | number): LGA | null

export declare function getWardsByLGA(lgaId: string | number): Ward[]
export declare function getWard(wardId: string | number): Ward | null

export declare function getPollingUnitsByWard(wardId: string | number): PollingUnit[]

export declare function getLocationChain(options: LocationChainOptions): LocationChain

export declare function search(query: string, type?: SearchType): State[] | LGA[] | Ward[]

export declare function getStats(): DataStats