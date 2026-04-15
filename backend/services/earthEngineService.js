import ee from '@google/earthengine';
import { GoogleAuth } from 'google-auth-library';
import fs from 'fs';
import dotenv from 'dotenv';
dotenv.config();

// Authentication setup for Earth Engine
// Note: Requires a Service Account key JSON file or credentials in environment
const privateKeyFile = process.env.GOOGLE_APPLICATION_CREDENTIALS;
const project = process.env.EARTH_ENGINE_PROJECT;

export async function initializeEarthEngine() {
  return new Promise((resolve, reject) => {
    if (privateKeyFile && fs.existsSync(privateKeyFile)) {
      const privateKey = JSON.parse(fs.readFileSync(privateKeyFile, 'utf8'));
      ee.data.authenticateViaServiceAccount(
        privateKey,
        () => {
          ee.initialize(null, null, () => {
            console.log('✅ Google Earth Engine Initialized');
            resolve();
          }, (err) => {
            console.error('❌ Earth Engine Initialization Failed:', err);
            reject(err);
          });
        },
        (err) => {
          console.error('❌ Earth Engine Authentication Failed:', err);
          reject(err);
        }
      );
    } else {
      console.warn('⚠️ No credentials for Earth Engine found. Terrain analysis will be restricted.');
      resolve(); // Proceed anyway, though calls will fail if not authenticated
    }
  });
}

/**
 * Gets elevation and slope for a point using SRTM dataset
 */
export async function getTerrainData(lat, lng) {
  return new Promise((resolve, reject) => {
    try {
      const point = ee.Geometry.Point([lng, lat]);
      const srtm = ee.Image('USGS/SRTMGL1_003');
      const slope = ee.Terrain.slope(srtm);
      
      const terrain = srtm.addBands(slope);
      
      terrain.reduceRegion({
        reducer: ee.Reducer.first(),
        geometry: point,
        scale: 30
      }).evaluate((result, error) => {
        if (error) {
          reject(error);
        } else {
          resolve({
            elevation: result.elevation,
            slope: result.slope,
            dataset: 'USGS/SRTMGL1_003'
          });
        }
      });
    } catch (err) {
      reject(err);
    }
  });
}

/**
 * Gets average terrain profile along a path
 */
export async function getTerrainProfile(coords) {
  return new Promise((resolve, reject) => {
    try {
      const line = ee.Geometry.LineString(coords.map(c => [c.lng, c.lat]));
      const srtm = ee.Image('USGS/SRTMGL1_003');
      const slope = ee.Terrain.slope(srtm);
      
      // Sample points along the line
      // This is a simplified version; in production, you might sample at specific intervals
      const terrain = srtm.addBands(slope);
      
      terrain.reduceRegion({
        reducer: ee.Reducer.mean(),
        geometry: line,
        scale: 100
      }).evaluate((result, error) => {
        if (error) {
          reject(error);
        } else {
          resolve({
            avg_elevation: result.elevation,
            avg_slope: result.slope,
            path_complexity: result.slope > 5 ? 'High' : 'Low'
          });
        }
      });
    } catch (err) {
      reject(err);
    }
  });
}
