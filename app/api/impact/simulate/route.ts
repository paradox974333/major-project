import { NextResponse } from "next/server"
import { calculateSimulationRisk } from "@/lib/risk-model"
import type { CableSegment, SimulationParams } from "@/lib/types"

export async function POST(req: Request) {
  try {
    const body: SimulationParams = await req.json()
    const { startTime, cmeSpeedKms, directionLat, directionLon } = body

    // 1. Get Cables
    const cablesRes = await fetch(new URL("/api/cables", req.url))
    const cables: CableSegment[] = await cablesRes.json()

    // 2. Physics / Transit Calculation
    const distanceSunEarth = 1.496e8 // km
    const transitSeconds = distanceSunEarth / cmeSpeedKms
    const arrivalTime = new Date(new Date(startTime).getTime() + transitSeconds * 1000)

    // 3. Synthetic Kp Model
    // 400 km/s -> Kp ~2
    // 3000 km/s -> Kp ~9
    const baseKp = 1.5 + 7.5 * ((cmeSpeedKms - 400) / 2600)
    const syntheticKp = Math.min(Math.max(baseKp, 1), 9)

    let gScale = "G0"
    if (syntheticKp >= 5) gScale = "G1"
    if (syntheticKp >= 6) gScale = "G2"
    if (syntheticKp >= 7) gScale = "G3"
    if (syntheticKp >= 8) gScale = "G4"
    if (syntheticKp >= 9) gScale = "G5"

    // 4. Calculate Risk
    const segmentRisks = calculateSimulationRisk(cables, {
      cmeSpeedKms,
      directionLat,
      directionLon,
      syntheticKp,
    })

    // 5. Aggregate
    const cableAggregates = segmentRisks
      .map((r) => ({
        cableId: r.cableId,
        cableName: r.cableName,
        maxRisk: r.riskScore,
        meanRisk: r.riskScore,
        worstSegment: { lat: r.meanLat, lon: r.meanLon, riskScore: r.riskScore },
      }))
      .sort((a, b) => b.maxRisk - a.maxRisk)

    return NextResponse.json({
      updatedAt: new Date().toISOString(),
      globalKp: syntheticKp,
      gScale,
      segmentRisks,
      cableAggregates,
      startTime,
      cmeSpeedKms,
      directionLat,
      directionLon,
      predictedArrivalTime: arrivalTime.toISOString(),
      syntheticKpPeak: syntheticKp,
    })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: "Simulation failed" }, { status: 500 })
  }
}
