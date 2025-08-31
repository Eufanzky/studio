
import SolarSystem from '@/components/SolarSystem';

export default function Home() {
  return (
    <div className="relative flex h-screen w-full flex-col overflow-hidden bg-background">
      <header className="absolute top-0 left-0 z-10 w-full p-4 text-center md:p-8">
        <h1 className="text-2xl font-bold text-white/90 md:text-4xl font-headline">Celestial Orrery</h1>
        <p className="text-sm text-white/70">Click on a celestial body to learn more about it.</p>
      </header>

      <main className="flex-1">
        <SolarSystem />
      </main>
    </div>
  );
}
