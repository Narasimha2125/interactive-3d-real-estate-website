'use client';
import { Component, ReactNode, useEffect, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { ContactShadows } from '@react-three/drei';
import { TowerId } from '../data/apartments';
import Lighting, { getBackgroundColor } from './Lighting';
import CameraControls, { CameraPreset } from './CameraControls';
import ExplodedBuilding from './ExplodedBuilding';

class WebGLErrorBoundary extends Component<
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

interface BuildingProps {
  floor: number;
  tower: TowerId;
  onSelect: (floor: number, tower: TowerId) => void;
  mode: string;
  showControlsPanel?: boolean;
}

const DEFAULT_CAMERA: [number, number, number] = [12, 8.5, 15.5];
const EXPLODED_CAMERA: [number, number, number] = [14.5, 10.5, 18.5];

export default function Building({
  floor,
  tower,
  onSelect,
  mode,
  showControlsPanel = true,
}: BuildingProps) {
  const [webglReady, setWebglReady] = useState(true);
  const [contextLost, setContextLost] = useState(false);
  const [exploded, setExploded] = useState(false);
  const [cameraPreset, setCameraPreset] = useState<CameraPreset | null>(null);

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

  const bg = getBackgroundColor(mode);
  const isNight = mode === 'night';

  const triggerPreset = (position: [number, number, number], target: [number, number, number]) => {
    setCameraPreset({ position, target, key: Date.now() });
  };

  const toggleExploded = () => {
    setExploded((prev) => {
      const next = !prev;
      triggerPreset(next ? EXPLODED_CAMERA : DEFAULT_CAMERA, [0, next ? 4.4 : 2.6, 0]);
      return next;
    });
  };

  const resetView = () => {
    triggerPreset(exploded ? EXPLODED_CAMERA : DEFAULT_CAMERA, [0, exploded ? 4.4 : 2.6, 0]);
  };

  const focusTower = (t: TowerId) => {
    onSelect(floor, t);
    triggerPreset(
      [t === 'A' ? -6.5 : 6.5, exploded ? 7.5 : 5.5, 13.5],
      [t === 'A' ? -2.35 : 2.35, exploded ? 4.0 : 2.6, 0]
    );
  };

  const fallback = (
    <div
      className="building-canvas"
      role="region"
      aria-label="Architectural model fallback"
      style={{
        display: 'grid',
        placeItems: 'center',
        background: bg,
        color: isNight ? '#f3f0e9' : '#26332e',
        padding: 32,
        textAlign: 'center',
      }}
    >
      Interactive 3D rendering is unavailable on this device. You can still select towers, levels, and residences.
    </div>
  );

  if (!webglReady || contextLost) return fallback;

  return (
    <WebGLErrorBoundary fallback={fallback}>
      <div className="building-canvas">
        <Canvas
          shadows
          camera={{ position: DEFAULT_CAMERA, fov: 38 }}
          dpr={[1, 1.5]}
          onCreated={({ gl }) => {
            gl.domElement.addEventListener('webglcontextlost', (e) => {
              e.preventDefault();
              setContextLost(true);
            });
          }}
        >
          <color attach="background" args={[bg]} />
          <Lighting mode={mode} variant="building" />
          <ExplodedBuilding
            activeTower={tower}
            selectedFloor={floor}
            exploded={exploded}
            isNight={isNight}
            onSelect={onSelect}
          />
          <ContactShadows position={[0, -0.29, 0]} opacity={0.34} scale={24} blur={2.2} />
          <CameraControls preset={cameraPreset} minDistance={8} maxDistance={34} />
        </Canvas>

        <div className="drag-hint">
          TOWER {tower} · LEVEL {String(floor).padStart(2, '0')} · {exploded ? 'EXPLODED 15-FLOOR VIEW' : 'DRAG TO ORBIT'}
        </div>

        {showControlsPanel && (
          <div className="building-controls" role="toolbar" aria-label="Building 3D controls">
            <button
              type="button"
              className={exploded ? 'active' : ''}
              onClick={toggleExploded}
            >
              {exploded ? 'ASSEMBLE BUILDING' : 'EXPLODE FLOORS'}
            </button>
            <button
              type="button"
              className={tower === 'A' ? 'active' : ''}
              onClick={() => focusTower('A')}
            >
              TOWER A
            </button>
            <button
              type="button"
              className={tower === 'B' ? 'active' : ''}
              onClick={() => focusTower('B')}
            >
              TOWER B
            </button>
            <label className="floor-jump" aria-label="Select floor">
              <span>FLOOR</span>
              <select
                value={floor}
                onChange={(e) => onSelect(Number(e.target.value), tower)}
              >
                {Array.from({ length: 15 }, (_, i) => 15 - i).map((n) => (
                  <option key={n} value={n}>
                    L{String(n).padStart(2, '0')}
                  </option>
                ))}
              </select>
            </label>
            <button type="button" onClick={resetView}>
              RESET VIEW
            </button>
          </div>
        )}
      </div>
    </WebGLErrorBoundary>
  );
}
