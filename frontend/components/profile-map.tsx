"use client"

import { useState, useEffect, useRef } from "react"
import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from "react-leaflet"
import L from "leaflet"

// Define marker icons
const markerIcon = new L.Icon({
    iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
    iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
    shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41],
})

interface MapProps {
  position: [number, number]
  editable?: boolean
  onPositionChange?: (position: [number, number]) => void
}

// Component to handle map clicks
function MapClickHandler({
  editable,
  onPositionChange,
}: {
  editable?: boolean
  onPositionChange?: (position: [number, number]) => void
}) {
  const map = useMapEvents({
    click(e) {
      if (editable && onPositionChange) {
        onPositionChange([e.latlng.lat, e.latlng.lng])
      }
    },
  })

  return null
}

export default function ProfileMap({ position, editable = false, onPositionChange }: MapProps) {
  const [markerPosition, setMarkerPosition] = useState<[number, number]>(position)
  const mapRef = useRef<L.Map | null>(null)

  // Update marker position when prop changes
  useEffect(() => {
    setMarkerPosition(position)
    if (mapRef.current) {
      mapRef.current.setView(position, mapRef.current.getZoom())
    }
  }, [position])

  return (
    <MapContainer
      center={position}
      zoom={13}
      scrollWheelZoom={false}
      className="h-full w-full"
      whenReady={() => {
        // Access the map instance via the ref after ready
        if (mapRef.current === null) {
          // @ts-ignore
          mapRef.current = (document.querySelector('.leaflet-container') as any)?._leaflet_map || null;
        }
      }}
    >
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      />
      <Marker position={markerPosition} icon={markerIcon}>
        <Popup>{editable ? "Your new location" : "Your location"}</Popup>
      </Marker>

      {/* Add click handler if map is editable */}
      {editable && <MapClickHandler editable={editable} onPositionChange={onPositionChange} />}

      {/* Add instructions overlay if editable */}
      {editable && (
        <div className="absolute bottom-2 left-2 right-2 bg-white bg-opacity-80 p-2 rounded-md text-xs z-[1000] pointer-events-none">
          Click anywhere on the map to set your location
        </div>
      )}
    </MapContainer>
  )
}
