'use client'

import React from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

import { MapContainer } from 'react-leaflet/MapContainer'
import { TileLayer } from 'react-leaflet/TileLayer'
import { Marker } from 'react-leaflet/Marker'
import { Popup } from 'react-leaflet/Popup'

import { IGLESIA } from '../data/horarios'

const IGLESIA_COORDS = IGLESIA.coords

// Marcador propio: logo de IMEP con anillo dorado y pulso
const logoIcon = L.divIcon({
  className: '', // sin el fondo blanco por defecto de Leaflet
  iconSize: [48, 48],
  iconAnchor: [24, 24],
  popupAnchor: [0, -26],
  html: `
    <span style="position:relative;display:block;width:48px;height:48px">
      <span class="animate-ping" style="position:absolute;inset:0;border-radius:9999px;background:rgba(232,201,160,.45)"></span>
      <img src="/logo3.webp" alt="" style="position:relative;width:48px;height:48px;border-radius:9999px;border:2px solid #e8c9a0;box-shadow:0 4px 14px rgba(0,0,0,.5)" />
    </span>`,
})

const MapView = () => {
  return (
    <MapContainer
      center={IGLESIA_COORDS}
      zoom={16}
      scrollWheelZoom={false} // no atrapa el scroll de la página
      style={{ height: '100%', width: '100%', background: '#111' }}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <Marker position={IGLESIA_COORDS} icon={logoIcon}>
        <Popup>{IGLESIA.direccion}</Popup>
      </Marker>
    </MapContainer>
  )
}

export default MapView
