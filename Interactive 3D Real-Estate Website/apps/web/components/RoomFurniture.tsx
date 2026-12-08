'use client';
import { ApartmentRoom } from './ApartmentRooms';

function PottedPlant({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.12, 0]} castShadow>
        <cylinderGeometry args={[0.11, 0.08, 0.24, 14]} />
        <meshStandardMaterial color="#d8d1c4" roughness={0.75} />
      </mesh>
      <mesh position={[0, 0.34, 0]} castShadow>
        <sphereGeometry args={[0.16, 12, 10]} />
        <meshStandardMaterial color="#587059" roughness={0.85} />
      </mesh>
      <mesh position={[0.07, 0.42, 0.04]} castShadow>
        <sphereGeometry args={[0.11, 10, 8]} />
        <meshStandardMaterial color="#6e886d" roughness={0.85} />
      </mesh>
    </group>
  );
}

function LivingDiningFurniture({ room }: { room: ApartmentRoom }) {
  const sofaW = Math.min(2.1, room.w * 0.48);
  return (
    <group position={[room.x, 0.05, room.z]}>
      {/* Woven area rug */}
      <mesh position={[-0.65, 0.008, 0.15]} receiveShadow>
        <boxGeometry args={[sofaW + 0.55, 0.015, 1.85]} />
        <meshStandardMaterial color="#e5ded0" roughness={0.95} />
      </mesh>

      {/* Main 3-seater linen sofa */}
      <group position={[-0.65, 0, -0.45]}>
        <mesh position={[0, 0.16, 0]} castShadow>
          <boxGeometry args={[sofaW, 0.22, 0.78]} />
          <meshStandardMaterial color="#dcd3c3" roughness={0.85} />
        </mesh>
        {/* Sofa backrest */}
        <mesh position={[0, 0.36, -0.30]} castShadow>
          <boxGeometry args={[sofaW, 0.34, 0.18]} />
          <meshStandardMaterial color="#cfc4b2" roughness={0.85} />
        </mesh>
        {/* Armrests */}
        <mesh position={[-sofaW / 2 + 0.08, 0.28, 0]} castShadow>
          <boxGeometry args={[0.16, 0.28, 0.78]} />
          <meshStandardMaterial color="#cfc4b2" roughness={0.85} />
        </mesh>
        <mesh position={[sofaW / 2 - 0.08, 0.28, 0]} castShadow>
          <boxGeometry args={[0.16, 0.28, 0.78]} />
          <meshStandardMaterial color="#cfc4b2" roughness={0.85} />
        </mesh>
        {/* Accent cushions */}
        <mesh position={[-0.52, 0.32, -0.14]} rotation={[0.2, 0.2, 0]} castShadow>
          <boxGeometry args={[0.26, 0.22, 0.1]} />
          <meshStandardMaterial color="#3b5249" roughness={0.8} />
        </mesh>
        <mesh position={[0.52, 0.32, -0.14]} rotation={[0.2, -0.2, 0]} castShadow>
          <boxGeometry args={[0.26, 0.22, 0.1]} />
          <meshStandardMaterial color="#b89b6c" roughness={0.75} />
        </mesh>
      </group>

      {/* Travertine coffee table */}
      <group position={[-0.65, 0, 0.35]}>
        <mesh position={[0, 0.18, 0]} castShadow>
          <boxGeometry args={[0.92, 0.05, 0.54]} />
          <meshStandardMaterial color="#ebe4d8" roughness={0.35} />
        </mesh>
        <mesh position={[-0.32, 0.09, 0]} castShadow>
          <cylinderGeometry args={[0.05, 0.05, 0.18, 12]} />
          <meshStandardMaterial color="#8f7254" roughness={0.6} />
        </mesh>
        <mesh position={[0.32, 0.09, 0]} castShadow>
          <cylinderGeometry args={[0.05, 0.05, 0.18, 12]} />
          <meshStandardMaterial color="#8f7254" roughness={0.6} />
        </mesh>
      </group>

      {/* Accent lounge armchair */}
      <group position={[0.62, 0, 0.18]} rotation={[0, -0.55, 0]}>
        <mesh position={[0, 0.16, 0]} castShadow>
          <boxGeometry args={[0.58, 0.18, 0.56]} />
          <meshStandardMaterial color="#8c7358" roughness={0.75} />
        </mesh>
        <mesh position={[0, 0.34, -0.22]} castShadow>
          <boxGeometry args={[0.58, 0.28, 0.14]} />
          <meshStandardMaterial color="#8c7358" roughness={0.75} />
        </mesh>
      </group>

      {/* Media console */}
      <mesh position={[-0.65, 0.18, 1.18]} castShadow>
        <boxGeometry args={[1.65, 0.32, 0.34]} />
        <meshStandardMaterial color="#6e5742" roughness={0.58} />
      </mesh>
      <mesh position={[-0.65, 0.56, 1.24]} castShadow>
        <boxGeometry args={[1.1, 0.52, 0.04]} />
        <meshStandardMaterial color="#1f2523" roughness={0.22} metalness={0.4} />
      </mesh>

      {/* Dining table & 4 chairs */}
      <group position={[1.22, 0, -0.25]}>
        <mesh position={[0, 0.38, 0]} castShadow>
          <boxGeometry args={[1.25, 0.05, 0.82]} />
          <meshStandardMaterial color="#7d6147" roughness={0.48} />
        </mesh>
        {[
          [-0.5, -0.3],
          [0.5, -0.3],
          [-0.5, 0.3],
          [0.5, 0.3],
        ].map(([lx, lz], i) => (
          <mesh key={i} position={[lx, 0.19, lz]} castShadow>
            <boxGeometry args={[0.05, 0.36, 0.05]} />
            <meshStandardMaterial color="#2f3c37" roughness={0.5} />
          </mesh>
        ))}
        {/* 4 Dining chairs */}
        {[
          { pos: [-0.32, 0, -0.54] as [number, number, number], rot: 0 },
          { pos: [0.32, 0, -0.54] as [number, number, number], rot: 0 },
          { pos: [-0.32, 0, 0.54] as [number, number, number], rot: Math.PI },
          { pos: [0.32, 0, 0.54] as [number, number, number], rot: Math.PI },
        ].map((c, idx) => (
          <group key={idx} position={c.pos} rotation={[0, c.rot, 0]}>
            <mesh position={[0, 0.22, 0]} castShadow>
              <boxGeometry args={[0.36, 0.06, 0.34]} />
              <meshStandardMaterial color="#dfd6c7" roughness={0.8} />
            </mesh>
            <mesh position={[0, 0.41, -0.14]} castShadow>
              <boxGeometry args={[0.36, 0.34, 0.05]} />
              <meshStandardMaterial color="#dfd6c7" roughness={0.8} />
            </mesh>
          </group>
        ))}
      </group>

      <PottedPlant position={[-1.78, 0, -1.05]} />
    </group>
  );
}

function KitchenFurniture({ room }: { room: ApartmentRoom }) {
  const counterW = Math.min(2.6, room.w * 0.78);
  return (
    <group position={[room.x, 0.05, room.z]}>
      {/* Back counter & cabinetry */}
      <mesh position={[0, 0.36, -room.d * 0.3]} castShadow>
        <boxGeometry args={[counterW, 0.72, 0.55]} />
        <meshStandardMaterial color="#8f7559" roughness={0.62} />
      </mesh>
      <mesh position={[0, 0.74, -room.d * 0.3]} castShadow>
        <boxGeometry args={[counterW + 0.04, 0.05, 0.58]} />
        <meshStandardMaterial color="#efeae0" roughness={0.25} />
      </mesh>
      {/* Cooktop & sink */}
      <mesh position={[-0.45, 0.77, -room.d * 0.3]}>
        <boxGeometry args={[0.58, 0.015, 0.36]} />
        <meshStandardMaterial color="#1f2422" roughness={0.2} metalness={0.5} />
      </mesh>
      <mesh position={[0.45, 0.765, -room.d * 0.3]}>
        <boxGeometry args={[0.45, 0.02, 0.34]} />
        <meshStandardMaterial color="#c4c8c5" metalness={0.75} roughness={0.25} />
      </mesh>

      {/* Tall pantry / refrigerator unit */}
      <mesh position={[-counterW / 2 + 0.32, 0.72, -room.d * 0.28]} castShadow>
        <boxGeometry args={[0.58, 1.44, 0.56]} />
        <meshStandardMaterial color="#3c4b45" roughness={0.55} />
      </mesh>

      {/* Waterfall marble island */}
      <group position={[0.15, 0, 0.28]}>
        <mesh position={[0, 0.34, 0]} castShadow>
          <boxGeometry args={[counterW * 0.68, 0.68, 0.68]} />
          <meshStandardMaterial color="#dfd6c5" roughness={0.45} />
        </mesh>
        <mesh position={[0, 0.70, 0]} castShadow>
          <boxGeometry args={[counterW * 0.72, 0.05, 0.74]} />
          <meshStandardMaterial color="#f4efe6" roughness={0.2} />
        </mesh>
        {/* Bar stools */}
        {[-0.42, 0.42].map((sx, i) => (
          <group key={i} position={[sx, 0, 0.52]}>
            <mesh position={[0, 0.44, 0]} castShadow>
              <cylinderGeometry args={[0.15, 0.15, 0.06, 16]} />
              <meshStandardMaterial color="#b89b6c" roughness={0.5} />
            </mesh>
            <mesh position={[0, 0.22, 0]} castShadow>
              <cylinderGeometry args={[0.03, 0.03, 0.44, 10]} />
              <meshStandardMaterial color="#2a3531" metalness={0.6} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}

function BedroomFurniture({ room }: { room: ApartmentRoom }) {
  const isPrimary = room.kind === 'primary-bed';
  const bedW = isPrimary ? 1.48 : 1.18;
  const bedD = isPrimary ? 1.62 : 1.45;
  return (
    <group position={[room.x, 0.05, room.z]}>
      {/* Area rug */}
      <mesh position={[0, 0.008, 0.12]} receiveShadow>
        <boxGeometry args={[bedW + 0.7, 0.015, bedD + 0.35]} />
        <meshStandardMaterial color="#e8e1d4" roughness={0.95} />
      </mesh>

      {/* Bedframe + mattress */}
      <mesh position={[0, 0.15, -0.05]} castShadow>
        <boxGeometry args={[bedW, 0.24, bedD]} />
        <meshStandardMaterial color="#8c7459" roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.31, -0.05]} castShadow>
        <boxGeometry args={[bedW - 0.08, 0.12, bedD - 0.08]} />
        <meshStandardMaterial color="#f5f1e8" roughness={0.85} />
      </mesh>
      {/* Duvet */}
      <mesh position={[0, 0.34, 0.22]} castShadow>
        <boxGeometry args={[bedW - 0.06, 0.11, bedD * 0.62]} />
        <meshStandardMaterial color={isPrimary ? '#cfc4b1' : '#c6cec7'} roughness={0.85} />
      </mesh>
      {/* Headboard */}
      <mesh position={[0, 0.50, -bedD / 2 - 0.02]} castShadow>
        <boxGeometry args={[bedW + 0.12, 0.68, 0.1]} />
        <meshStandardMaterial color="#6e5a47" roughness={0.75} />
      </mesh>
      {/* Pillows */}
      {[-bedW * 0.24, bedW * 0.24].map((px, i) => (
        <mesh key={i} position={[px, 0.41, -bedD * 0.34]} castShadow>
          <boxGeometry args={[bedW * 0.38, 0.1, 0.28]} />
          <meshStandardMaterial color="#ffffff" roughness={0.85} />
        </mesh>
      ))}

      {/* Nightstands + warm lamps */}
      {[-bedW / 2 - 0.24, bedW / 2 + 0.24].map((nx, i) => (
        <group key={i} position={[nx, 0, -bedD / 2 + 0.2]}>
          <mesh position={[0, 0.2, 0]} castShadow>
            <boxGeometry args={[0.34, 0.36, 0.34]} />
            <meshStandardMaterial color="#7d644b" roughness={0.62} />
          </mesh>
          <mesh position={[0, 0.48, 0]} castShadow>
            <cylinderGeometry args={[0.09, 0.12, 0.16, 14]} />
            <meshStandardMaterial color="#f3ebd9" emissive="#e4b76e" emissiveIntensity={0.35} />
          </mesh>
        </group>
      ))}

      {/* Built-in wardrobe along side wall */}
      <mesh position={[room.w * 0.38, 0.68, 0.1]} castShadow>
        <boxGeometry args={[0.42, 1.36, Math.min(1.65, room.d * 0.64)]} />
        <meshStandardMaterial color="#dcd3c4" roughness={0.6} />
      </mesh>
    </group>
  );
}

function BathFurniture({ room }: { room: ApartmentRoom }) {
  const hasTub = room.areaSqFt >= 90;
  return (
    <group position={[room.x, 0.05, room.z]}>
      {/* Floating vanity */}
      <mesh position={[-room.w * 0.18, 0.34, -room.d * 0.3]} castShadow>
        <boxGeometry args={[0.75, 0.34, 0.38]} />
        <meshStandardMaterial color="#7c6248" roughness={0.55} />
      </mesh>
      <mesh position={[-room.w * 0.18, 0.53, -room.d * 0.3]} castShadow>
        <boxGeometry args={[0.78, 0.04, 0.4]} />
        <meshStandardMaterial color="#f2ede4" roughness={0.2} />
      </mesh>

      {/* Glass shower enclosure */}
      <mesh position={[room.w * 0.22, 0.56, -room.d * 0.22]}>
        <boxGeometry args={[0.55, 1.1, 0.55]} />
        <meshPhysicalMaterial color="#c9dcd7" transparent opacity={0.38} roughness={0.08} />
      </mesh>

      {/* Freestanding tub for primary baths, else WC */}
      {hasTub ? (
        <mesh position={[0, 0.22, room.d * 0.24]} castShadow>
          <boxGeometry args={[1.08, 0.4, 0.58]} />
          <meshStandardMaterial color="#f6f3ed" roughness={0.22} />
        </mesh>
      ) : (
        <mesh position={[0.18, 0.22, room.d * 0.24]} castShadow>
          <boxGeometry args={[0.34, 0.38, 0.48]} />
          <meshStandardMaterial color="#f6f3ed" roughness={0.25} />
        </mesh>
      )}
    </group>
  );
}

function TerraceFurniture({ room }: { room: ApartmentRoom }) {
  const isGarden = room.kind === 'terrace';
  return (
    <group position={[room.x, 0.05, room.z]}>
      {/* Glass balustrade along front */}
      <mesh position={[0, 0.38, room.d / 2 - 0.04]}>
        <boxGeometry args={[room.w - 0.1, 0.72, 0.035]} />
        <meshPhysicalMaterial color="#c4dad4" transparent opacity={0.42} roughness={0.08} />
      </mesh>
      <mesh position={[0, 0.75, room.d / 2 - 0.04]}>
        <boxGeometry args={[room.w - 0.05, 0.03, 0.05]} />
        <meshStandardMaterial color="#b89b6c" metalness={0.7} roughness={0.28} />
      </mesh>

      {/* Outdoor lounge sofa & coffee table */}
      <group position={[-room.w * 0.22, 0, -0.05]}>
        <mesh position={[0, 0.15, 0]} castShadow>
          <boxGeometry args={[1.45, 0.22, 0.62]} />
          <meshStandardMaterial color="#dfd8ca" roughness={0.82} />
        </mesh>
        <mesh position={[0, 0.3, -0.24]} castShadow>
          <boxGeometry args={[1.45, 0.28, 0.14]} />
          <meshStandardMaterial color="#8f7356" roughness={0.75} />
        </mesh>
      </group>

      {/* Planter boxes & greenery */}
      {isGarden ? (
        <>
          <mesh position={[room.w * 0.32, 0.18, 0.15]} castShadow>
            <boxGeometry args={[1.8, 0.34, 0.55]} />
            <meshStandardMaterial color="#5c6e5b" roughness={0.88} />
          </mesh>
          <PottedPlant position={[room.w * 0.22, 0.35, 0.15]} scale={1.15} />
          <PottedPlant position={[room.w * 0.38, 0.35, 0.15]} scale={1.25} />
          <PottedPlant position={[-room.w * 0.42, 0, 0.1]} scale={1.1} />
        </>
      ) : (
        <PottedPlant position={[room.w * 0.36, 0, 0.05]} scale={0.9} />
      )}
    </group>
  );
}

export default function RoomFurniture({ room }: { room: ApartmentRoom }) {
  if (room.kind === 'living' || room.kind === 'dining') {
    return <LivingDiningFurniture room={room} />;
  }
  if (room.kind === 'kitchen') {
    return <KitchenFurniture room={room} />;
  }
  if (room.kind === 'primary-bed' || room.kind === 'bed') {
    return <BedroomFurniture room={room} />;
  }
  if (room.kind === 'bath') {
    return <BathFurniture room={room} />;
  }
  return <TerraceFurniture room={room} />;
}
