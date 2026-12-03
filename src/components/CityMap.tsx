import { useEffect } from "react";
import { CRS, divIcon, type LatLngBoundsExpression } from "leaflet";
import {
  ImageOverlay,
  MapContainer,
  Marker,
  Tooltip,
  useMap,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { type Branch } from "../domain/content";

const mapBounds: LatLngBoundsExpression = [
  [0, 0],
  [620, 900],
];
const pin = divIcon({
  className: "city-pin",
  html: "<span></span>",
  iconSize: [34, 39],
  iconAnchor: [17, 36],
});
const activePin = divIcon({
  className: "city-pin active-pin",
  html: "<span></span>",
  iconSize: [38, 43],
  iconAnchor: [19, 40],
});
function Fit() {
  const map = useMap();
  useEffect(() => {
    map.fitBounds(mapBounds, { animate: false });
    const observer = new ResizeObserver(() => map.invalidateSize());
    observer.observe(map.getContainer());
    return () => observer.disconnect();
  }, [map]);
  return null;
}
export default function CityMap({
  items,
  active,
  select,
}: {
  items: Branch[];
  active: string;
  select: (id: string) => void;
}) {
  return (
    <div
      className="map-frame"
      aria-label="Illustrated map of fictional Smart City"
    >
      <MapContainer
        center={[310, 450]}
        zoom={-1}
        minZoom={-2}
        maxZoom={2}
        zoomSnap={0.25}
        crs={CRS.Simple}
        maxBounds={[
          [-180, -180],
          [800, 1080],
        ]}
        maxBoundsViscosity={0.65}
        scrollWheelZoom={false}
        attributionControl={false}
      >
        <Fit />
        <ImageOverlay url="/city.svg" bounds={mapBounds} />
        {items.map((branch) => (
          <Marker
            key={branch.id}
            position={[620 - branch.y, branch.x]}
            title={branch.name}
            alt={branch.name}
            icon={branch.id === active ? activePin : pin}
            eventHandlers={{ click: () => select(branch.id) }}
          >
            <Tooltip>{branch.name}</Tooltip>
          </Marker>
        ))}
      </MapContainer>
      <span className="map-credit">Fictional city map · offline</span>
    </div>
  );
}
