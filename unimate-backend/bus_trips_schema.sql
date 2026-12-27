
-- Bus routes: Amman, Madaba, Salt, etc.
CREATE TABLE IF NOT EXISTS bus_routes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    route_name VARCHAR(150) NOT NULL,
    region VARCHAR(100) NOT NULL,
    is_active BOOLEAN DEFAULT TRUE
);

-- Stops belonging to each route
CREATE TABLE IF NOT EXISTS bus_route_stops (
    id INT AUTO_INCREMENT PRIMARY KEY,
    route_id INT NOT NULL,
    stop_name VARCHAR(150) NOT NULL,
    stop_order INT NOT NULL,
    FOREIGN KEY (route_id) REFERENCES bus_routes(id),
    UNIQUE (route_id, stop_order)
);

-- Scheduled departure times
CREATE TABLE IF NOT EXISTS bus_departures (
    id INT AUTO_INCREMENT PRIMARY KEY,
    route_id INT NOT NULL,
    direction ENUM('to_campus', 'from_campus') NOT NULL,
    departure_time TIME NOT NULL,
    service_days VARCHAR(50),
    is_active BOOLEAN DEFAULT TRUE,
    FOREIGN KEY (route_id) REFERENCES bus_routes(id)
);

-- Drivers approved to share GPS
CREATE TABLE IF NOT EXISTS bus_drivers (
    id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    is_active BOOLEAN DEFAULT TRUE
);

-- Actual trips: driver and bus can change every time
CREATE TABLE IF NOT EXISTS bus_trips (
    id INT AUTO_INCREMENT PRIMARY KEY,
    route_id INT NOT NULL,
    departure_id INT NULL,
    driver_id INT NOT NULL,
    bus_number VARCHAR(30) NOT NULL,
    direction ENUM('to_campus', 'from_campus') NOT NULL,
    scheduled_at DATETIME NOT NULL,
    status ENUM('scheduled', 'live', 'finished', 'cancelled')
        DEFAULT 'scheduled',
    started_at DATETIME NULL,
    ended_at DATETIME NULL,
    latitude DECIMAL(10,7) NULL,
    longitude DECIMAL(10,7) NULL,
    location_updated_at DATETIME NULL,

    FOREIGN KEY (route_id) REFERENCES bus_routes(id),
    FOREIGN KEY (departure_id) REFERENCES bus_departures(id),
    FOREIGN KEY (driver_id) REFERENCES bus_drivers(id)
);
