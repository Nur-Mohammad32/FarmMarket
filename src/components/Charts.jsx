import { useMemo, useState } from 'react';
import { activeLocale, money } from '../utils';

export function LineChart({ data = [], height = 220, color = '#2e6a46', compare = [] }) {
  const [hover, setHover] = useState(null);
  const width = 680;
  const padding = { top: 18, right: 18, bottom: 32, left: 42 };
  const all = [...data, ...compare];
  const values = all.map((item) => Number(item.price));
  const min = Math.max(0, Math.floor(Math.min(...values, 0) - 2));
  const max = Math.ceil(Math.max(...values, 1) + 2);
  const x = (index) => padding.left + index * (width - padding.left - padding.right) / Math.max(1, data.length - 1);
  const y = (value) => padding.top + (max - value) * (height - padding.top - padding.bottom) / Math.max(1, max - min);
  const points = data.map((item, index) => `${x(index)},${y(item.price)}`).join(' ');
  const area = data.length ? `${padding.left},${height - padding.bottom} ${points} ${x(data.length - 1)},${height - padding.bottom}` : '';
  const ticks = [min, Math.round((min + max) / 2), max];
  const active = hover === null ? null : data[hover];
  const tooltipX = active ? Math.max(8, Math.min(width - 145, x(hover) - 60)) : 0;
  return (
    <div className="chart-wrap">
      <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={activeLocale() === 'bn-BD' ? 'বাজারদরের প্রবণতা চার্ট' : 'Market price trend chart'} onMouseLeave={() => setHover(null)}>
        <defs>
          <linearGradient id="chartFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.2" />
            <stop offset="100%" stopColor={color} stopOpacity="0.01" />
          </linearGradient>
        </defs>
        {ticks.map((tick) => <g key={tick}><line x1={padding.left} x2={width - padding.right} y1={y(tick)} y2={y(tick)} className="chart-grid" /><text x={padding.left - 10} y={y(tick) + 4} textAnchor="end" className="chart-label">{tick.toLocaleString(activeLocale())}</text></g>)}
        {data.map((item, index) => index % Math.ceil(data.length / 5) === 0 && <text key={item.date} x={x(index)} y={height - 8} textAnchor="middle" className="chart-label">{new Date(`${item.date}T12:00:00`).toLocaleDateString(activeLocale(), { day: 'numeric', month: 'short' })}</text>)}
        {area && <polygon points={area} fill="url(#chartFill)" />}
        {points && <polyline points={points} fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />}
        {data.map((item, index) => <circle key={item.date} cx={x(index)} cy={y(item.price)} r={hover === index ? 5 : 3} fill="#fff" stroke={color} strokeWidth="2" onMouseEnter={() => setHover(index)} />)}
        {active && (
            <g className="chart-tooltip" transform={'translate(' + tooltipX + ',8)'}>
              <rect width="132" height="46" rx="8" />
              <text x="10" y="18">{shortChartDate(active.date)}</text>
              <text x="10" y="36" className="tooltip-value">{money(active.price)}/kg</text>
            </g>
          )}
      </svg>
    </div>
  );
}

function shortChartDate(value) {
  return new Date(`${value}T12:00:00`).toLocaleDateString(activeLocale(), { day: 'numeric', month: 'short' });
}

export function NetBars({ options = [] }) {
  const max = Math.max(...options.map((option) => option.net), 1);
  return <div className="net-bars">{options.slice(0, 4).map((option) => <div className="net-bar-row" key={option.id}><div className="net-bar-label"><span>{option.name}</span><strong>{money(option.net)}</strong></div><div className="net-bar-track"><span style={{ width: `${Math.max(4, option.net / max * 100)}%` }} /></div></div>)}</div>;
}

export function Sparkline({ data = [], color = '#3d7a52' }) {
  const values = data.map((item) => Number(item.price));
  const min = Math.min(...values);
  const max = Math.max(...values);
  const points = values.map((value, index) => `${index * 100 / Math.max(1, values.length - 1)},${32 - (value - min) * 25 / Math.max(1, max - min)}`).join(' ');
  return <svg className="sparkline" viewBox="0 0 100 36" preserveAspectRatio="none"><polyline points={points} fill="none" stroke={color} strokeWidth="2.2" vectorEffect="non-scaling-stroke" /></svg>;
}