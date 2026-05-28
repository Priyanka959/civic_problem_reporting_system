import { useEffect, useRef } from 'react'
import { HeatmapPoint } from '@/types'

interface HeatmapViewProps {
  points: HeatmapPoint[]
}

const HeatmapView = ({ points }: HeatmapViewProps) => {
  const mapRef = useRef<HTMLDivElement>(null)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const mapInstanceRef = useRef<any>(null)
  const isInitializingMap = useRef<boolean>(false)

  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current || isInitializingMap.current) return

    const initMap = async () => {
      isInitializingMap.current = true
      const L = await import('leaflet')

      const map = L.map(mapRef.current!, {
        center: [20.5937, 78.9629],
        zoom: 5,
        zoomControl: true,
      })

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors',
        maxZoom: 19,
      }).addTo(map)

      // Dynamic import for leaflet.heat
      try {
        // leaflet.heat attaches itself to L when imported
        await import('leaflet.heat')
        if (points.length > 0) {
          const heatData = points.map((p) => [p.lat, p.lng, p.intensity] as [number, number, number])
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          ;(L as any).heatLayer(heatData, {
            radius: 25,
            blur: 20,
            maxZoom: 17,
            gradient: {
              0.0: '#3B82F6',
              0.3: '#8B5CF6',
              0.5: '#F59E0B',
              0.8: '#EF4444',
              1.0: '#ffffff',
            },
          }).addTo(map)
        }
      } catch {
        // fallback: render circles if leaflet.heat unavailable
        points.forEach((p) => {
          L.circleMarker([p.lat, p.lng], {
            radius: 8,
            fillColor: '#EF4444',
            color: '#EF4444',
            fillOpacity: 0.6,
            weight: 1,
          })
            .addTo(map)
            .bindPopup(`Intensity: ${p.intensity}`)
        })
      }

      mapInstanceRef.current = map
      isInitializingMap.current = false
    }

    initMap()

    return () => {
      isInitializingMap.current = false
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove()
        mapInstanceRef.current = null
      }
    }
  }, [points])

  return (
    <div className="glass rounded-2xl overflow-hidden border border-white/[0.08]">
      <div className="px-5 py-4 border-b border-white/[0.06]">
        <h3 className="text-base font-semibold font-display text-text-primary">
          Complaints Heatmap
        </h3>
        <p className="text-xs text-text-muted font-body mt-0.5">
          Geographic distribution of all reported issues
        </p>
      </div>
      <div ref={mapRef} className="h-[400px] w-full" />
    </div>
  )
}

export default HeatmapView
