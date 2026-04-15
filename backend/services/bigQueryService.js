import { BigQuery } from '@google-cloud/bigquery';
import * as seed from '../data/seedData.js';
import dotenv from 'dotenv';
dotenv.config();

const project = process.env.GOOGLE_CLOUD_PROJECT || process.env.EARTH_ENGINE_PROJECT;
const bigquery = new BigQuery({ project });

const DATASET_ID = 'supply_chain_optimization';
const TRAVEL_LOGS_TABLE = 'travel_logs';
const VEHICLES_TABLE = 'vehicles';
const SHIPMENTS_TABLE = 'shipments';
const ALERTS_TABLE = 'alerts';

/**
 * Robust initialization of the BigQuery Intelligence Store.
 * Creates dataset and tables with full schemas.
 */
export async function initializeBigQuery() {
  try {
    const [dataset] = await bigquery.createDataset(DATASET_ID, { location: 'US' }).catch(err => {
      if (err.code === 409) return [bigquery.dataset(DATASET_ID)];
      throw err;
    });

    // 1. Travel Logs Table
    const travelLogsSchema = [
      { name: 'vehicle_id', type: 'STRING' },
      { name: 'timestamp', type: 'TIMESTAMP' },
      { name: 'lat', type: 'FLOAT' },
      { name: 'lng', type: 'FLOAT' },
      { name: 'fuel_level', type: 'FLOAT' },
      { name: 'load_kg', type: 'INTEGER' },
      { name: 'speed_kmh', type: 'FLOAT' },
      { name: 'slope_grade', type: 'FLOAT' }
    ];
    await createTableIfMissing(dataset, TRAVEL_LOGS_TABLE, travelLogsSchema);

    // 2. Vehicles Table
    const vehiclesSchema = [
      { name: 'id', type: 'STRING' },
      { name: 'name', type: 'STRING' },
      { name: 'type', type: 'STRING' },
      { name: 'lat', type: 'FLOAT' },
      { name: 'lng', type: 'FLOAT' },
      { name: 'fuel', type: 'FLOAT' },
      { name: 'status', type: 'STRING' },
      { name: 'driver', type: 'STRING' },
      { name: 'load', type: 'INTEGER' }
    ];
    await createTableIfMissing(dataset, VEHICLES_TABLE, vehiclesSchema, seed.vehicles);

    // 3. Shipments Table
    const shipmentsSchema = [
      { name: 'id', type: 'STRING' },
      { name: 'origin', type: 'STRING' },
      { name: 'destination', type: 'STRING' },
      { name: 'status', type: 'STRING' },
      { name: 'risk', type: 'STRING' },
      { name: 'weight', type: 'INTEGER' },
      { name: 'vehicle', type: 'STRING' }
    ];
    await createTableIfMissing(dataset, SHIPMENTS_TABLE, shipmentsSchema, seed.shipments);

    console.log('✅ BigQuery Intelligence Store Fully Synchronized');
  } catch (error) {
    console.error('❌ BigQuery Intelligence Store Error:', error);
  }
}

async function createTableIfMissing(dataset, tableName, schema, seedData = null) {
  try {
    const [table] = await dataset.createTable(tableName, { schema }).catch(err => {
      if (err.code === 409) return [dataset.table(tableName)];
      throw err;
    });

    if (seedData) {
      const [rows] = await table.getRows({ maxResults: 1 });
      if (rows.length === 0) {
        console.log(`🌱 Seeding BigQuery table: ${tableName}`);
        await table.insert(seedData);
      }
    }
  } catch (err) {
    console.error(`Error creating table ${tableName}:`, err);
  }
}

/**
 * Data Access Layer (DAL) for Real-Time Supply Chain Intelligence
 */

export async function logTelemetry(data) {
  try {
    await bigquery.dataset(DATASET_ID).table(TRAVEL_LOGS_TABLE).insert([data]);
  } catch (err) {
    console.warn('BigQuery stream error (likely quota/auth):', err.message);
  }
}

export async function getAllVehicles() {
  const query = `SELECT * FROM \`${project}.${DATASET_ID}.${VEHICLES_TABLE}\``;
  const [rows] = await bigquery.query({ query });
  return rows;
}

export async function getAllShipments() {
  const query = `SELECT * FROM \`${project}.${DATASET_ID}.${SHIPMENTS_TABLE}\``;
  const [rows] = await bigquery.query({ query });
  return rows;
}

export async function getLatestTelemetry() {
  const query = `
    SELECT * FROM \`${project}.${DATASET_ID}.${TRAVEL_LOGS_TABLE}\`
    QUALIFY ROW_NUMBER() OVER (PARTITION BY vehicle_id ORDER BY timestamp DESC) = 1
  `;
  try {
    const [rows] = await bigquery.query({ query });
    return rows;
  } catch {
    return []; // Resilient empty return
  }
}

export async function getAggregatedKPIs() {
  const query = `
    SELECT 
      AVG(CASE WHEN speed_kmh > 0 THEN 1 ELSE 0 END) * 100 as route_efficiency,
      AVG(fuel_level) as avg_fuel_level,
      COUNT(DISTINCT vehicle_id) as active_vehicles
    FROM \`${project}.${DATASET_ID}.${TRAVEL_LOGS_TABLE}\`
    WHERE timestamp > TIMESTAMP_SUB(CURRENT_TIMESTAMP(), INTERVAL 24 HOUR)
  `;
  try {
    const [rows] = await bigquery.query({ query });
    return rows[0];
  } catch {
    return null;
  }
}

export async function getHistoricalPerformance() {
  const query = `
    SELECT 
      FORMAT_TIMESTAMP('%W', timestamp) as week,
      AVG(fuel_level) as fuelEffic,
      COUNT(DISTINCT vehicle_id) as total_trips
    FROM \`${project}.${DATASET_ID}.${TRAVEL_LOGS_TABLE}\`
    GROUP BY week
    ORDER BY week DESC
    LIMIT 10
  `;
  try {
    const [rows] = await bigquery.query({ query });
    return rows;
  } catch {
    return [];
  }
}
