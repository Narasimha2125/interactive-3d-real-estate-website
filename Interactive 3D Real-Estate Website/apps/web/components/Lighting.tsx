'use client';
import { Environment, Lightformer } from '@react-three/drei';

export type LightingMode = 'day' | 'sunset' | 'night';

interface LightingProps {
  mode: string;
  variant?: 'building' | 'apartment';
}

export function getBackgroundColor(mode: string): string {
  if (mode === 'night') return '#141f1d';
  if (mode === 'sunset') return '#756354';
  return '#d9ded7';
}

export default function Lighting({ mode, variant = 'building' }: LightingProps) {
  const isNight = mode === 'night';
  const isSunset = mode === 'sunset';

  const sunPosition: [number, number, number] = isNight
    ? [-9, 14, -6]
    : isSunset
      ? [14, 5.5, 10]
      : [11, 16, 9];

  const sunColor = isNight ? '#8ba8c4' : isSunset ? '#ffbe82' : '#fffaf0';
  const sunIntensity =
    variant === 'apartment'
      ? 1.9
      : isNight
        ? 0.95
        : isSunset
          ? 2.1
          : 2.35;

  return (
    <>
      <ambientLight intensity={variant === 'apartment' ? 0.72 : isNight ? 0.42 : isSunset ? 0.65 : 0.85} />
      <hemisphereLight
        args={[
          isNight ? '#3d5466' : isSunset ? '#f5c79e' : '#eef3ee',
          isNight ? '#1b2420' : '#6b756a',
          variant === 'apartment' ? 0.65 : isNight ? 0.45 : 0.7,
        ]}
      />
      <directionalLight
        position={sunPosition}
        color={sunColor}
        intensity={sunIntensity}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0004}
        shadow-camera-near={1}
        shadow-camera-far={45}
        shadow-camera-left={-12}
        shadow-camera-right={12}
        shadow-camera-top={16}
        shadow-camera-bottom={-8}
      />
      <directionalLight
        position={[-10, 6, -8]}
        color={isNight ? '#44636e' : '#dfe7e2'}
        intensity={variant === 'apartment' ? 0.55 : isNight ? 0.35 : 0.45}
      />
      {variant === 'building' && isNight && (
        <>
          <pointLight position={[-2.05, 1.3, 1.8]} color="#ffcf87" intensity={2.6} distance={8} />
          <pointLight position={[2.05, 1.3, 1.8]} color="#ffcf87" intensity={2.6} distance={8} />
          <pointLight position={[0, 1.1, 3.2]} color="#ffd89c" intensity={2.0} distance={9} />
        </>
      )}
      <Environment resolution={256} frames={1}>
        <Lightformer
          form="rect"
          intensity={isNight ? 0.7 : isSunset ? 2.0 : 2.4}
          color={isNight ? '#58748a' : isSunset ? '#ffd0a1' : '#ffffff'}
          position={[0, 8, -8]}
          scale={[18, 8, 1]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={isNight ? 0.5 : 1.4}
          color={isSunset ? '#e59b6d' : '#dfe8e4'}
          position={[10, 4, 6]}
          scale={[10, 6, 1]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="ring"
          intensity={isNight ? 0.4 : 1.1}
          color="#f7efe2"
          position={[-8, 6, 6]}
          scale={6}
          target={[0, 0, 0]}
        />
      </Environment>
    </>
  );
}
