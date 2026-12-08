'use client';
import { Component, ReactNode, useEffect, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { ContactShadows } from '@react-three/drei';
import { ApartmentLayoutSpec, ApartmentRoom, FloorFinish } from './ApartmentRooms';
import RoomFurniture from './RoomFurniture';
import Lighting from './Lighting';
import CameraControls, { CameraPreset } from './CameraControls';

class ApartmentWebGLBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}

const FINISH_COLORS: Record<FloorFinish, string> = {
  oak: '#d6c4a8',
  marble: '#ebe5da',
  stone: '#cfd5cf',
  deck: '#b89e7c',
};

interface Apartment3DProps {
  layout: ApartmentLayoutSpec;
  selectedRoomId: string;
  onSelectRoom: (room: ApartmentRoom) => void;
  fullWalls: boolean;
  cameraPreset: CameraPreset | null;
}

function ApartmentScene({
  layout,
  selectedRoomId,
  onSelectRoom,
  fullWalls,
}: Omit<Apartment3DProps, 'cameraPreset'>) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [footW, footD] = layout.footprint;
  const wallHeight = fullWalls ? 1.85 : 1.05;

  return (
    <group>
      {/* Structural concrete/travertine base plinth */}
      <mesh position={[0, -0.06, 0]} receiveShadow castShadow>
        <boxGeometry args={[footW, 0.14, footD]} />
        <meshStandardMaterial color="#b7aa94" roughness={0.78} />
      </mesh>

      {/* Interactive rooms with floor surfaces & furniture */}
      {layout.rooms.map((room) => {
        const isSelected = selectedRoomId === room.id;
        const isHovered = hoveredId === room.id;
        const baseColor = FINISH_COLORS[room.finish];
        const displayColor = isSelected ? '#e7c68e' : isHovered ? '#dfd0b4' : baseColor;

        return (
          <group key={room.id}>
            <mesh
              position={[room.x, 0.02, room.z]}
              receiveShadow
              onClick={(e) => {
                e.stopPropagation();
                onSelectRoom(room);
              }}
              onPointerOver={(e) => {
                e.stopPropagation();
                setHoveredId(room.id);
                document.body.style.cursor = 'pointer';
              }}
              onPointerOut={() => {
                setHoveredId(null);
                document.body.style.cursor = 'auto';
              }}
            >
              <boxGeometry args={[room.w, 0.06, room.d]} />
              <meshStandardMaterial
                color={displayColor}
                roughness={room.finish === 'marble' ? 0.25 : 0.72}
                metalness={room.finish === 'marble' ? 0.08 : 0.02}
              />
            </mesh>

            <RoomFurniture room={room} />

            {isSelected && (
              <mesh position={[room.x, 0.065, room.z]}>
                <boxGeometry args={[room.w + 0.04, 0.02, room.d + 0.04]} />
                <meshBasicMaterial color="#b88b4b" wireframe />
              </mesh>
            )}
          </group>
        );
      })}

      {/* Cutaway exterior & interior partition walls */}
      {layout.walls.map((w, idx) => (
        <mesh
          key={`wall-${idx}`}
          position={[w.x, wallHeight / 2 + 0.02, w.z]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[w.w, wallHeight, w.d]} />
          <meshStandardMaterial
            color={w.isExterior ? '#f0ebe1' : '#e5dfd2'}
            roughness={0.78}
            transparent
            opacity={fullWalls ? 0.94 : 0.82}
          />
        </mesh>
      ))}

      <ContactShadows position={[0, -0.12, 0]} opacity={0.28} scale={16} blur={2.2} />
    </group>
  );
}

export default function Apartment3D({
  layout,
  selectedRoomId,
  onSelectRoom,
  fullWalls,
  cameraPreset,
}: Apartment3DProps) {
  const [webglReady, setWebglReady] = useState(true);
  const [contextLost, setContextLost] = useState(false);

  useEffect(() => {
    try {
      const c = document.createElement('canvas');
      if (!(c.getContext('webgl2') || c.getContext('webgl'))) {
        setWebglReady(false);
      }
    } catch {
      setWebglReady(false);
    }
  }, []);

  const fallback = (
    <div
      style={{
        height: '100%',
        display: 'grid',
        placeItems: 'center',
        background: '#d9ded7',
        color: '#26332e',
        padding: 24,
        textAlign: 'center',
      }}
    >
      Interactive 3D apartment rendering is unavailable on this device. Use the room buttons below to inspect room details.
    </div>
  );

  if (!webglReady || contextLost) return fallback;

  return (
    <ApartmentWebGLBoundary fallback={fallback}>
      <Canvas
        shadows
        camera={{ position: [8.2, 8.8, 9.8], fov: 38 }}
        dpr={[1, 1.5]}
        onCreated={({ gl }) => {
          gl.domElement.addEventListener('webglcontextlost', (e) => {
            e.preventDefault();
            setContextLost(true);
          });
        }}
      >
        <color attach="background" args={['#d9ded7']} />
        <Lighting mode="day" variant="apartment" />
        <ApartmentScene
          layout={layout}
          selectedRoomId={selectedRoomId}
          onSelectRoom={onSelectRoom}
          fullWalls={fullWalls}
        />
        <CameraControls
          preset={cameraPreset}
          minDistance={5.5}
          maxDistance={22}
          maxPolarAngle={Math.PI / 2.04}
          enablePan
        />
      </Canvas>
    </ApartmentWebGLBoundary>
  );
}
