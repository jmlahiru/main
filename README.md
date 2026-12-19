# Lahiru Microbial Dynamic Lab

A React and TypeScript research software prototype for microbiology and biotechnology data analysis. The application brings together numerical modeling, interactive charts, project storage, and export templates.

## Implemented numerical tools

- Growth kinetics using time and observation data
- Monod substrate utilization modeling
- Descriptive statistics and one-way analysis of variance (ANOVA)
- Relative gene expression calculations using ΔΔCt

The broader interface also includes modules for biofilm dynamics, antibiotic response, respiration, population interaction, motility, and quorum sensing. Consult each module's interface and implementation for the calculations available.

## Run locally

Use Node.js and npm:

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. Use `npm run build` to compile the web application or `npm run lint` for the TypeScript check.

The project stores local sessions and saved projects in the browser and includes ZIP export templates for PHP and Python Flask deployment. Review the exported configuration and security-related example code before using any template in a deployed environment.

## Source layout

- `src/App.tsx` – workbench interface
- `src/mathSolver.ts` – numerical methods
- `src/data.ts` – module and guide definitions
- `src/phpCodebase.ts` and `src/pythonCodebase.ts` – export templates

The repository is a development snapshot. Validate numerical outputs against appropriate experimental reference datasets before using them in research.
