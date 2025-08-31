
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
  const formatNumber = (num: number | undefined) => {
    if (num === undefined) return 'N/A';
    return num.toExponential(2);
  };

  const formatMass = (massValue: number | undefined, massExponent: number | undefined) => {
    if (massValue === undefined || massExponent === undefined) return 'N/A';
    return `${massValue} x 10^${massExponent} kg`;
  };

  const content = () => {
    if (loading) {
      return (
        <div className="flex items-center justify-center h-full">
          <Loader className="w-8 h-8 animate-spin" />
        </div>
      );
    }
    if (!body) {
      return null;
    }
    return (
      <>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-2xl">{body.englishName}</CardTitle>
          <button
            onClick={onClose}
            className="p-1 rounded-full hover:bg-muted"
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
          {body.isPlanet ? <p>Type: Planet</p> : <p>Type: Star</p>}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="font-semibold">Mean Radius</p>
              <p>{body.meanRadius?.toLocaleString() ?? 'N/A'} km</p>
            </div>
            <div>
              <p className="font-semibold">Equatorial Radius</p>
              <p>{body.equaRadius?.toLocaleString() ?? 'N/A'} km</p>
            </div>
            <div>
              <p className="font-semibold">Mass</p>
              <p>{formatMass(body.mass?.massValue, body.mass?.massExponent)}</p>
            </div>
            <div>
              <p className="font-semibold">Gravity</p>
              <p>{body.gravity} m/s²</p>
            </div>
            <div>
              <p className="font-semibold">Density</p>
              <p>{body.density} g/cm³</p>
            </div>
            <div>
              <p className="font-semibold">Axial Tilt</p>
              <p>{body.axialTilt}°</p>
            </div>
            <div>
              <p className="font-semibold">Moons</p>
              <p>{body.moons?.length ?? 0}</p>
            </div>
            <div>
              <p className="font-semibold">Avg Temp</p>
              <p>{body.avgTemp - 273.15 ?? 'N/A'} °C</p>
            </div>
          </div>
        </CardContent>
      </>
    );
  };

  return (
    <div
      className={cn(
        'absolute top-8 right-8 w-80 max-w-sm transition-transform duration-500 ease-in-out',
        body || loading ? 'translate-x-0' : 'translate-x-[120%]',
        className
      )}
    >
      <Card className="bg-card/80 backdrop-blur-sm border-white/20">{content()}</Card>
    </div>
  );
}
