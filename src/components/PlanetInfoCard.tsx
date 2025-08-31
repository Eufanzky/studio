
'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import type { CelestialBody } from '@/types/celestial-body';
import { Loader } from 'lucide-react';

interface PlanetInfoCardProps {
  body: CelestialBody | null;
  loading: boolean;
  onClose: () => void;
  className?: string;
}

export function PlanetInfoCard({ body, loading, onClose, className }: PlanetInfoCardProps) {

  const formatMass = (massValue: number | undefined, massExponent: number | undefined) => {
    if (massValue === undefined || massExponent === undefined) return 'N/A';
    return `${massValue} x 10^${massExponent} kg`;
  };

  const kelvinToCelsius = (kelvin: number | undefined) => {
    if (kelvin === undefined) return 'N/A';
    return (kelvin - 273.15).toFixed(2);
  }

  const content = () => {
    if (loading) {
      return (
        <div className="flex items-center justify-center h-full p-8">
          <Loader className="w-8 h-8 animate-spin" />
          <p className="ml-4">Fetching data...</p>
        </div>
      );
    }
    if (!body) {
      return null;
    }
    return (
      <>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-2xl font-bold">{body.englishName}</CardTitle>
          <button
            onClick={onClose}
            className="p-1 rounded-full text-white/70 hover:bg-white/10 hover:text-white"
            aria-label="Close"
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              ></path>
            </svg>
          </button>
        </CardHeader>
        <CardContent className="space-y-4 text-sm">
          <p className='text-white/80'>{body.bodyType}</p>
          <div className="grid grid-cols-2 gap-x-4 gap-y-3 pt-2 text-white/90">
            <div>
              <p className="font-semibold text-white/70">Mean Radius</p>
              <p>{body.meanRadius?.toLocaleString() ?? 'N/A'} km</p>
            </div>
            <div>
              <p className="font-semibold text-white/70">Equatorial Radius</p>
              <p>{body.equaRadius?.toLocaleString() ?? 'N/A'} km</p>
            </div>
            <div>
              <p className="font-semibold text-white/70">Mass</p>
              <p>{formatMass(body.mass?.massValue, body.mass?.massExponent)}</p>
            </div>
            <div>
              <p className="font-semibold text-white/70">Gravity</p>
              <p>{body.gravity} m/s²</p>
            </div>
            <div>
              <p className="font-semibold text-white/70">Density</p>
              <p>{body.density?.toFixed(2)} g/cm³</p>
            </div>
            <div>
              <p className="font-semibold text-white/70">Axial Tilt</p>
              <p>{body.axialTilt?.toFixed(2)}°</p>
            </div>
             {body.isPlanet && (
              <>
                <div>
                  <p className="font-semibold text-white/70">Moons</p>
                  <p>{body.moons?.length ?? 0}</p>
                </div>
                <div>
                  <p className="font-semibold text-white/70">Avg Temp</p>
                  <p>{kelvinToCelsius(body.avgTemp)} °C</p>
                </div>
                <div>
                  <p className="font-semibold text-white/70">Orbital Period</p>
                  <p>{body.sideralOrbit?.toFixed(2)} days</p>
                </div>
                <div>
                  <p className="font-semibold text-white/70">Rotation Period</p>
                  <p>{body.sideralRotation?.toFixed(2)} hours</p>
                </div>
              </>
            )}
          </div>
          {(body.discoveredBy || body.discoveryDate) && (
            <div className='pt-2 text-xs text-white/60'>
                <p>Discovered by {body.discoveredBy || 'N/A'} {body.discoveryDate ? ` on ${body.discoveryDate}`: ''}</p>
            </div>
          )}
        </CardContent>
      </>
    );
  };

  return (
    <div
      className={cn(
        'absolute top-8 right-8 w-80 max-w-sm transition-all duration-500 ease-in-out',
        body || loading ? 'translate-x-0 opacity-100' : 'translate-x-[120%] opacity-0',
        className
      )}
    >
      <Card className="bg-black/50 backdrop-blur-md border-white/20 text-white">{content()}</Card>
    </div>
  );
}

    