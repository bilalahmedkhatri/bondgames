import { BenchmarkGame, HardwareComparison } from '../types';
import { INITIAL_BENCHMARKS, INITIAL_HARDWARE_COMPARISON } from './seed-data';
import { runQuery } from './neon';

export async function getHardwareBenchmarks(): Promise<BenchmarkGame[]> {
  const rows = await runQuery<any>(
    'SELECT * FROM hardware_benchmarks WHERE creator_id IS NULL ORDER BY id ASC'
  );
  if (rows && rows.length > 0) {
    return rows.map((r, i) => {
      const fallback = INITIAL_BENCHMARKS[i] || INITIAL_BENCHMARKS[0];
      const fps = Number(r.fps_score) || fallback.fps4k;
      return {
        id: `bench-${r.id}`,
        title: r.hardware_name || fallback.title,
        gpuNote: fallback.gpuNote || 'RTX 40-Series Rig',
        fps4k: fps,
        fps1440p: Math.round(fps * 1.5),
        fps1080p: Math.round(fps * 2.0),
        barColor: fallback.barColor || '#f59e0b',
      };
    });
  }
  return INITIAL_BENCHMARKS;
}

export async function getHardwareComparison(slug = 'rtx-5090-vs-4090'): Promise<HardwareComparison> {
  const rows = await runQuery<any>(
    'SELECT * FROM hardware_comparisons WHERE slug = $1 LIMIT 1',
    [slug]
  );
  if (rows && rows.length > 0) {
    const row = rows[0];
    const deviceA = typeof row.device_a === 'string' ? JSON.parse(row.device_a) : row.device_a;
    const deviceB = typeof row.device_b === 'string' ? JSON.parse(row.device_b) : row.device_b;
    const metrics = typeof row.metrics === 'string' ? JSON.parse(row.metrics) : row.metrics;
    return {
      id: row.id,
      title: row.title,
      deviceA,
      deviceB,
      metrics,
    };
  }
  return INITIAL_HARDWARE_COMPARISON;
}
