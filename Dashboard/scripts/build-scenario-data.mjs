import { readFileSync, writeFileSync } from 'node:fs'
import { aggregateSeasonalData, packSeasonalData } from '../src/shared/seasonalData.ts'

const directory = new URL('../src/data/', import.meta.url)
const master = readFileSync(new URL('STAR_FARM CSV - Master file.csv', directory), 'utf8')
const combined = readFileSync(new URL('STAR_FARM CSV - Dữ liệu tổng.csv', directory), 'utf8')
const seasonalMerged = aggregateSeasonalData(master, combined, 'merged')
writeFileSync(new URL('all-seasonal.json', directory), JSON.stringify(packSeasonalData(seasonalMerged, 'all')) + '\n')
console.log(`Seasonal detail data: ${seasonalMerged.rows.length} recording-period groups.`)
