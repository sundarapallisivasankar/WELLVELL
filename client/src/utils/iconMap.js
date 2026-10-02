import {
  LuBlocks, LuBookOpenCheck, LuBot, LuBrainCircuit, LuCable, LuChartNoAxesCombined,
  LuCloudCog, LuCodeXml, LuCompass, LuDatabaseZap, LuFlaskConical, LuGauge,
  LuPanelsTopLeft, LuPenTool, LuServerCog, LuShoppingBag, LuSmartphone,
  LuWorkflow, LuZap, LuShieldCheck,
} from 'react-icons/lu';

// Maps the icon key stored in MongoDB (e.g. "FiCode") to the actual
// react-icons component, so new services just need a string in the
// database instead of a code change here — as long as the icon
// already exists in this small allow-list.
export const ICON_OPTIONS = [
  ['LuCodeXml', 'Web development'], ['LuPanelsTopLeft', 'Websites & interfaces'],
  ['LuShoppingBag', 'E-commerce'], ['LuGauge', 'Dashboards'], ['LuPenTool', 'UI/UX design'],
  ['LuCable', 'System integration'], ['LuBlocks', 'Business platforms'],
  ['LuChartNoAxesCombined', 'Analytics'], ['LuWorkflow', 'Automation'],
  ['LuZap', 'APIs & real-time'], ['LuDatabaseZap', 'Databases & data'],
  ['LuCompass', 'Consulting'], ['LuBookOpenCheck', 'Education'], ['LuFlaskConical', 'Research'],
  ['LuBrainCircuit', 'AI & machine learning'], ['LuCloudCog', 'Cloud & DevOps'],
  ['LuSmartphone', 'Mobile apps'], ['LuServerCog', 'Infrastructure'],
  ['LuBot', 'AI agents'], ['LuShieldCheck', 'Security'],
].map(([key, label]) => ({ key, label }));

const ICONS = { LuBlocks, LuBookOpenCheck, LuBot, LuBrainCircuit, LuCable, LuChartNoAxesCombined,
  LuCloudCog, LuCodeXml, LuCompass, LuDatabaseZap, LuFlaskConical, LuGauge, LuPanelsTopLeft,
  LuPenTool, LuServerCog, LuShoppingBag, LuSmartphone, LuWorkflow, LuZap, LuShieldCheck };

const LEGACY_ALIASES = {
  FiCode: LuCodeXml, FiLayout: LuPanelsTopLeft, FiShoppingCart: LuShoppingBag, FiPieChart: LuGauge,
  FiPenTool: LuPenTool, FiCpu: LuBrainCircuit, FiHardDrive: LuServerCog, FiWifi: LuCable,
  FiZap: LuZap, FiTerminal: LuCodeXml, FiRefreshCw: LuWorkflow, FiShare2: LuCable,
  FiDatabase: LuDatabaseZap, FiCompass: LuCompass, FiBookOpen: LuBookOpenCheck,
  FiActivity: LuFlaskConical, FiCloud: LuCloudCog, FiLink: LuCable, FiLayers: LuBlocks,
  FiBarChart2: LuChartNoAxesCombined,
};

export function getIcon(key) {
  return ICONS[key] || LEGACY_ALIASES[key] || LuBlocks;
}

export function getIconLabel(key) {
  return ICON_OPTIONS.find((option) => option.key === key)?.label || key || 'No icon selected';
}

// The allow-list itself, for the admin portal's icon <select>.
export const ICON_KEYS = ICON_OPTIONS.map((option) => option.key);
