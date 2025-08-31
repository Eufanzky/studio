
'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';


// Define constants for the solar system to keep scales visually clear.
const SUN_RADIUS = 2;
const EARTH_RADIUS = 0.5;
const MOON_RADIUS = 0.15;
const MOON_DISTANCE = 2;

const EARTH_ORBIT_SPEED = 0.0005;
const MOON_ORBIT_SPEED = 0.0025;
const EARTH_ROTATION_SPEED = 0.001;
const MOON_ROTATION_SPEED = 0.002;

// Colors
const SUN_COLOR = 0xd4a373; // Golden Yellow
const EARTH_COLOR = 0x3eb489; // Deep Sky Blue (as per hex)
const MOON_COLOR = 0x808080; // Gray

type SolarSystemProps = {
  earthDistance: number;
};

const SolarSystem = ({ earthDistance }: SolarSystemProps) => {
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
    camera.position.z = 20;
    camera.position.y = 5;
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
    controls.maxDistance = 100;

    // LIGHTING
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.1);
    scene.add(ambientLight);

    // SUN
    const sunGeometry = new THREE.SphereGeometry(SUN_RADIUS, 32, 32);
    // Use MeshStandardMaterial for better lighting effects. Emissive makes it glow.
    const sunMaterial = new THREE.MeshStandardMaterial({
      color: SUN_COLOR,
      emissive: SUN_COLOR,
      emissiveIntensity: 1.5,
    });
    const sun = new THREE.Mesh(sunGeometry, sunMaterial);
    scene.add(sun);

    // Add a point light inside the sun to cast light and shadows.
    const sunLight = new THREE.PointLight(0xffffff, 300, 100);
    sun.add(sunLight);

    // EARTH
    // Create a pivot point for Earth's orbit around the Sun.
    const earthPivot = new THREE.Object3D();
    sun.add(earthPivot);

    const earthGeometry = new THREE.SphereGeometry(EARTH_RADIUS, 32, 32);
    const earthMaterial = new THREE.MeshStandardMaterial({ color: EARTH_COLOR });
    const earth = new THREE.Mesh(earthGeometry, earthMaterial);
    earth.position.x = earthDistance;
    earthPivot.add(earth);

    // MOON
    // Create a pivot point for the Moon's orbit around the Earth.
    const moonPivot = new THREE.Object3D();
    earth.add(moonPivot);

    const moonGeometry = new THREE.SphereGeometry(MOON_RADIUS, 32, 32);
    const moonMaterial = new THREE.MeshStandardMaterial({ color: MOON_COLOR });
    const moon = new THREE.Mesh(moonGeometry, moonMaterial);
    moon.position.x = MOON_DISTANCE;
    moonPivot.add(moon);
    
    // Orbit lines for visualization
    const createOrbitLine = (radius: number) => {
      const geometry = new THREE.BufferGeometry();
      const points = [];
      for (let i = 0; i <= 360; i++) {
        const theta = (i * Math.PI) / 180;
        points.push(new THREE.Vector3(Math.cos(theta) * radius, 0, Math.sin(theta) * radius));
      }
      geometry.setFromPoints(points);
      const material = new THREE.LineBasicMaterial({ color: 0xffffff, opacity: 0.2, transparent: true });
      return new THREE.Line(geometry, material);
    };

    const earthOrbitLine = createOrbitLine(earthDistance);
    earthOrbitLine.rotation.x = Math.PI / 2;
    sun.add(earthOrbitLine);

    const moonOrbitLine = createOrbitLine(MOON_DISTANCE);
    moonOrbitLine.rotation.x = Math.PI / 2;
    earth.add(moonOrbitLine);


    // ANIMATION LOOP
    let animationFrameId: number;
    const animate = () => {
      // Earth rotation on its axis
      earth.rotation.y += EARTH_ROTATION_SPEED;
      // Earth revolution around the Sun
      earthPivot.rotation.y += EARTH_ORBIT_SPEED;

      // Moon rotation on its axis
      moon.rotation.y += MOON_ROTATION_SPEED;
      // Moon revolution around the Earth
      moonPivot.rotation.y += MOON_ORBIT_SPEED;

      // Update controls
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
    handleResize(); // Set initial size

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
      earthGeometry.dispose();
      earthMaterial.dispose();
      moonGeometry.dispose();
      moonMaterial.dispose();
      renderer.dispose();
    };
  }, [earthDistance]);

  return <div ref={mountRef} className="absolute top-0 left-0 w-full h-full" />;
};

export default SolarSystem;
