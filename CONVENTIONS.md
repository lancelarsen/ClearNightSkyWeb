# Conventions

Owner: Architect.

Use TypeScript for new application code and small modules with explicit domain types. Keep dates, units, percentages, and missing values explicit. Validate provider responses at adapter boundaries. Avoid broad refactors while implementing a bounded feature.

Follow established reference naming where it clarifies the domain: Location, Night, Hourly Forecast, Moon Data, and Viewing Window. Use descriptive component and function names. Keep calculation functions independent from UI state.

Use Title Case for headings and short labels, sentence case for explanatory text, straight quotes in authored prose, and the writing rules in [Agents](AGENTS.md). Do not invent an approved tagline.

Developer will establish formatting and lint configuration with the first runtime scaffold. Prefer the selected stack's ordinary conventions and record exact commands in [Development](DEVELOPMENT.md).
