'use client'

import { useEffect, useRef } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

interface DeliveryMapProps {
  startLat: number
  startLng: number
  endLat?: number
  endLng?: number
}

export default function DeliveryMap({ startLat, startLng, endLat, endLng }: DeliveryMapProps) {
  const mapRef = useRef<HTMLDivElement>(null)
  const mapInstance = useRef<L.Map | null>(null)

  useEffect(() => {
    if (!mapRef.current) return

    // Init map
    mapInstance.current = L.map(mapRef.current).setView([startLat, startLng], 13)

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(mapInstance.current)

    // Truck Icon for supplier/start
    const truckIcon = L.divIcon({
      className: 'bg-transparent',
      html: `<div style="font-size: 32px; filter: drop-shadow(0 4px 6px rgba(0,0,0,0.3));">🚚</div>`,
      iconSize: [40, 40],
      iconAnchor: [20, 20]
    })

    // Destination Icon (Home/Pin)
    const destIcon = L.divIcon({
      className: 'bg-transparent',
      html: `<div style="font-size: 32px; filter: drop-shadow(0 4px 6px rgba(0,0,0,0.3));">📍</div>`,
      iconSize: [40, 40],
      iconAnchor: [20, 40]
    })

    // Add Truck Marker
    L.marker([startLat, startLng], { icon: truckIcon }).addTo(mapInstance.current)
      .bindPopup('<b>Lokasi Kurir / Supplier</b>')

    // If destination exists, add line and destination marker
    if (endLat && endLng && endLat !== 0 && endLng !== 0) {
      L.marker([endLat, endLng], { icon: destIcon }).addTo(mapInstance.current)
        .bindPopup('<b>Lokasi Tujuan</b>')

      // Draw dashed line
      const latlngs: L.LatLngExpression[] = [
        [startLat, startLng],
        [endLat, endLng]
      ]
      
      const polyline = L.polyline(latlngs, {
        color: '#16a34a', // green-600
        weight: 4,
        opacity: 0.8,
        dashArray: '10, 10',
        className: 'animated-route'
      }).addTo(mapInstance.current)

      // Add CSS for animation if not exists
      if (!document.getElementById('animated-route-style')) {
        const style = document.createElement('style')
        style.id = 'animated-route-style'
        style.innerHTML = `
          @keyframes dash-animation {
            to {
              stroke-dashoffset: -20;
            }
          }
          .animated-route {
            animation: dash-animation 1s linear infinite;
          }
        `
        document.head.appendChild(style)
      }

      // Auto zoom to fit both markers
      mapInstance.current.fitBounds(polyline.getBounds(), { padding: [50, 50] })
    }

    return () => {
      mapInstance.current?.remove()
      mapInstance.current = null
    }
  }, [startLat, startLng, endLat, endLng])

  return (
    <div 
      ref={mapRef} 
      className="w-full h-full min-h-[250px] z-0"
    />
  )
}
