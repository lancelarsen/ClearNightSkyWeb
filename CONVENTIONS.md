# Conventions

Owner: Architect.

Use TypeScript for new application code and small modules with explicit domain types. Keep dates, units, percentages, and missing values explicit. Validate provider responses at adapter boundaries. Avoid broad refactors while implementing a bounded feature.

Follow established reference naming where it clarifies the domain: Location, Night, Hourly Forecast, Moon Data, and Viewing Window. Use descriptive component and function names. Keep calculation functions independent from UI state.

Use Title Case for headings and short labels, sentence case for explanatory text, straight quotes in authored prose, and the writing rules in [Agents](AGENTS.md). Do not invent an approved tagline.

The existing [ESLint configuration](eslint.config.js) applies JavaScript, TypeScript, and React Hooks rules. TypeScript project configuration supplies type checks. Follow the established source style; no separate formatter requirement is established here. Use the canonical lint and type-check commands in [Development](DEVELOPMENT.md#local-commands), which match [package.json](package.json).
