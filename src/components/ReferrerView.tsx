'use client';

import { useState, useMemo } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Line, Bar } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend, Filler);

/* ────── TP Kids Color Palette ────── */
const TP = {
  blue: '#3A6EA4', skyBlue: '#B6CAE3', lightBlue: '#D6E5F7',
  cream: '#FEF8EE', green: '#8CD1C8', yellow: '#FDBE67',
  peach: '#FBCCC5', red: '#DD5759', darkPurple: '#B26CA6',
  lightPurple: '#DDBBD9', bubblegum: '#F6AACB', maroon: '#D46476',
  text: '#333333', navy: '#1B2A4A',
};

/* ═══════════════════════════════════════════════════════════════════════
   HARDCODED REFERRER DATA — source of truth from Salesforce exports
   (matches submission-dashboard.html referrerData object)
   ═══════════════════════════════════════════════════════════════════════ */

interface RefMonth {
  total: number;
  Parent: number;
  'Dental Office': number;
  'Airway Ambassador': number;
  Influencer: number;
  Podcast: number;
  Instagram: number;
  TikTok: number;
  Facebook: number;
  'Meta Ad': number;
  'Online Search': number;
  'Unknown Referral': number;
  'Unknown Professional Referral': number;
  Other: number;
  [key: string]: number;
}

const REFERRER_DATA: Record<string, RefMonth> = {
  // Source: Salesforce "Monthly Submissions by Referral Type" export, November 30, 2026
  "2023-01": {total:24, Parent:8, "Dental Office":6, "Airway Ambassador":9, Influencer:0, Podcast:0, Instagram:0, TikTok:0, Facebook:0, "Meta Ad":0, "Online Search":0, "Unknown Referral":0, "Unknown Professional Referral":0, Other:0, MYO:1},
  "2023-02": {total:60, Parent:19, "Dental Office":19, "Airway Ambassador":20, Influencer:0, Podcast:0, Instagram:0, TikTok:0, Facebook:0, "Meta Ad":0, "Online Search":1, "Unknown Referral":0, "Unknown Professional Referral":0, Other:0, MYO:1},
  "2023-03": {total:51, Parent:18, "Dental Office":18, "Airway Ambassador":10, Influencer:0, Podcast:0, Instagram:0, TikTok:0, Facebook:0, "Meta Ad":0, "Online Search":1, "Unknown Referral":0, "Unknown Professional Referral":0, Other:1, MYO:3},
  "2023-04": {total:20, Parent:1, "Dental Office":3, "Airway Ambassador":15, Influencer:0, Podcast:0, Instagram:0, TikTok:0, Facebook:0, "Meta Ad":0, "Online Search":0, "Unknown Referral":0, "Unknown Professional Referral":0, Other:0, MYO:1},
  "2023-05": {total:30, Parent:4, "Dental Office":4, "Airway Ambassador":14, Influencer:2, Podcast:0, Instagram:0, TikTok:0, Facebook:0, "Meta Ad":0, "Online Search":6, "Unknown Referral":0, "Unknown Professional Referral":0, Other:0},
  "2023-06": {total:239, Parent:4, "Dental Office":2, "Airway Ambassador":218, Influencer:0, Podcast:1, Instagram:0, TikTok:1, Facebook:0, "Meta Ad":0, "Online Search":7, "Unknown Referral":4, "Unknown Professional Referral":0, Other:2},
  "2023-07": {total:143, Parent:9, "Dental Office":5, "Airway Ambassador":81, Influencer:0, Podcast:0, Instagram:6, TikTok:6, Facebook:1, "Meta Ad":0, "Online Search":30, "Unknown Referral":3, "Unknown Professional Referral":0, Other:1, "Health Care Professional":1},
  "2023-08": {total:44, Parent:10, "Dental Office":6, "Airway Ambassador":15, Influencer:0, Podcast:0, Instagram:0, TikTok:0, Facebook:0, "Meta Ad":0, "Online Search":11, "Unknown Referral":0, "Unknown Professional Referral":0, Other:0, "Health Care Professional":1, MYO:1},
  "2023-09": {total:51, Parent:6, "Dental Office":5, "Airway Ambassador":22, Influencer:1, Podcast:0, Instagram:1, TikTok:1, Facebook:1, "Meta Ad":0, "Online Search":13, "Unknown Referral":0, "Unknown Professional Referral":0, Other:0, MYO:1},
  "2023-10": {total:70, Parent:11, "Dental Office":9, "Airway Ambassador":16, Influencer:6, Podcast:0, Instagram:3, TikTok:2, Facebook:3, "Meta Ad":0, "Online Search":17, "Unknown Referral":0, "Unknown Professional Referral":1, Other:0, "Health Care Professional":1, MYO:1},
  "2023-11": {total:363, Parent:15, "Dental Office":4, "Airway Ambassador":22, Influencer:293, Podcast:0, Instagram:12, TikTok:1, Facebook:1, "Meta Ad":0, "Online Search":13, "Unknown Referral":0, "Unknown Professional Referral":0, Other:0, "Health Care Professional":1, MYO:1},
  "2023-12": {total:1245, Parent:49, "Dental Office":12, "Airway Ambassador":22, Influencer:1032, Podcast:0, Instagram:36, TikTok:2, Facebook:5, "Meta Ad":0, "Online Search":54, "Unknown Referral":12, "Unknown Professional Referral":2, Other:0, "Health Care Professional":15, MYO:4},
  "2024-01": {total:618, Parent:52, "Dental Office":13, "Airway Ambassador":14, Influencer:429, Podcast:0, Instagram:33, TikTok:0, Facebook:6, "Meta Ad":0, "Online Search":54, "Unknown Referral":8, "Unknown Professional Referral":0, Other:0, "Health Care Professional":8, MYO:1},
  "2024-02": {total:469, Parent:36, "Dental Office":6, "Airway Ambassador":15, Influencer:313, Podcast:0, Instagram:25, TikTok:0, Facebook:4, "Meta Ad":0, "Online Search":48, "Unknown Referral":3, "Unknown Professional Referral":1, Other:1, "Health Care Professional":15, MYO:2},
  "2024-03": {total:1852, Parent:51, "Dental Office":10, "Airway Ambassador":29, Influencer:1587, Podcast:0, Instagram:57, TikTok:1, Facebook:10, "Meta Ad":0, "Online Search":68, "Unknown Referral":18, "Unknown Professional Referral":8, Other:0, "Health Care Professional":12, MYO:1},
  "2024-04": {total:864, Parent:78, "Dental Office":9, "Airway Ambassador":33, Influencer:557, Podcast:0, Instagram:59, TikTok:0, Facebook:6, "Meta Ad":0, "Online Search":84, "Unknown Referral":17, "Unknown Professional Referral":9, Other:0, "Health Care Professional":11, MYO:1},
  "2024-05": {total:991, Parent:78, "Dental Office":19, "Airway Ambassador":32, Influencer:638, Podcast:1, Instagram:91, TikTok:1, Facebook:4, "Meta Ad":0, "Online Search":89, "Unknown Referral":22, "Unknown Professional Referral":3, Other:0, "Health Care Professional":9, MYO:3, SLP:1},
  "2024-06": {total:1635, Parent:105, "Dental Office":21, "Airway Ambassador":24, Influencer:1228, Podcast:0, Instagram:98, TikTok:1, Facebook:10, "Meta Ad":0, "Online Search":115, "Unknown Referral":15, "Unknown Professional Referral":4, Other:0, "Health Care Professional":13, MYO:1},
  "2024-07": {total:896, Parent:68, "Dental Office":67, "Airway Ambassador":35, Influencer:479, Podcast:3, Instagram:79, TikTok:0, Facebook:2, "Meta Ad":0, "Online Search":118, "Unknown Referral":27, "Unknown Professional Referral":7, Other:0, "Health Care Professional":11},
  "2024-08": {total:1224, Parent:50, "Dental Office":172, "Airway Ambassador":48, Influencer:551, Podcast:39, Instagram:110, TikTok:0, Facebook:6, "Meta Ad":0, "Online Search":170, "Unknown Referral":47, "Unknown Professional Referral":13, Other:0, "Health Care Professional":15, MYO:3},
  "2024-09": {total:1795, Parent:102, "Dental Office":138, "Airway Ambassador":72, Influencer:1113, Podcast:13, Instagram:106, TikTok:2, Facebook:5, "Meta Ad":0, "Online Search":192, "Unknown Referral":36, "Unknown Professional Referral":9, Other:0, "Health Care Professional":5, MYO:2},
  "2024-10": {total:949, Parent:53, "Dental Office":96, "Airway Ambassador":33, Influencer:486, Podcast:13, Instagram:62, TikTok:1, Facebook:4, "Meta Ad":0, "Online Search":148, "Unknown Referral":43, "Unknown Professional Referral":8, Other:0, "Health Care Professional":2},
  "2024-11": {total:932, Parent:67, "Dental Office":108, "Airway Ambassador":40, Influencer:354, Podcast:10, Instagram:102, TikTok:3, Facebook:5, "Meta Ad":0, "Online Search":168, "Unknown Referral":53, "Unknown Professional Referral":14, Other:0, "Health Care Professional":4, MYO:3, SLP:1},
  "2024-12": {total:1148, Parent:74, "Dental Office":84, "Airway Ambassador":67, Influencer:512, Podcast:4, Instagram:127, TikTok:0, Facebook:7, "Meta Ad":0, "Online Search":203, "Unknown Referral":52, "Unknown Professional Referral":11, Other:0, "Health Care Professional":3, MYO:4},
  "2025-01": {total:1422, Parent:104, "Dental Office":105, "Airway Ambassador":60, Influencer:511, Podcast:6, Instagram:180, TikTok:4, Facebook:21, "Meta Ad":0, "Online Search":298, "Unknown Referral":107, "Unknown Professional Referral":14, Other:0, "Health Care Professional":6, MYO:6},
  "2025-02": {total:1550, Parent:74, "Dental Office":113, "Airway Ambassador":70, Influencer:601, Podcast:28, Instagram:185, TikTok:31, Facebook:11, "Meta Ad":0, "Online Search":328, "Unknown Referral":84, "Unknown Professional Referral":19, Other:0, "Brand Ambassador":1, "Health Care Professional":4, MYO:1},
  "2025-03": {total:1498, Parent:87, "Dental Office":236, "Airway Ambassador":66, Influencer:516, Podcast:32, Instagram:150, TikTok:12, Facebook:6, "Meta Ad":0, "Online Search":281, "Unknown Referral":86, "Unknown Professional Referral":20, Other:0, "Health Care Professional":4, MYO:2},
  "2025-04": {total:1641, Parent:85, "Dental Office":385, "Airway Ambassador":60, Influencer:502, Podcast:51, Instagram:119, TikTok:8, Facebook:12, "Meta Ad":0, "Online Search":250, "Unknown Referral":134, "Unknown Professional Referral":26, Other:0, "Health Care Professional":5, MYO:4},
  "2025-05": {total:1317, Parent:64, "Dental Office":286, "Airway Ambassador":49, Influencer:428, Podcast:7, Instagram:121, TikTok:5, Facebook:10, "Meta Ad":0, "Online Search":256, "Unknown Referral":57, "Unknown Professional Referral":21, Other:0, "Health Care Professional":4, MYO:9},
  "2025-06": {total:1031, Parent:63, "Dental Office":252, "Airway Ambassador":48, Influencer:327, Podcast:7, Instagram:78, TikTok:6, Facebook:8, "Meta Ad":0, "Online Search":175, "Unknown Referral":44, "Unknown Professional Referral":20, Other:0, "Health Care Professional":2, MYO:1},
  "2025-07": {total:2572, Parent:102, "Dental Office":241, "Airway Ambassador":29, Influencer:894, Podcast:718, Instagram:145, TikTok:7, Facebook:10, "Meta Ad":0, "Online Search":291, "Unknown Referral":112, "Unknown Professional Referral":19, Other:0, "Health Care Professional":3, MYO:1},
  "2025-08": {total:2459, Parent:90, "Dental Office":321, "Airway Ambassador":48, Influencer:430, Podcast:1003, Instagram:119, TikTok:7, Facebook:5, "Meta Ad":0, "Online Search":293, "Unknown Referral":116, "Unknown Professional Referral":19, Other:2, "Health Care Professional":1, MYO:5},
  "2025-09": {total:1543, Parent:72, "Dental Office":392, "Airway Ambassador":39, Influencer:285, Podcast:359, Instagram:91, TikTok:0, Facebook:4, "Meta Ad":1, "Online Search":197, "Unknown Referral":75, "Unknown Professional Referral":27, Other:0, MYO:1},
  "2025-10": {total:1462, Parent:73, "Dental Office":507, "Airway Ambassador":44, Influencer:267, Podcast:198, Instagram:81, TikTok:1, Facebook:10, "Meta Ad":0, "Online Search":197, "Unknown Referral":60, "Unknown Professional Referral":18, Other:0, "Health Care Professional":2, MYO:4},
  "2025-11": {total:1580, Parent:74, "Dental Office":457, "Airway Ambassador":39, Influencer:484, Podcast:136, Instagram:63, TikTok:0, Facebook:12, "Meta Ad":0, "Online Search":219, "Unknown Referral":69, "Unknown Professional Referral":25, Other:0, "Health Care Professional":2},
  "2025-12": {total:1221, Parent:57, "Dental Office":449, "Airway Ambassador":30, Influencer:270, Podcast:76, Instagram:79, TikTok:2, Facebook:9, "Meta Ad":8, "Online Search":170, "Unknown Referral":47, "Unknown Professional Referral":22, Other:0, MYO:2},
  "2026-01": {total:1407, Parent:77, "Dental Office":367, "Airway Ambassador":53, Influencer:309, Podcast:150, Instagram:87, TikTok:2, Facebook:16, "Meta Ad":13, "Online Search":232, "Unknown Referral":74, "Unknown Professional Referral":23, Other:0, "Health Care Professional":3, MYO:1},
  "2026-02": {total:1505, Parent:63, "Dental Office":314, "Airway Ambassador":62, Influencer:511, Podcast:96, Instagram:70, TikTok:3, Facebook:25, "Meta Ad":5, "Online Search":284, "Unknown Referral":46, "Unknown Professional Referral":26, Other:0},
  "2026-03": {total:1601, Parent:71, "Dental Office":316, "Airway Ambassador":70, Influencer:462, Podcast:167, Instagram:74, TikTok:1, Facebook:11, "Meta Ad":2, "Online Search":338, "Unknown Referral":54, "Unknown Professional Referral":21, Other:0, "Health Care Professional":8, MYO:6},
  "2026-04": {total:1227, Parent:73, "Dental Office":255, "Airway Ambassador":68, Influencer:234, Podcast:129, Instagram:39, TikTok:1, Facebook:9, "Meta Ad":0, "Online Search":298, "Unknown Referral":67, "Unknown Professional Referral":24, Other:0, "Google Ad":20, "Health Care Professional":7, MYO:3},
  "2026-05": {total:1124, Parent:49, "Dental Office":212, "Airway Ambassador":53, Influencer:269, Podcast:127, Instagram:55, TikTok:4, Facebook:13, "Meta Ad":1, "Online Search":250, "Unknown Referral":46, "Unknown Professional Referral":10, Other:0, "Google Ad":28, "Health Care Professional":3, MYO:4},
  "2026-06": {total:1476, Parent:84, "Dental Office":227, "Airway Ambassador":47, Influencer:308, Podcast:279, Instagram:54, TikTok:1, Facebook:3, "Meta Ad":0, "Online Search":326, "Unknown Referral":45, "Unknown Professional Referral":14, Other:0, "Google Ad":81, "Health Care Professional":2, MYO:5},
  "2026-07": {total:1965, Parent:106, "Dental Office":389, "Airway Ambassador":91, Influencer:601, Podcast:161, Instagram:77, TikTok:1, Facebook:22, "Meta Ad":4, "Online Search":330, "Unknown Referral":64, "Unknown Professional Referral":17, Other:0, "Brand Ambassador":4, "Google Ad":93, "Health Care Professional":2, MYO:3},
  "2026-08": {total:1663, Parent:62, "Dental Office":362, "Airway Ambassador":51, Influencer:525, Podcast:168, Instagram:64, TikTok:0, Facebook:10, "Meta Ad":2, "Online Search":274, "Unknown Referral":39, "Unknown Professional Referral":13, Other:0, "Brand Ambassador":3, "Google Ad":89, "Health Care Professional":1},
  "2026-09": {total:1340, Parent:72, "Dental Office":291, "Airway Ambassador":31, Influencer:227, Podcast:284, Instagram:34, TikTok:2, Facebook:5, "Meta Ad":0, "Online Search":267, "Unknown Referral":50, "Unknown Professional Referral":7, Other:3, "Brand Ambassador":10, "Google Ad":55, MYO:2},
  "2026-10": {total:1079, Parent:44, "Dental Office":266, "Airway Ambassador":35, Influencer:170, Podcast:126, Instagram:25, TikTok:5, Facebook:9, "Meta Ad":2, "Online Search":287, "Unknown Referral":54, "Unknown Professional Referral":17, Other:0, "Brand Ambassador":4, "Google Ad":30, "Health Care Professional":2, MYO:3},
  "2026-11": {total:1019, Parent:38, "Dental Office":280, "Airway Ambassador":35, Influencer:205, Podcast:112, Instagram:38, TikTok:2, Facebook:7, "Meta Ad":7, "Online Search":221, "Unknown Referral":21, "Unknown Professional Referral":13, Other:0, "Brand Ambassador":1, "Google Ad":34, "Health Care Professional":2, MYO:3},
};

/* ────── Current month projection ────── */
// Update these when changing the current partial month
const CURRENT_MONTH_KEY = '2026-11';
const CURRENT_MONTH_DAYS_TRACKED = 30;
const CURRENT_MONTH_DAYS_TOTAL = 30;

function buildProjected(monthKey: string, daysTracked: number, daysTotal: number): { actual: RefMonth; projected: RefMonth } {
  const monthData = REFERRER_DATA[monthKey];
  if (!monthData) return { actual: {} as RefMonth, projected: {} as RefMonth };
  const pace = daysTotal / daysTracked;
  const srcKeys = [
    'Parent', 'Dental Office', 'Airway Ambassador', 'Influencer', 'Podcast',
    'Instagram', 'TikTok', 'Facebook', 'Meta Ad', 'Online Search',
    'Unknown Referral', 'Unknown Professional Referral', 'Google Ad',
  ];

  const actual: Record<string, number> = { total: monthData.total };
  const projected: Record<string, number> = { total: 0 };

  let scaledSum = 0;
  srcKeys.forEach((k) => {
    const v = monthData[k] || 0;
    actual[k] = v;
    const proj = Math.round(v * pace);
    projected[k] = proj;
    projected.total += proj;
    scaledSum += v;
  });

  actual.Other = Math.max(0, monthData.total - scaledSum);
  projected.Other = Math.round(actual.Other * pace);

  return { actual: actual as unknown as RefMonth, projected: projected as unknown as RefMonth };
}

const { actual: currentMonthActual, projected: currentMonthProjected } = buildProjected(CURRENT_MONTH_KEY, CURRENT_MONTH_DAYS_TRACKED, CURRENT_MONTH_DAYS_TOTAL);

// Aliases removed — use currentMonthActual / currentMonthProjected directly

const ALL_DATA: Record<string, RefMonth> = { ...REFERRER_DATA };

/* ────── Chart source definitions ────── */

const CHART_SOURCES = [
  { key: 'Dental Office', color: '#E5A04B', label: 'Dental Office' },
  { key: 'Online Search', color: TP.blue, label: 'Online Search' },
  { key: 'Influencer + Ambassador', color: TP.green, label: 'Influencer + Ambassador', combo: ['Influencer', 'Airway Ambassador'] },
  { key: 'Podcast', color: TP.darkPurple, label: 'Podcast' },
  { key: 'Google Ad', color: TP.red, label: 'Google Ad' },
  { key: 'Social Media', color: '#E57373', label: 'Social Media', combo: ['Instagram', 'Facebook', 'TikTok'] },
  { key: 'Parent', color: '#7BAFD4', label: 'Parent' },
  { key: 'Unknown Referral', color: '#999999', label: 'Unknown Referral', combo: ['Unknown Referral', 'Unknown Professional Referral'] },
];

const TABLE_SOURCES = [
  { key: 'Dental Office', color: '#E5A04B', label: 'Dental Office' },
  { key: 'Online Search', color: TP.blue, label: 'Online Search' },
  { key: 'Influencer', color: TP.green, label: 'Influencer' },
  { key: 'Podcast', color: TP.darkPurple, label: 'Podcast' },
  { key: 'Google Ad', color: TP.red, label: 'Google Ad' },
  { key: 'Instagram', color: '#E57373', label: 'Instagram' },
  { key: 'Airway Ambassador', color: '#5BA88C', label: 'Ambassador' },
  { key: 'Parent', color: '#7BAFD4', label: 'Parent' },
  { key: 'Facebook', color: '#4267B2', label: 'Facebook' },
  { key: 'TikTok', color: '#333333', label: 'TikTok' },
  { key: 'Meta Ad', color: '#EF9F27', label: 'Meta Ad' },
  { key: 'Unknown Referral', color: '#999999', label: 'Unknown Referral' },
  { key: 'Unknown Professional Referral', color: '#BBBBBB', label: 'Unknown Prof. Referral' },
];

const PER_SOURCE_DEFS = [
  { key: 'Dental Office', color: '#E5A04B', label: 'Dental Office' },
  { key: 'Online Search', color: TP.blue, label: 'Online Search' },
  { key: 'Influencer', color: TP.green, label: 'Influencer' },
  { key: 'Podcast', color: TP.darkPurple, label: 'Podcast' },
  { key: 'Google Ad', color: TP.red, label: 'Google Ad' },
  { key: 'Instagram', color: '#E57373', label: 'Instagram' },
  { key: 'Facebook', color: '#4267B2', label: 'Facebook' },
  { key: 'Airway Ambassador', color: '#5BA88C', label: 'Ambassador' },
  { key: 'Parent', color: '#7BAFD4', label: 'Parent' },
  { key: 'Meta Ad', color: '#EF9F27', label: 'Meta Ad' },
  { key: 'TikTok', color: '#333333', label: 'TikTok' },
  { key: 'Unknown Referral', color: '#999999', label: 'Unknown Referral' },
];


/* ────── Helpers ────── */

const allMonths = Object.keys(ALL_DATA).sort();

function fmtMonth(key: string): string {
  const [y, m] = key.split('-');
  const names = ['', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${names[parseInt(m)]} ${y.slice(2)}`;
}

function fmtMonthFull(key: string): string {
  const [y, m] = key.split('-');
  const names = ['', 'January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  return `${names[parseInt(m)]} ${y}`;
}

function getChartVal(d: RefMonth, src: typeof CHART_SOURCES[0]): number {
  if ('combo' in src && src.combo) {
    return src.combo.reduce((s, k) => s + (d[k] || 0), 0);
  }
  return d[src.key] || 0;
}

/* ═══════════════════════════════════════════════════════════════════════
   COMPONENT
   ═══════════════════════════════════════════════════════════════════════ */

export default function ReferrerView() {
  const [perSourceExpanded, setPerSourceExpanded] = useState(false);

  const latestKey = allMonths[allMonths.length - 1];
  const latest = ALL_DATA[latestKey];
  const isProjected = latestKey === CURRENT_MONTH_KEY && CURRENT_MONTH_DAYS_TRACKED < CURRENT_MONTH_DAYS_TOTAL;

  /* ──── Top source cards ──── */
  const topSources = useMemo(() => {
    return TABLE_SOURCES
      .map((s) => ({ ...s, val: latest[s.key] || 0, actual: isProjected ? (currentMonthActual[s.key as keyof RefMonth] || 0) : undefined }))
      .sort((a, b) => b.val - a.val)
      .slice(0, 6);
  }, [latest, isProjected]);

  /* ──── Growth line chart datasets ──── */
  const lineLabels = allMonths.map((m) => fmtMonth(m));

  const growthDatasets = CHART_SOURCES.map((src) => ({
    label: src.label,
    data: allMonths.map((m) => getChartVal(ALL_DATA[m], src)),
    borderColor: src.color,
    backgroundColor: src.color + '15',
    tension: 0.4,
    borderWidth: 2,
    fill: false,
    pointRadius: allMonths.map((m) => m === CURRENT_MONTH_KEY ? 5 : 3),
    pointBackgroundColor: allMonths.map((m) => m === CURRENT_MONTH_KEY ? src.color + '60' : src.color),
    pointBorderColor: allMonths.map((m) => m === CURRENT_MONTH_KEY ? src.color : src.color),
    pointStyle: allMonths.map((m) => m === CURRENT_MONTH_KEY ? 'rectRot' as const : 'circle' as const),
    segment: {
      borderDash: (ctx: { p1DataIndex: number }) => ctx.p1DataIndex === allMonths.length - 1 ? [6, 3] : undefined,
      borderColor: (ctx: { p1DataIndex: number }) => ctx.p1DataIndex === allMonths.length - 1 ? src.color + '80' : undefined,
    },
  }));

  /* ──── Parent vs Ambassador gap tracking ──── */
  // Corrected ambassador counts for 2026: pre-onboard submissions attributed back to Parent
  // Source: AmbassadorGrowth.tsx ambSubs (cross-referenced Full List onboard dates with Launch Bonus Tracker)
  const AMB_CORRECTED_2026: Record<string, number> = {
    '2026-01':37,'2026-02':43,'2026-03':43,'2026-04':44,'2026-05':41,'2026-06':38,'2026-07':69,'2026-08':37,
  };
  const pvAmbData = useMemo(() => {
    return allMonths.map((m) => {
      const rawAmb = ALL_DATA[m]?.['Airway Ambassador'] || 0;
      const correctedAmb = AMB_CORRECTED_2026[m];
      const a = correctedAmb !== undefined ? correctedAmb : rawAmb;
      const ambDiff = rawAmb - a; // submissions reclassified back to Parent
      const p = (ALL_DATA[m]?.Parent || 0) + ambDiff;
      const gap = p - a;
      const pct = p > 0 ? Math.round((a / p) * 100) : (a > 0 ? 999 : 0);
      return { parent: p, amb: a, gap, pct, crossed: a >= p };
    });
  }, []);

  const latestGap = pvAmbData[pvAmbData.length - 1];
  const gapTrend6 = pvAmbData.length >= 7 ? pvAmbData[pvAmbData.length - 7] : pvAmbData[0];
  const gapTrend6Label = pvAmbData.length >= 7 ? lineLabels[pvAmbData.length - 7] : lineLabels[0];
  const gapNarrowed = Math.abs(gapTrend6.gap) - Math.abs(latestGap.gap);
  const trendColor6 = gapNarrowed > 0 ? '#0F6E56' : gapNarrowed < 0 ? '#A32D2D' : '#666';
  const trendWord6 = gapNarrowed > 0 ? `Narrowed by ${gapNarrowed}` : gapNarrowed < 0 ? `Widened by ${Math.abs(gapNarrowed)}` : 'No change';

  // Parent vs Ambassador chart — last 15 months (use corrected data)
  const pvAmbSlice = allMonths.slice(-15);
  const pvAmbLabels = pvAmbSlice.map(fmtMonth);
  const pvAmbChartData = pvAmbData.slice(-15);

  /* ──── Per-source deep dives ──── */
  const perSourceSections = useMemo(() => {
    return PER_SOURCE_DEFS.map((src) => {
      const vals = allMonths.map((m) => ALL_DATA[m][src.key] || 0);
      const hasData = vals.some((v) => v > 0);
      if (!hasData) return null;

      const firstIdx = vals.findIndex((v) => v > 0);
      const trimMonths = allMonths.slice(firstIdx);
      const trimLabels = trimMonths.map(fmtMonth);
      const trimVals = vals.slice(firstIdx);

      const lastIdx = trimVals.length - 1;
      const currentVal = trimVals[lastIdx];
      const actualVal = isProjected ? (currentMonthActual[src.key as keyof RefMonth] || 0) : currentVal;

      // 3-month avg (excluding current)
      let avg3Sum = 0, avg3Count = 0;
      for (let i = Math.max(0, lastIdx - 3); i < lastIdx; i++) {
        if (trimVals[i] > 0) { avg3Sum += trimVals[i]; avg3Count++; }
      }
      const avg3 = avg3Count > 0 ? Math.round(avg3Sum / avg3Count) : 0;

      // YOY
      const currentMonthKey = trimMonths[lastIdx];
      const [cy, cm] = currentMonthKey.split('-');
      const yoyKey = `${parseInt(cy) - 1}-${cm}`;
      const yoyVal = ALL_DATA[yoyKey] ? (ALL_DATA[yoyKey][src.key] || 0) : 0;
      const yoyPct = yoyVal > 0 ? Math.round((currentVal - yoyVal) / yoyVal * 100) : 0;

      // Peak
      const peakVal = Math.max(...trimVals);
      const peakIdx = trimVals.indexOf(peakVal);

      const projectedVal = isProjected ? (currentMonthProjected[src.key as keyof RefMonth] || 0) : currentVal;

      return {
        ...src,
        trimMonths,
        trimLabels,
        trimVals,
        currentVal,
        actualVal: actualVal as number,
        projectedVal: projectedVal as number,
        avg3,
        yoyVal,
        yoyPct,
        peakVal,
        peakLabel: trimLabels[peakIdx],
      };
    }).filter(Boolean);
  }, [isProjected]);

  /* ──── RENDER ──── */

  return (
    <div style={{ maxWidth: 960, margin: '0 auto' }}>
      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: 20 }}>
        <h2 style={{ fontSize: 22, fontWeight: 700, color: TP.text, margin: 0 }}>Referrer Source Breakdown</h2>
        <p style={{ fontSize: 13, color: '#888', marginTop: 4 }}>
          Data from Salesforce exports, {fmtMonthFull(allMonths[0])} through {fmtMonthFull(latestKey)}
        </p>
      </div>

      {/* Projection banner */}
      {isProjected && (
        <div style={{
          background: '#f0f4f8', borderRadius: 10, padding: '14px 18px',
          marginBottom: 18, fontSize: '0.88em', color: '#555',
        }}>
          {fmtMonthFull(CURRENT_MONTH_KEY)} — Through day {CURRENT_MONTH_DAYS_TRACKED} of {CURRENT_MONTH_DAYS_TOTAL} · Actual: <strong>{currentMonthActual.total.toLocaleString()}</strong> · Projected end-of-month: <strong>{currentMonthProjected.total.toLocaleString()}</strong>
        </div>
      )}

      {/* Top source cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14, marginBottom: 24 }}>
        {topSources.map((s) => {
          const projVal = currentMonthProjected[s.key as keyof RefMonth] || 0;
          const subText = isProjected
            ? `${s.val.toLocaleString()} actual → ${Number(projVal).toLocaleString()} projected`
            : `${(latest.total > 0 ? (s.val / latest.total * 100).toFixed(1) : '0')}% of ${latest.total.toLocaleString()} total`;
          return (
            <StatCard key={s.key} label={s.label} color={s.color}
              value={s.val}
              sub={subText}
            />
          );
        })}
      </div>

      {/* Referrer Source Growth Chart + Projected Box */}
      <div style={{ display: 'grid', gridTemplateColumns: isProjected ? '1fr 200px' : '1fr', gap: 14, alignItems: 'start' }}>
        <ChartCard title="Referrer Source Growth" subtitle={`All sources · 2023--Present${isProjected ? ' · ' + fmtMonthFull(CURRENT_MONTH_KEY) + ' = actual through day ' + CURRENT_MONTH_DAYS_TRACKED : ''}`}>
          <div style={{ height: 450 }}>
            <Line
              data={{ labels: lineLabels, datasets: growthDatasets }}
              options={{
                responsive: true, maintainAspectRatio: false,
                plugins: {
                  legend: { position: 'top', labels: { usePointStyle: true, padding: 12, font: { size: 11 } } },
                  tooltip: {
                    mode: 'index' as const, intersect: false,
                    callbacks: {
                      title: (items: { label: string }[]) => {
                        const label = items[0]?.label || '';
                        return label === fmtMonth(CURRENT_MONTH_KEY) ? `${label} (${CURRENT_MONTH_DAYS_TRACKED} days)` : label;
                      },
                    },
                  },
                },
                interaction: { mode: 'nearest' as const, axis: 'x' as const, intersect: false },
                scales: { y: { beginAtZero: true } },
              }}
            />
          </div>
        </ChartCard>

        {isProjected && (
          <div style={{
            background: '#f8f9fb', border: '1px solid #e2e8f0', borderRadius: 10,
            padding: '14px 16px', marginTop: 0,
          }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: TP.text, marginBottom: 10, borderBottom: '1px solid #e2e8f0', paddingBottom: 8 }}>
              Projected {fmtMonthFull(CURRENT_MONTH_KEY)}
            </div>
            <div style={{ fontSize: 11, color: '#888', marginBottom: 10 }}>
              Based on {CURRENT_MONTH_DAYS_TRACKED}-day pace
            </div>
            {CHART_SOURCES.map((src) => {
              const projVal = getChartVal(currentMonthProjected, src);
              const actVal = getChartVal(currentMonthActual, src);
              return (
                <div key={src.key} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '4px 0', borderBottom: '1px solid #f0f0f0' }}>
                  <span style={{ fontSize: 11, color: '#555', display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span style={{ width: 8, height: 8, borderRadius: '50%', background: src.color, display: 'inline-block' }} />
                    {src.label}
                  </span>
                  <span style={{ fontSize: 12, fontWeight: 600, color: TP.text }}>{projVal.toLocaleString()}</span>
                </div>
              );
            })}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 0 0', marginTop: 4, borderTop: '2px solid #e2e8f0' }}>
              <span style={{ fontSize: 12, fontWeight: 700, color: TP.text }}>Total</span>
              <span style={{ fontSize: 13, fontWeight: 700, color: TP.text }}>{currentMonthProjected.total.toLocaleString()}</span>
            </div>
          </div>
        )}
      </div>

      {/* ──── Parent vs Ambassador ──── */}
      <SectionHeader color="#5BA88C" label="Parent vs Ambassador" />

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 16 }}>
        <StatCard label={`${fmtMonthFull(CURRENT_MONTH_KEY)} So Far (${CURRENT_MONTH_DAYS_TRACKED} days)`} color={TP.text}
          value={`Parent ${latestGap.parent} · Amb ${latestGap.amb}`}
          sub={`Raw Salesforce: Parent ${currentMonthActual.Parent} · Amb ${currentMonthActual['Airway Ambassador']} (pre-onboard subs reclassified)`}
          isText
        />
        <StatCard label="6-Month Trend" color={trendColor6}
          value={trendWord6}
          sub={`Gap was ${Math.abs(gapTrend6.gap)} in ${gapTrend6Label}, now ${Math.abs(latestGap.gap)}`}
          isText
        />
        <StatCard label="Goal" color={latestGap.crossed ? '#0F6E56' : TP.blue}
          value={latestGap.crossed ? 'Crossed' : `${Math.abs(latestGap.gap)} away`}
          sub="Ambassadors overtake parent submissions"
          isText
        />
      </div>

      <ChartCard title="Parent vs Ambassador" subtitle="Monthly submissions · Goal: ambassador line overtakes parent line">
        <div style={{ height: 380 }}>
          <Line
            data={{
              labels: pvAmbLabels,
              datasets: [
                {
                  label: 'Parent',
                  data: pvAmbChartData.map((d) => d.parent),
                  borderColor: '#7BAFD4', backgroundColor: '#7BAFD420',
                  tension: 0.4, borderWidth: 3, fill: true, pointRadius: 4, pointBackgroundColor: '#7BAFD4',
                },
                {
                  label: 'Airway Ambassador',
                  data: pvAmbChartData.map((d) => d.amb),
                  borderColor: '#5BA88C', backgroundColor: '#5BA88C20',
                  tension: 0.4, borderWidth: 3, fill: true, pointRadius: 4, pointBackgroundColor: '#5BA88C',
                },
              ],
            }}
            options={{
              responsive: true, maintainAspectRatio: false,
              plugins: {
                legend: { position: 'top', labels: { usePointStyle: true, padding: 16, font: { size: 12, weight: 'bold' } } },
                tooltip: { mode: 'index' as const, intersect: false },
              },
              interaction: { mode: 'nearest' as const, axis: 'x' as const, intersect: false },
              scales: {
                y: { beginAtZero: true, title: { display: true, text: 'Submissions', font: { size: 11 } } },
              },
            }}
          />
        </div>
      </ChartCard>

      {/* ──── Per-Source Sections ──── */}
      <div style={{ marginTop: 16 }}>
        <button
          onClick={() => setPerSourceExpanded(!perSourceExpanded)}
          style={{
            background: TP.navy, color: '#fff', border: 'none', borderRadius: 6,
            padding: '8px 16px', fontSize: 13, fontWeight: 600, cursor: 'pointer',
            marginBottom: 16,
          }}
        >
          {perSourceExpanded ? 'Hide Per-Source Deep Dives' : 'Show Per-Source Deep Dives'}
        </button>
      </div>

      {perSourceExpanded && perSourceSections.map((src) => {
        if (!src) return null;
        const yoyColor = src.yoyPct >= 0 ? '#0F6E56' : '#A32D2D';
        const yoySign = src.yoyPct >= 0 ? '+' : '';
        return (
          <div key={src.key}>
            <SectionHeader color={src.color} label={src.label} />
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 16 }}>
              {isProjected ? (
                <>
                  <StatCard label={`Actual (day ${CURRENT_MONTH_DAYS_TRACKED})`} color={src.color} value={src.currentVal} sub={`of ${currentMonthActual.total.toLocaleString()} total`} />
                  <StatCard label="Projected" color={src.color} value={src.projectedVal} sub="end of month" />
                </>
              ) : (
                <>
                  <StatCard label="Current Month" color={src.color} value={src.currentVal} sub={src.trimLabels[src.trimLabels.length - 1]} />
                  <StatCard label="Previous Month" color={src.color}
                    value={src.trimVals.length > 1 ? src.trimVals[src.trimVals.length - 2] : 0}
                    sub={src.trimLabels.length > 1 ? src.trimLabels[src.trimLabels.length - 2] : '--'}
                  />
                </>
              )}
              <StatCard label="3-Month Avg" color="#666" value={src.avg3} sub="submissions/mo" />
              {src.yoyVal > 0 ? (
                <StatCard label="YOY Change" color={yoyColor} value={`${yoySign}${src.yoyPct}%`} sub={`vs ${src.yoyVal} same month last year`} isText />
              ) : (
                <StatCard label="Peak" color="#666" value={src.peakVal} sub={src.peakLabel} />
              )}
            </div>
            <ChartCard title="">
              <div style={{ height: 280 }}>
                <Bar
                  data={{
                    labels: src.trimLabels,
                    datasets: [{
                      label: src.label,
                      data: src.trimVals,
                      backgroundColor: src.trimMonths.map((m) => m === CURRENT_MONTH_KEY ? src.color + '40' : src.color),
                      borderColor: src.color,
                      borderWidth: 1,
                      borderRadius: 3,
                    }],
                  }}
                  options={{
                    responsive: true, maintainAspectRatio: false,
                    plugins: { legend: { display: false } },
                    scales: {
                      y: { beginAtZero: true, grid: { color: 'rgba(0,0,0,0.05)' }, ticks: { color: '#888', font: { size: 11 } } },
                      x: { grid: { display: false }, ticks: { color: '#888', font: { size: 10 }, maxRotation: 45, autoSkip: true, maxTicksLimit: 18 } },
                    },
                  }}
                />
              </div>
            </ChartCard>
          </div>
        );
      })}

      {/* ──── Monthly Breakdown Table ──── */}
      <ChartCard title="Monthly Breakdown">
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.82em', background: '#fff', borderRadius: 10, overflow: 'hidden' }}>
            <thead>
              <tr style={{ background: TP.navy }}>
                <th style={{ padding: '8px 10px', textAlign: 'left', color: '#fff', minWidth: 90 }}>Source</th>
                {allMonths.map((m) => (
                  <th key={m} style={{ padding: '6px 4px', textAlign: 'right', color: '#fff', fontSize: '0.8em', fontWeight: 600, whiteSpace: 'nowrap', minWidth: 46 }}>
                    {fmtMonth(m)}{m === CURRENT_MONTH_KEY ? ` (${CURRENT_MONTH_DAYS_TRACKED}d)` : ''}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {TABLE_SOURCES.map((src, idx) => (
                <tr key={src.key} style={{ background: idx % 2 === 0 ? '#f9f9f9' : '#fff' }}>
                  <td style={{ padding: '6px 10px', fontWeight: 600, color: src.color }}>{src.label}</td>
                  {allMonths.map((m) => {
                    const v = ALL_DATA[m][src.key] || 0;
                    return (
                      <td key={m} style={{ padding: '6px 4px', textAlign: 'right' }}>
                        {v > 0 ? v.toLocaleString() : '--'}
                      </td>
                    );
                  })}
                </tr>
              ))}
              <tr style={{ background: TP.navy, fontWeight: 'bold' }}>
                <td style={{ padding: '8px 10px', color: '#fff' }}>Total</td>
                {allMonths.map((m) => (
                  <td key={m} style={{ padding: '8px 4px', textAlign: 'right', color: '#fff' }}>
                    {ALL_DATA[m].total.toLocaleString()}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </ChartCard>

    </div>
  );
}

/* ════════════════════════════════════════════════
   Reusable Sub-Components
   ════════════════════════════════════════════════ */

function SectionHeader({ color, label }: { color: string; label: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 30, marginBottom: 12, fontWeight: 700, fontSize: 15, color: '#333' }}>
      <span style={{ width: 10, height: 10, borderRadius: '50%', backgroundColor: color, display: 'inline-block', flexShrink: 0 }} />
      <span>{label}</span>
    </div>
  );
}

function ChartCard({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <div style={{ background: '#fff', borderRadius: 8, border: '1px solid #e5e7eb', padding: 16, marginBottom: 24 }}>
      {title && <div style={{ fontWeight: 600, fontSize: 14, color: '#333', marginBottom: subtitle ? 2 : 12 }}>{title}</div>}
      {subtitle && <div style={{ fontSize: 12, color: '#888', marginBottom: 12 }}>{subtitle}</div>}
      {children}
    </div>
  );
}

function StatCard({ label, color, value, sub, isText }: { label: string; color: string; value: number | string; sub: string; isText?: boolean }) {
  return (
    <div style={{ background: '#fff', borderRadius: 8, border: '1px solid #e5e7eb', borderLeft: `4px solid ${color}`, padding: 12 }}>
      <div style={{ fontSize: 11, color: '#888', fontWeight: 600, textTransform: 'uppercase' }}>{label}</div>
      <div style={{ fontSize: isText ? 16 : 22, fontWeight: 700, color, marginTop: 4 }}>
        {typeof value === 'number' ? value.toLocaleString() : value}
      </div>
      <div style={{ fontSize: 11, color: '#888', marginTop: 2 }}>{sub}</div>
    </div>
  );
}

