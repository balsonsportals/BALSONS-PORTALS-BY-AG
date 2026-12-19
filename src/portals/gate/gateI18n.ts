// Portal 01 · Gate Entry Translations (English / Hindi / Odia) — Project-Plan.md §4
import type { GateLang } from './types';

export const GATE_I18N: Record<
  GateLang,
  {
    title: string;
    subtitle: string;
    btnIn: string;
    btnOut: string;
    dashboard: string;
    movements: string;
    visitors: string;
    vehicles: string;
    materials: string;
    passes: string;
    muster: string;
    insideNow: string;
    pendingSync: string;
    blockedToday: string;
    overdueRgp: string;
    simOffline: string;
    reconnectSync: string;
    offlinePhotosDisabled: string;
    manualFallback: string;
    statusLabels: Record<string, string>;
  }
> = {
  en: {
    title: 'Gate Entry Command',
    subtitle: 'Jupiter JTRWF · Fast IN/OUT, HR/Safety clearance checks & 15-min/50-record offline buffer',
    btnIn: 'MARK IN',
    btnOut: 'MARK OUT',
    dashboard: 'Gate Dashboard',
    movements: 'Movements (GEM)',
    visitors: 'Visitors (VIS/VP)',
    vehicles: 'Vehicles (VEH/DRV)',
    materials: 'Materials & RGP',
    passes: 'Gate Passes',
    muster: 'Daily Muster (MUS)',
    insideNow: 'Confirmed Inside',
    pendingSync: 'Pending Sync (Unconfirmed)',
    blockedToday: 'Blocked Today',
    overdueRgp: 'Overdue RGP',
    simOffline: 'Simulate Outage',
    reconnectSync: 'Reconnect & Sync',
    offlinePhotosDisabled: 'Offline photographs are disabled during connectivity interruption.',
    manualFallback: 'Limit reached (15 min or 50 records). Stop local capture and use the controlled manual Gate register.',
    statusLabels: {
      IN: 'IN',
      OUT: 'OUT',
      'PENDING CLEARANCE': 'PENDING CLEARANCE',
      CLEARED: 'CLEARED',
      BLOCKED: 'BLOCKED',
      OVERDUE: 'OVERDUE',
    },
  },
  hi: {
    title: 'गेट एंट्री कमांड',
    subtitle: 'जुपिटर JTRWF · तेज़ IN/OUT, HR/सुरक्षा जांच और 15-मिनट/50-रिकॉर्ड ऑफ़लाइन बफ़र',
    btnIn: 'अंदर (IN)',
    btnOut: 'बाहर (OUT)',
    dashboard: 'गेट डैशबोर्ड',
    movements: 'आवागमन (GEM)',
    visitors: 'आगंतुक (VIS/VP)',
    vehicles: 'वाहन (VEH/DRV)',
    materials: 'सामग्री व RGP',
    passes: 'गेट पास',
    muster: 'दैनिक मस्टर (MUS)',
    insideNow: 'पुष्ट अंदर',
    pendingSync: 'सिंक लंबित (अपुष्ट)',
    blockedToday: 'आज अवरुद्ध',
    overdueRgp: 'अतिदेय RGP',
    simOffline: 'इंटरनेट बंद टेस्ट',
    reconnectSync: 'जोड़ें और सिंक करें',
    offlinePhotosDisabled: 'ऑफ़लाइन समय में फ़ोटो कैप्चर बंद है।',
    manualFallback: 'सीमा समाप्त (15 मिनट या 50 रिकॉर्ड)। स्थानीय एंट्री रोकें और मैन्युअल गेट रजिस्टर का उपयोग करें।',
    statusLabels: {
      IN: 'अंदर (IN)',
      OUT: 'बाहर (OUT)',
      'PENDING CLEARANCE': 'मंजूरी लंबित',
      CLEARED: 'स्वीकृत (CLEARED)',
      BLOCKED: 'अवरुद्ध (BLOCKED)',
      OVERDUE: 'अतिदेय (OVERDUE)',
    },
  },
  or: {
    title: 'ଗେଟ୍ ଏଣ୍ଟ୍ରି କମାଣ୍ଡ',
    subtitle: 'ଜୁପିଟର JTRWF · ଦ୍ରୁତ IN/OUT, HR/ସୁରକ୍ଷା ଯାଞ୍ଚ ଏବଂ 15-ମିନିଟ୍/50-ରେକର୍ଡ ଅଫଲାଇନ୍ ବଫର୍',
    btnIn: 'ଭିତର (IN)',
    btnOut: 'ବାହାର (OUT)',
    dashboard: 'ଗେଟ୍ ଡ୍ୟାସବୋର୍ଡ',
    movements: 'ଚଳପ୍ରଚଳ (GEM)',
    visitors: 'ଆଗନ୍ତୁକ (VIS/VP)',
    vehicles: 'ଯାନବାହାନ (VEH/DRV)',
    materials: 'ସାମଗ୍ରୀ ଓ RGP',
    passes: 'ଗେଟ୍ ପାସ୍',
    muster: 'ଦୈନିକ ମଷ୍ଟର (MUS)',
    insideNow: 'ନିଶ୍ଚିତ ଭିତରେ',
    pendingSync: 'ସିଙ୍କ୍ ବାକି (ଅନିଶ୍ଚିତ)',
    blockedToday: 'ଆଜି ଅବରୋଧିତ',
    overdueRgp: 'ବିଳମ୍ବିତ RGP',
    simOffline: 'ଆଉଟେଜ୍ ଟେଷ୍ଟ',
    reconnectSync: 'ପୁନଃ ସଂଯୋଗ ଓ ସିଙ୍କ୍',
    offlinePhotosDisabled: 'ଅଫଲାଇନ୍ ସମୟରେ ଫଟୋ ନିଆଯିବ ନାହିଁ।',
    manualFallback: 'ସୀମା ଶେଷ (15 ମିନିଟ୍ କିମ୍ବା 50 ରେକର୍ଡ)। ମାନୁଆଲ୍ ଗେଟ୍ ରେଜିଷ୍ଟର ବ୍ୟବହାର କରନ୍ତୁ।',
    statusLabels: {
      IN: 'ଭିତର (IN)',
      OUT: 'ବାହାର (OUT)',
      'PENDING CLEARANCE': 'କ୍ଲିୟରାନ୍ସ ବାକି',
      CLEARED: 'କ୍ଲିୟର (CLEARED)',
      BLOCKED: 'ଅବରୋଧିତ (BLOCKED)',
      OVERDUE: 'ବିଳମ୍ବିତ (OVERDUE)',
    },
  },
};
