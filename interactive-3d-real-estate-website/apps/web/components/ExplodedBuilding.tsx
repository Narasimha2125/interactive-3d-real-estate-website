'use client';
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { TowerId } from '../data/apartments';
import BuildingFloor, {
  ASSEMBLED_FLOOR_SPACING,
  EXPLODED_FLOOR_SPACING,
  PODIUM_TOP_Y,
} from './BuildingFloor';

interface ExplodedBuildingProps {
  activeTower: TowerId;
  selectedFloor: number;
  exploded: boolean;
  isNight: boolean;
  onSelect: (floor: number, tower: TowerId) => void;
}

interface TowerAssemblyProps {
  id: TowerId;
  x: number;
  activeTower: TowerId;
  selectedFloor: number;
  exploded: boolean;
  isNight: boolean;
  onSelect: (floor: number, tower: TowerId) => void;
}

function RooftopCrown({ exploded, isNight }: { exploded: boolean; isNight: boolean }) {
  const roofRef = useRef<THREE.Group>(null);
  const targetY =
    PODIUM_TOP_Y +
    15 * (exploded ? EXPLODED_FLOOR_SPACING : ASSEMBLED_FLOOR_SPACING) +
    0.05;

  useFrame((_, delta) => {
    if (!roofRef.current) return;
    roofRef.current.position.y = THREE.MathUtils.lerp(
      roofRef.current.position.y,
      targetY,
      Math.min(1, delta * 7)
    );
  });

  return (
    <group ref={roofRef} position={[0, targetY, 0]}>
      {/* Main roof cornice */}
      <mesh castShadow receiveShadow position={[0, 0.12, 0]}>
        <boxGeometry args={[3.42, 0.2, 2.86]} />
        <meshStandardMaterial color="#cbb999" roughness={0.48} metalness={0.12} />
      </mesh>
      {/* Sky lounge pavilion */}
      <mesh castShadow position={[0, 0.34, -0.15]}>
        <boxGeometry args={[2.35, 0.24, 1.85]} />
        <meshPhysicalMaterial
          color={isNight ? '#445854' : '#314b49'}
          emissive={isNight ? '#cfa366' : '#000000'}
          emissiveIntensity={isNight ? 0.22 : 0}
          metalness={0.45}
          roughness={0.14}
        />
      </mesh>
      {/* Pergola canopy beams */}
      {[-0.9, -0.45, 0, 0.45, 0.9].map((px, i) => (
        <mesh key={i} position={[px, 0.49, 0.15]} castShadow>
          <boxGeometry args={[0.06, 0.05, 2.25]} />
          <meshStandardMaterial color="#b89b6c" metalness={0.65} roughness={0.32} />
        </mesh>
      ))}
      {/* Rooftop garden planters */}
      <mesh position={[-1.25, 0.27, 0.85]}>
        <boxGeometry args={[0.55, 0.1, 0.55]} />
        <meshStandardMaterial color="#587059" roughness={0.9} />
      </mesh>
      <mesh position={[1.25, 0.27, 0.85]}>
        <boxGeometry args={[0.55, 0.1, 0.55]} />
        <meshStandardMaterial color="#587059" roughness={0.9} />
      </mesh>
    </group>
  );
}

function TowerAssembly({
  id,
  x,
  activeTower,
  selectedFloor,
  exploded,
  isNight,
  onSelect,
}: TowerAssemblyProps) {
  const floors = useMemo(() => Array.from({ length: 15 }, (_, i) => i + 1), []);

  return (
    <group position={[x, 0, 0]}>
      {/* Double-height entrance & reception podium */}
      <mesh position={[0, 0.44, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.65, 0.88, 3.1]} />
        <meshStandardMaterial color="#bfb199" roughness={0.68} />
      </mesh>
      {/* Reception lobby glazing */}
      <mesh position={[0, 0.42, 1.56]}>
        <boxGeometry args={[2.8, 0.72, 0.05]} />
        <meshPhysicalMaterial
          color={isNight ? '#e8c488' : '#4a6864'}
          emissive={isNight ? '#d8a65a' : '#000000'}
          emissiveIntensity={isNight ? 0.5 : 0}
          metalness={0.35}
          roughness={0.12}
        />
      </mesh>
      {/* Arrival canopy */}
      <mesh position={[0, 0.68, 1.88]} castShadow>
        <boxGeometry args={[2.2, 0.07, 0.68]} />
        <meshStandardMaterial color="#b89b6c" metalness={0.6} roughness={0.32} />
      </mesh>

      {/* 15 individual animated floors */}
      {floors.map((floorNumber) => (
        <BuildingFloor
          key={floorNumber}
          towerId={id}
          floorNumber={floorNumber}
          selected={activeTower === id && selectedFloor === floorNumber}
          exploded={exploded}
          isNight={isNight}
          onSelect={onSelect}
        />
      ))}

      {/* Rooftop crown */}
      <RooftopCrown exploded={exploded} isNight={isNight} />
    </group>
  );
}

function LandscapeTree({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.24, 0]} castShadow>
        <cylinderGeometry args={[0.05, 0.08, 0.48, 8]} />
        <meshStandardMaterial color="#6e5a44" roughness={0.95} />
      </mesh>
      <mesh position={[0, 0.56, 0]} castShadow>
        <sphereGeometry args={[0.28, 14, 12]} />
        <meshStandardMaterial color="#59705b" roughness={0.88} />
      </mesh>
      <mesh position={[0.14, 0.48, 0.08]} castShadow>
        <sphereGeometry args={[0.19, 12, 10]} />
        <meshStandardMaterial color="#6c846b" roughness={0.88} />
      </mesh>
      <mesh position={[-0.12, 0.5, -0.06]} castShadow>
        <sphereGeometry args={[0.2, 12, 10]} />
        <meshStandardMaterial color="#4e6450" roughness={0.9} />
      </mesh>
    </group>
  );
}

export default function ExplodedBuilding({
  activeTower,
  selectedFloor,
  exploded,
  isNight,
  onSelect,
}: ExplodedBuildingProps) {
  const treePositions: Array<{ pos: [number, number, number]; scale: number }> = [
    { pos: [-4.6, 0.12, 2.2], scale: 1.05 },
    { pos: [-4.8, 0.12, -1.6], scale: 0.9 },
    { pos: [4.6, 0.12, 2.2], scale: 1.0 },
    { pos: [4.8, 0.12, -1.6], scale: 1.1 },
    { pos: [-0.8, 0.12, 3.8], scale: 0.85 },
    { pos: [0.8, 0.12, 3.8], scale: 0.85 },
    { pos: [-3.2, 0.12, 4.1], scale: 0.95 },
    { pos: [3.2, 0.12, 4.1], scale: 0.95 },
    { pos: [-4.2, 0.12, -3.5], scale: 1.15 },
    { pos: [4.2, 0.12, -3.5], scale: 1.05 },
  ];

  return (
    <group position={[0, -0.3, 0]}>
      {/* Twin residential towers */}
      <TowerAssembly
        id="A"
        x={-2.35}
        activeTower={activeTower}
        selectedFloor={selectedFloor}
        exploded={exploded}
        isNight={isNight}
        onSelect={onSelect}
      />
      <TowerAssembly
        id="B"
        x={2.35}
        activeTower={activeTower}
        selectedFloor={selectedFloor}
        exploded={exploded}
        isNight={isNight}
        onSelect={onSelect}
      />

      {/* Central skybridge / reception link */}
      <mesh position={[0, 0.34, -0.1]} castShadow receiveShadow>
        <boxGeometry args={[1.4, 0.62, 1.9]} />
        <meshStandardMaterial color="#c9bba4" roughness={0.62} />
      </mesh>
      <mesh position={[0, 0.36, 0.86]}>
        <boxGeometry args={[1.1, 0.5, 0.04]} />
        <meshPhysicalMaterial
          color={isNight ? '#e8c488' : '#43605d'}
          emissive={isNight ? '#d8a65a' : '#000000'}
          emissiveIntensity={isNight ? 0.45 : 0}
          roughness={0.12}
        />
      </mesh>

      {/* Landscaped travertine podium */}
      <mesh position={[0, 0.06, 0.2]} receiveShadow castShadow>
        <boxGeometry args={[11.2, 0.14, 8.8]} />
        <meshStandardMaterial color="#d8d1c3" roughness={0.78} />
      </mesh>
      {/* Stone arrival walkway */}
      <mesh position={[0, 0.135, 2.7]} receiveShadow>
        <boxGeometry args={[2.2, 0.02, 3.6]} />
        <meshStandardMaterial color="#ebe5d8" roughness={0.7} />
      </mesh>
      {/* Reflecting water pool */}
      <mesh position={[0, 0.138, 2.55]} receiveShadow>
        <boxGeometry args={[1.35, 0.018, 2.2]} />
        <meshPhysicalMaterial
          color="#4f7474"
          metalness={0.25}
          roughness={0.08}
          clearcoat={0.9}
          reflectivity={0.95}
        />
      </mesh>

      {/* Lawn & ground plane */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} receiveShadow>
        <planeGeometry args={[28, 22]} />
        <meshStandardMaterial color="#67776a" roughness={0.95} />
      </mesh>

      {/* Landscaped perimeter trees */}
      {treePositions.map((t, idx) => (
        <LandscapeTree key={idx} position={t.pos} scale={t.scale} />
      ))}
    </group>
  );
}
