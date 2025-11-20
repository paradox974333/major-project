export interface CableSegment {
  id: string
  name: string
  coordinates: [number, number][] // [lon, lat]
  lengthKm: number
  meanLat: number
  meanLon: number
  landingPoints: { name: string; lat: number; lon: number }[]
}

export interface SpaceWeather {
  fetchedAt: string
  solarWind: {
    speedKms: number
    densityPcm3: number
    bzNtl: number
  }
  kp: {
    current: number
    lastUpdate: string
    scale: "G0" | "G1" | "G2" | "G3" | "G4" | "G5"
  }
}

export interface CableSegmentRisk {
  cableId: string
  cableName: string
  segmentIndex: number
  riskScore: number // 0-1
  riskLevel: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL"
  meanLat: number
  meanLon: number
  coordinates: [number, number][]
}

export interface ImpactResponse {
  updatedAt: string
  globalKp: number
  gScale: string
  segmentRisks: CableSegmentRisk[]
  cableAggregates: {
    cableId: string
    cableName: string
    maxRisk: number
    meanRisk: number
    worstSegment: { lat: number; lon: number; riskScore: number }
  }[]
}

export interface SimulationParams {
  startTime: string
  cmeSpeedKms: number
  directionLon: number
  directionLat: number
}

export interface SimulationResponse extends ImpactResponse {
  startTime: string
  cmeSpeedKms: number
  directionLat: number
  directionLon: number
  predictedArrivalTime: string
  syntheticKpPeak: number
}
