'use client'

import { useEffect, useRef, useState } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

// Fix missing marker icons in leaflet with webpack/nextjs
delete (L.Icon.Default.prototype as any)._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
})

interface MapPickerProps {
  lat: number
  lng: number
  onChange: (lat: number, lng: number) => void
}

export default function MapPicker({ lat, lng, onChange }: MapPickerProps) {
  const mapRef = useRef<HTMLDivElement>(null)
  const mapInstance = useRef<L.Map | null>(null)
  const markerInstance = useRef<L.Marker | null>(null)

  useEffect(() => {
    if (!mapRef.current) return

    // Default to Indonesia center if 0,0
    const startLat = lat === 0 ? -2.5489 : lat
    const startLng = lng === 0 ? 118.0149 : lng
    const zoom = lat === 0 ? 5 : 15

    // Initialize map
    mapInstance.current = L.map(mapRef.current).setView([startLat, startLng], zoom)

    // Add OpenStreetMap tiles
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(mapInstance.current)

    // Add draggable marker
    markerInstance.current = L.marker([startLat, startLng], { draggable: true }).addTo(mapInstance.current)

    // Listen to dragend
    markerInstance.current.on('dragend', () => {
      const pos = markerInstance.current?.getLatLng()
      if (pos) {
        onChange(pos.lat, pos.lng)
      }
    })

    // Listen to map click to move marker
    mapInstance.current.on('click', (e: L.LeafletMouseEvent) => {
      markerInstance.current?.setLatLng(e.latlng)
      onChange(e.latlng.lat, e.latlng.lng)
    })

    return () => {
      mapInstance.current?.remove()
      mapInstance.current = null
    }
  }, []) // Empty dependency array, we only init once

  // Update marker if props change externally (not triggered by map itself)
  useEffect(() => {
    if (markerInstance.current && mapInstance.current && lat !== 0) {
      const currentPos = markerInstance.current.getLatLng()
      // Only move if significantly different to avoid feedback loop
      if (Math.abs(currentPos.lat - lat) > 0.0001 || Math.abs(currentPos.lng - lng) > 0.0001) {
        markerInstance.current.setLatLng([lat, lng])
        mapInstance.current.setView([lat, lng], 15)
      }
    }
  }, [lat, lng])

  return (
    <div 
      ref={mapRef} 
      className="w-full h-[300px] rounded-lg border-2 border-gray-200 z-0"
    />
  )
}
