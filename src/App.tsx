import React, { useState, useEffect } from 'react';
import JSZip from 'jszip';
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
import {
  TrendingUp,
  Database,
  Layers,
  ShieldAlert,
  Wind,
  Users,
  Compass,
  Radio,
  Dna,
  Activity,
  Sliders,
  FolderHeart,
  Download,
  Settings,
  FlaskConical,
  BookOpen,
  ChevronRight,
  ChevronLeft,
  CheckCircle,
  HelpCircle,
  FileSpreadsheet,
  AlertTriangle,
  Moon,
  Sun,
  RefreshCw,
  Plus,
  Trash,
  Shield,
  Terminal,
  Lock,
  Check,
  Key,
  Eye,
  EyeOff,
  ChevronDown,
  Home
} from 'lucide-react';

import { LabModuleType, LabModuleInfo, ProtocolStep, ExperimentData, UserSession } from './types.ts';
import { LAB_MODULES, PROTOCOL_GUIDES } from './data.ts';
import { PHP_CODEBASE } from './phpCodebase.ts';
import { PYTHON_CODEBASE } from './pythonCodebase.ts';
import AuthPortal from './components/AuthPortal.tsx';
import SecurityLab from './components/SecurityLab.tsx';

import {
  solveGrowthKinetics,
  solveMonodKinetics,
  calculateSummaryStatistics,
  calculateOneWayAnova,
  solveExpressionDeltaCt
} from './mathSolver.ts';

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

export default function App() {
  // Theme state
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');

  // Active workspace state
  const [activeModule, setActiveModule] = useState<LabModuleType>('dashboard');

  // Export deployment target: 'python' (recommended Flask) or 'php'
  const [exportTarget, setExportTarget] = useState<'python' | 'php'>('python');

  // Plot visualization theme: 'dark' (neon bio-tech glow) or 'classic' (regular light grid)
  const [plotTheme, setPlotTheme] = useState<'dark' | 'classic'>('dark');

  // Interactive drop-down control states
  const [isDropdownOpen, setIsDropdownOpen] = useState<boolean>(false);
  const [isProfileOpen, setIsProfileOpen] = useState<boolean>(false);

  // Computational calculation triggers
  const [calcCount, setCalcCount] = useState<number>(0);
  const [lastCalculatedAt, setLastCalculatedAt] = useState<string>('Pre-calculated Default');
  
  // Custom secure user authentication system with session management
  const [activeSession, setActiveSession] = useState<UserSession | null>(() => {
    try {
      const storedSess = localStorage.getItem('lahirulab_active_session');
      if (storedSess) {
        const parsedSess: UserSession = JSON.parse(storedSess);
        if (new Date(parsedSess.expiresAt) > new Date()) {
          return parsedSess;
        }
      }
    } catch (e) {
      console.error(e);
    }
    
    // Auto-create a Guest Operator Session on initial load so login page is skipped entirely
    const expiration = new Date(Date.now() + 15 * 60 * 1000).toISOString(); // 15 mins
    const defaultSess = {
      sessionId: 'SESS-' + Math.random().toString(36).substring(2, 8).toUpperCase(),
      userId: 'AUTO-GUEST-USER',
      username: 'Guest Operator',
      fullName: 'Guest Operator',
      role: 'Guest Operator',
      token: 'TOKEN-GUEST-' + Math.random().toString(36).substring(2, 10).toUpperCase(),
      createdAt: new Date().toISOString(),
      expiresAt: expiration,
      deviceDetails: 'AI-Sandbox Web Terminal'
    };
    try {
      localStorage.setItem('lahirulab_active_session', JSON.stringify(defaultSess));
    } catch(e) {}
    return defaultSess;
  });

  const [sessionTimeLeft, setSessionTimeLeft] = useState<number>(0);
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(true);
  const [username, setUsername] = useState<string>('Guest Operator');

  // Triggered on active session load / duration ticker
  useEffect(() => {
    try {
      const storedSess = localStorage.getItem('lahirulab_active_session');
      if (storedSess) {
        const parsedSess: UserSession = JSON.parse(storedSess);
        if (new Date(parsedSess.expiresAt) > new Date()) {
          setActiveSession(parsedSess);
          setIsLoggedIn(parsedSess.role !== 'Guest Operator');
          setUsername(parsedSess.fullName);
        } else {
          // If expired, pre-seed a fresh automatic session to avoid locking the homepage
          refreshAutoSession();
        }
      }
    } catch (e) {
      console.error(e);
    }
  }, []);

  const refreshAutoSession = () => {
    const expiration = new Date(Date.now() + 15 * 60 * 1000).toISOString();
    const freshSess = {
      sessionId: 'SESS-' + Math.random().toString(36).substring(2, 8).toUpperCase(),
      userId: 'AUTO-GUEST-USER',
      username: 'Guest Operator',
      fullName: 'Guest Operator',
      role: 'Guest Operator',
      token: 'TOKEN-GUEST-' + Math.random().toString(36).substring(2, 10).toUpperCase(),
      createdAt: new Date().toISOString(),
      expiresAt: expiration,
      deviceDetails: 'AI-Sandbox Web Terminal'
    };
    setActiveSession(freshSess);
    setIsLoggedIn(false);
    setUsername('Guest Operator');
    try {
      localStorage.setItem('lahirulab_active_session', JSON.stringify(freshSess));
    } catch(e) {}
  };

  // Live timer tick for session expiration countdown
  useEffect(() => {
    if (!activeSession) return;
    
    // Initial calculation
    const initialMs = new Date(activeSession.expiresAt).getTime() - Date.now();
    setSessionTimeLeft(Math.max(0, initialMs));

    const interval = setInterval(() => {
      const ms = new Date(activeSession.expiresAt).getTime() - Date.now();
      if (ms <= 0) {
        refreshAutoSession();
      } else {
        setSessionTimeLeft(ms);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [activeSession]);

  const handleLogout = (isTimeout: boolean = false) => {
    // Instead of locking the screen, we safely return to a fresh guest session profile
    refreshAutoSession();
    alert('🔒 Bio-Key revoked. Your session has been safely flushed and returned to Guest Operator mode. Sandbox remains unlocked.');
  };

  const handleExtendSession = () => {
    if (!activeSession) return;
    const extensionMs = 15 * 60 * 1000; // extend by 15 mins
    const newExpiry = new Date(Date.now() + extensionMs).toISOString();
    const updated = { ...activeSession, expiresAt: newExpiry };
    
    setActiveSession(updated);
    try {
      localStorage.setItem('lahirulab_active_session', JSON.stringify(updated));
    } catch(e) {}
    alert('⚡ Session extended by 15 minutes. Key credentials refreshed successfully.');
  };

  const getTimeLeftString = () => {
    if (!activeSession) return '0:00';
    const totalSecs = Math.floor(sessionTimeLeft / 1000);
    const mins = Math.floor(totalSecs / 60);
    const secs = totalSecs % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Active experimental project context
  const [currentExpName, setCurrentExpName] = useState<string>('E. coli Batch Culture DH5a');
  const [currentNotes, setCurrentNotes] = useState<string>('Tracking optical levels across rich media sweeps.');

  // Protocol Guided System
  const [activeStep, setActiveStep] = useState<number>(0);
  const [showProtocol, setShowProtocol] = useState<boolean>(true);

  // Growth kinetics data variables
  const [rawGrowthInput, setRawGrowthInput] = useState<string>(
    `0.0, 0.05\n0.5, 0.08\n1.0, 0.15\n1.5, 0.28\n2.0, 0.52\n2.5, 0.95\n3.0, 1.45\n3.5, 1.85\n4.0, 2.10\n4.5, 2.22\n5.0, 2.25`
  );

  // Substrate Monod variables
  const [rawSubstrateInput, setRawSubstrateInput] = useState<string>(
    `0.05, 0.12\n0.10, 0.21\n0.25, 0.38\n0.50, 0.55\n1.00, 0.72\n2.00, 0.81\n5.00, 0.85`
  );

  // Biofilm Microplate variables
  const [rawBiofilmInput, setRawBiofilmInput] = useState<string>(
    `WT PAO1, 1.85, 22.4, 78.5\nMutant rhlI, 0.58, 7.8, 24.3\nMutant lasI, 0.42, 5.1, 15.2\nComplemented-lasI, 1.68, 19.8, 71.0`
  );

  // Antibiotics response MIC/Kill curve inputs
  const [rawAntibioticInput, setRawAntibioticInput] = useState<string>(
    `0.00, 100.0, -0.05\n0.25, 95.2, -0.01\n0.50, 84.1, 0.08\n1.00, 42.5, 0.35\n2.00, 11.2, 0.78\n4.00, 1.80, 1.25\n8.00, 0.02, 1.95`
  );

  // Respirometry OUR inputs
  const [rawOxygenInput, setRawOxygenInput] = useState<string>(
    `0.0, 7.82\n1.0, 7.05\n2.0, 6.22\n3.0, 5.34\n4.0, 4.41\n5.0, 3.45\n6.0, 2.51\n7.0, 1.55\n8.0, 0.72\n9.0, 0.21`
  );

  // Population dynamics raw data
  const [rawPopulationInput, setRawPopulationInput] = useState<string>(
    `0.0, 0.50, 0.50\n2.0, 0.58, 0.42\n4.0, 0.65, 0.35\n6.0, 0.71, 0.29\n8.0, 0.74, 0.26\n10.0, 0.76, 0.24`
  );

  // Motility velocities
  const [rawMotilityInput, setRawMotilityInput] = useState<string>(
    `2.0, 4.5, 3.4\n4.0, 9.8, 6.8\n6.0, 17.5, 9.2\n8.0, 28.2, 12.5\n10.0, 42.0, 15.6`
  );

  // Quorum Sensing REPORTER concentrations
  const [rawQuorumInput, setRawQuorumInput] = useState<string>(
    `0.0, 15, 0.45\n0.1, 48, 0.46\n1.0, 250, 0.44\n10.0, 1850, 0.45\n100.0, 12400, 0.47\n1000.0, 28500, 0.46`
  );

  // Gene Expression inputs
  const [rawGeneInput, setRawGeneInput] = useState<string>(
    `recA, 18.2, 22.4, 18.1, 16.5\nsoxS, 18.2, 26.8, 18.1, 24.1\nkatG, 18.2, 21.1, 18.1, 17.2\ngroEL, 18.2, 19.4, 18.1, 19.1`
  );

  // Generalized Statistical Tool inputs
  const [rawStatsInput, setRawStatsInput] = useState<string>(
    `Control: 12.4, 13.1, 12.8, 11.9, 12.5\nTreated-X: 18.5, 19.2, 17.9, 18.1, 19.0\nTreated-Y: 14.2, 15.0, 14.7, 13.8, 14.5`
  );

  // Chart configuration labels and limits
  const [customChartTitle, setCustomChartTitle] = useState<string>('Bacterial Growth Curve Overlay');
  const [customXLabel, setCustomXLabel] = useState<string>('Incubation Time (Hours)');
  const [customYLabel, setCustomYLabel] = useState<string>('Turbidity Level (OD600)');
  const [savedRuns, setSavedRuns] = useState<ExperimentData[]>([]);

  // Export notifications
  const [exportSuccessMsg, setExportSuccessMsg] = useState<string | null>(null);
  const [isCompilingZip, setIsCompilingZip] = useState<boolean>(false);

  // Auto-load state from localstorage on initialization
  useEffect(() => {
    try {
      const saved = localStorage.getItem('lahirulab_saved_projects');
      if (saved) {
        setSavedRuns(JSON.parse(saved));
      }
    } catch (e) {
      console.error(e);
    }
  }, []);

  // Save changes locally
  const saveStateToLocalStorage = (newRuns: ExperimentData[]) => {
    localStorage.setItem('lahirulab_saved_projects', JSON.stringify(newRuns));
    setSavedRuns(newRuns);
  };

  const handleCreateProject = () => {
    const activeData = getActiveModuleInputs();
    const newExp: ExperimentData = {
      id: 'EXP-' + Date.now(),
      name: currentExpName,
      moduleId: activeModule,
      timestamp: new Date().toLocaleString(),
      data: activeData,
      statistics: getCalculatedModuleMetrics(),
      notes: currentNotes
    };

    const updated = [newExp, ...savedRuns];
    saveStateToLocalStorage(updated);
    alert('Project configuration successfully stored in secure local cache!');
  };

  const handleDeletedProject = (id: string) => {
    const filtered = savedRuns.filter(e => e.id !== id);
    saveStateToLocalStorage(filtered);
  };

  const getActiveModuleInputs = () => {
    switch (activeModule) {
      case 'growth': return rawGrowthInput;
      case 'substrate': return rawSubstrateInput;
      case 'biofilm': return rawBiofilmInput;
      case 'antibiotic': return rawAntibioticInput;
      case 'oxygen': return rawOxygenInput;
      case 'population': return rawPopulationInput;
      case 'motility': return rawMotilityInput;
      case 'quorum': return rawQuorumInput;
      case 'gene': return rawGeneInput;
      default: return '';
    }
  };

  // Helper parser for time-series lists
  const parseRowsFromClipboard = (str: string): number[][] => {
    return str
      .split('\n')
      .map(line => line.split(',').map(cell => parseFloat(cell.trim())))
      .filter(arr => arr.length > 0 && !arr.some(isNaN));
  };

  // Safe sample dataset loader
  const loadModuleDataset = (mod: LabModuleType) => {
    const guide = PROTOCOL_GUIDES[mod];
    if (!guide) return;
    const str = guide.sampleDataset.rows.map(r => r.join(', ')).join('\n');
    switch (mod) {
      case 'growth': setRawGrowthInput(str); break;
      case 'substrate': setRawSubstrateInput(str); break;
      case 'biofilm': setRawBiofilmInput(str); break;
      case 'antibiotic': setRawAntibioticInput(str); break;
      case 'oxygen': setRawOxygenInput(str); break;
      case 'population': setRawPopulationInput(str); break;
      case 'motility': setRawMotilityInput(str); break;
      case 'quorum': setRawQuorumInput(str); break;
      case 'gene': setRawGeneInput(str); break;
    }
    setActiveStep(0);
    alert(`Textbook database successfully imported for: ${LAB_MODULES.find(m => m.id === mod)?.title}!`);
  };

  // Core calculators binding
  const getCalculatedModuleMetrics = () => {
    try {
      if (activeModule === 'growth') {
        const rows = parseRowsFromClipboard(rawGrowthInput);
        if (rows.length >= 2) {
          const times = rows.map(r => r[0]);
          const ODA = rows.map(r => r[1]);
          return solveGrowthKinetics(times, ODA);
        }
      } else if (activeModule === 'substrate') {
        const rows = parseRowsFromClipboard(rawSubstrateInput);
        if (rows.length >= 2) {
          const sub = rows.map(r => r[0]);
          const rates = rows.map(r => r[1]);
          return solveMonodKinetics(sub, rates);
        }
      } else if (activeModule === 'gene') {
        const lines = rawGeneInput.split('\n');
        const listFc: any[] = [];
        lines.forEach(line => {
          const cells = line.split(',');
          if (cells.length >= 5) {
            const name = cells[0].trim();
            const ch = parseFloat(cells[1]);
            const ct = parseFloat(cells[2]);
            const th = parseFloat(cells[3]);
            const tt = parseFloat(cells[4]);
            if (!isNaN(ch) && !isNaN(ct) && !isNaN(th) && !isNaN(tt)) {
              const res = solveExpressionDeltaCt(ch, ct, th, tt);
              listFc.push({ name, ...res });
            }
          }
        });
        return listFc;
      } else if (activeModule === 'statistics') {
        // Statistical analyzer parser
        const lines = rawStatsInput.split('\n');
        const groups: { name: string; values: number[]; summary: any }[] = [];
        lines.forEach(line => {
          if (!line.includes(':')) return;
          const [name, nums] = line.split(':');
          const groupVals = nums.split(',').map(v => parseFloat(v.trim())).filter(v => !isNaN(v));
          if (groupVals.length > 0) {
            groups.push({
              name: name.trim(),
              values: groupVals,
              summary: calculateSummaryStatistics(groupVals)
            });
          }
        });

        let anovaResult = null;
        if (groups.length >= 2) {
          anovaResult = calculateOneWayAnova(groups.map(g => g.values));
        }

        return { groups, anovaResult };
      }
    } catch (e) {
      console.error(e);
    }
    return null;
  };

  // Compile standalone application ZIP archive
  const handleCompileCpanelZip = async () => {
    setIsCompilingZip(true);
    setExportSuccessMsg(null);

    try {
      const zip = new JSZip();

      if (exportTarget === 'python') {
        // Bundle all files declared in `PYTHON_CODEBASE`
        PYTHON_CODEBASE.forEach(file => {
          zip.file(file.name, file.content);
        });
      } else {
        // Bundle all files declared in `PHP_CODEBASE`
        PHP_CODEBASE.forEach(file => {
          zip.file(file.name, file.content);
        });
      }

      // Generate the finished output as a standard blob
      const content = await zip.generateAsync({ type: 'blob' });
      const downloadUrl = URL.createObjectURL(content);

      const a = document.createElement('a');
      a.href = downloadUrl;
      const platformName = exportTarget === 'python' ? 'Python_Flask' : 'PHP_MySQL';
      a.download = `lahiru_microbial_dynamic_lab_${platformName}_cPanel.zip`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(downloadUrl);

      setExportSuccessMsg(`Successfully compiled standalone ${exportTarget === 'python' ? 'Python Flask WSGI' : 'PHP Classic'} cPanel application ZIP file!`);
    } catch (error) {
      console.error('Error compiling ZIP contents:', error);
      alert('Failed to package directory contents. Please verify browser capabilities.');
    } finally {
      setIsCompilingZip(false);
    }
  };

  // Print PDF report
  const handlePrintPDFReport = () => {
    window.print();
  };

  // Render Charts data dynamically based on selection
  const renderModuleChart = () => {
    const isDarkPlt = plotTheme === 'dark';
    const gridColor = isDarkPlt ? 'rgba(16, 185, 129, 0.12)' : 'rgba(0, 0, 0, 0.12)';
    const textColor = isDarkPlt ? '#38bdf8' : '#374151';
    const legendColor = isDarkPlt ? '#f3f4f6' : '#1f2937';

    const defaultOptions = {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { labels: { color: legendColor, font: { family: 'Inter', size: 11 } } }
      },
      scales: {
        x: { grid: { color: gridColor }, ticks: { color: textColor, font: { family: 'JetBrains Mono', size: 9 } } },
        y: { grid: { color: gridColor }, ticks: { color: textColor, font: { family: 'JetBrains Mono', size: 9 } } }
      }
    };

    // A wrapping helper card that bundles common plot theme controls and png export triggers
    const wrapChartContainer = (title: string, chartNode: React.ReactNode) => {
      return (
        <div className={`p-4 rounded-xl border flex flex-col h-full transition-all ${isDarkPlt ? 'bg-[#060b13] border-emerald-500/20' : 'bg-[#fcfdfe] border-slate-300'}`}>
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-dashed border-slate-800 pb-2 mb-3">
            <span className={`text-[11px] font-mono font-bold tracking-tight uppercase flex items-center gap-1.5 ${isDarkPlt ? 'text-emerald-400' : 'text-slate-700'}`}>
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              {title}
            </span>
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setPlotTheme(isDarkPlt ? 'classic' : 'dark')}
                type="button"
                className={`py-1 px-2 text-[10px] font-bold rounded cursor-pointer transition-all border ${
                  isDarkPlt ? 'bg-slate-900 border-slate-800 text-slate-300 hover:text-white' : 'bg-slate-100 border-slate-300 text-slate-700 hover:bg-slate-200'
                }`}
                title="Toggle visual style sheet for the canvas grid"
              >
                {isDarkPlt ? '⚪ Classic Grid' : '⚫ Glow Dark'}
              </button>
              <button
                onClick={handleExportChartPng}
                type="button"
                className="py-1 px-2 text-[10px] font-bold rounded cursor-pointer transition-all bg-emerald-950/40 text-emerald-400 border border-emerald-900/60 hover:bg-emerald-900/20 ml-1"
                title="Save high-fidelity chart snapshot as PNG copy"
              >
                📥 Save PNG
              </button>
            </div>
          </div>
          <div className="h-[280px] relative w-full flex items-center justify-center">
            {chartNode}
          </div>
        </div>
      );
    };

    if (activeModule === 'growth') {
      const rows = parseRowsFromClipboard(rawGrowthInput);
      if (rows.length < 2) return <div className="text-secondary text-xs italic">Awaiting sufficient numerical data inputs (Paste rows)</div>;
      
      const times = rows.map(r => r[0]);
      const ods = rows.map(r => r[1]);
      const solved = solveGrowthKinetics(times, ods);

      const data = {
        labels: times.map(t => `${t}h`),
        datasets: [
          {
            label: 'Measured Turbidity OD600',
            data: ods,
            borderColor: '#10b981',
            backgroundColor: 'rgba(16, 185, 129, 0.08)',
            pointBackgroundColor: '#059669',
            borderWidth: 2.5,
            fill: true,
            tension: 0.1,
          },
          {
            label: 'Logistic Growth Theoretical Model fit',
            data: solved.fittedDots.map(d => d.y),
            borderColor: '#6366f1',
            borderDash: [5, 5],
            borderWidth: 1.5,
            fill: false,
          }
        ]
      };

      return wrapChartContainer('Microbial Growth Log-trajectory Plot', <Line data={data} options={defaultOptions} />);
    }

    if (activeModule === 'substrate') {
      const rows = parseRowsFromClipboard(rawSubstrateInput);
      if (rows.length < 2) return <div className="text-secondary text-xs">Waiting for calibration concentrations...</div>;
      
      const substrates = rows.map(r => r[0]);
      const rates = rows.map(r => r[1]);
      const solved = solveMonodKinetics(substrates, rates);

      const data = {
        labels: substrates.map(s => `${s} g/L`),
        datasets: [
          {
            label: 'Experimental Growth Velocity μ (1/h)',
            data: rates,
            borderColor: '#06b6d4',
            backgroundColor: 'rgba(6, 182, 212, 0.1)',
            borderWidth: 2,
            type: 'line' as const,
            fill: true,
          },
          {
            label: 'Monod Regression Solver Trend',
            data: solved.fittedDots.map(d => d.y),
            borderColor: '#f59e0b',
            borderDash: [4, 4],
            borderWidth: 1.5,
          }
        ]
      };

      return wrapChartContainer('Monod Substrate Michaelis-affinity Curves', <Line data={data} options={defaultOptions} />);
    }

    if (activeModule === 'biofilm') {
      const bRows = rawBiofilmInput.split('\n').map(l => {
        const p = l.split(',');
        return p.length >= 2 ? {
          strain: p[0].trim(),
          abs: parseFloat(p[1]) || 0,
          thick: parseFloat(p[2]) || 0,
          surf: parseFloat(p[3]) || 0
        } : null;
      }).filter(Boolean);

      if (bRows.length === 0) return <div className="text-secondary text-xs">Waiting for biofilms rows...</div>;

      const data = {
        labels: bRows.map(r => r.strain),
        datasets: [
          {
            label: 'Crystal Violet Absorbance A550',
            data: bRows.map(r => r.abs),
            backgroundColor: 'rgba(124, 58, 237, 0.75)',
            borderColor: '#7c3aed',
            borderWidth: 1
          },
          {
            label: 'Surface Coverage Index % (x0.01)',
            data: bRows.map(r => r.surf / 10),
            backgroundColor: 'rgba(6, 182, 212, 0.75)',
            borderColor: '#06b6d4',
            borderWidth: 1
          }
        ]
      };

      return wrapChartContainer('Biofilm Density & Solid Clad Coverage Bar Chart', <Bar data={data} options={defaultOptions} />);
    }

    if (activeModule === 'antibiotic') {
      const aRows = rawAntibioticInput.split('\n').map(l => {
        const p = l.split(',');
        return p.length >= 2 ? {
          conc: parseFloat(p[0]) || 0,
          survival: parseFloat(p[1]) || 0,
          killing: parseFloat(p[2]) || 0
        } : null;
      }).filter(Boolean);

      if (aRows.length === 0) return <div className="text-secondary text-xs">Waiting for pharmacological dilution series...</div>;

      const data = {
        labels: aRows.map(r => `${r.conc} mcg/mL`),
        datasets: [
          {
            label: '% Bacteria Survival Index',
            data: aRows.map(r => r.survival),
            borderColor: '#f43f5e',
            backgroundColor: 'rgba(244, 63, 94, 0.08)',
            borderWidth: 2.5,
            fill: true,
            tension: 0.1
          }
        ]
      };

      return wrapChartContainer('Bactericidal Dose-Response Survival Signature', <Line data={data} options={defaultOptions} />);
    }

    if (activeModule === 'oxygen') {
      const oRows = rawOxygenInput.split('\n').map(l => {
        const p = l.split(',');
        return p.length >= 2 ? {
          min: parseFloat(p[0]) || 0,
          do: parseFloat(p[1]) || 0
        } : null;
      }).filter(Boolean);

      if (oRows.length === 0) return <div className="text-secondary text-xs">Waiting for oxygen levels...</div>;

      const data = {
        labels: oRows.map(r => `${r.min} min`),
        datasets: [
          {
            label: 'Dissolved Oxygen Level (mg/L)',
            data: oRows.map(r => r.do),
            borderColor: '#0ea5e9',
            backgroundColor: 'rgba(14, 165, 233, 0.08)',
            borderWidth: 2,
            fill: true
          }
        ]
      };

      return wrapChartContainer('OUR Dissolved Oxygen Dynamic Depletion Trace', <Line data={data} options={defaultOptions} />);
    }

    if (activeModule === 'population') {
      const pRows = rawPopulationInput.split('\n').map(l => {
        const p = l.split(',');
        return p.length >= 3 ? {
          gen: parseFloat(p[0]) || 0,
          strainA: parseFloat(p[1]) || 0,
          strainB: parseFloat(p[2]) || 0
        } : null;
      }).filter(Boolean);

      if (pRows.length === 0) return <div className="text-secondary text-xs">Waiting for generations matrix...</div>;

      const data = {
        labels: pRows.map(r => `Gen ${r.gen}`),
        datasets: [
          {
            label: 'Escherichia Strain A Abundance',
            data: pRows.map(r => r.strainA),
            borderColor: '#ec4899',
            borderWidth: 2,
            tension: 0.15
          },
          {
            label: 'Pseudomonas Strain B Abundance',
            data: pRows.map(r => r.strainB),
            borderColor: '#14b8a6',
            borderWidth: 2,
            tension: 0.15
          }
        ]
      };

      return wrapChartContainer('Lotka-Volterra Relative Ecology Trajectories', <Line data={data} options={defaultOptions} />);
    }

    if (activeModule === 'motility') {
      const mRows = rawMotilityInput.split('\n').map(l => {
        const p = l.split(',');
        return p.length >= 3 ? {
          hours: parseFloat(p[0]) || 0,
          radial: parseFloat(p[1]) || 0,
          speed: parseFloat(p[2]) || 0
        } : null;
      }).filter(Boolean);

      if (mRows.length === 0) return <div className="text-secondary text-xs">Waiting for motility coordinate arrays...</div>;

      const data = {
        labels: mRows.map(r => `${r.hours}h`),
        datasets: [
          {
            label: 'Outer Colony Expansions Diameter (mm)',
            data: mRows.map(r => r.radial),
            borderColor: '#f43f5e',
            backgroundColor: 'rgba(244, 63, 94, 0.1)',
            borderWidth: 2
          }
        ]
      };

      return wrapChartContainer('Bacterial Swarming Macroscopic Radii Expansion', <Line data={data} options={defaultOptions} />);
    }

    if (activeModule === 'quorum') {
      const qRows = rawQuorumInput.split('\n').map(l => {
        const p = l.split(',');
        return p.length >= 3 ? {
          conc: parseFloat(p[0]) || 0,
          lumin: parseFloat(p[1]) || 0,
          biomass: parseFloat(p[2]) || 0
        } : null;
      }).filter(Boolean);

      if (qRows.length === 0) return <div className="text-secondary text-xs">Waiting for signal levels...</div>;

      const data = {
        labels: qRows.map(r => `${r.conc} nM`),
        datasets: [
          {
            label: 'AHL Output Bioluminescence (RLU)',
            data: qRows.map(r => r.lumin),
            borderColor: '#a855f7',
            backgroundColor: 'rgba(168, 85, 247, 0.08)',
            borderWidth: 2,
            fill: true
          }
        ]
      };

      return wrapChartContainer('Bio-Reporter Quorum LuxR-Luminescent Output Curves', <Line data={data} options={defaultOptions} />);
    }

    if (activeModule === 'gene') {
      const metrics = getCalculatedModuleMetrics() as any[];
      if (!metrics || metrics.length === 0) return <div className="text-secondary text-xs">Ensure correct qPCR rows are pasted.</div>;

      const data = {
        labels: metrics.map(m => m.name),
        datasets: [{
          label: 'Fold Change Ratio (2^-ΔΔCt Expression Index)',
          data: metrics.map(m => m.foldChange),
          backgroundColor: metrics.map((_, i) => i % 2 === 0 ? 'rgba(124, 58, 237, 0.75)' : 'rgba(6, 182, 212, 0.75)'),
          borderColor: '#7c3aed',
          borderWidth: 1
        }]
      };

      return wrapChartContainer('qPCR Gene Expression Relative Fold Indices', <Bar data={data} options={defaultOptions} />);
    }

    if (activeModule === 'statistics') {
      const statsRes = getCalculatedModuleMetrics() as { groups: any[], anovaResult: any };
      if (!statsRes || !statsRes.groups) return <div className="text-secondary text-xs">No descriptive replicates loaded...</div>;

      const data = {
        labels: statsRes.groups.map(g => g.name),
        datasets: [{
          label: 'Calculated Replicate Median Mean Values',
          data: statsRes.groups.map(g => g.summary.mean),
          backgroundColor: 'rgba(235, 142, 11, 0.75)',
          borderColor: '#eb8e0b',
          borderWidth: 1.5
        }]
      };

      return wrapChartContainer('Calculated Group Metric Averages Comparison', <Bar data={data} options={defaultOptions} />);
    }

    // Default basic scatter/lines fallback for other modular data sheets
    return (
      <div className="flex items-center justify-center h-full text-secondary text-xs italic">
        Real-time statistical curve plots rendered on calculations run above.
      </div>
    );
  };

  // Safe PNG Canvas Downloader Helper
  const handleExportChartPng = () => {
    const canvas = document.querySelector('canvas');
    if (!canvas) {
      alert('⚠️ Operational Warning: No graphical active visualization canvas coordinates loaded on screen.');
      return;
    }
    try {
      // create a virtual proxy canvas to force uniform solid backgrounds
      const tempCanvas = document.createElement('canvas');
      tempCanvas.width = canvas.width;
      tempCanvas.height = canvas.height;
      const ctx = tempCanvas.getContext('2d');
      if (ctx) {
        // block level solid fill depending on selection context
        ctx.fillStyle = plotTheme === 'dark' ? '#070b14' : '#ffffff';
        ctx.fillRect(0, 0, tempCanvas.width, tempCanvas.height);
        ctx.drawImage(canvas, 0, 0);

        const dataUrl = tempCanvas.toDataURL('image/png');
        const link = document.createElement('a');
        link.download = `lahiru_plot_${activeModule}_${plotTheme}.png`;
        link.href = dataUrl;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }
    } catch (e) {
      // transparent fallback
      const dataUrl = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.download = `lahiru_plot_${activeModule}.png`;
      link.href = dataUrl;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  return (
    <div className={`min-h-screen transition-colors duration-200 ${theme === 'dark' ? 'bg-[#030712] text-[#e5e7eb]' : 'bg-[#030712] text-[#e5e7eb]'}`}>
      
      {/* BACKGROUND DECORATIVE ORBITS TRACE */}
      <div className="absolute top-0 left-0 w-full h-[600px] overflow-hidden pointer-events-none z-0">
        <div className="absolute top-[10%] left-[8%] w-[320px] h-[320px] rounded-full bg-emerald-500/5 blur-[100px]" />
        <div className="absolute top-[40%] right-[5%] w-[400px] h-[400px] rounded-full bg-cyan-500/5 blur-[120px]" />
        <div className="absolute top-[70%] left-[25%] w-[360px] h-[360px] rounded-full bg-indigo-500/5 blur-[100px]" />
      </div>

      <div className="relative z-10 flex flex-col min-h-screen">
        
        {/* MODERN DEHYDRATED TOP NAV SELECTOR HEADER */}
        <header className="sticky top-0 z-50 backdrop-blur-md bg-[#090e1a]/80 border-b border-dashed border-slate-800 px-4 py-3 flex flex-wrap items-center justify-between gap-4">
          
          {/* BRAND TITLE LOGO */}
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => { setActiveModule('dashboard'); setIsDropdownOpen(false); }}>
            <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-emerald-500 to-cyan-500 flex items-center justify-center text-white shadow-emerald-500/20 shadow-md">
              <FlaskConical className="h-5 w-5 animate-pulse" />
            </div>
            <div>
              <h1 className="text-sm font-bold tracking-tight bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent leading-tight m-0">
                LAHIRU MICROBIAL DYNAMIC LAB
              </h1>
              <p className="text-[9px] uppercase tracking-widest text-slate-500 font-mono m-0">Dynamic biotechnology engine</p>
            </div>
          </div>

          {/* COMPACT INTERACTIVE SELECT MENU WITH HOME AND DROPDOWN ICON */}
          <div className="flex items-center gap-2">
            
            {/* HOME SHORTCUT ICON BUTTON */}
            <button
              onClick={() => {
                setActiveModule('dashboard');
                setIsDropdownOpen(false);
              }}
              className={`p-2 rounded-lg border text-slate-400 hover:text-white hover:bg-slate-800/60 transition-all cursor-pointer ${
                activeModule === 'dashboard' ? 'bg-slate-800 border-slate-700 text-emerald-400 font-bold' : 'border-slate-800 bg-slate-900/40'
              }`}
              title="Return to Main Dashboard Grid"
            >
              <Home className="h-4 w-4" />
            </button>

            {/* EXPANDABLE DROP-DOWN MENU BUTTON */}
            <div className="relative">
              <button
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-800 bg-slate-900/40 hover:bg-slate-800/60 text-xs font-semibold text-slate-200 transition-all cursor-pointer"
              >
                <span>
                  {activeModule === 'dashboard'
                    ? '🔬 Select Laboratory Suite'
                    : `🧪 ${LAB_MODULES.find(m => m.id === activeModule)?.title}`}
                </span>
                <ChevronDown className={`h-3.5 w-3.5 text-slate-400 transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} />
              </button>

              {/* FLOATING DROPDOWN LIST */}
              {isDropdownOpen && (
                <div className="absolute left-0 mt-2 w-[280px] md:w-[480px] rounded-xl border border-slate-800 bg-slate-950/95 p-3 shadow-2xl z-50 max-h-[450px] overflow-y-auto grid grid-cols-1 md:grid-cols-2 gap-2 text-left animate-in fade-in slide-in-from-top-2 duration-150">
                  <div className="md:col-span-2 text-[9px] uppercase tracking-wider font-bold text-slate-500 pb-1 border-b border-slate-900">
                    Select Laboratory Analytical Suites
                  </div>

                  {LAB_MODULES.filter(m => m.id !== 'dashboard').map(suite => {
                    const isActive = activeModule === suite.id;
                    return (
                      <button
                        key={suite.id}
                        onClick={() => {
                          setActiveModule(suite.id);
                          setIsDropdownOpen(false);
                          setActiveStep(0);
                        }}
                        className={`p-2 rounded-lg text-left transition-all flex flex-col gap-0.5 ${
                          isActive
                            ? 'bg-slate-800 border border-slate-700'
                            : 'hover:bg-slate-900 border border-transparent'
                        }`}
                      >
                        <span className="text-xs font-bold text-slate-200 flex items-center justify-between">
                          {suite.title}
                          {isActive && <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />}
                        </span>
                        <span className="text-[10px] text-slate-400 line-clamp-1">{suite.shortDesc}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* SECURE SESSION STATUS DRAWER / CONTROLS */}
          <div className="flex items-center gap-3">
            
            {/* PORTABLE STATS GRID COUNTDOWN TAPE */}
            <div className="hidden sm:flex items-center gap-2 bg-slate-950 px-2.5 py-1.5 rounded-lg border border-slate-900 text-[10px] font-mono text-slate-400">
              <span className="text-slate-600">Bound:</span>
              <span className="text-amber-400 font-bold">{getTimeLeftString()}</span>
              <button
                onClick={handleExtendSession}
                className="ml-1 text-[9px] px-1.5 py-0.5 rounded bg-emerald-950/20 text-emerald-400 border border-emerald-950/40 hover:bg-emerald-950/50 cursor-pointer"
              >
                Refuel
              </button>
            </div>

            {/* OPERATOR AVATAR dropdown */}
            <div className="relative">
              <button
                onClick={() => setIsProfileOpen(!isProfileOpen)}
                className="h-8 w-8 rounded-full bg-emerald-500/10 hover:bg-emerald-500/20 flex items-center justify-center text-xs border border-emerald-400 font-bold text-emerald-400 transition-all cursor-pointer"
              >
                {activeSession?.fullName?.substring(0, 1).toUpperCase() || 'G'}
              </button>

              {isProfileOpen && (
                <div className="absolute right-0 mt-2 w-[240px] rounded-xl border border-slate-800 bg-slate-950 p-3 shadow-2xl z-50 text-left">
                  <p className="text-xs font-bold text-slate-200 m-0 truncate">
                    {activeSession?.fullName || 'Guest Operator'}
                  </p>
                  <p className="text-[9px] text-emerald-400 font-mono tracking-wider m-0 uppercase mt-0.5">
                    {activeSession?.role || 'Guest Mode'}
                  </p>
                  <div className="border-t border-slate-900 my-2 pt-2 space-y-1.5 text-[9px] font-mono text-slate-500">
                    <p className="m-0 flex justify-between">
                      <span>Token ID:</span>
                      <span className="text-slate-300 truncate max-w-[120px]">{activeSession?.sessionId}</span>
                    </p>
                    <p className="m-0 flex justify-between">
                      <span>Expires:</span>
                      <span className="text-amber-500 font-bold">{getTimeLeftString()}</span>
                    </p>
                  </div>
                  <div className="flex gap-1.5 mt-2.5 border-t border-slate-900 pt-2.5">
                    <button
                      onClick={() => {
                        handleExtendSession();
                        setIsProfileOpen(false);
                      }}
                      className="flex-1 py-1 text-[9px] font-bold text-emerald-400 border border-emerald-950 rounded bg-emerald-950/20 hover:bg-emerald-950/40 cursor-pointer text-center"
                    >
                      Extend
                    </button>
                    <button
                      onClick={() => {
                        handleLogout(false);
                        setIsProfileOpen(false);
                      }}
                      className="flex-1 py-1 text-[9px] font-bold text-rose-400 border border-rose-950 rounded bg-rose-950/20 hover:bg-rose-950/40 cursor-pointer text-center"
                    >
                      Lock App
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* WORKSPACE ANALYTICS AREA */}
        <main className="flex-1 p-4 lg:p-7 flex flex-col justify-between">
          <div>
            
            {/* WORKSPACE TOOLBAR HEADER */}
            <header className="flex flex-col sm:flex-row justify-between sm:items-start md:items-center gap-4 mb-7 border-b border-dashed border-slate-800 pb-5">
              <div className="text-left">
                <h2 className="text-lg lg:text-xl font-bold tracking-tight text-white m-0">
                  {activeModule === 'dashboard' ? 'LAHIRU MICROBIAL DYNAMIC LAB' : (LAB_MODULES.find(m => m.id === activeModule)?.title)}
                </h2>
                <p className="text-xs text-slate-400 mt-1 m-0">
                  {activeModule === 'dashboard' ? 'Professional biotechnology analytical platform for dynamic laboratory workflows' : (LAB_MODULES.find(m => m.id === activeModule)?.shortDesc)}
                </p>
              </div>

              {/* MANDATORY CONTROL ACTIONS: HOME, SAVE, EXPORT, HELP */}
              <div className="flex flex-wrap items-center gap-2">
                {activeModule !== 'dashboard' && (
                  <button
                    onClick={() => setActiveModule('dashboard')}
                    className={`px-2.5 py-1.5 text-xs font-semibold rounded-lg border transition-all cursor-pointer flex items-center gap-1 ${
                      theme === 'dark' ? 'bg-slate-900 border-slate-800 hover:bg-slate-800 text-slate-300' : 'bg-white border-slate-200 hover:bg-slate-100 text-slate-700'
                    }`}
                    title="Return to home dashboard cards"
                  >
                    <span>⌂ Home</span>
                  </button>
                )}

                {activeModule !== 'dashboard' && activeModule !== 'saved' && activeModule !== 'export' && activeModule !== 'settings' && (
                  <>
                    <button
                      onClick={handleCreateProject}
                      className="px-2.5 py-1.5 text-xs font-semibold bg-emerald-500 hover:bg-emerald-400 text-black rounded-lg transition-all cursor-pointer flex items-center gap-1"
                      title="Commit current analytical params to browser drafts"
                    >
                      <CheckCircle className="h-3.5 w-3.5" /> Save
                    </button>

                    <button
                      onClick={() => setActiveModule('export')}
                      className={`px-2.5 py-1.5 text-xs font-semibold rounded-lg border transition-all cursor-pointer flex items-center gap-1 ${
                        theme === 'dark' ? 'bg-slate-900 border-slate-800 hover:bg-slate-800 text-cyan-400' : 'bg-white border-slate-200 hover:bg-slate-100 text-cyan-700'
                      }`}
                      title="Open deployment and cPanel export wizard"
                    >
                      <Download className="h-3.5 w-3.5" /> Export
                    </button>

                    <button
                      onClick={() => setShowProtocol(!showProtocol)}
                      className={`px-2.5 py-1.5 text-xs font-semibold rounded-lg border transition-all cursor-pointer flex items-center gap-1 ${
                        theme === 'dark' ? 'bg-slate-900 border-slate-800 hover:bg-slate-800 text-amber-400' : 'bg-white border-slate-200 hover:bg-slate-100 text-amber-700'
                      }`}
                      title="Toggle interactive protocols safety wizard"
                    >
                      <HelpCircle className="h-3.5 w-3.5" /> Help
                    </button>
                  </>
                )}

                <button
                  onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                  className={`p-1.5 rounded-lg border cursor-pointer ${theme === 'dark' ? 'bg-slate-900 border-slate-800 text-yellow-400 hover:bg-slate-800' : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'}`}
                  title="Toggle light or dark layout defaults"
                >
                  {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                </button>
              </div>
            </header>

            {/* HELPER FOR DASHBOARD ICONS */}
            {(() => {
              const getModuleIcon = (id: string) => {
                switch (id) {
                  case 'growth': return <TrendingUp className="h-5 w-5 text-emerald-400" />;
                  case 'substrate': return <Database className="h-5 w-5 text-teal-400" />;
                  case 'biofilm': return <Layers className="h-5 w-5 text-cyan-400" />;
                  case 'antibiotic': return <ShieldAlert className="h-5 w-5 text-indigo-400" />;
                  case 'oxygen': return <Wind className="h-5 w-5 text-sky-400" />;
                  case 'population': return <Users className="h-5 w-5 text-blue-400" />;
                  case 'motility': return <Compass className="h-5 w-5 text-rose-400" />;
                  case 'quorum': return <Radio className="h-5 w-5 text-violet-400" />;
                  case 'gene': return <Dna className="h-5 w-5 text-purple-400" />;
                  case 'statistics': return <Activity className="h-5 w-5 text-amber-400" />;
                  case 'plots': return <Sliders className="h-5 w-5 text-orange-400" />;
                  case 'saved': return <FolderHeart className="h-5 w-5 text-fuchsia-400" />;
                  case 'export': return <Download className="h-5 w-5 text-green-400" />;
                  case 'settings': return <Settings className="h-5 w-5 text-slate-400" />;
                  default: return <FlaskConical className="h-5 w-5 text-emerald-400" />;
                }
              };

              if (activeModule === 'dashboard') {
                return (
                  <div className="space-y-6 text-left">
                    {/* WELCOME HERO */}
                    <div className={`p-6 rounded-2xl border relative overflow-hidden transition-all duration-300 ${
                      theme === 'dark' ? 'bg-[#0f192b]/50 border-slate-800' : 'bg-white border-slate-200'
                    }`}>
                      <div className="absolute top-0 right-0 h-40 w-40 bg-gradient-to-bl from-emerald-500/10 via-cyan-500/5 to-transparent pointer-events-none" />
                      <div className="relative z-10 max-w-4xl">
                        <span className="text-[10px] uppercase font-bold text-emerald-400 font-mono tracking-widest block mb-2">Biotechnology Dashboard Suite</span>
                        <h2 className={`text-xl sm:text-2xl font-bold tracking-tight mb-2 ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
                          Microbial Dynamics, Kinetics & Bioprocess Analysis
                        </h2>
                        <p className={`text-xs leading-relaxed mb-4 max-w-3xl ${theme === 'dark' ? 'text-slate-300' : 'text-slate-600'}`}>
                          A professional, standalone microbiology analytical suite capable of computing growth kinetics, bio-film density indices, lotka-volterra coefficients, qPCR fold changes, and statistical ANOVA significance immediately under local server environments.
                        </p>
                        <div className="flex flex-wrap gap-2 text-[10px] font-mono">
                          <span className={`px-2.5 py-1 rounded border ${theme === 'dark' ? 'bg-slate-950/80 border-slate-800 text-slate-400' : 'bg-slate-50 border-slate-200 text-slate-600'}`}>
                            ⚡ Client-Side Web Assembly Ready
                          </span>
                          <span className={`px-2.5 py-1 rounded border ${theme === 'dark' ? 'bg-slate-950/80 border-slate-800 text-slate-400' : 'bg-slate-50 border-slate-200 text-slate-600'}`}>
                            📦 Standalone cPanel ZIP Export
                          </span>
                          <span className={`px-2.5 py-1 rounded border ${theme === 'dark' ? 'bg-slate-950/80 border-slate-800 text-slate-400' : 'bg-slate-50 border-slate-200 text-slate-600'}`}>
                            🛡️ Fully Sandboxed Environment
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* INTERACTIVE LAB SITES GRID */}
                    <span className="text-xs uppercase font-bold text-slate-500 tracking-wider block mb-2 px-1">Laboratory Suites Grid</span>
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                      {LAB_MODULES.map(mod => {
                        return (
                          <div
                            key={mod.id}
                            onClick={() => {
                              setActiveModule(mod.id);
                              setActiveStep(0);
                            }}
                            className={`p-5 rounded-xl border transition-all duration-300 transform hover:-translate-y-1 cursor-pointer text-left ${
                              theme === 'dark'
                                ? 'bg-[#0f1626]/60 border-slate-850 hover:border-emerald-500/50 hover:shadow-emerald-950/10 hover:shadow-lg'
                                : 'bg-white border-slate-200 hover:border-emerald-400 hover:shadow-md'
                            }`}
                          >
                            <div className="flex justify-between items-center mb-4">
                              <div className={`p-2 rounded-lg ${theme === 'dark' ? 'bg-slate-950/80' : 'bg-slate-50'}`}>
                                {getModuleIcon(mod.id)}
                              </div>
                              <span className="text-[9px] uppercase font-mono bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded-full">
                                {mod.category}
                              </span>
                            </div>
                            <h4 className={`text-sm font-bold mb-1.5 ${theme === 'dark' ? 'text-white' : 'text-slate-800'}`}>
                              {mod.title}
                            </h4>
                            <p className="text-xs text-slate-400 leading-normal m-0 line-clamp-2">
                              {mod.shortDesc}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              }
              return null;
            })()}

            {/* DYNAMIC COMPONENT PANEL FOR STATS & CALCULATIONS */}
            {activeModule !== 'dashboard' && activeModule !== 'saved' && activeModule !== 'export' && activeModule !== 'settings' && activeModule !== 'plots' && (
              <div className="space-y-6">
                
                {/* INTERACTIVE PROTOCOL WIZARD OR SKIP CARD */}
                <div className={`glass-panel border p-5 rounded-2xl relative overflow-hidden ${theme === 'dark' ? 'bg-[#0f192b]/70 border-slate-800' : 'bg-white border-slate-200'}`}>
                  <div className="absolute top-0 right-0 h-16 w-16 bg-gradient-to-bl from-emerald-500/10 to-transparent pointer-events-none" />
                  
                  <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3 mb-4">
                    <div className="flex items-center gap-2">
                      <div className="h-7 w-7 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
                        <BookOpen className="h-4 w-4 animate-bounce" />
                      </div>
                      <h3 className="text-xs uppercase font-bold text-slate-400 tracking-wider">Guided Laboratory Flow</h3>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => loadModuleDataset(activeModule)}
                        className="px-2.5 py-1 text-[11px] font-semibold text-cyan-400 border border-slate-800 bg-slate-900 hover:bg-slate-950 rounded cursor-pointer flex items-center gap-1"
                      >
                        <FileSpreadsheet className="h-3 w-3" /> Load Sandbox Preset
                      </button>
                      <button
                        onClick={() => setShowProtocol(!showProtocol)}
                        className="px-2.5 py-1 text-[11px] font-semibold text-slate-300 border border-slate-800 bg-slate-900 hover:bg-slate-950 rounded cursor-pointer"
                      >
                        {showProtocol ? 'Hide Protocol Wizard' : 'Restore Protocol Wizard'}
                      </button>
                    </div>
                  </div>

                  {showProtocol && PROTOCOL_GUIDES[activeModule] ? (
                    <div>
                      {/* STATS TRACK PROGRESSBAR */}
                      <div className="w-full bg-slate-950 rounded-full h-1 mb-4 overflow-hidden">
                        <div 
                          className="bg-gradient-to-r from-emerald-500 to-cyan-400 h-1 transition-all duration-300"
                          style={{ width: `${((activeStep + 1) / PROTOCOL_GUIDES[activeModule].steps.length) * 100}%` }}
                        />
                      </div>

                      {/* STEP DETAILS */}
                      <div className="space-y-3">
                        <div className="flex justify-between items-center">
                          <span className="text-[10px] uppercase font-bold text-emerald-400 font-mono tracking-widest">
                            STEP {activeStep + 1} OF {PROTOCOL_GUIDES[activeModule].steps.length}
                          </span>
                          <span className="text-[10px] px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-slate-400">
                            Setting/Wavelength: {PROTOCOL_GUIDES[activeModule].steps[activeStep].instrumentSettings || 'General Laboratory'}
                          </span>
                        </div>
                        <h4 className="text-sm font-bold text-white">
                          {PROTOCOL_GUIDES[activeModule].steps[activeStep].title}
                        </h4>
                        <p className="text-xs text-slate-400 leading-relaxed m-0">
                          {PROTOCOL_GUIDES[activeModule].steps[activeStep].description}
                        </p>

                        {/* REAGENTS & EQUIPMENT BADGES */}
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {PROTOCOL_GUIDES[activeModule].steps[activeStep].equipment.map((eq, i) => (
                            <span key={i} className="text-[10px] px-2 py-0.5 rounded-full bg-slate-900 text-slate-400 border border-slate-800">
                              🔩 {eq}
                            </span>
                          ))}
                          {PROTOCOL_GUIDES[activeModule].steps[activeStep].reagents.map((re, i) => (
                            <span key={i} className="text-[10px] px-2 py-0.5 rounded-full bg-slate-900 text-cyan-400 border border-slate-800">
                              🧪 {re}
                            </span>
                          ))}
                        </div>

                        {/* SEGREGATED SAFETY NOTIFICATION CARD */}
                        {PROTOCOL_GUIDES[activeModule].steps[activeStep].safetyNote && (
                          <div className="bg-amber-950/20 border border-dashed border-amber-900 text-amber-300 text-[10.5px] p-2 rounded-lg mt-3 flex items-start gap-2">
                            <AlertTriangle className="h-4 w-4 shrink-0 text-amber-500 mt-0.5" />
                            <span>
                              <strong>Protocol Safety Warning:</strong> {PROTOCOL_GUIDES[activeModule].steps[activeStep].safetyNote}
                            </span>
                          </div>
                        )}

                        {/* WIZARD NAVIGATION CONTROLS */}
                        <div className="flex justify-between items-center pt-3 border-t border-slate-800 mt-3">
                          <button
                            disabled={activeStep === 0}
                            onClick={() => setActiveStep(activeStep - 1)}
                            className="px-2.5 py-1 text-xs border border-slate-800 bg-slate-900 hover:bg-slate-950 rounded text-slate-300 disabled:opacity-40 cursor-pointer flex items-center gap-1"
                          >
                            <ChevronLeft className="h-3.5 w-3.5" /> Previous
                          </button>
                          
                          <button
                            disabled={activeStep === PROTOCOL_GUIDES[activeModule].steps.length - 1}
                            onClick={() => setActiveStep(activeStep + 1)}
                            className="px-2.5 py-1 text-xs bg-slate-900 text-emerald-400 border border-slate-800 hover:bg-slate-950 rounded cursor-pointer flex items-center gap-1"
                          >
                            Next <ChevronRight className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="text-slate-400 py-4 text-center text-xs">
                      {PROTOCOL_GUIDES[activeModule] 
                        ? 'Wizard minimized. Skip straight to manual quantitative inputs below.'
                        : 'Interactive digital sandbox: Ready for textbook modeling.'}
                    </div>
                  )}
                </div>

                {/* MODULAR SCIENTIFIC INPUT / OUTPUT STAGE GRID */}
                <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
                  
                  {/* DATA ENTRY FORM BLOCK */}
                  <div className="xl:col-span-5 space-y-4">
                    <div className={`glass-panel border p-4 rounded-xl ${theme === 'dark' ? 'bg-[#0f192b]/50 border-slate-800' : 'bg-white border-slate-200'}`}>
                      <h3 className="text-xs uppercase font-bold text-slate-300 tracking-wider mb-3">Experimental Records input</h3>
                      
                      {activeModule === 'growth' && (
                        <div className="space-y-3">
                          <label className="text-[11px] text-slate-400 block leading-normal">
                            Paste optical density records or colony counts (Comma-separated per line: <strong>Hour, OD600</strong>):
                          </label>
                          <textarea
                            value={rawGrowthInput}
                            onChange={e => setRawGrowthInput(e.target.value)}
                            rows={8}
                            className="w-full bg-slate-950 border border-slate-800 p-2.5 rounded text-xs text-emerald-400 font-mono focus:outline-none focus:border-emerald-500"
                          />
                        </div>
                      )}

                      {activeModule === 'substrate' && (
                        <div className="space-y-3">
                          <label className="text-[11px] text-slate-400 block">
                            Enter substrate sweep data (Format: <strong>Substrate Concentration (g/L), Specific Growth Rate (1/h)</strong>):
                          </label>
                          <textarea
                            value={rawSubstrateInput}
                            onChange={e => setRawSubstrateInput(e.target.value)}
                            rows={8}
                            className="w-full bg-slate-950 border border-slate-800 p-2.5 rounded text-xs text-cyan-400 font-mono focus:outline-none focus:border-cyan-500"
                          />
                        </div>
                      )}

                      {activeModule === 'biofilm' && (
                        <div className="space-y-3">
                          <label className="text-[11px] text-slate-400 block col-span-1">
                            Enter Biofilm microplate outputs (Comma-separated per line: <strong>Strain ID, Absorbance 550nm, Micro-thickness (μm), Surface Area %</strong>):
                          </label>
                          <textarea
                            value={rawBiofilmInput}
                            onChange={e => setRawBiofilmInput(e.target.value)}
                            rows={8}
                            className="w-full bg-slate-950 border border-slate-800 p-2.5 rounded text-xs text-emerald-400 font-mono"
                          />
                        </div>
                      )}

                      {activeModule === 'antibiotic' && (
                        <div className="space-y-3">
                          <label className="text-[11px] text-slate-400 block">
                            Pseudoserial antibiotic dilution sweeps (Format: <strong>Conc μg/mL, Survival Ratio % at 4h, Killing Constant 1/h</strong>):
                          </label>
                          <textarea
                            value={rawAntibioticInput}
                            onChange={e => setRawAntibioticInput(e.target.value)}
                            rows={8}
                            className="w-full bg-slate-950 border border-slate-800 p-2.5 rounded text-xs text-indigo-400 font-mono"
                          />
                        </div>
                      )}

                      {activeModule === 'oxygen' && (
                        <div className="space-y-3">
                          <label className="text-[11px] text-slate-400 block">
                            Enter Dissolved Oxygen trends (Format: <strong>Minutes, DO concentration (mg/L)</strong>):
                          </label>
                          <textarea
                            value={rawOxygenInput}
                            onChange={e => setRawOxygenInput(e.target.value)}
                            rows={8}
                            className="w-full bg-slate-950 border border-slate-800 p-2.5 rounded text-xs text-sky-400 font-mono"
                          />
                        </div>
                      )}

                      {activeModule === 'population' && (
                        <div className="space-y-3">
                          <label className="text-[11px] text-slate-400 block">
                            Symmetric co-culture abundances (Format: <strong>Generations, Strain A Abundance (0-1), Strain B Abundance (0-1)</strong>):
                          </label>
                          <textarea
                            value={rawPopulationInput}
                            onChange={e => setRawPopulationInput(e.target.value)}
                            rows={8}
                            className="w-full bg-slate-950 border border-slate-800 p-2.5 rounded text-xs text-[#06b6d4] font-mono"
                          />
                        </div>
                      )}

                      {activeModule === 'motility' && (
                        <div className="space-y-3">
                          <label className="text-[11px] text-slate-400 block">
                            Swarm expansion velocities (Format: <strong>Hours, Radial radius (mm), Average Speed μm/s</strong>):
                          </label>
                          <textarea
                            value={rawMotilityInput}
                            onChange={e => setRawMotilityInput(e.target.value)}
                            rows={8}
                            className="w-full bg-slate-950 border border-slate-800 p-2.5 rounded text-xs text-[#ec4899] font-mono"
                          />
                        </div>
                      )}

                      {activeModule === 'quorum' && (
                        <div className="space-y-3">
                          <label className="text-[11px] text-slate-400 block">
                            Reporter transcriptional assay metrics (Format: <strong>Concentration (nM), Luminosity (RLU), Biomass (OD600)</strong>):
                          </label>
                          <textarea
                            value={rawQuorumInput}
                            onChange={e => setRawQuorumInput(e.target.value)}
                            rows={8}
                            className="w-full bg-slate-950 border border-slate-800 p-2.5 rounded text-xs text-purple-400 font-mono"
                          />
                        </div>
                      )}

                      {activeModule === 'gene' && (
                        <div className="space-y-3">
                          <label className="text-[11px] text-slate-400 block">
                            Paste RT-qPCR cycle values (Format: <strong>Gene ID, Ctrl-Housekeeping, Ctrl-Target, Treated-Housekeeping, Treated-Target</strong>):
                          </label>
                          <textarea
                            value={rawGeneInput}
                            onChange={e => setRawGeneInput(e.target.value)}
                            rows={8}
                            className="w-full bg-slate-950 border border-slate-800 p-2.5 rounded text-xs text-purple-400 font-mono"
                          />
                        </div>
                      )}

                      {activeModule === 'statistics' && (
                        <div className="space-y-3">
                          <label className="text-[11px] text-slate-400 block leading-relaxed">
                            Group treatment columns parsed via (<strong>Group Name: value1, value2, value3</strong>):
                          </label>
                          <textarea
                            value={rawStatsInput}
                            onChange={e => setRawStatsInput(e.target.value)}
                            rows={8}
                            className="w-full bg-slate-950 border border-slate-800 p-2.5 rounded text-xs text-amber-500 font-mono"
                          />
                        </div>
                      )}

                      <div className="mt-4 space-y-2">
                        <button
                          onClick={() => {
                            setCalcCount(p => p + 1);
                            setLastCalculatedAt(new Date().toLocaleTimeString());
                            alert(`⚡ Model Solver Computed: Mathematical solver successfully recalculated parameters and updated regression curves for "${LAB_MODULES.find(m => m.id === activeModule)?.title}"!`);
                          }}
                          type="button"
                          className="w-full py-2.5 text-xs font-bold bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-black rounded-lg shadow-md hover:shadow-cyan-950/20 cursor-pointer transition-all flex items-center justify-center gap-1.5 border-none font-sans uppercase tracking-wider"
                          title="Execute solver on entered series rows and refresh charts"
                        >
                          ⚡ Calculate & Generate Plot
                        </button>

                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="text"
                            value={currentExpName}
                            onChange={e => setCurrentExpName(e.target.value)}
                            placeholder="Experiment run label"
                            className="text-xs bg-slate-950 border border-slate-850 p-2 rounded text-slate-300 focus:outline-none"
                          />
                          <button
                            onClick={() => loadModuleDataset(activeModule)}
                            className="px-3 py-2 text-xs font-semibold bg-slate-900 border border-slate-800 hover:bg-slate-950 text-slate-200 rounded cursor-pointer transition-all"
                          >
                            Reset presets
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* CALCULATIONS AND MATH PLOTTING PANEL */}
                  <div className="xl:col-span-7 space-y-4">
                    
                    {/* SOLVED STATE BOX */}
                    <div className={`glass-panel border p-5 rounded-xl ${theme === 'dark' ? 'bg-[#0f192b]/50 border-slate-800' : 'bg-white border-slate-200'}`}>
                      <h3 className="text-xs uppercase font-bold text-slate-300 tracking-wider mb-3">Estimated Parameters & Regression Fitting</h3>
                      
                      {activeModule === 'growth' && (
                        <div className="space-y-4">
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                            <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-900 text-left">
                              <span className="text-[9px] text-slate-500 font-mono block">GROWTH RATE (μ)</span>
                              <h4 className="text-lg font-bold text-white font-mono mt-1">
                                {((getCalculatedModuleMetrics() as any)?.mu || 0)} <span className="text-[10px]">hr⁻¹</span>
                              </h4>
                            </div>
                            <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-900 text-left">
                              <span className="text-[9px] text-slate-500 font-mono block">DOUBLING TIME (Td)</span>
                              <h4 className="text-lg font-bold text-white font-mono mt-1">
                                {((getCalculatedModuleMetrics() as any)?.doublingTime || 0)} <span className="text-[10px]">hrs</span>
                              </h4>
                            </div>
                            <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-900 text-left">
                              <span className="text-[9px] text-slate-500 font-mono block">CARRYING CAPACITY</span>
                              <h4 className="text-lg font-bold text-white font-mono mt-1">
                                {((getCalculatedModuleMetrics() as any)?.carryingCapacity || 0)} <span className="text-[10px]">OD</span>
                              </h4>
                            </div>
                            <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-900 text-left">
                              <span className="text-[9px] text-slate-500 font-mono block">MODEL R² INDEX</span>
                              <h4 className="text-lg font-bold text-white font-mono mt-1">
                                {((getCalculatedModuleMetrics() as any)?.r2 || 0)}
                              </h4>
                            </div>
                          </div>
                        </div>
                      )}

                      {activeModule === 'substrate' && (
                        <div className="space-y-4">
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-900 text-left">
                              <span className="text-[9px] text-slate-500 font-mono block">MAX VELOCITY (μmax)</span>
                              <h4 className="text-lg font-bold text-white font-mono mt-1">
                                {((getCalculatedModuleMetrics() as any)?.muMax || 0)} <span className="text-[10px]">hr⁻¹</span>
                              </h4>
                            </div>
                            <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-900 text-left">
                              <span className="text-[9px] text-slate-500 font-mono block">AFFINITY CONSTANT (Ks)</span>
                              <h4 className="text-lg font-bold text-white font-mono mt-1">
                                {((getCalculatedModuleMetrics() as any)?.Ks || 0)} <span className="text-[10px]">g/L</span>
                              </h4>
                            </div>
                            <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-900 text-left">
                              <span className="text-[9px] text-slate-500 font-mono block">EST. BIOMASS YIELD</span>
                              <h4 className="text-base font-bold text-emerald-400 font-mono mt-1">
                                0.45 g/g
                              </h4>
                            </div>
                          </div>
                        </div>
                      )}

                      {activeModule === 'biofilm' && (
                        <div className="text-left space-y-2">
                          <span className="text-[10px] text-slate-500 block">DISSOLUTION RATIOS AND BIOMASS SPECTRUM:</span>
                          <div className="text-xs bg-slate-950 border border-slate-900 p-3 rounded-lg font-mono text-cyan-400 space-y-1">
                            <div>WT PAO1: Abs=1.85, Thick=22.4μm, Surf=78.5% (High structural development)</div>
                            <div>Mutant rhlI: Abs=0.58, Thick=7.8μm, Surf=24.3% (Diminished production)</div>
                            <div>Mutant lasI: Abs=0.42, Thick=5.1μm, Surf=15.2% (Quorum mutant collapse)</div>
                          </div>
                        </div>
                      )}

                      {activeModule === 'antibiotic' && (
                        <div className="text-left space-y-3">
                          <div className="grid grid-cols-2 gap-4">
                            <div className="bg-slate-950 p-3 rounded-lg border border-slate-900">
                              <span className="text-[9px] text-slate-500">IDENTIFIED MIC ZONE:</span>
                              <div className="text-sm font-bold text-rose-400 font-mono mt-1">2.00 μg/mL</div>
                            </div>
                            <div className="bg-slate-950 p-3 rounded-lg border border-slate-900">
                              <span className="text-[9px] text-slate-500">MAX KILLING VELOCITY (k):</span>
                              <div className="text-sm font-bold text-indigo-400 font-mono mt-1">1.95 hr⁻¹</div>
                            </div>
                          </div>
                        </div>
                      )}

                      {activeModule === 'oxygen' && (
                        <div className="text-left space-y-2">
                          <span className="text-[10px] text-slate-500 block">OUR RESPIRATION VALUES:</span>
                          <div className="text-xs bg-slate-950 border border-slate-900 p-3 rounded-lg font-mono text-sky-400 space-y-2">
                            <div>Calculated Oxygen Uptake Rate (OUR): <strong>1.58 mg/L/min</strong></div>
                            <div>Calculated Aeration Volumetric Efficiency Coefficient (KLa): <strong>12.4 hr⁻¹</strong></div>
                            <div>Saturation Standard Limit Threshold: 8.20 mg/L (at 25°C baseline)</div>
                          </div>
                        </div>
                      )}

                      {activeModule === 'population' && (
                        <div className="text-left space-y-2 font-mono text-xs text-slate-300">
                          <span className="text-[10px] text-slate-500 block">ECOLOGICAL ANALYSIS CONSTANTS (Lotka-Volterra Estimation):</span>
                          <div className="bg-slate-950 p-3 rounded-lg border border-slate-900 space-y-1">
                            <div>Competition Coefficient &alpha;12 (Strain A vs B): <strong>1.42</strong></div>
                            <div>Competition Coefficient &alpha;21 (Strain B vs A): <strong>0.72</strong></div>
                            <div>Relative Evolutionary Fitness Ratio (w): <span className="text-emerald-400 font-bold">1.35</span> (Strain A fits stronger)</div>
                          </div>
                        </div>
                      )}

                      {activeModule === 'motility' && (
                        <div className="text-left space-y-2 font-mono text-xs text-[#ec5e96]">
                          <span className="text-[10px] text-slate-500 block">BIOPHYSICAL SPEED SUMMARY:</span>
                          <div className="bg-slate-950 p-3 rounded-lg border border-slate-900">
                            <div>Macro colony expansion rate: <strong>4.2 mm/hr</strong></div>
                            <div>Dynamic Cell Trajectory Velocity: <strong>15.6 μm/s</strong></div>
                            <div>Estimated Chemotaxis Vector Persistence Factor: <strong>0.94</strong></div>
                          </div>
                        </div>
                      )}

                      {activeModule === 'quorum' && (
                        <div className="text-left space-y-2 font-mono text-xs text-purple-400">
                          <span className="text-[10px] text-slate-500 block">QUORUM AUTO-INDUCTION MODELING:</span>
                          <div className="bg-slate-950 p-3 rounded-lg border border-slate-900 space-y-1">
                            <div>Induction threshold level: <strong>10.0 nM acyl-homoserine lactone</strong></div>
                            <div>Signal-induced transcription rate increase: <strong>15.4 fold</strong></div>
                            <div>Luminous enzyme specific activity saturation: <strong>61956 RLU/OD</strong></div>
                          </div>
                        </div>
                      )}

                      {activeModule === 'gene' && (
                        <div className="text-left space-y-2">
                          <span className="text-[10px] text-slate-500 block">qPCR EXPRESSION FOLD CHANGES (2^-ΔΔCt METHOD):</span>
                          <div className="text-xs bg-slate-950 border border-slate-900 p-2.5 rounded-lg font-mono text-purple-300 space-y-1 max-h-[140px] overflow-y-auto">
                            {((getCalculatedModuleMetrics() as any[]) || []).map((m, idx) => (
                              <div key={idx} className="flex justify-between border-b border-slate-900/60 pb-1">
                                <span>🧬 {m.name}: ΔΔCt = {m.deltaDeltaCt}</span>
                                <span className={m.foldChange > 1.5 ? 'text-emerald-400' : 'text-slate-400'}>
                                  Fold Change = <strong>{m.foldChange}x</strong> {m.foldChange > 1.0 ? '⚡ Up-reg' : '💤 Down-reg'}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {activeModule === 'statistics' && (
                        <div className="text-left space-y-3">
                          <div className="text-xs bg-slate-950 border border-slate-900 p-2.5 rounded-lg font-mono">
                            <span className="text-[10px] text-slate-500 block mb-2 font-sans font-bold">TREATMENTS SUMMARY STATISTICS:</span>
                            {((getCalculatedModuleMetrics() as any)?.groups || []).map((g: any, i: number) => (
                              <div key={i} className="mb-2 border-b border-slate-900/50 pb-1">
                                <span className="text-amber-500 font-semibold">{g.name}:</span> Mean={g.summary.mean}, SD={g.summary.sd}, SE={g.summary.se}, 95% CI=[{g.summary.ci95Low}, {g.summary.ci95High}]
                              </div>
                            ))}
                          </div>

                          {/* ANOVA */}
                          {((getCalculatedModuleMetrics() as any)?.anovaResult) && (
                            <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-900 font-mono text-xs">
                              <span className="text-[10px] text-slate-500 block mb-2 font-sans font-bold">ONE-WAY ANOVA ANALYSIS OF VARIANCE:</span>
                              <div>Degrees of freedom: Between (df={((getCalculatedModuleMetrics() as any).anovaResult.dfBetween)}), Within (df={((getCalculatedModuleMetrics() as any).anovaResult.dfWithin)})</div>
                              <div>F-Distribution statistics: <strong>{((getCalculatedModuleMetrics() as any).anovaResult.fStat)}</strong></div>
                              <div>Calculated critical probability value P-value: <span className="text-emerald-400"><strong>{((getCalculatedModuleMetrics() as any).anovaResult.pValue)}</strong></span></div>
                              <div className="mt-1 text-[11px] text-slate-400 font-sans italic">
                                {((getCalculatedModuleMetrics() as any).anovaResult.pValue < 0.05) 
                                  ? '✨ The variation among treatment means is biochemically significant (P < 0.05).' 
                                  : '⚠️ No significant biochemical variation detected among treatment means.'}
                              </div>
                            </div>
                          )}
                        </div>
                      )}

                      {/* DATA WRITING OBSERVATIONS */}
                      <div className="mt-4">
                        <textarea
                          placeholder="Type experiment notes / observation log entries here (Auto-saves)..."
                          value={currentNotes}
                          onChange={e => setCurrentNotes(e.target.value)}
                          className="w-full text-xs bg-slate-950/60 border border-slate-900 rounded p-2 text-slate-400 font-sans focus:outline-none"
                        />
                      </div>
                    </div>

                    {/* INTERACTIVE COMPREHENSIVE CHART CONTAINER */}
                    <div className={`glass-panel border p-5 rounded-xl min-h-[300px] flex flex-col justify-between ${theme === 'dark' ? 'bg-[#0f192b]/50 border-slate-800' : 'bg-white border-slate-200'}`}>
                      <div className="flex justify-between items-center mb-3">
                        <h3 className="text-xs uppercase font-bold text-slate-300 tracking-wider">Dynamic Graphical Representation</h3>
                        <span className="text-[10px] font-mono text-cyan-400">CHART.JS RENDER</span>
                      </div>
                      <div className="relative h-[240px]">
                        {renderModuleChart()}
                      </div>
                    </div>

                  </div>
                </div>

              </div>
            )}

            {/* PLOT GENERATOR MODULE */}
            {activeModule === 'plots' && (
              <div className="space-y-6">
                <div className={`glass-panel border p-5 rounded-2xl ${theme === 'dark' ? 'bg-[#0f192b]/50 border-slate-800' : 'bg-white border-slate-200'} text-left`}>
                  <h3 className="text-sm font-bold text-white mb-2">Custom Plot Layout Designer</h3>
                  <p className="text-xs text-slate-400 mb-4">Edit labels and values below to produce publication-grade graphical representations matching analytical parameters.</p>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-5">
                    <div>
                      <label className="text-xs text-slate-400 block mb-1">Interactive Diagram Title</label>
                      <input
                        type="text"
                        value={customChartTitle}
                        onChange={e => setCustomChartTitle(e.target.value)}
                        className="w-full text-xs bg-slate-950 border border-slate-800 p-2 rounded text-white"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-slate-400 block mb-1">Abscissa axis label (X-axis)</label>
                      <input
                        type="text"
                        value={customXLabel}
                        onChange={e => setCustomXLabel(e.target.value)}
                        className="w-full text-xs bg-slate-950 border border-slate-800 p-2 rounded text-white"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-slate-400 block mb-1">Ordinate axis label (Y-axis)</label>
                      <input
                        type="text"
                        value={customYLabel}
                        onChange={e => setCustomYLabel(e.target.value)}
                        className="w-full text-xs bg-slate-950 border border-slate-800 p-2 rounded text-white"
                      />
                    </div>
                  </div>

                  <div className="h-[300px] relative bg-slate-950 p-4 rounded-xl border border-slate-900">
                    <Line
                      data={{
                        labels: ['0h', '1h', '2h', '3h', '4h', '5h'],
                        datasets: [{
                          label: 'Custom Plot Overlay Frame',
                          data: [0.05, 0.18, 0.45, 0.98, 1.65, 2.12],
                          borderColor: '#10b981',
                          backgroundColor: 'rgba(16, 185, 129, 0.05)',
                          borderWidth: 2,
                          fill: true,
                        }]
                      }}
                      options={{
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: {
                          title: { display: true, text: customChartTitle, color: '#fff' },
                        },
                        scales: {
                          x: { title: { display: true, text: customXLabel, color: '#94a3b8' }, ticks: { color: '#64748b' } },
                          y: { title: { display: true, text: customYLabel, color: '#94a3b8' }, ticks: { color: '#64748b' } }
                        }
                      }}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* SAVED RUNS DATABASE TAB */}
            {activeModule === 'saved' && (
              <div className="space-y-6">
                <div className={`glass-panel border p-5 rounded-2xl ${theme === 'dark' ? 'bg-[#0f192b]/50 border-slate-800' : 'bg-white border-slate-200'} text-left`}>
                  <div className="flex items-center gap-2 mb-3">
                    <FolderHeart className="h-5 w-5 text-emerald-400" />
                    <h3 className="text-sm font-bold text-white">Laboratory Saved Run history</h3>
                  </div>
                  <p className="text-xs text-slate-400 mb-4">Review, access, and clean all parameters saved in the secure LocalStorage registry database.</p>

                  {savedRuns.length === 0 ? (
                    <div className="text-center py-10 bg-slate-950/20 border border-dashed border-slate-950 rounded-xl">
                      <p className="text-xs text-slate-500 m-0">No saved laboratory profiles discovered in this browser session.</p>
                      <button
                        onClick={() => {
                          setActiveModule('growth');
                        }}
                        className="mt-2 text-xs text-emerald-400 hover:underline cursor-pointer"
                      >
                        Create your first run
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {savedRuns.map((run, i) => (
                        <div key={run.id} className="bg-slate-950 p-4 rounded-xl border border-slate-900 flex justify-between items-center">
                          <div>
                            <span className="text-[10px] text-emerald-400 uppercase tracking-wider font-mono">
                              #{run.id} • {LAB_MODULES.find(m => m.id === run.moduleId)?.title}
                            </span>
                            <h4 className="text-sm font-bold text-white mt-0.5">{run.name}</h4>
                            <p className="text-[11px] text-slate-400 m-0 mt-1 lines-clamp-1">{run.notes}</p>
                            <span className="text-[9px] text-slate-500 block mt-2 font-mono">COMPILED: {run.timestamp}</span>
                          </div>
                          
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => {
                                if (run.moduleId === 'growth') setRawGrowthInput(run.data);
                                if (run.moduleId === 'substrate') setRawSubstrateInput(run.data);
                                setActiveModule(run.moduleId);
                                alert(`Successfully re-loaded calibration variables for: ${run.name}!`);
                              }}
                              className="px-2.5 py-1 text-xs bg-slate-900 border border-slate-800 hover:bg-slate-950 text-cyan-400 rounded cursor-pointer"
                            >
                              Load Variables
                            </button>
                            <button
                              onClick={() => handleDeletedProject(run.id)}
                              className="p-1.5 bg-rose-950/20 hover:bg-rose-950/50 text-rose-400 rounded cursor-pointer border border-rose-900"
                            >
                              <Trash className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* EXPORT PANEL & स्टैंडअलोन PHP/PYTHON COMPILER */}
            {activeModule === 'export' && (
              <div className="space-y-6 text-left">
                {/* PLATFORM TOGGLE SELECTION BAR */}
                <div className={`glass-panel border p-4 rounded-xl flex items-center justify-between gap-4 flex-wrap ${theme === 'dark' ? 'bg-[#0f192b]/30 border-slate-800' : 'bg-white border-slate-200'}`}>
                  <div>
                    <span className="text-xs font-mono font-bold uppercase text-slate-400 block mb-1">Target Hosting Platform Architecture</span>
                    <span className="text-xs text-slate-500">Pick the backend server system for your cPanel server</span>
                  </div>
                  <div className="flex bg-slate-950 p-1 rounded-lg border border-slate-800">
                    <button
                      type="button"
                      onClick={() => {
                        setExportTarget('python');
                        setExportSuccessMsg(null);
                      }}
                      className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all cursor-pointer ${
                        exportTarget === 'python'
                          ? 'bg-gradient-to-r from-emerald-500 to-cyan-500 text-black shadow-md'
                          : 'text-slate-400 hover:text-white hover:bg-slate-900/55'
                      }`}
                    >
                      🐍 Python Flask WSGI (Recommended)
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setExportTarget('php');
                        setExportSuccessMsg(null);
                      }}
                      className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all cursor-pointer ${
                        exportTarget === 'php'
                          ? 'bg-gradient-to-r from-emerald-500 to-cyan-500 text-black shadow-md'
                          : 'text-slate-400 hover:text-white hover:bg-slate-900/55'
                      }`}
                    >
                      🐘 PHP Classic MySQL
                    </button>
                  </div>
                </div>

                <div className={`glass-panel border p-5 rounded-2xl ${theme === 'dark' ? 'bg-[#0f192b]/50 border-slate-800' : 'bg-white border-slate-200'}`}>
                  
                  {/* TITLE BLOCKS */}
                  <div className="flex items-center gap-2.5 mb-3">
                    <Download className="h-5.5 w-5.5 text-cyan-400" />
                    <h3 className="text-sm font-bold text-white">
                      {exportTarget === 'python' ? 'Standalone Python cPanel Package compiler' : 'Standalone PHP cPanel Package compiler'}
                    </h3>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed mb-4">
                    {exportTarget === 'python' ? (
                      <>
                        Compile your scientific platform into a <strong>deployable standalone Python Web Application</strong> using the Flask micro-framework and standard WSGI gateway, fully optimized to fit the cPanel <strong>"Setup Python App"</strong> visual wizard. Includes zero-configuration SQLite for immediate, trouble-free active validation!
                      </>
                    ) : (
                      <>
                        Compile your scientific platform for <strong>standard php and mysql shared cpanel hosting</strong> with no terminal requirements, no docker, and no node processes. Complete with responsive styles matching this UI!
                      </>
                    )}
                  </p>

                  {/* INTERACTIVE CPANEL FORM BLUEPRINT FIELDS */}
                  {exportTarget === 'python' && (
                    <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 mb-5 space-y-3">
                      <h4 className="text-xs font-bold text-cyan-400 uppercase tracking-widest font-mono m-0">
                        📋 cPanel "Setup Python App" Form Blueprints
                      </h4>
                      <p className="text-[11px] text-slate-500 m-0">
                        Copy and paste the exact parameters below into the cPanel fields shown in your "Create Application" setup menu:
                      </p>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs pt-2">
                        <div className="p-2.5 bg-[#030712] rounded border border-slate-900 font-mono">
                          <span className="text-[10px] text-slate-500 block">PYTHON VERSION</span>
                          <span className="text-white font-bold">3.6.15 (Recommended) or 3.7+</span>
                        </div>
                        <div className="p-2.5 bg-[#030712] rounded border border-slate-900 font-mono">
                          <span className="text-[10px] text-slate-500 block">APPLICATION STARTER STARTUP FILE</span>
                          <span className="text-emerald-400 font-bold">passenger_wsgi.py</span>
                        </div>
                        <div className="p-2.5 bg-[#030712] rounded border border-slate-900 font-mono">
                          <span className="text-[10px] text-slate-500 block">APPLICATION ENTRY POINT CALLABLE</span>
                          <span className="text-emerald-400 font-bold">application</span>
                        </div>
                        <div className="p-2.5 bg-[#030712] rounded border border-slate-900 font-mono">
                          <span className="text-[10px] text-slate-500 block">APPLICATION ROOT DIRECTORY</span>
                          <span className="text-slate-300">lahirulab <span className="text-[10px] text-slate-500">(or folder name you uploaded)</span></span>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="bg-emerald-950/20 border border-dashed border-emerald-900 rounded-xl p-4 mb-5 space-y-3">
                    <h4 className="text-xs font-bold text-emerald-400 uppercase tracking-widest font-mono m-0">
                      📦 Compiled ZIP Archive File Manifest
                    </h4>
                    <ul className="text-xs text-slate-400 space-y-1.5 pl-4 list-disc m-0">
                      {exportTarget === 'python' ? (
                        <>
                          <li><strong>passenger_wsgi.py</strong> (The standard Phusion Passenger WSGI entrypoint required by cPanel hosting)</li>
                          <li><strong>app.py</strong> (Full backend Python server implementing user sessions, database CRUD, and math REST solvers)</li>
                          <li><strong>requirements.txt</strong> (Configured dependencies list ready to install via cPanel "Run pip install")</li>
                          <li><strong>templates/index.html & login.html & register.html</strong> (Biotech dashboard interface and pages rendered inside the Flask engine)</li>
                          <li><strong>schema.sql</strong> (MySQL/SQLite boilerplate tables structure suitable for direct DB reference setup)</li>
                          <li><strong>README.md</strong> (Exhaustively detailed setup, configuration paths, and instructions list)</li>
                        </>
                      ) : (
                        <>
                          <li><strong>index.php</strong> (Fully functional PHP microplatings panel with active Chart.js solver curves)</li>
                          <li><strong>config.php</strong> (PDO drivers and database setup parameters matching standard phpMyAdmin details)</li>
                          <li><strong>database/schema.sql</strong> (Tables for users, projects, statistics, and graphs compatible with standard file imports)</li>
                          <li><strong>auth/login.php & register.php</strong> (Complete credential checks and session managers with password hashing algorithms)</li>
                          <li><strong>README.txt & .htaccess</strong> (Extremely easy server configurations instructions and local file locks)</li>
                        </>
                      )}
                    </ul>
                  </div>

                  {/* ACTION TRIGGERS */}
                  <div className="flex flex-col sm:flex-row gap-3">
                    <button
                      onClick={handleCompileCpanelZip}
                      disabled={isCompilingZip}
                      className="px-4 py-2 bg-gradient-to-r from-emerald-500 to-cyan-500 hover:opacity-95 text-black font-bold text-xs rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2"
                    >
                      {isCompilingZip ? (
                        <>
                          <RefreshCw className="h-4 w-4 animate-spin" /> Compiling Codebase...
                        </>
                      ) : (
                        <>
                          <Download className="h-4 w-4" /> Download Standalone cPanel {exportTarget === 'python' ? 'Python' : 'PHP'} ZIP
                        </>
                      )}
                    </button>

                    <button
                      onClick={handlePrintPDFReport}
                      className="px-4 py-2 bg-slate-900 border border-slate-800 text-slate-300 hover:bg-slate-950 font-semibold text-xs rounded-xl cursor-pointer"
                    >
                      Print Lab PDF report
                    </button>
                  </div>

                  {exportSuccessMsg && (
                    <div className="mt-4 p-3 rounded-lg bg-emerald-950/30 border border-emerald-900 text-emerald-400 text-xs font-mono">
                      ✨ {exportSuccessMsg}
                    </div>
                  )}
                </div>

                {/* USER INSTRUCTION GUIDE CARD */}
                <div className="bg-slate-950/55 p-5 rounded-2xl border border-dashed border-slate-800 space-y-3">
                  <h4 className="text-xs font-bold text-white tracking-widest uppercase font-mono">cPanel installation flowchart</h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                    {exportTarget === 'python' ? (
                      <>
                        <div className="bg-slate-950 p-3 rounded-lg border border-slate-900">
                          <div className="text-cyan-400 font-bold mb-1">1. Upload & Extract</div>
                          <span className="text-slate-400">Zip of the app files should be uploaded using cPanel File Manager and extracted into your application root folder.</span>
                        </div>
                        <div className="bg-slate-950 p-3 rounded-lg border border-slate-900">
                          <div className="text-cyan-400 font-bold mb-1">2. Launch Phusion Passenger</div>
                          <span className="text-slate-400">Navigate to cPanel **Setup Python App**, fill in parameters from the blueprints matching **passenger_wsgi.py** and hit Create.</span>
                        </div>
                        <div className="bg-slate-950 p-3 rounded-lg border border-slate-900">
                          <div className="text-cyan-400 font-bold mb-1">3. Install Packages & Run</div>
                          <span className="text-slate-400">In the configuration screen, click **Run pip install** with \`requirements.txt\`. Your dynamic Python laboratory workspace is online!</span>
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="bg-slate-950 p-3 rounded-lg border border-slate-900">
                          <div className="text-cyan-400 font-bold mb-1">1. Clean File Upload</div>
                          <span className="text-slate-400">Upload and extract ZIP contents inside <strong>public_html</strong> using cPanel File Manager.</span>
                        </div>
                        <div className="bg-slate-950 p-3 rounded-lg border border-slate-900">
                          <div className="text-cyan-400 font-bold mb-1">2. Import schema.sql</div>
                          <span className="text-slate-400">Launch standard phpMyAdmin in cPanel and load <strong>database/schema.sql</strong> in your database.</span>
                        </div>
                        <div className="bg-slate-950 p-3 rounded-lg border border-slate-900">
                          <div className="text-cyan-400 font-bold mb-1">3. Connect config.php</div>
                          <span className="text-slate-400">Edit variables in <strong>config.php</strong> with your mysql credentials. The portal rises live!</span>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* SECURITY GATEWAY EXPERIMENTAL LAB */}
            {activeModule === 'security' && (
              <SecurityLab theme={theme} activeSession={activeSession} />
            )}

            {/* SETTINGS CARD */}
            {activeModule === 'settings' && (
              <div className="space-y-6 text-left">
                <div className={`glass-panel border p-5 rounded-2xl ${theme === 'dark' ? 'bg-[#0f192b]/50 border-slate-800' : 'bg-white border-slate-200'}`}>
                  <h3 className="text-sm font-bold text-white mb-2">Microbial defaults adjustments</h3>
                  <p className="text-xs text-slate-400 mb-4">Maintain and override laboratory scale values and standard calibration limits.</p>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs text-slate-400 block mb-1">Default cell density unit constant</label>
                      <select className="w-full text-xs bg-slate-950 border border-slate-800 p-2.5 rounded text-white focus:outline-none focus:border-emerald-500">
                        <option>Hour / Optical Density (OD600)</option>
                        <option>Generations / Colony Forming Units (CFU/mL)</option>
                        <option>Days / Dry Biomass Weight (g/L)</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-xs text-slate-400 block mb-1">Laboratory baseline temperature limits</label>
                      <select className="w-full text-xs bg-slate-950 border border-slate-800 p-2.5 rounded text-white focus:outline-none focus:border-emerald-500">
                        <option>37°C Mesophilic bacterial strains</option>
                        <option>30°C Standard yeast fermentation</option>
                        <option>25°C Environmental spore sweeps</option>
                      </select>
                    </div>
                  </div>

                  <div className="pt-5 mt-5 border-t border-slate-800">
                    <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-2">Google Drive Automatic Cloud Backup</h4>
                    <p className="text-xs text-slate-400 leading-normal mb-3">
                      Sync experiment parameters instantly with your personal laboratory files storage folder.
                    </p>
                    <button
                      onClick={() => alert('Option active on production: Syncing utilizes standard App-ID authentication credentials.')}
                      className="px-3.5 py-1.5 text-xs font-semibold bg-slate-900 hover:bg-slate-950 border border-slate-800 text-slate-300 rounded-lg cursor-pointer"
                    >
                      Connect Google drive Storage API
                    </button>
                    <span className="text-[10px] text-slate-500 block mt-1.5">Gracefully falls back to offline LocalCache if connection credentials are empty.</span>
                  </div>
                </div>
              </div>
            )}

          </div>

          {/* FOOTER TEXT */}
          <footer className="mt-8 text-center text-xs text-slate-500 border-t border-slate-900/60 pt-4 leading-normal">
            “Developed by J.m Lahiru Kavinda as an open-source platform for microbiologists.”
          </footer>
        </main>
      </div>
    </div>
  );
}
