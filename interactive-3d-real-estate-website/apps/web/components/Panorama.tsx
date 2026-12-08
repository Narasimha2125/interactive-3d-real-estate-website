'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

export type RoomName = 'Living + kitchen' | 'Bedroom';

interface PanoramaAssetConfig {
  label: string;
  src: string;
  fallbackColor: string;
  description: string;
}

/**
 * 360° Interior Panorama Asset Configuration
 *
 * Requirements for production assets placed under `apps/web/public/panoramas/`:
 * - Format: Equirectangular projection JPEG or WebP (`.jpg` / `.webp`)
 * - Aspect ratio: Strictly 2:1 (e.g., 4096×2048 for desktop, 2048×1024 minimum)
 * - Licensing: Must be original project renders/photography or properly licensed assets
 */
export const ROOM_PANORAMAS: Record<string, PanoramaAssetConfig> = {
  'Living + kitchen': {
    label: 'Luxury Living Room & Open-Plan Kitchen',
    src: '/panoramas/living-kitchen.jpg',
    fallbackColor: '#b9aa91',
    description: 'Locally generated 2:1 panoramic concept illustration; replace with licensed project photography for production',
  },
  Bedroom: {
    label: 'Luxury Primary Bedroom',
    src: '/panoramas/primary-bedroom.jpg',
    fallbackColor: '#8c9389',
    description: 'Locally generated 2:1 panoramic concept illustration; replace with licensed project photography for production',
  },
};

const DEFAULT_FOV = 75;
const MIN_FOV = 40;
const MAX_FOV = 95;

export default function Panorama({ room }: { room: string }) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'missing'>('loading');
  const [fov, setFov] = useState(DEFAULT_FOV);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const asset = ROOM_PANORAMAS[room] ?? ROOM_PANORAMAS['Living + kitchen'];

  const applyFov = useCallback((nextFov: number) => {
    const clamped = Math.max(MIN_FOV, Math.min(MAX_FOV, nextFov));
    setFov(clamped);
    if (cameraRef.current) {
      cameraRef.current.fov = clamped;
      cameraRef.current.updateProjectionMatrix();
    }
  }, []);

  const resetView = useCallback(() => {
    applyFov(DEFAULT_FOV);
    if (cameraRef.current && controlsRef.current) {
      cameraRef.current.position.set(0, 0, 0.01);
      controlsRef.current.target.set(0, 0, 0);
      controlsRef.current.update();
    }
  }, [applyFov]);

  const toggleFullscreen = useCallback(async () => {
    const target = wrapperRef.current;
    if (!target) return;
    try {
      if (!document.fullscreenElement) {
        await target.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Ignore if fullscreen is blocked by browser policy
    }
  }, []);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  useEffect(() => {
    const el = host.current;
    if (!el) return;

    let disposed = false;
    let frame = 0;
    let loadedTexture: THREE.Texture | null = null;

    setStatus('loading');
    setFov(DEFAULT_FOV);

    const initialWidth = Math.max(el.clientWidth, 1);
    const initialHeight = Math.max(el.clientHeight, 1);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(DEFAULT_FOV, initialWidth / initialHeight, 0.1, 1000);
    camera.position.set(0, 0, 0.01);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.setSize(initialWidth, initialHeight);
    el.appendChild(renderer.domElement);

    const geometry = new THREE.SphereGeometry(500, 48, 32);
    geometry.scale(-1, 1, 1);

    const material = new THREE.MeshBasicMaterial({
      color: new THREE.Color(asset.fallbackColor),
    });
    const sphere = new THREE.Mesh(geometry, material);
    scene.add(sphere);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableZoom = false;
    controls.enablePan = false;
    controls.rotateSpeed = -0.22;
    controls.enableDamping = true;
    controlsRef.current = controls;

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      const next = Math.max(MIN_FOV, Math.min(MAX_FOV, camera.fov + e.deltaY * 0.04));
      camera.fov = next;
      camera.updateProjectionMatrix();
      setFov(Math.round(next));
    };
    renderer.domElement.addEventListener('wheel', handleWheel, { passive: false });

    const loader = new THREE.TextureLoader();
    loader.load(
      asset.src,
      (texture) => {
        if (disposed) {
          texture.dispose();
          return;
        }
        texture.colorSpace = THREE.SRGBColorSpace;
        loadedTexture = texture;
        material.map = texture;
        material.color.set('#ffffff');
        material.needsUpdate = true;
        setStatus('ready');
      },
      undefined,
      () => {
        if (disposed) return;
        setStatus('missing');
      }
    );

    const renderLoop = () => {
      if (disposed) return;
      frame = requestAnimationFrame(renderLoop);
      controls.update();
      renderer.render(scene, camera);
    };
    renderLoop();

    const updateSize = () => {
      if (disposed) return;
      const width = el.clientWidth;
      const height = el.clientHeight;
      if (width <= 0 || height <= 0) return;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };

    const resizeObserver = new ResizeObserver(updateSize);
    resizeObserver.observe(el);

    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('wheel', handleWheel);
      controls.dispose();
      cameraRef.current = null;
      controlsRef.current = null;
      if (loadedTexture) {
        loadedTexture.dispose();
        loadedTexture = null;
      }
      if (material.map) {
        material.map.dispose();
        material.map = null;
      }
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      if (renderer.domElement.parentElement === el) {
        el.removeChild(renderer.domElement);
      }
    };
  }, [asset.fallbackColor, asset.src]);

  return (
    <div className={`pano ${isFullscreen ? 'pano-fullscreen' : ''}`} ref={wrapperRef}>
      <div ref={host} style={{ width: '100%', height: '100%' }} />

      {status === 'loading' && (
        <div
          role="status"
          style={{
            position: 'absolute',
            inset: 0,
            zIndex: 2,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#fff',
            fontSize: 11,
            letterSpacing: '.16em',
            background: 'rgba(38, 51, 46, 0.25)',
            pointerEvents: 'none',
          }}
        >
          LOADING {asset.label.toUpperCase()}…
        </div>
      )}

      {status === 'missing' && (
        <div
          role="status"
          style={{
            position: 'absolute',
            inset: 0,
            zIndex: 2,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            textAlign: 'center',
            padding: 24,
            color: '#f3f0e9',
            background: 'rgba(38, 51, 46, 0.55)',
            pointerEvents: 'none',
          }}
        >
          <span className="eyebrow" style={{ color: '#e5dccb', marginBottom: 10 }}>
            360° PANORAMA PLACEHOLDER · {room.toUpperCase()}
          </span>
          <strong style={{ fontFamily: "'Playfair Display', serif", fontSize: 24, fontWeight: 400, marginBottom: 10 }}>
            {asset.label}
          </strong>
          <p style={{ maxWidth: 460, margin: 0, fontSize: 12, lineHeight: 1.7, color: '#e8e3d9' }}>
            The local panorama asset could not be loaded ({asset.src}). Check that the file exists and is served from the public directory.
          </p>
        </div>
      )}

      <div className="pano-controls" role="toolbar" aria-label="360 panorama controls">
        <button type="button" onClick={() => applyFov(fov - 10)} aria-label="Zoom in">
          ZOOM +
        </button>
        <button type="button" onClick={() => applyFov(fov + 10)} aria-label="Zoom out">
          ZOOM −
        </button>
        <button type="button" onClick={resetView}>
          RESET
        </button>
        <button type="button" onClick={toggleFullscreen}>
          {isFullscreen ? 'EXIT FULLSCREEN' : 'FULLSCREEN'}
        </button>
      </div>

      <span className="pano-tip">DRAG TO LOOK AROUND · SCROLL OR USE CONTROLS TO ZOOM · 360°</span>
    </div>
  );
}
