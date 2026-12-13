export const vitalDefinitions = [
  { id: 'bp', label: 'Blood pressure', unit: 'mmHg', icon: 'activity', fields: ['systolic', 'diastolic'] },
  { id: 'hr', label: 'Heart rate', unit: 'bpm', icon: 'heart', fields: ['value'] },
  { id: 'glucose', label: 'Blood glucose', unit: 'mg/dL', icon: 'droplet', fields: ['value'] },
  { id: 'spo2', label: 'Oxygen saturation', unit: '%', icon: 'wind', fields: ['value'] },
  { id: 'temperature', label: 'Temperature', unit: '°C', icon: 'thermometer', fields: ['value'] },
  { id: 'weight', label: 'Weight', unit: 'kg', icon: 'scale', fields: ['value'] }
]

export function meanArterialPressure(systolic, diastolic) {
  const s = Number(systolic), d = Number(diastolic)
  if (!Number.isFinite(s) || !Number.isFinite(d) || s <= 0 || d <= 0 || s < d) return null
  return Math.round((s + 2 * d) / 3)
}

export function formatVital(record) {
  if (record.type === 'bp') return `${record.systolic}/${record.diastolic}`
  return String(record.value ?? '—')
}

export function createVitalRecord(input) {
  return { ...input, id: crypto.randomUUID(), recordedAt: new Date().toISOString(), source: 'manual' }
}