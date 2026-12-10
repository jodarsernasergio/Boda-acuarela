import { useState } from 'react';
import {
  APIProvider,
  APILoadingStatus,
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
  useApiLoadingStatus,
} from '@vis.gl/react-google-maps';
import { Bus, ExternalLink, MapPin } from 'lucide-react';
import { WEDDING_CONFIG } from '../config/weddingConfig';

const MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;

interface MapPoint {
  id: string;
  title: string;
  subtitle: string;
  address: string;
  lat: number;
  lng: number;
  isVenue: boolean;
}

const MAP_POINTS: MapPoint[] = [
  {
    id: 'venue',
    title: WEDDING_CONFIG.venue.name,
    subtitle: 'Ceremonia, cóctel y banquete · 17:30 h',
    address: WEDDING_CONFIG.venue.address,
    lat: WEDDING_CONFIG.venue.lat,
    lng: WEDDING_CONFIG.venue.lng,
    isVenue: true,
  },
  ...WEDDING_CONFIG.busRoutes.map((bus) => ({
    id: bus.id,
    title: bus.label,
    subtitle: `Salida ${bus.departureTime} · ${bus.returnTimes}`,
    address: bus.pickupPlace,
    lat: bus.lat,
    lng: bus.lng,
    isVenue: false,
  })),
];

function InteractivePointMarker({
  point,
  isOpen,
  onSelect,
  onClose,
}: {
  point: MapPoint;
  isOpen: boolean;
  onSelect: () => void;
  onClose: () => void;
}) {
  const [markerRef, marker] = useAdvancedMarkerRef();

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={{ lat: point.lat, lng: point.lng }}
        onClick={onSelect}
        title={point.title}
      >
        <Pin
          background={point.isVenue ? '#1F4E3D' : '#4F7B6A'}
          borderColor={point.isVenue ? '#112E24' : '#2E4F43'}
          glyphColor="#FFFFFF"
          scale={point.isVenue ? 1.25 : 1.0}
        />
      </AdvancedMarker>
      {isOpen && marker && (
        <InfoWindow anchor={marker} maxWidth={260} onCloseClick={onClose}>
          <div className="p-1 text-[#142119]">
            <p className="font-serif text-lg font-semibold leading-snug">{point.title}</p>
            <p className="text-xs text-[#1F4E3D] font-medium mt-1">{point.subtitle}</p>
            <p className="text-xs text-[#465B4E] mt-1">{point.address}</p>
          </div>
        </InfoWindow>
      )}
    </>
  );
}

function WeddingGoogleMap({
  selectedPoint,
  onSelectPoint,
}: {
  selectedPoint: MapPoint;
  onSelectPoint: (point: MapPoint | null) => void;
}) {
  const status = useApiLoadingStatus();

  if (status === APILoadingStatus.FAILED || status === APILoadingStatus.AUTH_FAILURE) {
    return <FallbackVenueCard />;
  }

  return (
    <div className="relative w-full h-[380px] sm:h-[440px] border border-[#C9DBD0] bg-white p-2 shadow-[0_14px_34px_-20px_rgba(31,78,61,0.14)]">
      <GoogleMap
        center={{ lat: selectedPoint.lat, lng: selectedPoint.lng }}
        zoom={selectedPoint.id === 'madrid' ? 14 : 13}
        mapId="DEMO_MAP_ID"
        gestureHandling="cooperative"
        internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
        style={{ width: '100%', height: '100%' }}
      >
        {MAP_POINTS.map((point) => (
          <InteractivePointMarker
            key={point.id}
            point={point}
            isOpen={selectedPoint.id === point.id}
            onSelect={() => onSelectPoint(point)}
            onClose={() => onSelectPoint(null)}
          />
        ))}
      </GoogleMap>
    </div>
  );
}

function FallbackVenueCard() {
  return (
    <div className="w-full h-[380px] sm:h-[440px] border border-[#C9DBD0] wc-stationery-card flex flex-col items-center justify-center p-8 text-center">
      <MapPin className="w-8 h-8 text-[#1F4E3D] mb-3" />
      <h3 className="font-serif text-2xl sm:text-3xl text-[#142119]">
        {WEDDING_CONFIG.venue.name}
      </h3>
      <p className="text-sm text-[#465B4E] mt-2 max-w-md">{WEDDING_CONFIG.venue.address}</p>
      <p className="text-xs text-[#465B4E] mt-1 tabular-nums">
        Coordenadas: {WEDDING_CONFIG.venue.lat}, {WEDDING_CONFIG.venue.lng}
      </p>
      <a
        href={WEDDING_CONFIG.venue.mapsUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 bg-[#1F4E3D] text-white text-sm font-medium hover:bg-[#163A2D] transition-colors whitespace-nowrap"
      >
        Abrir en Google Maps
        <ExternalLink className="w-4 h-4" />
      </a>
    </div>
  );
}

export default function VenueMapSection() {
  const [selectedPoint, setSelectedPoint] = useState<MapPoint>(MAP_POINTS[0]);
  const [openMarker, setOpenMarker] = useState<MapPoint | null>(MAP_POINTS[0]);

  const handleFocusPoint = (point: MapPoint) => {
    setSelectedPoint(point);
    setOpenMarker(point);
  };

  return (
    <section id="como-llegar" className="border-b border-[#C9DBD0] wc-wash-band py-16 sm:py-20">
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <p className="text-xs tracking-widest uppercase text-[#1F4E3D] font-semibold mb-2">
              02. Ubicación y Transporte
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-medium text-[#142119] [text-wrap:balance]">
              Cómo llegar y servicio de autobuses
            </h2>
            <p className="mt-3 text-base text-[#465B4E] leading-relaxed">
              Queremos que brindéis con tranquilidad. Habrá autobuses lanzadera gratuitos desde Madrid y el centro de Toledo, además de aparcamiento privado en la finca.
            </p>
          </div>

          <a
            href={WEDDING_CONFIG.venue.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-5 py-3 bg-white border border-[#C9DBD0] text-[#142119] text-sm font-medium hover:bg-[#EAF3EE] transition-colors whitespace-nowrap shrink-0 self-start md:self-auto"
          >
            Abrir ruta en Google Maps
            <ExternalLink className="w-4 h-4 text-[#1F4E3D]" />
          </a>
        </div>

        {/* Location quick selector tabs */}
        <div className="flex flex-wrap items-center gap-2 mb-6">
          {MAP_POINTS.map((point) => {
            const active = selectedPoint.id === point.id;
            return (
              <button
                key={point.id}
                type="button"
                onClick={() => handleFocusPoint(point)}
                className={`px-4 py-2 text-xs sm:text-sm font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#1F4E3D] text-white border-[#1F4E3D]'
                    : 'bg-white text-[#142119] border-[#C9DBD0] hover:bg-[#EAF3EE]'
                }`}
              >
                {point.isVenue ? 'Ver Finca en el mapa' : point.title}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Interactive Map */}
          <div className="lg:col-span-7">
            {MAPS_API_KEY ? (
              <APIProvider apiKey={MAPS_API_KEY} language="es" region="ES" libraries={['marker']}>
                <WeddingGoogleMap
                  selectedPoint={selectedPoint}
                  onSelectPoint={(pt) => {
                    if (pt) setSelectedPoint(pt);
                    setOpenMarker(pt);
                  }}
                />
              </APIProvider>
            ) : (
              <FallbackVenueCard />
            )}
            <p className="text-xs text-[#465B4E] mt-2.5">
              {WEDDING_CONFIG.venue.address} · {WEDDING_CONFIG.venue.parkingNote}
            </p>
          </div>

          {/* Bus schedule details */}
          <div className="lg:col-span-5 divide-y divide-[#C9DBD0] border-y border-[#C9DBD0] wc-stationery-card px-6">
            {WEDDING_CONFIG.busRoutes.map((bus) => (
              <div key={bus.id} className="py-6">
                <div className="flex items-start gap-3">
                  <Bus className="w-5 h-5 text-[#1F4E3D] mt-0.5 shrink-0" />
                  <div>
                    <h3 className="font-serif text-2xl font-medium text-[#142119]">
                      {bus.label}
                    </h3>
                    <p className="text-sm font-medium text-[#1F4E3D] mt-1 tabular-nums">
                      Salida puntual: {bus.departureTime}
                    </p>
                    <p className="text-sm text-[#25362B] mt-2">{bus.pickupPlace}</p>
                    <p className="text-xs text-[#465B4E] mt-0.5">{bus.address}</p>
                    <p className="text-sm text-[#465B4E] mt-2 tabular-nums">
                      {bus.returnTimes}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
