
'use client';

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import type { CelestialBody } from '@/types/celestial-body';
import { PlanetInfoCard } from './PlanetInfoCard';

const SUN_RADIUS = 2.5;

const planetData = [
  { name: 'Mercury', radius: 0.2, distance: 4, color: 0xafafaf, orbitSpeed: 0.004, rotationSpeed: 0.001, textureUrl: '/textures/mercury.jpg' },
  { name: 'Venus', radius: 0.4, distance: 7, color: 0xd4a373, orbitSpeed: 0.002, rotationSpeed: 0.0005, textureUrl: '/textures/venus.jpg' },
  { name: 'Earth', radius: 0.5, distance: 10, color: 0x3eb489, orbitSpeed: 0.001, rotationSpeed: 0.001, moon: { radius: 0.15, distance: 1.5, color: 0x808080, orbitSpeed: 0.005, textureUrl: '/textures/moon.jpg' }, textureUrl: '/textures/earth.jpg' },
  { name: 'Mars', radius: 0.3, distance: 14, color: 0xc1440e, orbitSpeed: 0.0008, rotationSpeed: 0.0012, textureUrl: '/textures/mars.jpg' },
  { name: 'Jupiter', radius: 1.5, distance: 20, color: 0xad8a56, orbitSpeed: 0.0004, rotationSpeed: 0.004, textureUrl: '/textures/jupiter.jpg' },
  { name: 'Saturn', radius: 1.2, distance: 28, color: 0xf0d8a8, orbitSpeed: 0.0002, rotationSpeed: 0.0035, ring: { innerRadius: 1.5, outerRadius: 2.5, textureUrl: '/textures/saturn-ring.png' }, textureUrl: '/textures/saturn.jpg' },
  { name: 'Uranus', radius: 0.8, distance: 35, color: 0x00bfff, orbitSpeed: 0.0001, rotationSpeed: 0.003, textureUrl: '/textures/uranus.jpg' },
  { name: 'Neptune', radius: 0.75, distance: 42, color: 0x3f51b5, orbitSpeed: 0.00005, rotationSpeed: 0.0028, textureUrl: '/textures/neptune.jpg' },
];

const SolarSystem = () => {
  const mountRef = useRef<HTMLDivElement>(null);
  const controlsRef = useRef<OrbitControls>();
  const [selectedBody, setSelectedBody] = useState<CelestialBody | null>(null);
  const [loading, setLoading] = useState(false);
  const [targetObject, setTargetObject] = useState<THREE.Object3D | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);

  const fetchBodyData = async (name: string) => {
    if (selectedBody?.englishName.toLowerCase() === name.toLowerCase()) {
      return;
    }
    setLoading(true);
    setSelectedBody(null);
    try {
      const res = await fetch(`https://api.le-systeme-solaire.net/rest/bodies/${name.toLowerCase()}`);
      if (!res.ok) {
        throw new Error('Failed to fetch data');
      }
      const data: CelestialBody = await res.json();
      setSelectedBody(data);
    } catch (error) {
      console.error('Error fetching celestial body data:', error);
      setSelectedBody(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!mountRef.current) return;

    // SCENE SETUP
    const scene = new THREE.Scene();
    sceneRef.current = scene;
    const camera = new THREE.PerspectiveCamera(
      75,
      window.innerWidth / window.innerHeight,
      0.1,
      2000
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
    controls.maxDistance = 300;
    controlsRef.current = controls;
    
    // TEXTURE LOADER
    const textureLoader = new THREE.TextureLoader();

    // LIGHTING
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.2);
    scene.add(ambientLight);
    
    // SUN
    const sunTexture = textureLoader.load('/textures/sun.jpg');
    const sunGeometry = new THREE.SphereGeometry(SUN_RADIUS, 64, 64);
    const sunMaterial = new THREE.MeshBasicMaterial({
      map: sunTexture,
    });
    const sun = new THREE.Mesh(sunGeometry, sunMaterial);
    sun.name = "Sun";
    scene.add(sun);
    const sunLight = new THREE.PointLight(0xffffff, 4500, 600);
    sun.add(sunLight);

    // STARS
    const starGeometry = new THREE.BufferGeometry();
    const starVertices = [];
    for (let i = 0; i < 20000; i++) {
        const x = (Math.random() - 0.5) * 2000;
        const y = (Math.random() - 0.5) * 2000;
        const z = (Math.random() - 0.5) * 2000;
        const distance = Math.sqrt(x*x + y*y + z*z);
        if(distance > 300 && distance < 1000) {
          starVertices.push(x, y, z);
        }
    }
    starGeometry.setAttribute('position', new THREE.Float32BufferAttribute(starVertices, 3));
    const starMaterial = new THREE.PointsMaterial({ color: 0xffffff, size: 0.5, transparent: true, opacity: 0.8 });
    const stars = new THREE.Points(starGeometry, starMaterial);
    scene.add(stars);

    // COMET
    const comet = new THREE.Object3D();
    const cometHead = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 16), new THREE.MeshBasicMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 2 }));
    comet.add(cometHead);
    
    const tailMaterial = new THREE.MeshBasicMaterial({ color: 0x55aaff, transparent: true, opacity: 0.3 });
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.05, 2, 16), tailMaterial);
    tail.translateY(-1);
    tail.rotation.x = Math.PI / 2;
    cometHead.add(tail);
    comet.visible = false;
    scene.add(comet);

    let cometData = {
        path: new THREE.Vector3(),
        speed: 0,
        startTime: 0,
    }

    const startComet = () => {
        const angle = Math.random() * Math.PI * 2;
        const angle2 = (Math.random() -0.5) * Math.PI * 0.2;
        comet.position.set(Math.cos(angle)*150, Math.sin(angle2)* 50, Math.sin(angle)*150);
        
        const target = new THREE.Vector3( (Math.random()-0.5)*20, (Math.random()-0.5)*10, (Math.random()-0.5)*20, );
        cometData.path = new THREE.Vector3().subVectors(target, comet.position).normalize();
        cometData.speed = (Math.random() * 0.2) + 0.1;
        cometData.startTime = Date.now();
        comet.lookAt(target);
        comet.visible = true;
    }


    // PLANETS
    const planets = planetData.map(data => {
      const planetPivot = new THREE.Object3D();
      sun.add(planetPivot);

      const texture = textureLoader.load(data.textureUrl);
      const geometry = new THREE.SphereGeometry(data.radius, 32, 32);
      const material = new THREE.MeshStandardMaterial({ map: texture });
      const planet = new THREE.Mesh(geometry, material);
      planet.name = data.name;
      planet.position.x = data.distance;
      planetPivot.add(planet);

      const orbitGeom = new THREE.RingGeometry(data.distance - 0.02, data.distance + 0.02, 256);
      const orbitMat = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, opacity: 0.1, transparent: true });
      const orbitLine = new THREE.Mesh(orbitGeom, orbitMat);
      orbitLine.rotation.x = Math.PI / 2;
      sun.add(orbitLine);
      
      let moon: THREE.Mesh | undefined, moonPivot: THREE.Object3D | undefined;
      if (data.moon) {
        moonPivot = new THREE.Object3D();
        planet.add(moonPivot);

        const moonTexture = textureLoader.load(data.moon.textureUrl);
        const moonGeom = new THREE.SphereGeometry(data.moon.radius, 32, 32);
        const moonMat = new THREE.MeshStandardMaterial({ map: moonTexture });
        moon = new THREE.Mesh(moonGeom, moonMat);
        moon.name = "Moon";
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
        const ringTexture = textureLoader.load(data.ring.textureUrl);
        const ringGeom = new THREE.RingGeometry(data.ring.innerRadius, data.ring.outerRadius, 64);
        const ringMat = new THREE.MeshBasicMaterial({ map: ringTexture, side: THREE.DoubleSide, opacity: 0.8, transparent: true, alphaTest: 0.5 });
        ring = new THREE.Mesh(ringGeom, ringMat);
        ring.rotation.x = Math.PI / 2.2;
        planet.add(ring);
      }

      return { planet, planetPivot, data, moon, moonPivot, ring };
    });

    const celestialBodies = [sun, ...planets.map(p => p.planet), ...planets.map(p => p.moon).filter(m => m)];
    setTargetObject(sun);

    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();
    let hoveredObject: THREE.Object3D | null = null;
    
    const onMouseMove = (event: MouseEvent) => {
        if (!mountRef.current) return;
        const rect = renderer.domElement.getBoundingClientRect();
        mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    };

    const onClick = () => {
        raycaster.setFromCamera(mouse, camera);
        const intersects = raycaster.intersectObjects(celestialBodies.filter(b => b) as THREE.Object3D[], true);

        if (intersects.length > 0) {
            let clickedObject = intersects[0].object;
            // If the ring is clicked, focus on the planet (its parent)
            if(clickedObject.parent?.name === 'Saturn' && clickedObject !== planets.find(p=>p.data.name==='Saturn')?.planet){
                clickedObject = clickedObject.parent;
            }
            setTargetObject(clickedObject);
            fetchBodyData(clickedObject.name);
        }
    };

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('click', onClick);


    let animationFrameId: number;
    const animate = () => {
      raycaster.setFromCamera(mouse, camera);
      const intersects = raycaster.intersectObjects(celestialBodies.filter(b => b) as THREE.Object3D[], true);

      if (intersects.length > 0) {
        const newHovered = intersects[0].object;
        if (hoveredObject !== newHovered) {
          if (hoveredObject && 'material' in hoveredObject && (hoveredObject as THREE.Mesh).material instanceof THREE.MeshStandardMaterial) {
            ((hoveredObject as THREE.Mesh).material as THREE.MeshStandardMaterial).emissiveIntensity = 0;
          }
          hoveredObject = newHovered;
          if ('material' in hoveredObject && hoveredObject.name !== "Sun" && (hoveredObject as THREE.Mesh).material instanceof THREE.MeshStandardMaterial) {
            ((hoveredObject as THREE.Mesh).material as THREE.MeshStandardMaterial).emissiveIntensity = 0.5;
            ((hoveredObject as THREE.Mesh).material as THREE.MeshStandardMaterial).emissive = new THREE.Color(0xffffff);
          }
        }
      } else {
        if (hoveredObject && 'material' in hoveredObject && (hoveredObject as THREE.Mesh).material instanceof THREE.MeshStandardMaterial) {
            ((hoveredObject as THREE.Mesh).material as THREE.MeshStandardMaterial).emissiveIntensity = 0;
        }
        hoveredObject = null;
      }


      planets.forEach(({ planet, planetPivot, data, moon, moonPivot }) => {
        planet.rotation.y += data.rotationSpeed;
        planetPivot.rotation.y += data.orbitSpeed;
        if(moon && moonPivot && data.moon) {
            moon.rotation.y += data.rotationSpeed * 2;
            moonPivot.rotation.y += data.moon.orbitSpeed;
        }
      });
      stars.rotation.y += 0.00005;

      // Comet logic
      if(comet.visible) {
        comet.position.x += cometData.path.x * cometData.speed;
        comet.position.y += cometData.path.y * cometData.speed;
        comet.position.z += cometData.path.z * cometData.speed;

        if(Date.now() - cometData.startTime > 20000) {
            comet.visible = false;
        }
      } else {
        if(Math.random() < 0.0002) {
            startComet();
        }
      }

      if (targetObject && controlsRef.current) {
        const targetPosition = new THREE.Vector3();
        targetObject.getWorldPosition(targetPosition);
        controlsRef.current.target.lerp(targetPosition, 0.05);
        
        const isSun = targetObject.name === "Sun";
        let radius = SUN_RADIUS;
        if ((targetObject as THREE.Mesh).isMesh) {
            const mesh = targetObject as THREE.Mesh;
            if (mesh.geometry.type === 'SphereGeometry') {
                radius = mesh.geometry.parameters.radius;
            }
        }
        const camDistance = isSun ? 50 : radius * 5;
        
        const idealOffset = new THREE.Vector3(0, camDistance/4, camDistance);
        
        // Rotate the offset by the camera's quaternion to keep it relative to camera rotation
        const currentCamPos = new THREE.Vector3().subVectors(camera.position, controlsRef.current.target);
        currentCamPos.setLength(camDistance);
        const idealPosition = new THREE.Vector3().copy(targetPosition).add(currentCamPos);

        camera.position.lerp(idealPosition, 0.05);
      }

      controls.update();
      renderer.render(scene, camera);
      animationFrameId = requestAnimationFrame(animate);
    };
    animate();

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

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('click', onClick);
      cancelAnimationFrame(animationFrameId);
      controls.dispose();
      if (mountRef.current && renderer.domElement) {
        mountRef.current.removeChild(renderer.domElement);
      }
      scene.traverse(object => {
        if(object instanceof THREE.Mesh) {
            object.geometry.dispose();
            if(Array.isArray(object.material)) {
                object.material.forEach(mat => mat.dispose());
            } else {
                object.material.dispose();
            }
        }
      })
      renderer.dispose();
    };
  }, []);

  const handleCloseCard = () => {
    setSelectedBody(null);
    if(sceneRef.current) {
        const sun = sceneRef.current.children.find(c => c.name === "Sun");
        if(sun) setTargetObject(sun);
    }
  }

  return (
    <>
      <div ref={mountRef} className="absolute top-0 left-0 w-full h-full cursor-pointer" />
      <PlanetInfoCard body={selectedBody} loading={loading} onClose={handleCloseCard} />
    </>
  );
};

export default SolarSystem;

    