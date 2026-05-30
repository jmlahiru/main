import { LabModuleInfo, ProtocolGuide } from './types.ts';

export const LAB_MODULES: LabModuleInfo[] = [
  {
    id: 'growth',
    title: 'Growth Kinetics',
    category: 'Kinetic Modeling',
    shortDesc: 'Compute growth rates (μ), doubling times (Td), and logistic capacity.',
    detailedDesc: 'Analyze microbial replication rates using optical density (OD600), CFU counts, or dry biomass weight. Compares exponential growth curves with mathematical logistic modeling.',
    icon: 'TrendingUp',
    color: 'emerald'
  },
  {
    id: 'substrate',
    title: 'Substrate Utilization',
    category: 'Bioprocess Engineering',
    shortDesc: 'Determine Monod kinetics (Ks, μmax) and microbial yields (Y_X/S).',
    detailedDesc: 'Quantify substrate consumption rates, biomass yield coefficients, and metabolic conversion efficiencies based on chromatography (HPLC) or enzymatic concentration sweeps.',
    icon: 'Database',
    color: 'teal'
  },
  {
    id: 'biofilm',
    title: 'Biofilm Dynamics',
    category: 'Structural Assays',
    shortDesc: 'Calculate crystal violet index, surface coverage, and diffusion.',
    detailedDesc: 'Assess multicellular community structural kinetics on microtiter plates or glass slides using staining assays or confocal laser scanning microscope (CLSM) analysis.',
    icon: 'Layers',
    color: 'cyan'
  },
  {
    id: 'antibiotic',
    title: 'Antibiotic Response',
    category: 'Pharmacodynamics',
    shortDesc: 'Evaluate MIC boundaries, survival curves, and killing kinetics.',
    detailedDesc: 'Evaluate pharmacological bactericidal efficiency, estimate EC50, model microbial time-kill trajectories, and observe potential evolution of adaptive resistance.',
    icon: 'ShieldAlert',
    color: 'indigo'
  },
  {
    id: 'oxygen',
    title: 'Oxygen & Respiration',
    category: 'Physiology & Met',
    shortDesc: 'Calculate Oxygen Uptake Rate (OUR) and aeration efficiency KLa.',
    detailedDesc: 'Calculate dissolved oxygen depletion kinetics, respiratory quotients, and oxygen mass transfer rates in batch cultures or small-scale laboratory bioreactors.',
    icon: 'Wind',
    color: 'sky'
  },
  {
    id: 'population',
    title: 'Population Interaction',
    category: 'Microbial Ecology',
    shortDesc: 'Model Lotka-Volterra competition, relative fitness, and niche indexing.',
    detailedDesc: 'Analyze ecological interactive dynamics when cultivating co-cultures or synthetic consortia. Computes competitive coefficients and adaptive evolutionary fitness ratios.',
    icon: 'Users',
    color: 'blue'
  },
  {
    id: 'motility',
    title: 'Motility Analysis',
    category: 'Biophysics',
    shortDesc: 'Measure swimming velocities, directionality, and chemotactic index.',
    detailedDesc: 'Quantify single-cell trajectories or macroscopic colony swarm expansions. Computes velocity vector fields, directional persistence, and run-and-tumble profiles.',
    icon: 'Compass',
    color: 'rose'
  },
  {
    id: 'quorum',
    title: 'Quorum Sensing',
    category: 'Signal Transduction',
    shortDesc: 'Model autoinducer accumulation constraints and transcription triggers.',
    detailedDesc: 'Map signal transcription activity (e.g., acyl-homoserine lactones) via fluorescent and luminescent microbial bio-reporters across spatial and population boundaries.',
    icon: 'Radio',
    color: 'violet'
  },
  {
    id: 'gene',
    title: 'Gene Expression Dynamics',
    category: 'Molecular Biology',
    shortDesc: 'Perform relative quantification of expression via ΔΔCt analysis.',
    detailedDesc: 'Process real-time quantitative PCR (RT-qPCR) values to measure fold shifts in target genes relative to housekeeping controllers under changing environment stress.',
    icon: 'Dna',
    color: 'purple'
  },
  {
    id: 'statistics',
    title: 'Statistical Analysis',
    category: 'Scientific Rigor',
    shortDesc: 'Perform T-tests, One-way ANOVA, standard deviations, and correlations.',
    detailedDesc: 'A powerful statistical analyzer built for experimental replicates. Computes key performance values, variances, analysis of variance, and linear regression models.',
    icon: 'Activity',
    color: 'amber'
  },
  {
    id: 'plots',
    title: 'Plot Generator',
    category: 'Data viz',
    shortDesc: 'Draft line graphs, scatter plots, error-bars, and boxplots.',
    detailedDesc: 'Compile publication-grade, beautiful lab representations. Edit scales, customize labels, layout standard deviations, and export with alpha transparency.',
    icon: 'Sliders',
    color: 'orange'
  },
  {
    id: 'saved',
    title: 'Saved Projects',
    category: 'Lab Archive',
    shortDesc: 'Review and manage local draft revisions and history.',
    detailedDesc: 'Review saved laboratory datasets. Perform project cloning, rename key parameters, download CSV outputs, or load previous calculations.',
    icon: 'FolderHeart',
    color: 'fuchsia'
  },
  {
    id: 'export',
    title: 'Export Center',
    category: 'Deployment',
    shortDesc: 'Download report PDFs or compile your standalone cPanel ZIP.',
    detailedDesc: 'Export structured PDF summaries of your runs or compile and export the complete standalone PHP application optimized for instant cPanel hosting.',
    icon: 'Download',
    color: 'green'
  },
  {
    id: 'security',
    title: 'Security Laboratory',
    category: 'SecOps',
    shortDesc: 'Observe real-time XSS defenses and run simulated CSRF exploit scenarios.',
    detailedDesc: 'An interactive analytical safety testing terminal. Enter arbitrary payloads to test reactive filters, execute cookie-based ambient CSRF attacks against token-based headers, and verify standard encryption properties.',
    icon: 'Shield',
    color: 'emerald'
  },
  {
    id: 'settings',
    title: 'Settings',
    category: 'Configuration',
    shortDesc: 'Configure user options, units, and Google Drive cloud syncing parameters.',
    detailedDesc: 'Maintain workspace configuration. Customize scientific default constants, modify database connectivity parameters, or set up secure Google Drive API backups.',
    icon: 'Settings',
    color: 'slate'
  }
];

export const PROTOCOL_GUIDES: Record<string, ProtocolGuide> = {
  growth: {
    moduleId: 'growth',
    title: 'Bacterial Growth Kinetics Assay',
    steps: [
      {
        step: 1,
        title: 'Media Preparation & Inoculation',
        description: 'Prepare 50 mL of LB broth. Autoclave at 121°C for 15 minutes. Once cooled, inoculate with a single colony of Escherichia coli strain DH5α. Incubate overnight at 37°C under 200 RPM shaking.',
        safetyNote: 'Use heat-resistant autogenous gloves when unloading the autoclave. Practice aseptic technique near a Bunsen flame.',
        equipment: ['Autoclave', 'Orbital Shaker', 'Inoculation Loop'],
        reagents: ['Luria-Bertani (LB) powder', 'Deionized water', 'E. coli starter cultured plate'],
        instrumentSettings: 'Incubator: 37°C, agitation: 200 rpm'
      },
      {
        step: 2,
        title: 'Zero Calibration & Aliquot Spacing',
        description: 'Set your laboratory spectrophotometer wavelength to 600 nm. Standardize the device with an uninoculated sterile LB container as the blank (OD600 = 0.00). Aliquot 2 mL from the overnight inoculant as your seed.',
        safetyNote: 'Wipe the optical face of the quartz cuvette with lint-free wipes to prevent light scatter.',
        equipment: ['UV-Vis Spectrophotometer', 'Quartz Cuvettes', 'P1000 Micropipette'],
        reagents: ['Uninoculated sterile LB medium'],
        instrumentSettings: 'Spectrophotometer: OD at λ = 600 nm'
      },
      {
        step: 3,
        title: 'Sampling and Time-Series Data Collection',
        description: 'Inoculate 250 mL of sterile LB with 2.5 mL of the starting seed. Every 30 minutes, cleanly extract a 1 mL sterile sample, place it in a cuvette, and document the optical density OD600 directly.',
        equipment: ['Spectrophotometer', 'Timer', 'Micropipette tips'],
        reagents: ['Culturing broth mixture'],
        instrumentSettings: 'Wavelength: 600 nm'
      }
    ],
    sampleDataset: {
      headers: ['Hour', 'Sample A (OD600)', 'Sample B (OD600)', 'CFU/mL (×10^6)'],
      rows: [
        [0.0, 0.05, 0.05, 1.2],
        [0.5, 0.08, 0.07, 2.1],
        [1.0, 0.15, 0.13, 4.3],
        [1.5, 0.28, 0.24, 8.8],
        [2.0, 0.52, 0.46, 17.5],
        [2.5, 0.95, 0.84, 35.0],
        [3.0, 1.45, 1.30, 68.2],
        [3.5, 1.85, 1.72, 95.1],
        [4.0, 2.10, 2.02, 110.5],
        [4.5, 2.22, 2.18, 122.0],
        [5.0, 2.25, 2.24, 125.0]
      ],
      notes: 'Standard batch growth profiling of wildtype E. coli in rich medium.'
    }
  },
  substrate: {
    moduleId: 'substrate',
    title: 'Substrate Affinity Study (Monod)',
    steps: [
      {
        step: 1,
        title: 'Establish Concentrated Dilutions',
        description: 'Prepare mineral M9 salt media. Prepare glucose stock concentration levels ranging from 0.05 g/L to 5.0 g/L as sole carbon sources.',
        equipment: ['Volumetric flasks', 'Sterile filters (0.22 μm)', 'Graduated cylinders'],
        reagents: ['M9 salts', 'D-Glucose analytical powder', 'Sterile water'],
        instrumentSettings: 'Sterilizing hood: Clean laminar airflow active'
      },
      {
        step: 2,
        title: 'Incubation & End-Point Sampling',
        description: 'Inoculate with standard Pseudomonas putida cells. Let shaking continue until exponential growth terminates. Extract sample biomass and filter media to evaluate final residual glucose.',
        equipment: ['Centrifuge', 'Vials', 'Autosampler'],
        reagents: ['HPLC mobile solvents', 'P. putida culture'],
        instrumentSettings: 'HPLC column temperature: 40°C, Flow: 0.6 mL/min'
      }
    ],
    sampleDataset: {
      headers: ['Substrate (g/L)', 'Specific Growth (1/h)', 'Yield Coeff (g/g)'],
      rows: [
        [0.05, 0.12, 0.42],
        [0.10, 0.21, 0.45],
        [0.25, 0.38, 0.47],
        [0.50, 0.55, 0.45],
        [1.00, 0.72, 0.46],
        [2.00, 0.81, 0.48],
        [5.00, 0.85, 0.45]
      ],
      notes: 'Varying glucose concentrations matching classical Monod curves.'
    }
  },
  biofilm: {
    moduleId: 'biofilm',
    title: 'Microtiter Plate Biofilm Assay',
    steps: [
      {
        step: 1,
        title: 'Microtiter Inoculation',
        description: 'Dispense 200 μL of Pseudomonas aeruginosa in M63 minimal media into flat-bottom 96-well polystyrene plates. Incubate statically at 37°C for 24 hours to promote adherence.',
        safetyNote: 'P. aeruginosa is an opportunistic pathogen; keep containment biosafety level 2 controls.',
        equipment: ['96-well flat bottom plates', 'Static incubator', 'Multi-channel pipette'],
        reagents: ['M63 Minimal Media', 'P. aeruginosa stock'],
        instrumentSettings: 'Static incubator: 37°C'
      },
      {
        step: 2,
        title: 'Wash and Crystal Violet Stain',
        description: 'Aseptically shake out liquid. Submerge wells gently in deionized water to rinse planktonic cells. Add 125 μL of 0.1% crystal violet stain to each well. Incubate at room temperature for 15 minutes, then wash thrice.',
        equipment: ['Washing basin', 'Absorbent towels'],
        reagents: ['0.1% Crystal Violet aqueous stain', 'Deionized water'],
        instrumentSettings: 'Room temperature: 22-25°C'
      },
      {
        step: 3,
        title: 'Solubilization & Measurement',
        description: 'Add 125 μL of 30% acetic acid to all stained wells to dissolve core biofilm stains. Let stand for 15 minutes. Transfer 100 μL of liquid to a clean plate and record absorbance at 550 nm.',
        equipment: ['Microplate reader'],
        reagents: ['30% Glacial Acetic acid solution'],
        instrumentSettings: 'Microplate filter setup: Absorbance at 550-595 nm'
      }
    ],
    sampleDataset: {
      headers: ['Strain ID', 'Biofilm Absorbance (550nm)', 'Thickness (μm)', 'Surface Coverage %'],
      rows: [
        ['WT Strain PAO1', 1.85, 22.4, 78.5],
        ['mutant ΔlasI', 0.42, 5.1, 15.2],
        ['mutant ΔrhlI', 0.58, 7.8, 24.3],
        ['complemented-lasI', 1.68, 19.8, 71.0],
        ['Media Blank', 0.08, 0.0, 0.0]
      ],
      notes: 'Crystal violet quantification showing quorum sensing mutant structural deficits.'
    }
  },
  antibiotic: {
    moduleId: 'antibiotic',
    title: 'Microbial Pharmacodynamics (MIC & Kill Curves)',
    steps: [
      {
        step: 1,
        title: 'Prepare Dilution Grid',
        description: 'Set up serial two-fold dilutions of Ampicillin in Mueller-Hinton broth across a 96-well plate. Concentration ranges should span 0.25 μg/mL to 128 μg/mL.',
        equipment: ['96-well plate', 'Pipette'],
        reagents: ['Mueller-Hinton broth', 'Ampicillin Standard Powder'],
        instrumentSettings: 'Clean bench hood'
      },
      {
        step: 2,
        title: 'Bacterial Inoculation & MIC Observation',
        description: 'Add 5×10^5 CFU/mL E. coli. Incubate for 18 hours. Note the lowest concentration with zero visible biomass turbidity (MIC threshold).',
        equipment: ['Spectrophotometer plate reader'],
        reagents: ['E. coli inoculant'],
        instrumentSettings: '37°C incubation static'
      }
    ],
    sampleDataset: {
      headers: ['Concentration (μg/mL)', 'Survival Ratio (% at 4h)', 'Kill Rate constant (1/h)', 'MIC Result'],
      rows: [
        [0.00, 100.0, -0.05, 'Growth Control'],
        [0.25, 95.2, -0.01, 'Susceptible/Inactive'],
        [0.50, 84.1, 0.08, 'Susceptible/Inactive'],
        [1.00, 42.5, 0.35, 'Inhibition Zone'],
        [2.00, 11.2, 0.78, 'MIC Threshold (2.0)'],
        [4.00, 1.8, 1.25, 'Bactericidal Zone'],
        [8.00, 0.02, 1.95, 'Highly Bactericidal']
      ],
      notes: 'Ampicillin challenge test curves against beta-lactamase positive strains.'
    }
  },
  oxygen: {
    moduleId: 'oxygen',
    title: 'Respirometry Oxygen Depletion Assay',
    steps: [
      {
        step: 1,
        title: 'Sensor Calibration',
        description: 'Calibrate your Dissolved Oxygen (DO) probe in saturated water (100% DO = ~8.2 mg/L at 25°C) and sodium sulfite treated anaerobic blank (0% DO).',
        equipment: ['Dissolved Oxygen Probe', 'Stirred glass probe vessel'],
        reagents: ['Deionized water', 'Sodium Sulfite analytical powder'],
        instrumentSettings: 'Oxygen monitor: Temperature compensator 25°C'
      },
      {
        step: 2,
        title: 'Track Dynamic Depletion',
        description: 'Add yeast culture to chamber, seal against external air exchange, run magnetic stirrer, and record DO decline over 10 minutes to analyze respiratory OUR.',
        equipment: ['Sealed respirometer flask', 'Magnetic stirrer board'],
        reagents: ['Yeast active culture', 'Glucose solution'],
        instrumentSettings: 'DO logger intervals: Sampling 10 seconds'
      }
    ],
    sampleDataset: {
      headers: ['Minutes', 'DO (mg/L)', 'Oxygen Depletion %', 'CER (mmol/L/h)'],
      rows: [
        [0.0, 7.82, 0.0, 0.12],
        [1.0, 7.05, 9.8, 0.25],
        [2.0, 6.22, 20.4, 0.38],
        [3.0, 5.34, 31.7, 0.42],
        [4.0, 4.41, 43.6, 0.45],
        [5.0, 3.45, 55.8, 0.47],
        [6.0, 2.51, 67.9, 0.46],
        [7.0, 1.55, 80.1, 0.48],
        [8.0, 0.72, 90.7, 0.41],
        [9.0, 0.21, 97.3, 0.30]
      ],
      notes: 'Saccharomyces strain respiration evaluation showing constant oxygen uptake rate.'
    }
  },
  population: {
    moduleId: 'population',
    title: 'Lotka-Volterra Co-Culture Assay',
    steps: [
      {
        step: 1,
        title: 'Co-Inoculation Setup',
        description: 'Mix Strain A (Lactobacillus rhamnosus) and Strain B (Streptococcus thermophilus) in a 1:1 ratio. Incubate in MRS broth at 37°C.',
        equipment: ['Culture tubes', 'Shaker'],
        reagents: ['MRS liquid formulation', 'Microbial seed strains'],
        instrumentSettings: 'Anaerobic jar if lactic microbes are microaerophilic'
      }
    ],
    sampleDataset: {
      headers: ['Generation', 'Strain A relative abundance', 'Strain B relative abundance', 'Relative Fitness'],
      rows: [
        [0.0, 0.50, 0.50, 1.00],
        [2.0, 0.58, 0.42, 1.25],
        [4.0, 0.65, 0.35, 1.34],
        [6.0, 0.71, 0.29, 1.41],
        [8.0, 0.74, 0.26, 1.38],
        [10.0, 0.76, 0.24, 1.35]
      ],
      notes: 'Ecological interaction analysis indicating significant competitive fitness advantage of Strain A.'
    }
  },
  motility: {
    moduleId: 'motility',
    title: 'Bacterial Swarming Velocity Test',
    steps: [
      {
        step: 1,
        title: 'Soft Agar Preparation',
        description: 'Prepare 0.3% soft agar media plates. Spot-inoculate E. coli at the exact center of the plate and dry inside biosafety hood.',
        equipment: ['Petri plates', 'Inoculator microloop'],
        reagents: ['0.3% nutrient agar'],
        instrumentSettings: 'Airhood: UV-disinfected prior to spot inoculation'
      }
    ],
    sampleDataset: {
      headers: ['Observation Hour', 'Swarm Radius (mm)', 'Average Speed (μm/s)', 'Chemotactic indexing'],
      rows: [
        [0.0, 1.2, 1.1, 0.85],
        [2.0, 4.5, 3.4, 0.88],
        [4.0, 9.8, 6.8, 0.91],
        [6.0, 17.5, 9.2, 0.89],
        [8.0, 28.2, 12.5, 0.92],
        [10.0, 42.0, 15.6, 0.94]
      ],
      notes: 'Swarm distance expansion over hours with radial gradient measurements.'
    }
  },
  quorum: {
    moduleId: 'quorum',
    title: 'Bioluminescent Reporter Quorum Sensing Bioassay',
    steps: [
      {
        step: 1,
        title: 'Dispense Signal Grids',
        description: 'Aliquots of AHL (Acyl-homoserine lactone) concentrations from 1 pM to 10 μM are arrayed. Add Vibrio bioluminescent reporters.',
        equipment: ['Black-well plates', 'Multichannel pipettors'],
        reagents: ['AHL standards', 'Vibrio reporter cells'],
        instrumentSettings: 'Luminometer active mode: High integrations'
      }
    ],
    sampleDataset: {
      headers: ['Concentration (nM)', 'Luminescence (RLU)', 'Cell Density (OD600)', 'Specific Light Units'],
      rows: [
        [0.0, 15, 0.45, 33.3],
        [0.1, 48, 0.46, 104.3],
        [1.0, 250, 0.44, 568.1],
        [10.0, 1850, 0.45, 4111.1],
        [100.0, 12400, 0.47, 26382.9],
        [1000.0, 28500, 0.46, 61956.5]
      ],
      notes: 'Quorum signal-to-bacterial luminescence saturation calibration dynamics.'
    }
  },
  gene: {
    moduleId: 'gene',
    title: 'qPCR Relative Expression Dynamics (ΔΔCt Method)',
    steps: [
      {
        step: 1,
        title: 'RNA Purification & cDNA Preparation',
        description: 'Extract total RNA. Synthesize first-strand cDNA using reverse transcriptase before setting up 96-well thermocycler run.',
        equipment: ['Thermocycler Real-Time qPCR', 'Centrifuge'],
        reagents: ['SYBR Green PCR mix', 'Gene specific primers', 'RNA Extraction kits'],
        instrumentSettings: 'Thermal protocol: 40 cycles (95°C for 15s, 60°C for 60s)'
      }
    ],
    sampleDataset: {
      headers: ['Target Gene', 'Control Ct (Housekeeping)', 'Control Ct (Target)', 'Treated Ct (Housekeeping)', 'Treated Ct (Target)'],
      rows: [
        ['recA (DNA Repair)', 18.2, 22.4, 18.1, 16.5],
        ['soxS (Superoxide)', 18.2, 26.8, 18.1, 24.1],
        ['katG (Catalase)', 18.2, 21.1, 18.1, 17.2],
        ['groEL (Chaperone)', 18.2, 19.4, 18.1, 19.1]
      ],
      notes: 'qPCR analysis tracking relative fold changes to assess microbial stress responses.'
    }
  }
};
