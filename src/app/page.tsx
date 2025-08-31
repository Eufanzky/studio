import PlanetSuggestionForm from '@/components/PlanetSuggestionForm';
import SolarSystem from '@/components/SolarSystem';

// Constants for the initial state of the solar system
const EARTH_DISTANCE = 10;
const MAX_DISTANCE = 50;

export default function Home() {
  return (
    <div className="relative flex h-screen w-full flex-col overflow-hidden bg-background">
      <header className="absolute top-0 left-0 z-10 w-full p-4 text-center md:p-8">
        <h1 className="text-2xl font-bold text-white/90 md:text-4xl font-headline">Celestial Orrery</h1>
      </header>

      <main className="flex-1">
        <SolarSystem earthDistance={EARTH_DISTANCE} />
      </main>

      <footer className="absolute bottom-0 left-0 z-10 w-full p-4">
        <div className="max-w-2xl mx-auto">
          <PlanetSuggestionForm
            existingPlanetDistances={[EARTH_DISTANCE]}
            sunDistanceMax={MAX_DISTANCE}
          />
        </div>
      </footer>
    </div>
  );
}
