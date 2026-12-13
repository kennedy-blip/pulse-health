<script setup>
import { computed, onMounted, ref } from 'vue'
import {
  Activity, HeartPulse, Droplets, Wind, Thermometer, Scale, Plus, Search,
  Bell, ChevronDown, ArrowUpRight, Clock3, ShieldCheck, FlaskConical,
  Pill, FileText, Settings2, X, Check, Menu, Download, AlertCircle,
  CalendarDays, Sparkles, LockKeyhole
} from 'lucide-vue-next'
import { createVitalRecord, formatVital, meanArterialPressure, vitalDefinitions } from './engines/vitals'
import { getRecords, saveRecord } from './db/localVault'

const activeTab = ref('Overview')
const showLog = ref(false)
const selectedType = ref('bp')
const systolic = ref('120')
const diastolic = ref('80')
const reading = ref('72')
const note = ref('')
const records = ref([])
const saving = ref(false)
const toast = ref('')
const search = ref('')
const mobileMenu = ref(false)

const nav = [
  { label: 'Overview', icon: Activity },
  { label: 'Vitals', icon: HeartPulse },
  { label: 'Lab results', icon: FlaskConical },
  { label: 'Medications', icon: Pill },
  { label: 'Reports', icon: FileText }
]
const demoVitals = [
  { id:'demo-bp', type:'bp', systolic:128, diastolic:82, recordedAt:new Date(Date.now()-7200000).toISOString(), source:'demo' },
  { id:'demo-hr', type:'hr', value:68, recordedAt:new Date(Date.now()-7200000).toISOString(), source:'demo' },
  { id:'demo-glucose', type:'glucose', value:94, recordedAt:new Date(Date.now()-7200000).toISOString(), source:'demo' },
  { id:'demo-spo2', type:'spo2', value:98, recordedAt:new Date(Date.now()-7200000).toISOString(), source:'demo' }
]
const latest = computed(() => {
  const all = [...records.value, ...demoVitals]
  const result = {}
  for (const item of all.sort((a,b) => b.recordedAt.localeCompare(a.recordedAt))) if (!result[item.type]) result[item.type] = item
  return result
})
const filteredRecords = computed(() => [...records.value].filter(r => {
  const label = vitalDefinitions.find(v => v.id === r.type)?.label || ''
  return label.toLowerCase().includes(search.value.toLowerCase())
}).sort((a,b) => b.recordedAt.localeCompare(a.recordedAt)))
const mapIcon = { bp: HeartPulse, hr: Activity, glucose: Droplets, spo2: Wind, temperature: Thermometer, weight: Scale }
const currentDefinition = computed(() => vitalDefinitions.find(v => v.id === selectedType.value))
function timeAgo(value) {
  const mins = Math.max(0, Math.floor((Date.now() - new Date(value).getTime()) / 60000))
  if (mins < 60) return `${mins}m ago`
  if (mins < 1440) return `${Math.floor(mins/60)}h ago`
  return `${Math.floor(mins/1440)}d ago`
}
function displayValue(type) {
  const item = latest.value[type]
  if (!item) return '—'
  return formatVital(item)
}
function unit(type) { return vitalDefinitions.find(v => v.id === type)?.unit || '' }
function openLog(type = 'bp') {
  selectedType.value = type
  showLog.value = true
}
async function load() {
  try { records.value = await getRecords() } catch { toast.value = 'Local storage is unavailable in this browser.' }
}
async function submitVital() {
  saving.value = true
  try {
    const input = selectedType.value === 'bp'
      ? { type:'bp', systolic:Number(systolic.value), diastolic:Number(diastolic.value), note:note.value }
      : { type:selectedType.value, value:Number(reading.value), note:note.value }
    if (selectedType.value === 'bp' && (!input.systolic || !input.diastolic || input.systolic < input.diastolic)) throw new Error('Enter valid blood pressure values.')
    if (selectedType.value !== 'bp' && (!Number.isFinite(input.value) || input.value <= 0)) throw new Error('Enter a valid reading.')
    const record = createVitalRecord(input)
    await saveRecord(record)
    records.value = [record, ...records.value]
    showLog.value = false
    note.value = ''
    toast.value = 'Reading saved on this device.'
    setTimeout(() => toast.value = '', 2600)
  } catch (error) { toast.value = error.message || 'Could not save this reading.' }
  finally { saving.value = false }
}
function exportRecords() {
  const blob = new Blob([JSON.stringify(records.value, null, 2)], { type:'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url; a.download = 'pulse-health-records.json'; a.click()
  URL.revokeObjectURL(url)
}
onMounted(load)
</script>

<template>
  <div class="app-shell">
    <aside class="sidebar" :class="{ 'sidebar-open': mobileMenu }">
      <div class="brand">
        <div class="brand-mark"><Activity :size="21" /></div>
        <div><strong>pulse<span>·</span>health</strong><small>PERSONAL HEALTHSPACE</small></div>
        <button class="icon-btn close-menu" @click="mobileMenu=false"><X :size="18"/></button>
      </div>
      <div class="workspace-label">WORKSPACE</div>
      <div class="patient-switch">
        <div class="avatar">AM</div>
        <div class="patient-meta"><strong>Alex Mercer</strong><span>Demo patient · 48 years</span></div>
        <ChevronDown :size="16" class="muted"/>
      </div>
      <div class="nav-label">YOUR HEALTH</div>
      <button v-for="item in nav" :key="item.label" class="nav-item" :class="{active:activeTab===item.label}" @click="activeTab=item.label;mobileMenu=false">
        <component :is="item.icon" :size="18"/><span>{{item.label}}</span><span v-if="item.label==='Lab results'" class="nav-count">4</span>
      </button>
      <div class="sidebar-bottom">
        <div class="privacy-card"><div class="privacy-icon"><ShieldCheck :size="17"/></div><div><strong>Your data stays local</strong><span>Stored in this browser on this device.</span></div></div>
        <button class="nav-item" @click="activeTab='Settings'"><Settings2 :size="18"/><span>Settings</span></button>
        <div class="profile-row"><div class="avatar avatar-small">AM</div><div><strong>Alex Mercer</strong><span>Demo workspace</span></div><ChevronDown :size="15" class="muted"/></div>
      </div>
    </aside>

    <main class="main-area">
      <header class="topbar">
        <button class="icon-btn mobile-menu" @click="mobileMenu=true"><Menu :size="20"/></button>
        <div class="breadcrumb">Workspace <span>/</span> <b>{{activeTab}}</b></div>
        <div class="top-actions"><div class="offline-pill"><span></span> Local mode</div><button class="icon-btn" aria-label="Notifications"><Bell :size="18"/></button><div class="top-avatar">AM</div></div>
      </header>

      <div class="content-wrap">
        <div class="page-heading">
          <div><div class="eyebrow"><span class="live-dot"></span> YOUR HEALTH OVERVIEW</div><h1>{{activeTab==='Overview'?'Good morning, Alex.':activeTab}}</h1><p class="subheading">A clear picture of your health, all in one place.</p></div>
          <button class="primary-btn" @click="openLog()"><Plus :size="18"/> Quick log vitals</button>
        </div>

        <div class="notice"><ShieldCheck :size="17"/><span><b>Demo workspace</b> — Sample observations are illustrative, not actual patient measurements.</span><button @click="toast='Demo data is illustrative and can be replaced with your own records.'">Learn more</button></div>

        <template v-if="activeTab==='Overview' || activeTab==='Vitals'">
          <section class="section-head"><div><h2>Vitals snapshot</h2><p>Most recent readings across your health metrics</p></div><button class="text-btn" @click="activeTab='Vitals'">View history <ArrowUpRight :size="15"/></button></section>
          <div class="vitals-grid">
            <article class="vital-card bp-card">
              <div class="card-top"><div class="metric-icon teal"><HeartPulse :size="19"/></div><span class="metric-label">BLOOD PRESSURE</span><span class="card-menu">•••</span></div>
              <div class="metric-value">{{displayValue('bp')}} <small>mmHg</small></div>
              <div class="metric-foot"><span class="status status-neutral">Demo reading</span><span>{{timeAgo(latest.bp.recordedAt)}}</span></div>
              <div class="mini-range"><span style="width:58%"></span></div>
              <div class="range-caption"><span>Reference context varies</span><span>View details</span></div>
            </article>
            <article class="vital-card">
              <div class="card-top"><div class="metric-icon rose"><Activity :size="19"/></div><span class="metric-label">HEART RATE</span></div>
              <div class="metric-value">{{displayValue('hr')}} <small>bpm</small></div>
              <div class="metric-foot"><span class="status status-neutral">Demo reading</span><span>{{timeAgo(latest.hr.recordedAt)}}</span></div>
              <div class="sparkline"><svg viewBox="0 0 180 36" preserveAspectRatio="none"><path d="M0 24 L12 21 L24 24 L36 9 L48 26 L60 20 L72 22 L84 12 L96 25 L108 21 L120 23 L132 8 L144 25 L156 19 L168 22 L180 12" /></svg></div>
            </article>
            <article class="vital-card">
              <div class="card-top"><div class="metric-icon amber"><Droplets :size="19"/></div><span class="metric-label">BLOOD GLUCOSE</span></div>
              <div class="metric-value">{{displayValue('glucose')}} <small>mg/dL</small></div>
              <div class="metric-foot"><span class="status status-neutral">Demo reading</span><span>{{timeAgo(latest.glucose.recordedAt)}}</span></div>
              <div class="metric-note">Interpretation depends on fasting status and clinical context.</div>
            </article>
            <article class="vital-card">
              <div class="card-top"><div class="metric-icon blue"><Wind :size="19"/></div><span class="metric-label">OXYGEN SATURATION</span></div>
              <div class="metric-value">{{displayValue('spo2')}} <small>%</small></div>
              <div class="metric-foot"><span class="status status-neutral">Demo reading</span><span>{{timeAgo(latest.spo2.recordedAt)}}</span></div>
              <div class="metric-note">No connected sensor — manual entry only.</div>
            </article>
          </div>

          <div class="dashboard-columns">
            <section class="panel trend-panel">
              <div class="panel-heading"><div><h2>Recent activity</h2><p>Your manually recorded readings</p></div><button class="icon-btn"><CalendarDays :size="17"/></button></div>
              <div v-if="records.length===0" class="empty-state"><div class="empty-icon"><Activity :size="22"/></div><strong>No personal readings yet</strong><span>Log a vital to start building your history.</span><button class="text-btn" @click="openLog()">Add first reading <ArrowUpRight :size="14"/></button></div>
              <div v-else class="activity-list"><div v-for="r in records.slice(0,5)" :key="r.id" class="activity-row"><div class="activity-icon"><component :is="mapIcon[r.type] || Activity" :size="17"/></div><div class="activity-copy"><strong>{{vitalDefinitions.find(v=>v.id===r.type)?.label}}</strong><span>{{new Date(r.recordedAt).toLocaleString()}}</span></div><b>{{formatVital(r)}} <small>{{unit(r.type)}}</small></b></div></div>
            </section>
            <section class="panel actions-panel">
              <div class="panel-heading"><div><h2>Quick actions</h2><p>Keep your records up to date</p></div><Sparkles :size="18" class="muted"/></div>
              <button class="action-row" @click="openLog('bp')"><div class="action-icon teal"><HeartPulse :size="18"/></div><div><strong>Log blood pressure</strong><span>Record systolic and diastolic</span></div><ArrowUpRight :size="16"/></button>
              <button class="action-row" @click="activeTab='Lab results'"><div class="action-icon violet"><FlaskConical :size="18"/></div><div><strong>Review lab results</strong><span>Browse your biomarker records</span></div><ArrowUpRight :size="16"/></button>
              <button class="action-row" @click="activeTab='Medications'"><div class="action-icon amber"><Pill :size="18"/></div><div><strong>Medication list</strong><span>Keep a personal medication record</span></div><ArrowUpRight :size="16"/></button>
            </section>
          </div>
        </template>

        <template v-else-if="activeTab==='Lab results'">
          <section class="panel lab-panel"><div class="panel-heading"><div><h2>Lab biomarker directory</h2><p>Illustrative sample panel · Replace with your own report values</p></div><span class="status status-neutral">Sample data</span></div>
            <div class="lab-list">
              <div v-for="lab in [{n:'Sodium',v:'140',u:'mmol/L',r:'135–145',code:'2951-2'},{n:'Potassium',v:'4.2',u:'mmol/L',r:'3.5–5.1',code:'2823-3'},{n:'Creatinine',v:'0.9',u:'mg/dL',r:'Lab-specific',code:'2160-0'},{n:'Fasting glucose',v:'94',u:'mg/dL',r:'Lab-specific',code:'1558-6'},{n:'Total cholesterol',v:'184',u:'mg/dL',r:'Lab-specific',code:'2093-3'},{n:'HDL cholesterol',v:'52',u:'mg/dL',r:'Lab-specific',code:'2085-9'}]" :key="lab.n" class="lab-row"><div><strong>{{lab.n}}</strong><span>LOINC {{lab.code}}</span></div><b>{{lab.v}} <small>{{lab.u}}</small></b><span class="lab-range">{{lab.r}}</span><span class="status status-neutral">Example</span></div>
            </div><p class="panel-footnote">Reference intervals vary by laboratory, method, age and clinical context. These example values are not medical guidance.</p>
          </section>
        </template>
        <template v-else-if="activeTab==='Medications'">
          <section class="panel placeholder-panel"><div class="empty-icon"><Pill :size="23"/></div><h2>Medication record</h2><p>Keep a list of medicines and prescribed instructions for reference. This build does not validate interactions, recommend doses, or send medication alarms.</p><button class="secondary-btn" @click="toast='Medication entry is planned for the next build phase.'"><Plus :size="16"/> Add medication</button></section>
        </template>
        <template v-else-if="activeTab==='Reports'">
          <section class="panel placeholder-panel"><div class="empty-icon"><FileText :size="23"/></div><h2>Your health records</h2><p>Export the readings saved on this device as a JSON backup.</p><button class="secondary-btn" @click="exportRecords"><Download :size="16"/> Export local records</button></section>
        </template>
        <template v-else>
          <section class="panel placeholder-panel"><div class="empty-icon"><LockKeyhole :size="23"/></div><h2>Privacy & settings</h2><p>Records are currently stored in this browser's IndexedDB. Encryption, passphrase recovery and secure cross-device sync are not yet implemented. Avoid entering identifiable health information.</p></section>
        </template>
        <footer class="footer-note"><span>Pulse-Health · Build 1.0.0</span><span>For personal organization and educational visualization only — not a substitute for professional medical diagnosis or emergency services.</span></footer>
      </div>
    </main>

    <div v-if="showLog" class="modal-backdrop" @click.self="showLog=false">
      <section class="log-modal"><div class="modal-head"><div><span class="eyebrow">PERSONAL RECORD</span><h2>Log a vital</h2></div><button class="icon-btn" @click="showLog=false"><X :size="19"/></button></div>
        <label class="field-label">WHAT WOULD YOU LIKE TO RECORD?</label>
        <div class="type-grid"><button v-for="v in vitalDefinitions" :key="v.id" :class="{chosen:selectedType===v.id}" @click="selectedType=v.id"><component :is="mapIcon[v.id]" :size="17"/><span>{{v.label}}</span></button></div>
        <div v-if="selectedType==='bp'" class="input-pair"><label> Systolic (mmHg)<input v-model="systolic" type="number" inputmode="numeric" placeholder="120"></label><label>Diastolic (mmHg)<input v-model="diastolic" type="number" inputmode="numeric" placeholder="80"></label></div>
        <label v-else class="field-label value-field">VALUE ({{currentDefinition?.unit}})<input v-model="reading" type="number" step="any" inputmode="decimal" placeholder="Enter reading"></label>
        <label class="field-label note-field">NOTE <span>OPTIONAL</span><textarea v-model="note" rows="2" placeholder="Add context, e.g. after a walk..."></textarea></label>
        <div class="modal-disclaimer"><AlertCircle :size="16"/> Values are saved as personal records and are not interpreted as a diagnosis.</div>
        <div class="modal-actions"><button class="secondary-btn" @click="showLog=false">Cancel</button><button class="primary-btn" :disabled="saving" @click="submitVital"><Check :size="17"/>{{saving?'Saving…':'Save reading'}}</button></div>
      </section>
    </div>
    <transition name="toast"><div v-if="toast" class="toast-message"><Check :size="16"/>{{toast}}<button @click="toast=''"><X :size="15"/></button></div></transition>
  </div>
</template>