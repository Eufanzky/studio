
'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// Define constants for the solar system to keep scales visually clear.
const SUN_RADIUS = 2.5;

const planetData = [
  { name: 'Mercury', radius: 0.2, distance: 4, color: 0xafafaf, orbitSpeed: 0.004, rotationSpeed: 0.001 },
  { name: 'Venus', radius: 0.4, distance: 7, color: 0xd4a373, orbitSpeed: 0.002, rotationSpeed: 0.0005 },
  { name: 'Earth', radius: 0.5, distance: 10, color: 0x3eb489, orbitSpeed: 0.001, rotationSpeed: 0.001, moon: { radius: 0.15, distance: 1.5, color: 0x808080, orbitSpeed: 0.005 } },
  { name: 'Mars', radius: 0.3, distance: 14, color: 0xc1440e, orbitSpeed: 0.0008, rotationSpeed: 0.0012 },
  { name: 'Jupiter', radius: 1.5, distance: 20, color: 0xad8a56, orbitSpeed: 0.0004, rotationSpeed: 0.004 },
  { name: 'Saturn', radius: 1.2, distance: 28, color: 0xf0d8a8, orbitSpeed: 0.0002, rotationSpeed: 0.0035, ring: { innerRadius: 1.5, outerRadius: 2.5 } },
  { name: 'Uranus', radius: 0.8, distance: 35, color: 0x00bfff, orbitSpeed: 0.0001, rotationSpeed: 0.003 },
  { name: 'Neptune', radius: 0.75, distance: 42, color: 0x3f51b5, orbitSpeed: 0.00005, rotationSpeed: 0.0028 },
];


const SolarSystem = () => {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!mountRef.current) return;

    // SCENE SETUP
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      75,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );
    camera.position.z = 50;
    camera.position.y = 15;
    camera.lookAt(0, 0, 0);

    // RENDERER SETUP
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    mountRef.current.appendChild(renderer.domElement);

    // CONTROLS
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.minDistance = 5;
    controls.maxDistance = 200;

    // LIGHTING
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.2);
    scene.add(ambientLight);

    // SUN
    const sunGeometry = new THREE.SphereGeometry(SUN_RADIUS, 64, 64);
    const sunMaterial = new THREE.MeshStandardMaterial({
      color: 0xffa500,
      emissive: 0xffa500,
      emissiveIntensity: 1.8,
    });
    const sun = new THREE.Mesh(sunGeometry, sunMaterial);
    scene.add(sun);
    const sunLight = new THREE.PointLight(0xffffff, 450, 200);
    sun.add(sunLight);

    // STARS
    const starGeometry = new THREE.BufferGeometry();
    const starVertices = [];
    for (let i = 0; i < 10000; i++) {
        const x = (Math.random() - 0.5) * 2000;
        const y = (Math.random() - 0.5) * 2000;
        const z = (Math.random() - 0.5) * 2000;
        const distance = Math.sqrt(x*x + y*y + z*z);
        if(distance > 300) { // only render stars beyond a certain distance
          starVertices.push(x, y, z);
        }
    }
    starGeometry.setAttribute('position', new THREE.Float32BufferAttribute(starVertices, 3));
    const starMaterial = new THREE.PointsMaterial({ color: 0xffffff, size: 0.3 });
    const stars = new THREE.Points(starGeometry, starMaterial);
    scene.add(stars);

    // PLANETS
    const planets = planetData.map(data => {
      const planetPivot = new THREE.Object3D();
      sun.add(planetPivot);

      const geometry = new THREE.SphereGeometry(data.radius, 32, 32);
      const material = new THREE.MeshStandardMaterial({ color: data.color });
      const planet = new THREE.Mesh(geometry, material);
      planet.position.x = data.distance;
      planetPivot.add(planet);

      // Orbit Line
      const orbitGeom = new THREE.RingGeometry(data.distance - 0.02, data.distance + 0.02, 128);
      const orbitMat = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, opacity: 0.1, transparent: true });
      const orbitLine = new THREE.Mesh(orbitGeom, orbitMat);
      orbitLine.rotation.x = Math.PI / 2;
      sun.add(orbitLine);
      
      let moon: THREE.Mesh | undefined, moonPivot: THREE.Object3D | undefined;
      if (data.moon) {
        moonPivot = new THREE.Object3D();
        planet.add(moonPivot);

        const moonGeom = new THREE.SphereGeometry(data.moon.radius, 32, 32);
        const moonMat = new THREE.MeshStandardMaterial({ color: data.moon.color });
        moon = new THREE.Mesh(moonGeom, moonMat);
        moon.position.x = data.moon.distance;
        moonPivot.add(moon);
        
        const moonOrbitGeom = new THREE.RingGeometry(data.moon.distance - 0.01, data.moon.distance + 0.01, 64);
        const moonOrbitMat = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, opacity: 0.2, transparent: true });
        const moonOrbitLine = new THREE.Mesh(moonOrbitGeom, moonOrbitMat);
        moonOrbitLine.rotation.x = Math.PI/2;
        planet.add(moonOrbitLine);
      }
      
      let ring: THREE.Mesh | undefined;
      if (data.ring) {
        const ringGeom = new THREE.RingGeometry(data.ring.innerRadius, data.ring.outerRadius, 64);
        const ringMat = new THREE.MeshBasicMaterial({ color: data.color, side: THREE.DoubleSide, opacity: 0.4, transparent: true });
        ring = new THREE.Mesh(ringGeom, ringMat);
        ring.rotation.x = Math.PI / 2.2;
        planet.add(ring);
      }

      return { planet, planetPivot, data, moon, moonPivot, ring };
    });

    // ANIMATION LOOP
    let animationFrameId: number;
    const animate = () => {
      planets.forEach(({ planet, planetPivot, data, moon, moonPivot }) => {
        planet.rotation.y += data.rotationSpeed;
        planetPivot.rotation.y += data.orbitSpeed;
        if(moon && moonPivot && data.moon) {
            moon.rotation.y += data.rotationSpeed * 2; // make it a bit faster
            moonPivot.rotation.y += data.moon.orbitSpeed;
        }
      });
      stars.rotation.y += 0.00005;

      controls.update();
      renderer.render(scene, camera);
      animationFrameId = requestAnimationFrame(animate);
    };
    animate();

    // RESIZE HANDLER
    const handleResize = () => {
      if (mountRef.current) {
        const { clientWidth, clientHeight } = mountRef.current;
        camera.aspect = clientWidth / clientHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(clientWidth, clientHeight);
      }
    };
    window.addEventListener('resize', handleResize);
    handleResize();

    // CLEANUP
    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
      controls.dispose();
      if (mountRef.current) {
        mountRef.current.removeChild(renderer.domElement);
      }
      // Dispose of Three.js objects to free up memory
      sunGeometry.dispose();
      sunMaterial.dispose();
      starGeometry.dispose();
      starMaterial.dispose();
      planets.forEach(({ planet, moon, ring }) => {
        planet.geometry.dispose();
        (planet.material as THREE.Material).dispose();
        if(moon) {
            moon.geometry.dispose();
            (moon.material as THREE.Material).dispose();
        }
        if(ring) {
            ring.geometry.dispose();
            (ring.material as THREE.Material).dispose();
        }
      });
      renderer.dispose();
    };
  }, []);

  return <div ref={mountRef} className="absolute top-0 left-0 w-full h-full" />;
};

export default SolarSystem;
