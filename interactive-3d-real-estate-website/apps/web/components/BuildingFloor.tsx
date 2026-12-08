'use client';
import { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { TowerId } from '../data/apartments';
import BuildingFacade from './BuildingFacade';

interface BuildingFloorProps {
  towerId: TowerId;
  floorNumber: number;
  selected: boolean;
  exploded: boolean;
  isNight: boolean;
  onSelect: (floor: number, tower: TowerId) => void;
}

export const ASSEMBLED_FLOOR_SPACING = 0.36;
export const EXPLODED_FLOOR_SPACING = 0.62;
export const PODIUM_TOP_Y = 0.92;

export default function BuildingFloor({
  towerId,
  floorNumber,
  selected,
  exploded,
  isNight,
  onSelect,
}: BuildingFloorProps) {
  const groupRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);

  const targetY =
    PODIUM_TOP_Y +
    (floorNumber - 1) * (exploded ? EXPLODED_FLOOR_SPACING : ASSEMBLED_FLOOR_SPACING);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    groupRef.current.position.y = THREE.MathUtils.lerp(
      groupRef.current.position.y,
      targetY,
      Math.min(1, delta * 7)
    );
  });

  const slabColor = selected ? '#e5be79' : hovered ? '#dad0bd' : '#cfc9bc';
  const showLabel = (exploded && floorNumber % 2 === 1) || selected || hovered;

  return (
    <group ref={groupRef} position={[0, targetY, 0]}>
      {/* Main structural floor slab */}
      <mesh
        castShadow
        receiveShadow
        onClick={(e) => {
          e.stopPropagation();
          onSelect(floorNumber, towerId);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHovered(false);
          document.body.style.cursor = 'auto';
        }}
      >
        <boxGeometry args={[3.22, 0.08, 2.66]} />
        <meshStandardMaterial
          color={slabColor}
          emissive={selected ? '#c78c3a' : hovered ? '#9e7f4f' : '#000000'}
          emissiveIntensity={selected ? 0.45 : hovered ? 0.18 : 0}
          metalness={0.14}
          roughness={0.44}
        />
      </mesh>

      {/* Architectural facade, glazing, columns & balconies */}
      <BuildingFacade
        floorNumber={floorNumber}
        selected={selected}
        hovered={hovered}
        isNight={isNight}
      />

      {/* Selected floor perimeter highlight */}
      {selected && (
        <mesh position={[0, 0.33, 0]}>
          <boxGeometry args={[3.28, 0.025, 2.72]} />
          <meshBasicMaterial color="#e8b861" />
        </mesh>
      )}

      {/* Floor number indicator when exploded, selected, or hovered */}
      {showLabel && (
        <Html
          position={[towerId === 'A' ? -2.05 : 2.05, 0.16, 0]}
          center
          distanceFactor={14}
          style={{ pointerEvents: 'none' }}
        >
          <div
            style={{
              padding: '3px 7px',
              borderRadius: 999,
              fontSize: 9,
              fontWeight: 500,
              letterSpacing: '0.12em',
              whiteSpace: 'nowrap',
              background: selected ? '#b89b6c' : 'rgba(38, 51, 46, 0.86)',
              color: '#f8f5ef',
              border: selected ? '1px solid #f2dfb9' : '1px solid rgba(255,255,255,0.2)',
              boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
            }}
          >
            {towerId}-{String(floorNumber).padStart(2, '0')}
          </div>
        </Html>
      )}
    </group>
  );
}
