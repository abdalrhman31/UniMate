
import { useEffect, useState } from 'react';
import BusDriverControls from './BusDriverControls';
import BusTimetable from './BusTimetable';
const API = '';

const BUS_LINES = [
  {
    id: 'istisharat',
    number: '01',
    name: 'Istisharat Line',
    color: '#2662B3',
    keywords: ['istisharat', 'consultation', 'الاستشارات']
  },
  {
    id: 'abu-nseir',
    number: '02',
    name: 'Abu Nseir Line',
    color: '#278E48',
    keywords: ['abu nseir', 'abu nuseir', 'abu nusair', 'أبو نصير']
  },
  {
    id: 'arifa-mall',
    number: '03',
    name: 'Arifa Mall Line',
    color: '#8E2BB0',
    keywords: ['arifa', 'areefa', 'عريفة']
  },
  {
    id: 'salt',
    number: '04',
    name: 'Salt Line',
    color: '#EF8224',
    keywords: ['salt', 'السلط']
  },
  {
    id: 'south-amman',
    number: '05',
    name: 'South Amman Line',
    color: '#119AA1',
    keywords: ['south amman', 'جنوب عمان', 'جنوب عمّان']
  }
];

function getBusLine(routeName) {
  const name = String(routeName || '').toLowerCase();

  // Demo routes remain separate from official lines.
  if (name.includes('demo')) return null;

  return BUS_LINES.find(line =>
    line.keywords.some(keyword => name.includes(keyword))
  ) || null;
}

function getBusName(number) {
  const value = String(number || '').trim();
  return value.toLowerCase().startsWith('bus')
    ? value
    : `Bus ${value}`;
}

export default function BusTripsDashboard({ userToken }) {
  const [routes, setRoutes] = useState([]);
  const [trips, setTrips] = useState([]);
  const [selectedLine, setSelectedLine] = useState('all');
  const [direction, setDirection] = useState('all');
  const [selectedId, setSelectedId] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userToken) {
      setRoutes([]);
      setTrips([]);
      setLoading(false);
      return;
    }

    let cancelled = false;

    const loadTrips = async () => {
      try {
        const headers = {
          Authorization: `Bearer ${userToken}`
        };

        const [routesRes, tripsRes] = await Promise.all([
          fetch(`${API}/api/bus/routes`, { headers }),
          fetch(`${API}/api/bus/trips`, { headers })
        ]);

        if (!routesRes.ok || !tripsRes.ok) {
          throw new Error('Could not load bus information.');
        }

        const routeData = await routesRes.json();
        const tripData = await tripsRes.json();

        if (!cancelled) {
          setRoutes(Array.isArray(routeData) ? routeData : []);
          setTrips(Array.isArray(tripData) ? tripData : []);
          setError('');
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadTrips();

    const timer = setInterval(loadTrips, 5000);

    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [userToken]);

  const filteredTrips = trips
    .filter(trip => {
      const line = getBusLine(trip.route_name);

      const matchesLine =
        selectedLine === 'all' ||
        line?.id === selectedLine;

      const matchesDirection =
        direction === 'all' ||
        trip.direction === direction;

      return matchesLine && matchesDirection;
    })
    .sort((a, b) => {
      if (a.status === 'live' && b.status !== 'live') return -1;
      if (a.status !== 'live' && b.status === 'live') return 1;
      return 0;
    });

  const selectedTrip =
    filteredTrips.find(t => t.id === selectedId) ||
    filteredTrips[0] ||
    null;

  const hasGps =
    selectedTrip &&
    selectedTrip.latitude != null &&
    selectedTrip.longitude != null &&
    Number.isFinite(Number(selectedTrip.latitude)) &&
    Number.isFinite(Number(selectedTrip.longitude));

  const latitude = hasGps
    ? Number(selectedTrip.latitude)
    : null;

  const longitude = hasGps
    ? Number(selectedTrip.longitude)
    : null;

  const lastUpdate =
    hasGps && selectedTrip.location_updated_at
      ? new Date(selectedTrip.location_updated_at).getTime()
      : NaN;

  const gpsAge = Date.now() - lastUpdate;

  const freshGps =
    selectedTrip?.status === 'live' &&
    Number.isFinite(lastUpdate) &&
    gpsAge >= -30000 &&
    gpsAge < 60000;

  const gpsStatus = !selectedTrip
    ? 'No Trip Selected'
    : selectedTrip.status !== 'live'
      ? 'Scheduled'
      : !hasGps
        ? 'Waiting for GPS'
        : freshGps
          ? 'Live GPS'
          : 'GPS Delayed';

  const mapUrl = hasGps
    ? `https://maps.google.com/maps?q=${latitude},${longitude}&z=15&output=embed`
    : '';

  const liveTrips = trips.filter(t => t.status === 'live');

  const currentLine = BUS_LINES.find(
    line => line.id === selectedLine
  );

  return (
    <div className="dashboard-content uni-bus-page">

      <style>{`
        .uni-bus-page {
          color: #183653;
          font-family: inherit;
        }

        .uni-bus-page * {
          box-sizing: border-box;
        }

        .uni-bus-hero {
          background: linear-gradient(120deg, #153c66, #2478a8);
          color: white;
          padding: 26px;
          border-radius: 20px;
          margin-bottom: 18px;
        }

        .uni-bus-hero h1 {
          color: white;
          margin: 8px 0;
          font-size: 28px;
        }

        .uni-bus-hero p {
          color: #e0eff9;
          margin: 0;
        }

        .uni-bus-small-title {
          font-size: 12px;
          font-weight: bold;
          letter-spacing: 1px;
          opacity: 0.85;
        }

        .uni-bus-stats {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
          margin: 18px 0;
        }

        .uni-bus-stat {
          background: white;
          border: 1px solid #e0e8f0;
          border-radius: 12px;
          padding: 12px 16px;
          font-size: 13px;
          font-weight: 600;
        }

        .uni-bus-card {
          background: white;
          border: 1px solid #e0e8f0;
          border-radius: 18px;
          padding: 20px;
          margin-bottom: 18px;
        }

        .uni-bus-card h2 {
          font-size: 20px;
          margin: 0 0 8px;
          color: #183653;
        }

        .uni-bus-muted {
          font-size: 13px;
          color: #708396;
          line-height: 1.6;
        }

        .uni-bus-routes {
          display: grid;
          grid-template-columns: repeat(5, minmax(0, 1fr));
          gap: 12px;
          margin-top: 18px;
        }

        .uni-bus-route {
          border: 2px solid #e0e8f0;
          border-top: 5px solid var(--line-color);
          background: white;
          border-radius: 14px;
          padding: 15px 10px;
          cursor: pointer;
          text-align: left;
          color: #183653;
          font: inherit;
          min-height: 105px;
        }

        .uni-bus-route:hover {
          border-color: var(--line-color);
          background: #f8fbfe;
        }

        .uni-bus-route.selected {
          border-color: var(--line-color);
          background: #edf6fc;
        }

        .uni-bus-route-number {
          color: var(--line-color);
          font-size: 12px;
          font-weight: 800;
          margin-bottom: 9px;
        }

        .uni-bus-route-name {
          font-size: 15px;
          font-weight: bold;
          line-height: 1.5;
        }

        .uni-bus-route-live {
          color: #168151;
          font-size: 11px;
          font-weight: bold;
          margin-top: 8px;
        }

        .uni-bus-filter-row {
          display: flex;
          gap: 14px;
          flex-wrap: wrap;
          align-items: end;
        }

        .uni-bus-filter {
          flex: 1;
          min-width: 190px;
        }

        .uni-bus-filter label {
          display: block;
          font-size: 13px;
          font-weight: bold;
          margin-bottom: 8px;
        }

        .uni-bus-filter select {
          width: 100%;
          padding: 12px;
          border: 1px solid #d4e0e9;
          border-radius: 10px;
          background: white;
          color: #183653;
          font: inherit;
        }

        .uni-bus-content-grid {
          display: grid;
          grid-template-columns: minmax(260px, 1fr) minmax(0, 1.5fr);
          gap: 18px;
          align-items: start;
        }

        .uni-bus-trip {
          width: 100%;
          border: 1px solid #dce7ef;
          background: white;
          border-radius: 12px;
          padding: 14px;
          margin-top: 10px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 10px;
          text-align: left;
          cursor: pointer;
          color: #183653;
          font: inherit;
        }

        .uni-bus-trip.selected {
          border-color: #2478a8;
          background: #edf7fd;
        }

        .uni-bus-trip strong {
          display: block;
          font-size: 15px;
          margin-bottom: 5px;
        }

        .uni-bus-trip small {
          display: block;
          color: #72859a;
          font-size: 12px;
        }

        .uni-bus-status {
          display: inline-block;
          border-radius: 30px;
          padding: 7px 10px;
          font-size: 11px;
          font-weight: bold;
          background: #eef1f4;
          color: #61768b;
          white-space: nowrap;
        }

        .uni-bus-status.live {
          background: #e1f8eb;
          color: #14764c;
        }

        .uni-bus-map-heading {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          margin-bottom: 15px;
        }

        .uni-bus-map-heading h2 {
          margin-bottom: 4px;
        }

        .uni-bus-map {
          height: 350px;
          border-radius: 12px;
          overflow: hidden;
          background: #eef4f8;
        }

        .uni-bus-map iframe {
          width: 100%;
          height: 100%;
          border: none;
        }

        .uni-bus-map-empty {
          min-height: 270px;
          border-radius: 12px;
          background: #f3f7fa;
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          text-align: center;
          padding: 25px;
          color: #72859a;
        }

        .uni-bus-map-footer {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
          justify-content: space-between;
          padding-top: 14px;
          font-size: 12px;
          color: #667d90;
        }

        .uni-bus-map-footer a {
          color: #176f9f;
          font-weight: bold;
        }

        .uni-bus-error {
          padding: 12px;
          margin-bottom: 15px;
          border-radius: 10px;
          background: #fff0ec;
          color: #a63f30;
        }

        .uni-bus-reset {
          margin-top: 12px;
          border: none;
          background: none;
          color: #2075a2;
          font-weight: bold;
          cursor: pointer;
          padding: 5px 0;
        }

        @media (max-width: 1100px) {
          .uni-bus-routes {
            grid-template-columns: repeat(3, minmax(0, 1fr));
          }
        }

        @media (max-width: 750px) {
          .uni-bus-routes {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }

          .uni-bus-content-grid {
            grid-template-columns: 1fr;
          }

          .uni-bus-hero {
            padding: 20px;
          }

          .uni-bus-hero h1 {
            font-size: 23px;
          }

          .uni-bus-card {
            padding: 15px;
          }

          .uni-bus-map {
            height: 290px;
          }
        }
      `}</style>

      <header className="uni-bus-hero">
        <span className="uni-bus-small-title">
          UNIMATE | GJU TRANSPORT
        </span>

        <h1>University Bus Tracker 🚌</h1>

        <p>
          Find your bus, check its route and track its live location.
        </p>
      </header>

      <BusDriverControls userToken={userToken} />
      <BusTimetable userToken={userToken} />

      {!userToken ? (
        <div className="uni-bus-card">
          Please sign in to view university buses.
        </div>
      ) : (
        <>
          <div className="uni-bus-stats">
            <div className="uni-bus-stat">
              🟢 {liveTrips.length} Active Trips
            </div>

            <div className="uni-bus-stat">
              🚌 5 Bus Lines
            </div>

            <div className="uni-bus-stat">
              📍 GPS Updates Every 5 Seconds
            </div>
          </div>

          <section className="uni-bus-card">
            <h2>Choose Your Bus Line</h2>

            <p className="uni-bus-muted">
              Select your bus line to find available trips.
            </p>

            <div className="uni-bus-routes">
              {BUS_LINES.map(line => {
                const count = liveTrips.filter(trip =>
                  getBusLine(trip.route_name)?.id === line.id
                ).length;

                return (
                  <button
                    key={line.id}
                    type="button"
                    className={
                      'uni-bus-route' +
                      (selectedLine === line.id ? ' selected' : '')
                    }
                    style={{ '--line-color': line.color }}
                    onClick={() => {
                      setSelectedLine(
                        selectedLine === line.id ? 'all' : line.id
                      );
                      setSelectedId(null);
                    }}
                  >
                    <div className="uni-bus-route-number">
                      LINE {line.number}
                    </div>

                    <div className="uni-bus-route-name">
                      {line.name}
                    </div>

                    {count > 0 && (
                      <div className="uni-bus-route-live">
                        ● {count} Live
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            <button
              className="uni-bus-reset"
              type="button"
              onClick={() => {
                setSelectedLine('all');
                setSelectedId(null);
              }}
            >
              View All Trips
            </button>
          </section>

          <section className="uni-bus-card">
            <div className="uni-bus-filter-row">
              <div className="uni-bus-filter">
                <label htmlFor="bus-line-filter">
                  Bus Line
                </label>

                <select
                  id="bus-line-filter"
                  value={selectedLine}
                  onChange={e => {
                    setSelectedLine(e.target.value);
                    setSelectedId(null);
                  }}
                >
                  <option value="all">All Bus Lines</option>

                  {BUS_LINES.map(line => (
                    <option key={line.id} value={line.id}>
                      Line {line.number} - {line.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="uni-bus-filter">
                <label htmlFor="bus-direction-filter">
                  Direction
                </label>

                <select
                  id="bus-direction-filter"
                  value={direction}
                  onChange={e => {
                    setDirection(e.target.value);
                    setSelectedId(null);
                  }}
                >
                  <option value="all">All Directions</option>
                  <option value="to_campus">To University</option>
                  <option value="from_campus">From University</option>
                </select>
              </div>
            </div>
          </section>

          {error && (
            <div className="uni-bus-error" role="alert">
              {error}
            </div>
          )}

          <div className="uni-bus-content-grid">
            <section className="uni-bus-card">
              <h2>Available Buses</h2>

              <p className="uni-bus-muted">
                {currentLine
                  ? currentLine.name
                  : `All routes (${routes.length} configured)`}
              </p>

              {loading && trips.length === 0 ? (
                <p className="uni-bus-muted">
                  Loading bus trips...
                </p>
              ) : filteredTrips.length === 0 ? (
                <div className="uni-bus-map-empty">
                  <div style={{ fontSize: 35 }}>🚌</div>

                  <h3>No Trips Available</h3>

                  <p>
                    No buses are currently listed for this selection.
                  </p>

                  <p>
                    Try selecting All Bus Lines or another direction.
                  </p>
                </div>
              ) : (
                filteredTrips.map(trip => {
                  const line = getBusLine(trip.route_name);

                  const isSelected =
                    selectedTrip?.id === trip.id;

                  return (
                    <button
                      key={trip.id}
                      type="button"
                      className={
                        'uni-bus-trip' +
                        (isSelected ? ' selected' : '')
                      }
                      onClick={() => setSelectedId(trip.id)}
                    >
                      <span>
                        <strong>
                          {getBusName(trip.bus_number)}
                        </strong>

                        <small>
                          {line
                            ? line.name
                            : trip.route_name}
                        </small>

                        <small>
                          {trip.direction === 'to_campus'
                            ? 'To University'
                            : 'From University'}
                        </small>
                      </span>

                      <span
                        className={
                          'uni-bus-status' +
                          (trip.status === 'live' ? ' live' : '')
                        }
                      >
                        {trip.status === 'live'
                          ? '● In Progress'
                          : 'Scheduled'}
                      </span>
                    </button>
                  );
                })
              )}
            </section>

            <section className="uni-bus-card">
              <div className="uni-bus-map-heading">
                <div>
                  <h2>
                    {selectedTrip
                      ? getBusName(selectedTrip.bus_number)
                      : 'Select a Bus'}
                  </h2>

                  <p className="uni-bus-muted">
                    {selectedTrip?.route_name || 'Live Bus Location'}
                  </p>
                </div>

                <span
                  className={
                    'uni-bus-status' +
                    (freshGps ? ' live' : '')
                  }
                >
                  {gpsStatus}
                </span>
              </div>

              {hasGps ? (
                <>
                  <div className="uni-bus-map">
                    <iframe
                      key={
                        `${selectedTrip.id}-${latitude}-${longitude}`
                      }
                      src={mapUrl}
                      title="Latest reported bus location"
                      loading="lazy"
                      referrerPolicy="no-referrer"
                    />
                  </div>

                  <div className="uni-bus-map-footer">
                    <span>
                      {freshGps
                        ? '📍 Live Location'
                        : '📍 Last Known Location'}
                      : {latitude.toFixed(4)}, {longitude.toFixed(4)}
                    </span>

                    <a
                      href={
                        `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`
                      }
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Open in Google Maps
                    </a>
                  </div>
                </>
              ) : (
                <div className="uni-bus-map-empty">
                  <div style={{ fontSize: 40 }}>
                    📍
                  </div>

                  <h3>No Live GPS Location Yet</h3>

                  <p>
                    {selectedTrip
                      ? 'The map will appear when the driver starts sharing GPS.'
                      : 'Select an available bus to view its location.'}
                  </p>
                </div>
              )}
            </section>
          </div>

          <p className="uni-bus-muted">
            GPS information refreshes automatically every 5 seconds.
            A delayed GPS signal does not represent the current
            bus position.
          </p>
        </>
      )}
    </div>
  );
}
