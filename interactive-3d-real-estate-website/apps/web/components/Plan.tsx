'use client';
import { useEffect, useState } from 'react';
import { Apartment, PlanLayoutId } from '../data/apartments';
import { APARTMENT_LAYOUTS, ApartmentRoom } from './ApartmentRooms';
import Apartment3D from './Apartment3D';
import { CameraPreset } from './CameraControls';
import type { RoomName } from './Panorama';

interface PlanProps {
  apartment: Apartment;
  onOpenPanorama?: (room: RoomName) => void;
}

const LAYOUT_ORDER: PlanLayoutId[] = ['2-bed-residence', '3-bed-corner', '3-bed-garden'];

export default function Plan({ apartment, onOpenPanorama }: PlanProps) {
  const [activeLayoutId, setActiveLayoutId] = useState<PlanLayoutId>(apartment.planId);
  const [fullWalls, setFullWalls] = useState(false);
  const [cameraPreset, setCameraPreset] = useState<CameraPreset | null>(null);

  useEffect(() => {
    setActiveLayoutId(apartment.planId);
  }, [apartment.id, apartment.planId]);

  const layout = APARTMENT_LAYOUTS[activeLayoutId] ?? APARTMENT_LAYOUTS['2-bed-residence'];
  const [selectedRoomId, setSelectedRoomId] = useState<string>(layout.rooms[0].id);

  useEffect(() => {
    setSelectedRoomId(layout.rooms[0].id);
  }, [activeLayoutId, layout.rooms]);

  const selectedRoom: ApartmentRoom =
    layout.rooms.find((r) => r.id === selectedRoomId) ?? layout.rooms[0];

  const triggerCamera = (position: [number, number, number], target: [number, number, number]) => {
    setCameraPreset({ position, target, key: Date.now() });
  };

  return (
    <div className="plan-wrap">
      <div className="plan-header-row">
        <span>
          {apartment.id} · {apartment.type.toUpperCase()}
        </span>
        <span>
          {apartment.area} · {apartment.beds} BED · {apartment.baths} BATH
        </span>
      </div>

      {/* Layout switcher across all 3 apartment models */}
      <div className="plan-layout-tabs" role="tablist" aria-label="Apartment 3D layout models">
        {LAYOUT_ORDER.map((id) => {
          const item = APARTMENT_LAYOUTS[id];
          const isCurrent = activeLayoutId === id;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={isCurrent}
              className={isCurrent ? 'active' : ''}
              onClick={() => {
                setActiveLayoutId(id);
                triggerCamera([8.2, 8.8, 9.8], [0, 0, 0]);
              }}
            >
              {item.label.toUpperCase()}
              {id === apartment.planId ? ' · UNIT LAYOUT' : ''}
            </button>
          );
        })}
      </div>

      <div className="plan-canvas-shell">
        <Apartment3D
          layout={layout}
          selectedRoomId={selectedRoom.id}
          onSelectRoom={(room) => setSelectedRoomId(room.id)}
          fullWalls={fullWalls}
          cameraPreset={cameraPreset}
        />

        <div className="plan-camera-bar" role="toolbar" aria-label="Apartment 3D camera controls">
          <button
            type="button"
            onClick={() => triggerCamera([8.2, 8.8, 9.8], [0, 0, 0])}
          >
            3D ISO
          </button>
          <button
            type="button"
            onClick={() => triggerCamera([0.01, 13.5, 0.01], [0, 0, 0])}
          >
            TOP PLAN
          </button>
          <button
            type="button"
            onClick={() =>
              triggerCamera(
                [selectedRoom.x + 3.5, 4.8, selectedRoom.z + 4.8],
                [selectedRoom.x, 0.3, selectedRoom.z]
              )
            }
          >
            FOCUS ROOM
          </button>
          <button
            type="button"
            className={fullWalls ? 'active' : ''}
            onClick={() => setFullWalls((v) => !v)}
          >
            {fullWalls ? 'CUTAWAY' : 'FULL WALLS'}
          </button>
          <button
            type="button"
            onClick={() => triggerCamera([8.2, 8.8, 9.8], [0, 0, 0])}
          >
            RESET
          </button>
        </div>

        <div className="plan-hint">
          DRAG TO ROTATE 360° · RIGHT-DRAG TO PAN · SCROLL TO ZOOM · CLICK ANY ROOM
        </div>
      </div>

      {/* Room selection buttons */}
      <div className="plan-room-chips" role="tablist" aria-label="Select apartment room">
        {layout.rooms.map((room) => (
          <button
            key={room.id}
            type="button"
            className={selectedRoom.id === room.id ? 'active' : ''}
            onClick={() => setSelectedRoomId(room.id)}
          >
            {room.name.toUpperCase()}
          </button>
        ))}
      </div>

      {/* Selected Room Inspector */}
      <div className="room-inspector">
        <div>
          <span className="eyebrow">SELECTED SPACE · ~{selectedRoom.areaSqFt} SQ.FT.</span>
          <h4>{selectedRoom.name}</h4>
          <p className="room-finishes">{selectedRoom.finishesLabel}</p>
          <p className="room-desc">{selectedRoom.description}</p>
        </div>
        {selectedRoom.panoramaRoom && onOpenPanorama && (
          <button
            type="button"
            className="gold-btn small"
            onClick={() => onOpenPanorama(selectedRoom.panoramaRoom!)}
          >
            VIEW 360° PANORAMA ↗
          </button>
        )}
      </div>

      <p className="plan-disclaimer">
        CONCEPTUAL 3D DOLLHOUSE VISUALISATION · APPROXIMATE AREAS · NOT TO SCALE · NOT FOR CONSTRUCTION
      </p>
    </div>
  );
}
