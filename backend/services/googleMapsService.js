import { Client } from "@googlemaps/google-maps-services-js";
import dotenv from 'dotenv';
dotenv.config();

const client = new Client({});
const key = process.env.GOOGLE_MAPS_API_KEY;

export async function getDirections(origin, destination, waypoints = []) {
  try {
    const response = await client.directions({
      params: {
        origin,
        destination,
        waypoints,
        key,
        mode: 'driving',
        alternatives: true,
      },
      timeout: 1000, // milliseconds
    });

    if (response.data.status !== 'OK') {
      throw new Error(`Maps API Error: ${response.data.status}`);
    }

    return response.data.routes;
  } catch (error) {
    console.error("Google Maps Directions Error:", error);
    throw error;
  }
}

export async function getElevation(path) {
  try {
    const response = await client.elevation({
      params: {
        locations: path,
        key,
      },
    });

    if (response.data.status !== 'OK') {
      throw new Error(`Maps Elevation API Error: ${response.data.status}`);
    }

    return response.data.results;
  } catch (error) {
    console.error("Google Maps Elevation Error:", error);
    throw error;
  }
}

export async function getTrafficData(location) {
  // Note: Maps JS SDK doesn't have a direct "getTraffic" method in the same way,
  // usually you get it via directions duration_in_traffic.
  // This is a placeholder for actual traffic integration if using Places/Distance Matrix.
  try {
    const response = await client.distanceMatrix({
      params: {
        origins: [location],
        destinations: [location], // Simplified
        key,
        departure_time: 'now',
        traffic_model: 'best_guess'
      }
    });
    return response.data;
  } catch (error) {
    console.error("Google Maps Traffic Error:", error);
    throw error;
  }
}
