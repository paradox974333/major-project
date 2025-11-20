import { NextResponse } from "next/server"
import type { CableSegment } from "@/lib/types"
import { CABLES_URL } from "@/lib/constants"

export async function GET() {
  try {
    const response = await fetch(CABLES_URL)
    if (!response.ok) {
      throw new Error(`Failed to fetch cables: ${response.statusText}`)
    }
    const geojson = await response.json()

    const features = geojson.features || []

    const cables: CableSegment[] = features
      .map((f: any, index: number) => {
        if (!f.geometry || (f.geometry.type !== "LineString" && f.geometry.type !== "MultiLineString")) {
          return null
        }

        let coordinates: [number, number][] = []

        if (f.geometry.type === "LineString") {
          coordinates = f.geometry.coordinates
        } else if (f.geometry.type === "MultiLineString") {
          // Flatten MultiLineString to a single path for simplicity in this demo
          // In a real app, we might treat them as separate segments
          coordinates = f.geometry.coordinates.flat()
        }

        // Simple mean lat/lon calc
        let sumLat = 0,
          sumLon = 0
        coordinates.forEach((c: number[]) => {
          sumLon += c[0]
          sumLat += c[1]
        })

        return {
          id: f.properties?.id || f.properties?.slug || `cable-${index}`,
          name: f.properties?.name || "Unknown Cable",
          coordinates: coordinates,
          lengthKm: Number.parseFloat(f.properties?.length) || 0,
          meanLat: sumLat / coordinates.length,
          meanLon: sumLon / coordinates.length,
          landingPoints: [], // Simplified for this demo
        }
      })
      .filter((c: CableSegment | null) => c !== null)

    return NextResponse.json(cables)
  } catch (error) {
    console.error("Failed to fetch cables", error)
    return NextResponse.json({ error: "Failed to fetch cable data" }, { status: 500 })
  }
}
