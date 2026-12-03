import { useState } from 'react';
import { Field, SectionHeader } from '../components/UI';
import LeadStatus from '../components/LeadStatus';
import { submitLead, validateContact, downloadLead } from '../utils/leads';
import { calculateSolar, solarRequirements } from '../utils/solar';
import './SolarCalculator.css';

const newRow = () => ({ name: '', quantity: 1, watts: '', hours: 24 });
const emptyContact = { name: '', email: '', phone: '', location: '', message: '', consent: false };
export default function SolarCalculator() {
  const [mode, setMode] = useState('appliances');
  const [appliances, setAppliances] = useState([newRow()]);
  const [watts, setWatts] = useState('');
  const [hours, setHours] = useState(24);
  const [sunHours, setSunHours] = useState(4);
  const [plan, setPlan] = useState(null);
  const [contact, setContact] = useState(emptyContact);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle');
  const [payload, setPayload] = useState(null);
  const [failure, setFailure] = useState('');
  const invalidate = () => { setPlan(null); setErrors({}); setFailure(''); };
  const updateRow = (index, key, value) => { invalidate(); setAppliances(rows => rows.map((row, i) => i === index ? { ...row, [key]: value } : row)); };
  function calculate(e) {
    e.preventDefault(); setFailure('');
    const input = { mode, appliances, watts, hours, sunHours };
    try { setPlan({ input, result: calculateSolar(input) }); setErrors({}); }
    catch (error) { setErrors({ load: error.message }); }
  }
  async function send(e) {
    e.preventDefault(); if (!plan || status === 'loading') return;
    const next = validateContact(contact);
    if (!contact.location.trim()) next.location = 'Enter your installation location.';
    if (!contact.consent) next.consent = 'Please allow us to contact you about this quote.';
    setErrors(next); if (Object.keys(next).length) return;
    const lead = { ...contact, service: 'Solar & Inverter quote', serviceId: 'solar-inverter', solarInput: plan.input, requirements: solarRequirements(plan.input, plan.result) };
    setPayload(lead); setStatus('loading'); setFailure('');
    try { setStatus((await submitLead(lead, 'solution', import.meta.env.VITE_LEAD_ENDPOINT?.trim() || '/api/solar')).status); }
    catch (error) { setStatus('idle'); setFailure(error.message); }
  }
  return <section className="section solar-planner" id="solar-calculator"><div className="wrap">
    <SectionHeader eyebrow="SOLAR LOAD PLANNER" title="What would it take to power your day?">Add your appliances or enter a total load. Get an estimated solar solution, then send it to 247TECHPRO for a reviewed quote.</SectionHeader>
    {status === 'success' ? <LeadStatus status={status} data={payload} type="solution" onBack={() => { setStatus('idle'); setContact(emptyContact); setPlan(null); }}/> : <div className="solar-planner-grid"><form onSubmit={calculate} className="solar-card">
      <h3>Tell us what you want to power</h3><p>Plan a 24-hour day. Keep 24 hours for loads that run continuously; reduce hours for appliances used occasionally.</p>
      <Field name="solar-mode" label="How would you like to enter your load?"><select id="solar-mode" value={mode} onChange={e => { invalidate(); setMode(e.target.value); }}><option value="appliances">List my appliances</option><option value="total">I know my total load</option></select></Field>
      {mode === 'total' ? <div className="form-grid"><Field name="solar-watts" label="Total running load (watts)" type="number" min="1" max="100000" required value={watts} onChange={e => { invalidate(); setWatts(e.target.value); }}/><Field name="solar-hours" label="Hours of use per day" type="number" min="0.1" max="24" step="0.1" required value={hours} onChange={e => { invalidate(); setHours(e.target.value); }}/></div> : <>
        <p className="solar-help">Use the wattage on each appliance label. For fridges and air conditioners, enter estimated compressor running hours; our team will verify duty cycles and starting surges.</p>
        {appliances.map((row, i) => <fieldset className="solar-appliance" key={i}><legend>Appliance {i + 1}</legend><Field name={`solar-name-${i}`} label="Appliance name" required maxLength={80} value={row.name} onChange={e => updateRow(i, 'name', e.target.value)}/><div className="solar-numbers">{[['quantity', 'Quantity', 1, 100, 1], ['watts', 'Watts each', 1, 100000, 1], ['hours', 'Hours / day', 0.1, 24, 0.1]].map(([key, label, min, max, step]) => <Field key={key} name={`solar-${key}-${i}`} label={label} type="number" required min={min} max={max} step={step} value={row[key]} onChange={e => updateRow(i, key, e.target.value)}/>)}</div>{appliances.length > 1 && <button type="button" className="text-button" onClick={() => { invalidate(); setAppliances(rows => rows.filter((_, j) => i !== j)); }}>Remove appliance {i + 1}</button>}</fieldset>)}
        <button className="text-button" type="button" disabled={appliances.length >= 20} onClick={() => { invalidate(); setAppliances(rows => [...rows, newRow()]); }}>Add another appliance</button>
      </>}
      <Field name="solar-sun" label="Estimated peak sun hours per day"><select id="solar-sun" value={sunHours} onChange={e => { invalidate(); setSunHours(e.target.value); }}>{[2, 3, 4, 5, 6].map(h => <option key={h} value={h}>{h} hours{h === 4 ? ' (planning default)' : ''}</option>)}</select></Field><p className="solar-help">Peak sun hours describe solar energy, not daylight length. The default is a planning assumption; your location and seasonal weather need review.</p>
      {errors.load && <p role="alert" className="form-error">{errors.load}</p>}<button className="button primary" type="submit">Calculate my solar solution</button>
    </form><div className="solar-card solar-result">
      {!plan ? <><span className="eyebrow">YOUR ESTIMATED SOLUTION</span><h3>A clearer starting point for your quote.</h3><p>Enter your load to see estimated solar panels, battery storage and inverter output. Your team-reviewed quote comes next.</p><p>No prices are calculated here.</p></> : <>
        <h3>Your estimated solar solution</h3><p>Based on your usage across one 24-hour day.</p><dl className="solar-metrics">{[['Connected load', `${plan.result.loadWatts.toLocaleString()} W`], ['Daily energy', `${plan.result.dailyKwh.toFixed(2)} kWh`], ['Inverter output, minimum', `${plan.result.inverterKw} kW`], ['Nominal battery storage', `${plan.result.batteryKwh} kWh`], ['Solar panels', `${plan.result.panels} × 550 W`], ['Solar array capacity', `${plan.result.solarKwp.toFixed(2)} kWp`]].map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
        <details><summary>How this estimate works</summary><p>Assumes all listed loads can run together, 25% inverter headroom, 90% inverter efficiency, 80% usable battery capacity and a 75% solar yield factor with {sunHours} peak sun hours per day.</p><p>Battery storage covers one full day of your entered usage without solar input. The array replaces one normal day of energy; recovering an empty battery while powering loads requires further sizing. Inverter values are continuous kW, not kVA.</p><p>Weather, shading, roof space, battery chemistry and motor starting surges need professional review. This is an estimate, not a final installation design or a guarantee of uninterrupted power.</p><a href="https://pvwatts.nlr.gov/docs/en/help_results_interpret.php" target="_blank" rel="noreferrer">Read about solar output variability</a></details>
        <form onSubmit={send} noValidate className="solar-quote"><h3>Send this solution for a quote</h3><p>247TECHPRO will review your load and proposed equipment, then contact you with a quote.</p><div className="form-grid">{[['name', 'Full name', 'text'], ['email', 'Email address', 'email'], ['phone', 'Phone number', 'tel'], ['location', 'Installation location', 'text']].map(([key, label, type]) => <Field key={key} name={`solar-contact-${key}`} label={label} type={type} maxLength={key === 'phone' ? 22 : 150} value={contact[key]} error={errors[key]} onChange={e => setContact(c => ({ ...c, [key]: e.target.value }))}/>)}</div><Field name="solar-message" label="Additional requirements (optional)"><textarea id="solar-message" rows={3} maxLength={3000} value={contact.message} onChange={e => setContact(c => ({ ...c, message: e.target.value }))}/></Field><label className="consent"><input type="checkbox" checked={contact.consent} onChange={e => setContact(c => ({ ...c, consent: e.target.checked }))} aria-invalid={!!errors.consent}/><span>I agree to be contacted by 247TECHPRO about this quote.</span></label>{errors.consent && <p role="alert" className="field-error">{errors.consent}</p>}{failure && <div role="alert"><p className="form-error">{failure}</p><button type="button" className="text-button" onClick={() => downloadLead(payload, 'solution')}>Download my request to email instead</button><p>Email your downloaded request to <a href="mailto:info@247techpro.com.ng">info@247techpro.com.ng</a>.</p></div>}<button className="button primary" type="submit" disabled={status === 'loading'}>{status === 'loading' ? 'Sending request…' : 'Submit solution for a quote'}</button></form>
      </>}
    </div></div>}
  </div></section>;
}
