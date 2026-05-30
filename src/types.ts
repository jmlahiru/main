export type LabModuleType =
  | 'dashboard'
  | 'growth'
  | 'substrate'
  | 'biofilm'
  | 'antibiotic'
  | 'oxygen'
  | 'population'
  | 'motility'
  | 'quorum'
  | 'gene'
  | 'statistics'
  | 'plots'
  | 'saved'
  | 'export'
  | 'settings'
  | 'security';

export interface LabModuleInfo {
  id: LabModuleType;
  title: string;
  category: string;
  shortDesc: string;
  detailedDesc: string;
  icon: string;
  color: string;
}

export interface ProtocolStep {
  step: number;
  title: string;
  description: string;
  safetyNote?: string;
  equipment: string[];
  reagents: string[];
  instrumentSettings?: string;
}

export interface ProtocolGuide {
  moduleId: LabModuleType;
  title: string;
  steps: ProtocolStep[];
  sampleDataset: {
    headers: string[];
    rows: (number | string)[][];
    notes: string;
  };
}

export interface ExperimentData {
  id: string;
  name: string;
  moduleId: LabModuleType;
  timestamp: string;
  data: any; // Module-specific structure
  statistics: any; // Math analysis output
  notes: string;
}

export interface ProjectState {
  experiments: Record<string, ExperimentData>;
  currentExperimentId: string | null;
  activeModule: LabModuleType;
  theme: 'dark' | 'light';
  isLoggedIn: boolean;
  username: string;
}

export interface LabUser {
  id: string;
  username: string;
  passwordHash: string; // SHA-256 hashed password
  salt: string; // Dynamic user salt
  fullName: string;
  role: 'Principal Investigator' | 'Chief Biologist' | 'Lab Technician' | 'Student Assistant' | 'Guest Operator';
  createdAt: string;
}

export interface UserSession {
  sessionId: string;
  userId: string;
  username: string;
  token: string; // Crypto Session token
  fullName: string;
  role: string;
  createdAt: string; // ISO string
  expiresAt: string; // ISO string
  deviceDetails: string;
}

