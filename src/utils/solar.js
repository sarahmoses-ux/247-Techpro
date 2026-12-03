// Planning assumptions, not a site-specific installation design.
export const solarAssumptions = { inverterEfficiency: 0.9, batteryDepth: 0.8, solarYield: 0.75, headroom: 1.25, panelWatts: 550 };
export function calculateSolar({ mode = 'appliances', appliances = [], watts, hours = 24, sunHours = 4 }) {
  const number = (value, min, max, label) => {
    const n = Number(value);
    if (!Number.isFinite(n) || n < min || n > max) throw new Error(`Check ${label}.`);
    return n;
  };
  const sun = number(sunHours, 1, 8, 'peak sun hours (1–8)');
  let loadWatts, dailyKwh;
  if (mode === 'total') {
    loadWatts = number(watts, 1, 100000, 'total load (1–100,000 W)');
    dailyKwh = loadWatts * number(hours, 0.1, 24, 'hours of use (0.1–24)') / 1000;
  } else if (mode === 'appliances') {
    if (!Array.isArray(appliances) || !appliances.length || appliances.length > 20) throw new Error('Add between 1 and 20 appliances.');
    loadWatts = 0; dailyKwh = 0;
    for (const row of appliances) {
      if (typeof row.name !== 'string' || !row.name.trim() || row.name.length > 80) throw new Error('Enter an appliance name.');
      const qty = number(row.quantity, 1, 100, 'appliance quantity (1–100)');
      if (!Number.isInteger(qty)) throw new Error('Use whole appliance quantities.');
      const power = number(row.watts, 1, 100000, 'appliance watts (1–100,000)') * qty;
      loadWatts += power;
      dailyKwh += power * number(row.hours, 0.1, 24, 'appliance hours (0.1–24)') / 1000;
    }
    if (loadWatts > 100000) throw new Error('For loads above 100 kW, contact our team for a detailed assessment.');
  } else throw new Error('Choose a load entry method.');
  const a = solarAssumptions;
  const batteryKwh = Math.ceil(dailyKwh / (a.inverterEfficiency * a.batteryDepth) * 10) / 10;
  const inverterKw = Math.ceil(loadWatts / 1000 * a.headroom * 10) / 10;
  const panels = Math.ceil(dailyKwh / (sun * a.solarYield) / (a.panelWatts / 1000));
  return { loadWatts, dailyKwh, batteryKwh, inverterKw, panels, solarKwp: panels * a.panelWatts / 1000 };
}
export function solarRequirements(input, result) {
  return [
    { question: 'Load schedule', answer: input.mode === 'total' ? `${input.watts} W for ${input.hours} hours per day` : input.appliances.map(a => `${a.name}: ${a.quantity} × ${a.watts} W × ${a.hours} h/day`).join('; ') },
    { question: 'Connected load / daily energy', answer: `${result.loadWatts} W / ${result.dailyKwh.toFixed(2)} kWh per 24-hour day` },
    { question: 'Estimated inverter continuous output', answer: `${result.inverterKw} kW minimum; motor starting surges require review` },
    { question: 'Estimated nominal battery storage', answer: `${result.batteryKwh} kWh for one full day of the entered schedule without solar input` },
    { question: 'Estimated solar array', answer: `${result.panels} × 550 W panels (${result.solarKwp.toFixed(2)} kWp)` },
    { question: 'Planning assumptions', answer: `${input.sunHours} peak sun hours/day; 75% solar yield factor; 90% inverter efficiency; 80% usable battery; 25% inverter headroom. Array replaces one normal day of energy, not full battery recovery plus daily load.` },
    { question: 'Quote review', answer: 'Preliminary estimate only. Confirm site sunlight, roof space, shading, battery chemistry, equipment compatibility, starting surges and installation before final quote. Continuous power is not guaranteed.' },
  ];
}
