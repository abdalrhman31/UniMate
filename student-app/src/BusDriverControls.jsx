
import { useEffect, useRef, useState } from 'react';

const API = '';

export default function BusDriverControls({ userToken }) {
  const [canDrive, setCanDrive] = useState(false);
  const [routes, setRoutes] = useState([]);
  const [routeId, setRouteId] = useState('');
  const [busNumber, setBusNumber] = useState('');
  const [direction, setDirection] = useState('to_campus');
  const [trip, setTrip] = useState(null);
  const [tracking, setTracking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  const watchRef = useRef(null);
  const sharingRef = useRef(false);
  const sendingRef = useRef(false);

  const headers = {
    Authorization: `Bearer ${userToken}`
  };

  const clearGps = () => {
    sharingRef.current = false;

    if (watchRef.current !== null) {
      navigator.geolocation.clearWatch(watchRef.current);
      watchRef.current = null;
    }

    setTracking(false);
  };

  useEffect(() => {
    let cancelled = false;

    if (!userToken) {
      setCanDrive(false);
      return;
    }

    const authHeaders = {
      Authorization: `Bearer ${userToken}`
    };

    async function loadDriverData() {
      try {
        const accessResponse = await fetch(
          `${API}/api/bus/driver-access`,
          { headers: authHeaders }
        );

        if (!accessResponse.ok) return;

        const access = await accessResponse.json();

        if (cancelled || !access.canDrive) {
          if (!cancelled) setCanDrive(false);
          return;
        }

        const [routesResponse, tripResponse] = await Promise.all([
          fetch(`${API}/api/bus/routes`, {
            headers: authHeaders
          }),
          fetch(`${API}/api/bus/my-active-trip`, {
            headers: authHeaders
          })
        ]);

        if (!routesResponse.ok || !tripResponse.ok) {
          throw new Error('Could not load driver data.');
        }

        const routeData = await routesResponse.json();
        const tripData = await tripResponse.json();

        if (!cancelled) {
          setCanDrive(true);
          setRoutes(routeData);
          setRouteId(String(routeData[0]?.id || ''));
          setTrip(tripData.trip || null);
        }
      } catch (error) {
        if (!cancelled) setMessage(error.message);
      }
    }

    loadDriverData();

    return () => {
      cancelled = true;
      sharingRef.current = false;

      if (watchRef.current !== null) {
        navigator.geolocation.clearWatch(watchRef.current);
        watchRef.current = null;
      }
    };
  }, [userToken]);

  const startGps = (tripId) => {
    if (!navigator.geolocation || !window.isSecureContext) {
      setMessage('GPS requires HTTPS or localhost.');
      return;
    }

    if (watchRef.current !== null) return;

    sharingRef.current = true;
    setTracking(true);
    setMessage('Waiting for GPS permission and location...');

    watchRef.current = navigator.geolocation.watchPosition(
      async (position) => {
        if (!sharingRef.current || sendingRef.current) return;

        sendingRef.current = true;

        try {
          const response = await fetch(
            `${API}/api/bus/trips/${tripId}/location`,
            {
              method: 'POST',
              headers: {
                ...headers,
                'Content-Type': 'application/json'
              },
              body: JSON.stringify({
                latitude: position.coords.latitude,
                longitude: position.coords.longitude
              })
            }
          );

          if (!response.ok) {
            throw new Error('Could not send GPS location.');
          }

          if (sharingRef.current) {
            setMessage('GPS is sharing your location.');
          }
        } catch (error) {
          if (sharingRef.current) setMessage(error.message);
        } finally {
          sendingRef.current = false;
        }
      },
      (error) => {
        clearGps();
        setMessage(`GPS error: ${error.message}`);
      },
      {
        enableHighAccuracy: true,
        maximumAge: 3000,
        timeout: 15000
      }
    );
  };

  const startTrip = async () => {
    if (!routeId || !busNumber.trim()) {
      setMessage('Choose a route and enter a bus number.');
      return;
    }

    if (!navigator.geolocation || !window.isSecureContext) {
      setMessage('GPS needs a secure connection (HTTPS).');
      return;
    }

    setBusy(true);

    try {
      const response = await fetch(
        `${API}/api/bus/trips/start`,
        {
          method: 'POST',
          headers: {
            ...headers,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            routeId: Number(routeId),
            busNumber: busNumber.trim(),
            direction
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Could not start trip.');
      }

      const newTrip = {
        id: data.tripId,
        bus_number: busNumber.trim(),
        direction,
        route_id: Number(routeId),
        route_name:
          routes.find((route) => route.id === Number(routeId))
            ?.route_name || ''
      };

      setTrip(newTrip);
      startGps(data.tripId);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setBusy(false);
    }
  };

  const endTrip = async () => {
    if (!trip) return;

    clearGps();
    setBusy(true);

    try {
      const response = await fetch(
        `${API}/api/bus/trips/${trip.id}/end`,
        {
          method: 'POST',
          headers
        }
      );

      if (!response.ok) {
        throw new Error('Could not end trip on server.');
      }

      setTrip(null);
      setMessage('Trip finished successfully.');
    } catch (error) {
      setMessage(error.message);
    } finally {
      setBusy(false);
    }
  };

  if (!canDrive) return null;

  return (
    <section className="dashboard-card" style={{ padding: 20 }}>
      <h2>Driver GPS</h2>

      {trip ? (
        <div>
          <p>
            <strong>{trip.route_name}</strong>
            {' — '}
            Bus {trip.bus_number}
          </p>

          <p>
            {tracking
              ? 'GPS tracking is active'
              : 'Trip is active. GPS is not sharing.'}
          </p>

          {!tracking && (
            <button
              type="button"
              disabled={busy}
              onClick={() => startGps(trip.id)}
            >
              Resume GPS
            </button>
          )}

          <button
            type="button"
            disabled={busy}
            onClick={endTrip}
          >
            End Trip
          </button>
        </div>
      ) : (
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 12
        }}>
          <label>
            Bus Number
            <input
              value={busNumber}
              onChange={(e) => setBusNumber(e.target.value)}
              placeholder="Example: 05"
              maxLength={30}
            />
          </label>

          <label>
            Route
            <select
              value={routeId}
              onChange={(e) => setRouteId(e.target.value)}
            >
              {routes.map((route) => (
                <option key={route.id} value={route.id}>
                  {route.route_name}
                </option>
              ))}
            </select>
          </label>

          <label>
            Direction
            <select
              value={direction}
              onChange={(e) => setDirection(e.target.value)}
            >
              <option value="to_campus">To University</option>
              <option value="from_campus">From University</option>
            </select>
          </label>

          <button
            type="button"
            disabled={busy || routes.length === 0}
            onClick={startTrip}
          >
            Start Trip & GPS
          </button>
        </div>
      )}

      <p role="status">{message}</p>
    </section>
  );
}
