import regionsRaw from './regions.json';
import provincesRaw from './provinces.json';
import activitiesRaw from './activities.json';
import type { ActivitiesData, Province, Region } from '../types/schema';

export const REGIONS: Region[] = regionsRaw as Region[];
export const PROVINCES: Province[] = provincesRaw as Province[];
export const ACTIVITIES: ActivitiesData = activitiesRaw as ActivitiesData;

export const REGION_MAP = new Map<string, Region>(REGIONS.map((r) => [r.id, r]));
export const PROVINCE_MAP = new Map<string, Province>(PROVINCES.map((p) => [p.id, p]));

export function getRegionById(id: string | null): Region | undefined {
  return id ? REGION_MAP.get(id) : undefined;
}

export function getProvinceById(id: string | null): Province | undefined {
  return id ? PROVINCE_MAP.get(id) : undefined;
}

export function getProvincesByRegion(regionId: string): Province[] {
  return PROVINCES.filter((p) => p.regionId === regionId);
}
