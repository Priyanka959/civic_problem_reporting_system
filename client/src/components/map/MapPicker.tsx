import { useEffect, useRef, useState } from 'react'
import { MapPin, Loader } from 'lucide-react'
import { Location } from '@/types'

interface MapPickerProps {
  value: Partial<Location> | null
  onChange: (location: Partial<Location>) => void
}

const DEFAULT_LAT = 13.0827
const DEFAULT_LNG = 80.2707

const MapPicker = ({ value, onChange }: MapPickerProps) => {
  const mapRef = useRef<HTMLDivElement>(null)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const mapInstanceRef = useRef<any>(null)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const markerRef = useRef<any>(null)
  const [isLocating, setIsLocating] = useState(false)
  const [address, setAddress] = useState(value?.address || '')

  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return

    const initMap = async () => {
      const L = await import('leaflet')

      // Fix default icon URLs
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      delete (L.Icon.Default.prototype as any)._getIconUrl
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
        iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
        shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
      })

      const initLat = value?.coordinates?.[1] ?? DEFAULT_LAT
      const initLng = value?.coordinates?.[0] ?? DEFAULT_LNG

      const map = L.map(mapRef.current!, {
        center: [initLat, initLng],
        zoom: 13,
        zoomControl: true,
      })

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors',
        maxZoom: 19,
      }).addTo(map)

      if (value?.coordinates) {
        const marker = L.marker([initLat, initLng]).addTo(map)
        markerRef.current = marker
      }

      map.on('click', async (e: { latlng: { lat: number; lng: number } }) => {
        const { lat, lng } = e.latlng

        if (markerRef.current) {
          markerRef.current.setLatLng([lat, lng])
        } else {
          markerRef.current = L.marker([lat, lng]).addTo(map)
        }

        // Reverse geocode
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`
          )
          const data = await res.json() as { display_name?: string }
          const addr = data.display_name || `${lat.toFixed(5)}, ${lng.toFixed(5)}`
          setAddress(addr)
          onChange({
            type: 'Point',
            coordinates: [lng, lat],
            address: addr,
          })
        } catch {
          const fallback = `${lat.toFixed(5)}, ${lng.toFixed(5)}`
          setAddress(fallback)
          onChange({
            type: 'Point',
            coordinates: [lng, lat],
            address: fallback,
          })
        }
      })

      mapInstanceRef.current = map
    }

    initMap()

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove()
        mapInstanceRef.current = null
        markerRef.current = null
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const locateMe = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser')
      return
    }
    if (!mapInstanceRef.current) return
    
    setIsLocating(true)
    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        const { latitude: lat, longitude: lng } = coords
        const L = await import('leaflet')
        mapInstanceRef.current.flyTo([lat, lng], 16)

        if (markerRef.current) {
          markerRef.current.setLatLng([lat, lng])
        } else {
          markerRef.current = L.marker([lat, lng]).addTo(mapInstanceRef.current)
        }

        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`
          )
          const data = await res.json() as { display_name?: string }
          const addr = data.display_name || `${lat.toFixed(5)}, ${lng.toFixed(5)}`
          setAddress(addr)
          onChange({ type: 'Point', coordinates: [lng, lat], address: addr })   
        } catch {
          const fallback = `${lat.toFixed(5)}, ${lng.toFixed(5)}`
          setAddress(fallback)
          onChange({ type: 'Point', coordinates: [lng, lat], address: fallback })
        }
        setIsLocating(false)
      },
      (error) => {
        setIsLocating(false)
        console.error("Geolocation error:", error)
        alert(`Could not get your location: ${error.message}. Please check your browser permissions.`)
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    )
  }

  return (
    <div className="space-y-2">
      <div className="relative rounded-2xl overflow-hidden border border-white/[0.08]">
        <div ref={mapRef} className="h-64 w-full" />
        <button
          type="button"
          onClick={locateMe}
          disabled={isLocating}
          className="absolute top-3 right-3 z-[1000] glass px-3 py-1.5 rounded-xl text-xs font-medium font-body text-text-primary hover:bg-white/10 transition-colors flex items-center gap-1.5 border border-white/[0.08]"
        >
          {isLocating ? <Loader size={12} className="animate-spin" /> : <MapPin size={12} />}
          {isLocating ? 'Locating…' : 'Use My Location'}
        </button>
      </div>

      {address ? (
        <div className="flex items-start gap-2 text-xs text-text-muted font-body bg-white/5 rounded-xl px-3 py-2 border border-white/[0.06]">
          <MapPin size={12} className="text-primary shrink-0 mt-0.5" />
          <span>{address}</span>
        </div>
      ) : (
        <p className="text-xs text-text-muted font-body">
          Click anywhere on the map to drop a pin, or use &quot;Use My Location&quot;
        </p>
      )}
    </div>
  )
}

export default MapPicker
