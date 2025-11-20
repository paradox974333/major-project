"use client"

import { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import GlobeViz from "@/components/globe-wrapper"
import { Sidebar } from "@/components/sidebar"
import type { CableSegment, CableSegmentRisk, ImpactResponse } from "@/lib/types"

export default function Page() {
  const [risks, setRisks] = useState<CableSegmentRisk[]>([])

  // Initial Cable Fetch
  const { data: cables } = useQuery<CableSegment[]>({
    queryKey: ["cables"],
    queryFn: async () => {
      const res = await fetch("/api/cables")
      if (!res.ok) throw new Error("Failed to fetch cables")
      return res.json()
    },
    staleTime: Number.POSITIVE_INFINITY,
  })

  const handleImpactUpdate = (data: ImpactResponse) => {
    setRisks(data.segmentRisks)
  }

  return (
    <main className="flex h-screen w-screen overflow-hidden bg-[#050713]">
      {/* 3D Globe Area */}
      <div className="flex-1 min-w-0 relative">

        <GlobeViz cables={cables || []} risks={risks} />

        {/* Overlay Title for Mobile/Context */}
        <div className="absolute top-4 left-4 pointer-events-none md:hidden">
          <h1 className="text-white font-bold text-lg drop-shadow-md">Solar Impact</h1>
        </div>
      </div>

      {/* Sidebar Control Panel */}
      <div className="w-96 h-full z-50 bg-red-500">

        <Sidebar onImpactUpdate={handleImpactUpdate} />
      </div>
    </main>
  )
}
