import { BigQuery } from '@google-cloud/bigquery';
import * as seed from '../data/seedData.js';
import dotenv from 'dotenv';
dotenv.config();

const project = process.env.GOOGLE_CLOUD_PROJECT || process.env.EARTH_ENGINE_PROJECT;
const bigquery = new BigQuery({ project });

const DATASET_ID = 'supply_chain_optimization';
const DATASET_LOCATION = process.env.BIGQUERY_LOCATION || 'US';
const ENABLE_BIGQUERY_SEEDING = process.env.BIGQUERY_ENABLE_SEEDING === 'true';
const ENABLE_BIGQUERY_STREAMING = process.env.BIGQUERY_ENABLE_STREAMING === 'true';
const TRAVEL_LOGS_TABLE = 'travel_logs';
const VEHICLES_TABLE = 'vehicles';
const SHIPMENTS_TABLE = 'shipments';
const ALERTS_TABLE = 'alerts';

let isBigQueryReady = false;
let telemetryDisabledNoticeShown = false;
let lastTelemetryErrorLogAt = 0;

function shouldLogTelemetryError() {
  const now = Date.now();
  if (now - lastTelemetryErrorLogAt > 30000) {
    lastTelemetryErrorLogAt = now;
    return true;
  }
  return false;
}

function cloneSeedRecords(records) {
  return records.map(record => ({ ...record }));
}

function isStreamingInsertBlocked(err) {
  const message = err?.message || String(err);
  return message.includes('Streaming insert is not allowed in the free tier');
}

export function getBigQueryStatus() {
  return isBigQueryReady;
}

/**
 * Robust initialization of the BigQuery Intelligence Store.
 * Creates dataset and tables with full schemas.
 */
export async function initializeBigQuery() {
  try {
    const [dataset] = await bigquery.createDataset(DATASET_ID, { location: DATASET_LOCATION }).catch(err => {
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
    const travelLogsReady = await createTableIfMissing(dataset, TRAVEL_LOGS_TABLE, travelLogsSchema);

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
    const vehiclesReady = await createTableIfMissing(dataset, VEHICLES_TABLE, vehiclesSchema, seed.vehicles);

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
    const shipmentsReady = await createTableIfMissing(dataset, SHIPMENTS_TABLE, shipmentsSchema, seed.shipments);

    isBigQueryReady = travelLogsReady && vehiclesReady && shipmentsReady;

    if (isBigQueryReady) {
      telemetryDisabledNoticeShown = false;
      console.log('✅ BigQuery Intelligence Store Fully Synchronized');
    } else {
      console.warn('⚠️ BigQuery initialized in degraded mode. Falling back to seed data when needed.');
    }

    return isBigQueryReady;
  } catch (error) {
    isBigQueryReady = false;
    console.error('❌ BigQuery Intelligence Store Error:', error?.message || error);
    return false;
  }
}

async function createTableIfMissing(dataset, tableName, schema, seedData = null) {
  try {
    const [table] = await dataset.createTable(tableName, { schema }).catch(err => {
      if (err.code === 409) return [dataset.table(tableName)];
      throw err;
    });

    if (seedData && ENABLE_BIGQUERY_SEEDING) {
      const [rows] = await table.getRows({ maxResults: 1 });
      if (rows.length === 0) {
        console.log(`🌱 Seeding BigQuery table: ${tableName}`);
        try {
          await table.insert(seedData);
        } catch (err) {
          if (isStreamingInsertBlocked(err)) {
            console.warn(`⚠️ Skipping seed for ${tableName}: streaming inserts are disabled or unsupported in this project tier.`);
          } else {
            throw err;
          }
        }
      }
    }
    return true;
  } catch (err) {
    console.error(`Error creating table ${tableName}: ${err?.message || err}`);
    return false;
  }
}

/**
 * Data Access Layer (DAL) for Real-Time Supply Chain Intelligence
 */

export async function logTelemetry(data) {
  if (!ENABLE_BIGQUERY_STREAMING) {
    return;
  }

  if (!isBigQueryReady) {
    if (!telemetryDisabledNoticeShown) {
      console.warn('⚠️ BigQuery telemetry is disabled because the dataset is unavailable. Running in local fallback mode.');
      telemetryDisabledNoticeShown = true;
    }
    return;
  }

  try {
    await bigquery.dataset(DATASET_ID).table(TRAVEL_LOGS_TABLE).insert([data]);
  } catch (err) {
    const message = err?.message || String(err);

    if (message.includes('Not found: Dataset')) {
      isBigQueryReady = false;
      if (!telemetryDisabledNoticeShown) {
        console.warn('⚠️ BigQuery dataset not found at runtime. Disabling telemetry writes for this process.');
        telemetryDisabledNoticeShown = true;
      }
      return;
    }

    if (isStreamingInsertBlocked(err)) {
      isBigQueryReady = false;
      if (!telemetryDisabledNoticeShown) {
        console.warn('⚠️ BigQuery streaming inserts are not supported in this project tier. Disabling telemetry writes for this process.');
        telemetryDisabledNoticeShown = true;
      }
      return;
    }

    if (shouldLogTelemetryError()) {
      console.warn('BigQuery stream error (likely quota/auth):', message);
    }
  }
}

export async function getAllVehicles() {
  if (!isBigQueryReady) {
    return cloneSeedRecords(seed.vehicles);
  }

  const query = `SELECT * FROM \`${project}.${DATASET_ID}.${VEHICLES_TABLE}\``;
  try {
    const [rows] = await bigquery.query({ query });
    return rows.length ? rows : cloneSeedRecords(seed.vehicles);
  } catch {
    return cloneSeedRecords(seed.vehicles);
  }
}

export async function getAllShipments() {
  if (!isBigQueryReady) {
    return cloneSeedRecords(seed.shipments);
  }

  const query = `SELECT * FROM \`${project}.${DATASET_ID}.${SHIPMENTS_TABLE}\``;
  try {
    const [rows] = await bigquery.query({ query });
    return rows.length ? rows : cloneSeedRecords(seed.shipments);
  } catch {
    return cloneSeedRecords(seed.shipments);
  }
}

export async function getLatestTelemetry() {
  if (!isBigQueryReady) {
    return [];
  }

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
  if (!isBigQueryReady) {
    return {
      route_efficiency: 0,
      avg_fuel_level: null,
      active_vehicles: seed.vehicles.length
    };
  }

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
  if (!isBigQueryReady) {
    return [];
  }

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
