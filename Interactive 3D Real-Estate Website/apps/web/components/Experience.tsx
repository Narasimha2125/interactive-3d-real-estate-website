'use client';
import { useState } from 'react';
import Building from './Building';
import Plan from './Plan';
import Panorama, { RoomName } from './Panorama';
import {
  Apartment,
  ApartmentStatus,
  TowerId,
  apartments,
  getApartmentsByFloor,
} from '../data/apartments';

const statusColor: Record<ApartmentStatus, string> = {
  Available: '#657b62',
  Reserved: '#94774b',
  Sold: '#8b4d42',
};

const VIEWING_TIMES = ['10:00 AM', '11:30 AM', '02:00 PM', '04:00 PM', '05:30 PM'];

export default function Experience() {
  const [floor, setFloor] = useState(10);
  const [tower, setTower] = useState<TowerId>('A');
  const [towerFilter, setTowerFilter] = useState<'ALL' | TowerId>('ALL');
  const [step, setStep] = useState(0);
  const [apt, setApt] = useState<Apartment | null>(() => getApartmentsByFloor(10, 'A')[0] ?? null);
  const [room, setRoom] = useState<RoomName>('Living + kitchen');
  const [mode, setMode] = useState('day');
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    date: '',
    time: '11:30 AM',
    message: '',
  });
  const [fieldErrors, setFieldErrors] = useState<{
    name?: string;
    email?: string;
    phone?: string;
    date?: string;
    message?: string;
  }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState('');
  const [statusError, setStatusError] = useState(false);

  const todayIso = (() => {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  })();

  const allFloorApartments = getApartmentsByFloor(floor);
  const floorApartments =
    towerFilter === 'ALL' ? allFloorApartments : getApartmentsByFloor(floor, towerFilter);
  const towerFloorApartments = getApartmentsByFloor(floor, tower);
  const isBookable = apt !== null && apt.status === 'Available';

  const go = (n: number) => {
    setStep(n);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goToAbout = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    if (step !== 0) {
      setStep(0);
      requestAnimationFrame(() => {
        setTimeout(() => {
          document.getElementById('story')?.scrollIntoView({ behavior: 'smooth' });
        }, 60);
      });
    } else {
      document.getElementById('story')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const selectFloor = (n: number, nextTower: TowerId = tower) => {
    setFloor(n);
    setTower(nextTower);
    setTowerFilter(nextTower);
    const nextFiltered = getApartmentsByFloor(n, nextTower);
    const nextAll = getApartmentsByFloor(n);
    setApt(nextFiltered[0] ?? nextAll[0] ?? null);
  };

  const selectTowerFilter = (next: 'ALL' | TowerId) => {
    setTowerFilter(next);
    if (next !== 'ALL') {
      setTower(next);
    }
    const nextList = next === 'ALL' ? allFloorApartments : getApartmentsByFloor(floor, next);
    setApt((prev) => (prev && nextList.some((a) => a.id === prev.id) ? prev : nextList[0] ?? null));
  };

  function validateForm() {
    const errors: typeof fieldErrors = {};
    const trimmedName = form.name.trim();
    const trimmedEmail = form.email.trim();
    const trimmedPhone = form.phone.trim();

    if (trimmedName.length < 2 || trimmedName.length > 100) {
      errors.name = 'Please enter your full name (at least 2 characters).';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail) || trimmedEmail.length > 254) {
      errors.email = 'Please enter a valid email address.';
    }
    if (trimmedPhone.length < 7 || trimmedPhone.length > 30) {
      errors.phone = 'Please enter a valid phone number (at least 7 characters).';
    }
    if (!form.date) {
      errors.date = 'Please choose a preferred viewing date.';
    } else if (form.date < todayIso) {
      errors.date = 'Preferred date cannot be earlier than today.';
    }
    if (form.message.length > 2000) {
      errors.message = 'Message must be 2,000 characters or fewer.';
    }
    return errors;
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (isSubmitting) return;

    if (apt && apt.status !== 'Available') {
      setStatusError(true);
      setStatus(`${apt.id} is currently ${apt.status.toLowerCase()} and cannot be booked.`);
      return;
    }

    const errors = validateForm();
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setStatusError(true);
      setStatus('Please correct the highlighted fields before sending.');
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);
    setStatusError(false);
    setStatus('Sending request…');

    try {
      const r = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000'}/api/viewings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          date: form.date,
          time: form.time,
          message: form.message,
          tower: apt ? apt.tower : tower,
          floor,
          apartment: apt ? apt.id : 'General Enquiry',
        }),
      });
      let d: { message?: string; fields?: Array<{ field: string; message: string }> } | null = null;
      try {
        d = await r.json();
      } catch {
        d = null;
      }
      if (!r.ok) {
        if (Array.isArray(d?.fields)) {
          const serverErrors: typeof fieldErrors = {};
          for (const item of d.fields) {
            if (item.field in form && !serverErrors[item.field as keyof typeof fieldErrors]) {
              serverErrors[item.field as keyof typeof fieldErrors] = item.message;
            }
          }
          setFieldErrors(serverErrors);
        }
        throw new Error(d?.message || 'Unable to send your request right now. Please try again shortly.');
      }
      setStatusError(false);
      setStatus('Thank you. Your private viewing request has been sent and a confirmation email is on its way.');
      setForm({ name: '', email: '', phone: '', date: '', time: '11:30 AM', message: '' });
    } catch (err) {
      setStatusError(true);
      setStatus(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main>
      <header className="topbar">
        <a className="brand" href="#" onClick={() => go(0)}>
          AURELIA<span>RESIDENCES</span>
        </a>
        <nav>
          <a href="#story" onClick={goToAbout}>ABOUT</a>
          <a href="#building" onClick={(e) => { e.preventDefault(); go(1); }}>TOWERS</a>
          <a href="#apartments" onClick={(e) => { e.preventDefault(); go(3); }}>3D INTERIORS</a>
          <a href="#contact" onClick={(e) => { e.preventDefault(); go(5); }}>CONTACT</a>
        </nav>
        <button className="gold-btn small" onClick={() => go(5)}>BOOK A VIEWING ↗</button>
      </header>

      {step === 0 && (
        <>
          <section className="hero">
            <Building floor={floor} tower={tower} onSelect={selectFloor} mode={mode} showControlsPanel />
            <div className="hero-copy">
              <p className="eyebrow">A NEW PERSPECTIVE ON LIVING · HYDERABAD</p>
              <h1>Space to<br /><i>become.</i></h1>
              <p className="tagline">A considered collection of residences across twin 15-storey towers, shaped around the art of living well.</p>
              <div className="hero-actions">
                <button className="gold-btn" onClick={() => go(1)}>EXPLORE RESIDENCES ↗</button>
                <button className="outline-btn" onClick={() => go(3)}>VIEW APARTMENTS ↗</button>
              </div>
            </div>
            <div className="hero-meta">
              <span>15 STOREYS · 2 PRIVATE TOWERS · {apartments.length} DEMO RESIDENCES</span>
              <span>17° NORTH · HYDERABAD</span>
            </div>
            <div className="lighting">
              {['day', 'sunset', 'night'].map((x) => (
                <button className={mode === x ? 'active' : ''} key={x} onClick={() => setMode(x)}>
                  {x.toUpperCase()}
                </button>
              ))}
            </div>
          </section>
          <section className="intro" id="story">
            <p className="eyebrow">THE AURELIA PHILOSOPHY</p>
            <h2>Architecture that<br /><i>makes room for life.</i></h2>
            <p>Two sculpted towers. A garden held in the sky. A quieter rhythm, above the everyday.</p>
          </section>
        </>
      )}

      {step === 1 && (
        <section className="stage" id="building">
          <div className="stage-head">
            <p className="eyebrow">01 / SELECT YOUR TOWER &amp; LEVEL</p>
            <h2>Find your <i>elevation.</i></h2>
            <p>Explore the twin towers, explode all 15 floors vertically, and select any level to inspect its residences.</p>
          </div>
          <div className="room-tabs" style={{ marginBottom: 20 }}>
            {(['A', 'B'] as const).map((t) => (
              <button
                key={t}
                className={tower === t ? 'active' : ''}
                onClick={() => selectFloor(floor, t)}
              >
                TOWER {t}
              </button>
            ))}
          </div>
          <div className="floor-select">
            <div className="level-list">
              {Array.from({ length: 15 }, (_, i) => 15 - i).map((n) => {
                const count = getApartmentsByFloor(n, tower).filter((u) => u.status === 'Available').length;
                return (
                  <button key={n} className={floor === n ? 'chosen' : ''} onClick={() => selectFloor(n, tower)}>
                    <span>LEVEL {String(n).padStart(2, '0')}</span>
                    <span className="level-meta">
                      {n === 15 ? 'PENTHOUSE' : n >= 12 ? 'SKY COLLECTION' : 'RESIDENCES'} · {count} AVAIL
                    </span>
                  </button>
                );
              })}
            </div>
            <div className="floor-model">
              <Building floor={floor} tower={tower} onSelect={selectFloor} mode={mode} showControlsPanel />
              <div className="selected-floor">
                <span>YOUR SELECTION</span>
                <strong>Tower {tower} · Level {floor}</strong>
                <button className="gold-btn" onClick={() => go(2)}>VIEW FLOOR INVENTORY ↗</button>
              </div>
            </div>
          </div>
        </section>
      )}

      {step === 2 && (
        <section className="stage">
          <div className="stage-head">
            <p className="eyebrow">02 / {towerFilter === 'ALL' ? 'TOWER A & B' : `TOWER ${towerFilter}`} · LEVEL {floor}</p>
            <h2>Room to <i>choose.</i></h2>
            <p>Showing demonstration inventory for Level {floor}. Select a residence to open its 3D furnished apartment model.</p>
          </div>
          <div className="room-tabs">
            {(['ALL', 'A', 'B'] as const).map((f) => (
              <button
                key={f}
                className={towerFilter === f ? 'active' : ''}
                onClick={() => selectTowerFilter(f)}
              >
                {f === 'ALL' ? 'ALL TOWERS' : `TOWER ${f}`}
              </button>
            ))}
          </div>
          {floorApartments.length === 0 ? (
            <div className="selection-bar">
              <div>
                <span className="eyebrow">
                  {towerFilter === 'ALL' ? `LEVEL ${String(floor).padStart(2, '0')}` : `TOWER ${towerFilter} · LEVEL ${String(floor).padStart(2, '0')}`} INVENTORY
                </span>
                <strong>
                  No residences found for this filter.
                </strong>
              </div>
              <button className="gold-btn" onClick={() => go(1)}>SELECT ANOTHER LEVEL ↗</button>
            </div>
          ) : (
            <>
              <div className="apartment-grid">
                {floorApartments.map((a) => {
                  const available = a.status === 'Available';
                  return (
                    <button
                      className={`apt-card ${apt?.id === a.id ? 'selected' : ''}`}
                      key={a.id}
                      onClick={() => {
                        setApt(a);
                        setTower(a.tower);
                      }}
                      style={available ? undefined : { opacity: 0.82 }}
                    >
                      <div className="apt-graphic">
                        <span>{a.id} · TOWER {a.tower} · {a.aspect.toUpperCase()}</span>
                        <div className={`apt-shape layout-${a.planId}`} />
                      </div>
                      <div className="apt-info">
                        <span className="eyebrow" style={{ color: statusColor[a.status] }}>
                          ● {a.id} · {a.status.toUpperCase()}
                        </span>
                        <h3>{a.type}</h3>
                        <p>
                          {a.area} · {a.beds} BED · {a.baths} BATH · {a.balconies}{' '}
                          {a.balconies === 1 ? 'BALCONY' : 'BALCONIES'}
                        </p>
                        <p>GUIDE PRICE (DEMO): {a.price.toUpperCase()}</p>
                        <span className="apt-link">
                          {available ? 'OPEN 3D APARTMENT ↗' : `${a.status.toUpperCase()} · INSPECT LAYOUT`}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
              {apt && (
                <div className="selection-bar">
                  <div>
                    <span className="eyebrow">SELECTED RESIDENCE · {apt.status.toUpperCase()}</span>
                    <strong>{apt.type} · {apt.id} · {apt.price}</strong>
                  </div>
                  <button className="gold-btn" onClick={() => go(3)}>EXPLORE 3D APARTMENT ↗</button>
                </div>
              )}
            </>
          )}
        </section>
      )}

      {step === 3 && (
        <section className="stage" id="apartments">
          {!apt ? (
            <div className="selection-bar">
              <div>
                <span className="eyebrow">03 / LEVEL {floor}</span>
                <strong>No residence selected for Level {floor}.</strong>
              </div>
              <button className="gold-btn" onClick={() => go(1)}>SELECT ANOTHER LEVEL ↗</button>
            </div>
          ) : (
            <>
              <div className="stage-head">
                <p className="eyebrow">03 / RESIDENCE {apt.id} · TOWER {apt.tower} · LEVEL {apt.floor}</p>
                <h2>A place of your <i>own.</i></h2>
                <p>{apt.type} · {apt.area} · {apt.price} · {apt.aspect}</p>
              </div>
              <div className="plan-layout">
                <Plan
                  apartment={apt}
                  onOpenPanorama={(nextRoom) => {
                    setRoom(nextRoom);
                    go(4);
                  }}
                />
                <aside className="spec-panel">
                  <p className="eyebrow">THE DETAILS</p>
                  <h3>Thoughtfully<br /><i>proportioned.</i></h3>
                  <div className="specs">
                    <div><strong>{apt.area}</strong><span>INTERNAL AREA</span></div>
                    <div><strong>{apt.beds}</strong><span>BEDROOMS</span></div>
                    <div><strong>{apt.baths}</strong><span>BATHROOMS</span></div>
                    <div><strong>{apt.balconies}</strong><span>BALCONIES</span></div>
                    <div><strong>{apt.price}</strong><span>GUIDE PRICE (DEMO)</span></div>
                    <div><strong>Tower {apt.tower}</strong><span>{apt.tier.toUpperCase()}</span></div>
                  </div>
                  <p className="availability" style={{ color: statusColor[apt.status] }}>
                    ● {apt.status.toUpperCase()}
                  </p>
                  {isBookable ? (
                    <button className="gold-btn" onClick={() => go(5)}>BOOK A PRIVATE VIEWING ↗</button>
                  ) : (
                    <div>
                      <p style={{ fontSize: 13, color: 'var(--muted)', lineHeight: 1.6, margin: '0 0 16px' }}>
                        This residence is currently {apt.status.toLowerCase()} and is not available for private viewing bookings.
                      </p>
                      <button className="gold-btn" onClick={() => go(2)}>VIEW OTHER RESIDENCES ↗</button>
                    </div>
                  )}
                </aside>
              </div>
              <button className="text-btn" onClick={() => go(4)}>EXPERIENCE 360° ROOM TOURS ↗</button>
            </>
          )}
        </section>
      )}

      {step === 4 && (
        <section className="stage">
          <div className="stage-head">
            <p className="eyebrow">04 / 360° INTERIOR TOURS</p>
            <h2>See yourself <i>at home.</i></h2>
            <p>Drag to look around, zoom in or out, and switch between rooms.</p>
          </div>
          <div className="room-tabs">
            {(['Living + kitchen', 'Bedroom'] as const).map((r) => (
              <button className={room === r ? 'active' : ''} key={r} onClick={() => setRoom(r)}>
                {r.toUpperCase()}
              </button>
            ))}
          </div>
          <Panorama room={room} />
          <p className="caption">A considered palette of natural materials, warm light and generous proportions.</p>
          {apt && apt.status !== 'Available' ? (
            <p style={{ fontSize: 13, color: 'var(--muted)' }}>
              {apt.id} is currently {apt.status.toLowerCase()}. Select an available residence on Level {floor} to book a viewing.
            </p>
          ) : (
            <button className="gold-btn" onClick={() => go(5)}>BOOK A PRIVATE VIEWING ↗</button>
          )}
        </section>
      )}

      {step === 5 && (
        <section className="stage contact-stage" id="contact">
          <div className="contact-copy">
            <p className="eyebrow">THE NEXT CHAPTER</p>
            <h2>Come see<br /><i>what&apos;s possible.</i></h2>
            <p>Arrange a private introduction to Aurelia Residences. Our team will be in touch to confirm your preferred appointment.</p>
            <div className="contact-detail">
              PRIVATE SALES SUITE<br />HYDERABAD, INDIA
              <br />
              SELECTED: TOWER {apt ? apt.tower : tower} · LEVEL {floor}
              {apt ? ` · ${apt.id} (${apt.type}, ${apt.status.toUpperCase()})` : ' · GENERAL ENQUIRY'}
            </div>

            <div className="booking-selectors">
              <label>
                TOWER
                <select
                  value={tower}
                  onChange={(e) => selectFloor(floor, e.target.value as TowerId)}
                >
                  <option value="A">Tower A</option>
                  <option value="B">Tower B</option>
                </select>
              </label>
              <label>
                FLOOR
                <select
                  value={floor}
                  onChange={(e) => selectFloor(Number(e.target.value), tower)}
                >
                  {Array.from({ length: 15 }, (_, i) => 15 - i).map((n) => (
                    <option key={n} value={n}>
                      Level {String(n).padStart(2, '0')}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                APARTMENT
                <select
                  value={apt?.id ?? ''}
                  onChange={(e) => {
                    const found = towerFloorApartments.find((a) => a.id === e.target.value) ?? null;
                    setApt(found);
                  }}
                >
                  {towerFloorApartments.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.id} · {a.type} ({a.status})
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </div>

          <form className="contact-form" onSubmit={submit} noValidate>
            <label>
              FULL NAME
              <input
                required
                value={form.name}
                aria-invalid={Boolean(fieldErrors.name)}
                onChange={(e) => {
                  setForm({ ...form, name: e.target.value });
                  if (fieldErrors.name) setFieldErrors({ ...fieldErrors, name: undefined });
                }}
                placeholder="Your name"
              />
              {fieldErrors.name && <span role="alert" style={{ color: '#9c4a3b', fontSize: 11, letterSpacing: 0 }}>{fieldErrors.name}</span>}
            </label>
            <label>
              EMAIL ADDRESS
              <input
                required
                type="email"
                value={form.email}
                aria-invalid={Boolean(fieldErrors.email)}
                onChange={(e) => {
                  setForm({ ...form, email: e.target.value });
                  if (fieldErrors.email) setFieldErrors({ ...fieldErrors, email: undefined });
                }}
                placeholder="you@example.com"
              />
              {fieldErrors.email && <span role="alert" style={{ color: '#9c4a3b', fontSize: 11, letterSpacing: 0 }}>{fieldErrors.email}</span>}
            </label>
            <label>
              PHONE NUMBER
              <input
                required
                type="tel"
                value={form.phone}
                aria-invalid={Boolean(fieldErrors.phone)}
                onChange={(e) => {
                  setForm({ ...form, phone: e.target.value });
                  if (fieldErrors.phone) setFieldErrors({ ...fieldErrors, phone: undefined });
                }}
                placeholder="+91"
              />
              {fieldErrors.phone && <span role="alert" style={{ color: '#9c4a3b', fontSize: 11, letterSpacing: 0 }}>{fieldErrors.phone}</span>}
            </label>
            <label>
              PREFERRED DATE
              <input
                type="date"
                required
                min={todayIso}
                value={form.date}
                aria-invalid={Boolean(fieldErrors.date)}
                onChange={(e) => {
                  setForm({ ...form, date: e.target.value });
                  if (fieldErrors.date) setFieldErrors({ ...fieldErrors, date: undefined });
                }}
              />
              {fieldErrors.date && <span role="alert" style={{ color: '#9c4a3b', fontSize: 11, letterSpacing: 0 }}>{fieldErrors.date}</span>}
            </label>
            <label className="full">
              PREFERRED TIME
              <select
                value={form.time}
                onChange={(e) => setForm({ ...form, time: e.target.value })}
              >
                {VIEWING_TIMES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </label>
            <label className="full">
              MESSAGE
              <textarea
                rows={3}
                value={form.message}
                aria-invalid={Boolean(fieldErrors.message)}
                onChange={(e) => {
                  setForm({ ...form, message: e.target.value });
                  if (fieldErrors.message) setFieldErrors({ ...fieldErrors, message: undefined });
                }}
                placeholder="Tell us a little about what you're looking for…"
              />
              {fieldErrors.message && <span role="alert" style={{ color: '#9c4a3b', fontSize: 11, letterSpacing: 0 }}>{fieldErrors.message}</span>}
            </label>
            {apt && apt.status !== 'Available' ? (
              <div className="full">
                <p className="form-status" role="status" style={{ color: statusColor[apt.status], marginBottom: 12 }}>
                  {apt.id} is currently {apt.status.toLowerCase()} and cannot be booked for a viewing. Please select an available residence above.
                </p>
                <button className="gold-btn" type="button" onClick={() => go(2)}>SELECT AN AVAILABLE RESIDENCE ↗</button>
              </div>
            ) : (
              <button
                className="gold-btn full"
                type="submit"
                disabled={isSubmitting}
                aria-busy={isSubmitting}
                style={isSubmitting ? { opacity: 0.7, cursor: 'wait' } : undefined}
              >
                {isSubmitting ? 'SENDING REQUEST…' : 'BOOK A PRIVATE VIEWING ↗'}
              </button>
            )}
            {status && (
              <p className="form-status full" role="status" style={statusError ? { color: '#9c4a3b' } : undefined}>
                {status}
              </p>
            )}
          </form>
        </section>
      )}

      <footer>
        <span className="brand">AURELIA<span>RESIDENCES</span></span>
        <span>AN ADDRESS APART. A LIFE WELL CONSIDERED.</span>
        <span>CONCEPT DEMONSTRATION · © 2026 AURELIA RESIDENCES</span>
      </footer>

      {step > 0 && (
        <div className="step-nav">
          <button onClick={() => go(step - 1)}>← BACK</button>
          <span>EXPERIENCE&nbsp;&nbsp; {String(step + 1).padStart(2, '0')} / 06</span>
          <button
            disabled={step >= 5}
            aria-disabled={step >= 5}
            style={step >= 5 ? { opacity: 0.35, cursor: 'default' } : undefined}
            onClick={() => {
              if (step < 5) go(step + 1);
            }}
          >
            NEXT →
          </button>
        </div>
      )}
    </main>
  );
}
