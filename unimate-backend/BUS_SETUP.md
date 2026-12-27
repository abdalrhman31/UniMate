# UniMate bus tracker | Local setup

Use the feature/bus-live-gps branch in the shared UniMate project. These
instructions assume the base UniMate database (including users) is installed.
Back up your local database first. Use Node.js 24, npm and MariaDB.

1. Start MySQL in XAMPP. Select the existing UniMate database in phpMyAdmin.
2. Import bus_trips_schema.sql, then migrations/004_bus_timetable.sql from
   unimate-backend. The second file adds missing slots for the five named lines.
   A clean bus setup has 138 entries per semester, 414 in total. Existing
   customized times, inactive lines and extra rows are retained. The second
   and summer timetables initially use the Semester 1 project data.
3. Use two local UniMate student accounts. To authorize the driver's account,
   replace the example below with its actual signed-in email and run this SQL
   in your local development database only. Keep the other account out of
   bus_drivers. No real credentials or driver records are shipped.

       INSERT INTO bus_drivers (email,is_active)
       VALUES ('replace-me@example.invalid',1)
       ON DUPLICATE KEY UPDATE is_active=1;

4. Set DB_HOST, DB_PORT (your XAMPP port), DB_USER, DB_PASSWORD and DB_NAME
   in unimate-backend/.env. Set APP_SESSION_SECRET to a private random value
   of at least 32 characters. Keep .env out of Git. Use PORT=5000 for the
   Vite proxy. The bus module uses the normal student login and driver email
   allowlist. An administrator login alone does not grant driver access.
5. From the repository root in separate Windows terminals run

       cd unimate-backend
       npm.cmd ci
       npm.cmd start

       cd student-app
       npm.cmd ci
       npm.cmd run dev

6. Open the printed localhost URL in a regular and a private window.
   Sign in as driver and student separately. On the driver screen choose
   bus 05, Abu Nseir Line, To University, then Start Trip & GPS and allow
   location. Verify the student's map and end the trip. Live trips refresh
   every 5 seconds. For a phone use an approved HTTPS origin with /api
   proxied to the backend. Google Maps requires network access.
7. In both windows select Abu Nseir Line, To University, Semester 2, Trip 1.
   Change Princess Basma Circle from 06:55 to 06:56 as driver. Wait 20 seconds
   and verify the student sees the new time without edit controls. Semester 1
   and Summer should remain at 06:55. Restore Semester 2 to 06:55.

The timetable polls every 15 seconds. A live trip links a driver, bus number,
route and direction. It does not select a specific semester timetable slot.
