'use client';

interface BuildingFacadeProps {
  floorNumber: number;
  selected: boolean;
  hovered: boolean;
  isNight: boolean;
}

const FRONT_MULLIONS = [-1.32, -0.66, 0, 0.66, 1.32];
const SIDE_MULLIONS = [-1.05, -0.35, 0.35, 1.05];
const CORNER_COLUMNS: Array<[number, number]> = [
  [-1.54, -1.26],
  [1.54, -1.26],
  [-1.54, 1.26],
  [1.54, 1.26],
];

export default function BuildingFacade({
  floorNumber,
  selected,
  hovered,
  isNight,
}: BuildingFacadeProps) {
  const isPenthouse = floorNumber === 15;
  const isSky = floorNumber >= 12;
  const glassHeight = isPenthouse ? 0.35 : 0.28;
  const glassY = glassHeight / 2 + 0.04;

  const glassColor = selected
    ? '#879d94'
    : isNight
      ? '#495a56'
      : isSky
        ? '#3e5e5c'
        : '#355351';

  const windowGlow = selected ? '#d9a453' : isNight ? '#cfa366' : '#000000';
  const windowGlowIntensity = selected ? 0.38 : isNight ? (floorNumber % 3 === 0 ? 0.12 : 0.24) : 0;
  const trimColor = selected ? '#d8b474' : hovered ? '#cbb692' : '#baa888';

  return (
    <group>
      {/* Reflective curtain-wall glazing (4 sides) */}
      <mesh position={[0, glassY, 0]}>
        <boxGeometry args={[3.04, glassHeight, 2.48]} />
        <meshPhysicalMaterial
          color={glassColor}
          emissive={windowGlow}
          emissiveIntensity={windowGlowIntensity}
          metalness={0.42}
          roughness={0.1}
          clearcoat={0.85}
          clearcoatRoughness={0.1}
          reflectivity={0.92}
        />
      </mesh>

      {/* Corner travertine structural columns */}
      {CORNER_COLUMNS.map(([cx, cz], idx) => (
        <mesh key={`col-${idx}`} position={[cx, glassY, cz]} castShadow receiveShadow>
          <boxGeometry args={[0.14, glassHeight + 0.04, 0.14]} />
          <meshStandardMaterial color="#d2c7b3" roughness={0.62} metalness={0.08} />
        </mesh>
      ))}

      {/* Front & rear vertical champagne mullions */}
      {FRONT_MULLIONS.map((mx, idx) => (
        <group key={`fm-${idx}`}>
          <mesh position={[mx, glassY, 1.255]}>
            <boxGeometry args={[0.032, glassHeight, 0.03]} />
            <meshStandardMaterial color={trimColor} metalness={0.65} roughness={0.3} />
          </mesh>
          <mesh position={[mx, glassY, -1.255]}>
            <boxGeometry args={[0.032, glassHeight, 0.03]} />
            <meshStandardMaterial color={trimColor} metalness={0.65} roughness={0.3} />
          </mesh>
        </group>
      ))}

      {/* Side vertical mullions */}
      {SIDE_MULLIONS.map((mz, idx) => (
        <group key={`sm-${idx}`}>
          <mesh position={[-1.535, glassY, mz]}>
            <boxGeometry args={[0.03, glassHeight, 0.032]} />
            <meshStandardMaterial color={trimColor} metalness={0.65} roughness={0.3} />
          </mesh>
          <mesh position={[1.535, glassY, mz]}>
            <boxGeometry args={[0.03, glassHeight, 0.032]} />
            <meshStandardMaterial color={trimColor} metalness={0.65} roughness={0.3} />
          </mesh>
        </group>
      ))}

      {/* Front private balcony slab + glass balustrade + top handrail */}
      <mesh position={[0, -0.005, 1.54]} castShadow receiveShadow>
        <boxGeometry args={[2.76, 0.07, 0.56]} />
        <meshStandardMaterial color="#dfd4c0" roughness={0.55} />
      </mesh>
      <mesh position={[0, 0.12, 1.80]}>
        <boxGeometry args={[2.72, 0.19, 0.028]} />
        <meshPhysicalMaterial
          color="#bfd6cf"
          transparent
          opacity={0.44}
          metalness={0.25}
          roughness={0.08}
          clearcoat={0.7}
        />
      </mesh>
      <mesh position={[0, 0.22, 1.80]}>
        <boxGeometry args={[2.76, 0.022, 0.042]} />
        <meshStandardMaterial color="#b99c6b" metalness={0.72} roughness={0.28} />
      </mesh>
      {[-1.34, -0.45, 0.45, 1.34].map((bx, idx) => (
        <mesh key={`bal-${idx}`} position={[bx, 0.11, 1.80]}>
          <boxGeometry args={[0.024, 0.21, 0.04]} />
          <meshStandardMaterial color="#8f7e61" metalness={0.7} roughness={0.32} />
        </mesh>
      ))}

      {/* Side wrap balcony accent for corner & penthouse levels */}
      {(isSky || floorNumber % 2 === 0) && (
        <group position={[1.72, 0, 0]}>
          <mesh position={[0, -0.005, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.38, 0.065, 1.6]} />
            <meshStandardMaterial color="#dfd4c0" roughness={0.55} />
          </mesh>
          <mesh position={[0.175, 0.11, 0]}>
            <boxGeometry args={[0.025, 0.18, 1.56]} />
            <meshPhysicalMaterial color="#bfd6cf" transparent opacity={0.44} roughness={0.1} />
          </mesh>
          <mesh position={[0.175, 0.205, 0]}>
            <boxGeometry args={[0.038, 0.02, 1.6]} />
            <meshStandardMaterial color="#b99c6b" metalness={0.72} roughness={0.28} />
          </mesh>
        </group>
      )}
    </group>
  );
}
