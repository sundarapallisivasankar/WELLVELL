import {
  FiCode, FiLayout, FiShoppingCart, FiPieChart, FiPenTool, FiCpu, FiHardDrive,
  FiWifi, FiZap, FiTerminal, FiRefreshCw, FiShare2, FiDatabase, FiCompass,
  FiBookOpen, FiActivity, FiCloud, FiBox, FiLink, FiLayers, FiBarChart2,
} from 'react-icons/fi';

// Maps the icon key stored in MongoDB (e.g. "FiCode") to the actual
// react-icons component, so new services just need a string in the
// database instead of a code change here — as long as the icon
// already exists in this small allow-list.
const ICONS = {
  FiCode, FiLayout, FiShoppingCart, FiPieChart, FiPenTool, FiCpu, FiHardDrive,
  FiWifi, FiZap, FiTerminal, FiRefreshCw, FiShare2, FiDatabase, FiCompass,
  FiBookOpen, FiActivity, FiCloud, FiLink, FiLayers, FiBarChart2,
};

export function getIcon(key) {
  return ICONS[key] || FiBox;
}

// The allow-list itself, for the admin portal's icon <select>.
export const ICON_KEYS = Object.keys(ICONS);
