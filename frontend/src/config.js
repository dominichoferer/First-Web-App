export const API_BASE = 'http://localhost:3001/api';

export const STAFF = [
  { name: 'Dominic',  code: 'HOD' },
  { name: 'Sarkaut',  code: 'SAI' },
  { name: 'Patrik',   code: 'PAI' },
  { name: 'Laura',    code: 'LIR' },
  { name: 'Dietmar',  code: 'NAD' },
  { name: 'Philipp',  code: 'GEL' },
  { name: 'Imke',     code: 'IMK' },
];

export const COMPANIES = [
  { id: 'SEI', name: 'Servus',        color: '#4da3db', bg: 'bg-[#4da3db]',   text: 'text-white' },
  { id: 'ROB', name: 'Robotunits',    color: '#607d8b', bg: 'bg-[#607d8b]',   text: 'text-white' },
  { id: 'HIF', name: 'Heron',         color: '#2c5282', bg: 'bg-[#2c5282]',   text: 'text-white' },
  { id: 'CNC', name: 'CNC Technik',   color: '#e53e3e', bg: 'bg-[#e53e3e]',   text: 'text-white' },
  { id: 'VEG', name: 'Vertic Greens', color: '#38a169', bg: 'bg-[#38a169]',   text: 'text-white' },
  { id: 'EIH', name: 'Einheit',       color: '#8bc34a', bg: 'bg-[#8bc34a]',   text: 'text-white' },
  { id: 'SCH', name: 'Schnecko',      color: '#f6ad55', bg: 'bg-[#f6ad55]',   text: 'text-white' },
];

export const COMPANY_MAP = {
  'servus': 'SEI', 'robotunits': 'ROB', 'heron': 'HIF',
  'cnc technik': 'CNC', 'cnc': 'CNC', 'vertic greens': 'VEG',
  'vertic': 'VEG', 'einheit': 'EIH', 'schnecko': 'SCH', 'shcnecko': 'SCH',
};

export const getCompany = (id) => COMPANIES.find(c => c.id === id) || COMPANIES[0];
