'use client';

import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  RadialBarChart,
  RadialBar,
} from 'recharts';
import type { ReactNode } from 'react';
import clsx from 'clsx';
import { TailAdminCard } from './Card';

/**
 * TailAdmin Chart components - Recharts wrapper with TailAdmin styling
 * Provides consistent theming and responsive behavior
 */

export type ChartType = 'line' | 'area' | 'bar' | 'pie' | 'radial';

export interface ChartDataPoint {
  [key: string]: string | number | Date;
}

export interface ChartSeries {
  key: string;
  name: string;
  color?: string;
  type?: 'line' | 'area' | 'bar';
}

interface BaseChartProps {
  data: ChartDataPoint[];
  width?: number;
  height: number;
  margin?: { top?: number; right?: number; bottom?: number; left?: number };
  className?: string;
  loading?: boolean;
  emptyMessage?: string;
  title?: string;
  subtitle?: string;
  legend?: boolean;
  tooltip?: boolean;
  grid?: boolean;
  xAxisKey?: string;
  yAxisKeys?: string[];
  colors?: string[];
  onClick?: (dataPoint: ChartDataPoint, seriesKey: string) => void;
}

interface LineChartProps extends BaseChartProps {
  type: 'line';
  series: ChartSeries[];
  curve?: 'linear' | 'monotone' | 'natural' | 'step' | 'stepBefore' | 'stepAfter';
  dot?: boolean;
  activeDot?: boolean;
}

interface AreaChartProps extends BaseChartProps {
  type: 'area';
  series: ChartSeries[];
  curve?: 'linear' | 'monotone' | 'natural' | 'step' | 'stepBefore' | 'stepAfter';
  stacked?: boolean;
  opacity?: number;
}

interface BarChartProps extends BaseChartProps {
  type: 'bar';
  series: ChartSeries[];
  stacked?: boolean;
  layout?: 'vertical' | 'horizontal';
  barSize?: number;
  radius?: number | [number, number, number, number];
}

interface PieChartProps extends BaseChartProps {
  type: 'pie';
  series: ChartSeries;
  innerRadius?: number;
  outerRadius?: number;
  startAngle?: number;
  endAngle?: number;
  label?: boolean;
  labelLine?: boolean;
}

interface RadialBarChartProps extends BaseChartProps {
  type: 'radial';
  series: ChartSeries;
  innerRadius?: number;
  background?: boolean;
}

export type TailAdminChartProps =
  | LineChartProps
  | AreaChartProps
  | BarChartProps
  | PieChartProps
  | RadialBarChartProps;

const defaultColors = [
  '#465fff', // primary
  '#12b76a', // success
  '#f79009', // warning
  '#f04438', // error
  '#2e90fa', // info
  '#8b5cf6', // purple
  '#ec4899', // pink
  '#f97316', // orange
  '#14b8a6', // teal
  '#6366f1', // indigo
];

function getColor(index: number, colors?: string[]): string {
  const palette = colors ?? defaultColors;
  return palette[index % palette.length];
}

function DefaultTooltip({ active, payload, label }: any) {
  if (!active || !payload) return null;

  return (
    <div className="rounded-lg bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 shadow-theme-lg p-3 min-w-[160px]">
      <p className="font-medium text-gray-900 dark:text-white mb-2">{label}</p>
      {payload.map((entry: any, index: number) => (
        <div key={index} className="flex items-center gap-2 text-sm">
          <span
            className="w-3 h-3 rounded-full"
            style={{ backgroundColor: entry.color }}
          />
          <span className="font-medium text-gray-900 dark:text-white">{entry.name}:</span>
          <span className="text-gray-500 dark:text-gray-400">
            {typeof entry.value === 'number' ? entry.value.toLocaleString() : entry.value}
          </span>
        </div>
      ))}
    </div>
  );
}

function DefaultLegend({ payload }: any) {
  return (
    <div className="flex flex-wrap items-center gap-4">
      {payload.map((entry: any) => (
        <div key={entry.id} className="flex items-center gap-2">
          <span
            className="w-3 h-3 rounded-full"
            style={{ backgroundColor: entry.color }}
          />
          <span className="text-sm text-gray-700 dark:text-gray-300">{entry.value}</span>
        </div>
      ))}
    </div>
  );
}

function renderLineChart({
  data,
  margin,
  xAxisKey,
  grid,
  tooltip,
  legend,
  series,
  colors,
  curve = 'monotone',
  dot = false,
  activeDot,
  onClick,
}: LineChartProps) {
  return (
    <LineChart data={data} margin={margin} onClick={onClick as any}>
      {grid && <CartesianGrid strokeDasharray="3 3" className="stroke-gray-200 dark:stroke-gray-700" />}
      <XAxis
        dataKey={xAxisKey}
        tick={{ fill: '#667085', fontSize: 12 }}
        axisLine={{ stroke: '#e4e7ec' }}
        tickLine={{ stroke: '#e4e7ec' }}
      />
      <YAxis
        tick={{ fill: '#667085', fontSize: 12 }}
        axisLine={{ stroke: '#e4e7ec' }}
        tickLine={{ stroke: '#e4e7ec' }}
      />
      {tooltip && <Tooltip content={<DefaultTooltip />} />}
      {legend && <Legend content={<DefaultLegend />} wrapperStyle={{ paddingTop: 20 }} />}
      {series.map((seriesItem, index) => (
        <Line
          key={seriesItem.key}
          type={curve}
          dataKey={seriesItem.key}
          name={seriesItem.name}
          stroke={seriesItem.color ?? getColor(index, colors)}
          strokeWidth={2}
          dot={dot}
          activeDot={activeDot ?? { r: 6, strokeWidth: 2 }}
          isAnimationActive={true}
        />
      ))}
    </LineChart>
  );
}

function renderAreaChart({
  data,
  margin,
  xAxisKey,
  grid,
  tooltip,
  legend,
  series,
  colors,
  curve = 'monotone',
  stacked = false,
  opacity = 0.3,
  onClick,
}: AreaChartProps) {
  return (
    <AreaChart data={data} margin={margin} onClick={onClick as any}>
      {grid && <CartesianGrid strokeDasharray="3 3" className="stroke-gray-200 dark:stroke-gray-700" />}
      <XAxis
        dataKey={xAxisKey}
        tick={{ fill: '#667085', fontSize: 12 }}
        axisLine={{ stroke: '#e4e7ec' }}
        tickLine={{ stroke: '#e4e7ec' }}
      />
      <YAxis
        tick={{ fill: '#667085', fontSize: 12 }}
        axisLine={{ stroke: '#e4e7ec' }}
        tickLine={{ stroke: '#e4e7ec' }}
      />
      {tooltip && <Tooltip content={<DefaultTooltip />} />}
      {legend && <Legend content={<DefaultLegend />} wrapperStyle={{ paddingTop: 20 }} />}
      {series.map((seriesItem, index) => (
        <Area
          key={seriesItem.key}
          type={curve}
          dataKey={seriesItem.key}
          name={seriesItem.name}
          stroke={seriesItem.color ?? getColor(index, colors)}
          fill={seriesItem.color ?? getColor(index, colors)}
          fillOpacity={opacity}
          stackId={stacked ? 'stack' : undefined}
          isAnimationActive={true}
        />
      ))}
    </AreaChart>
  );
}

function renderBarChart({
  data,
  margin,
  xAxisKey,
  grid,
  tooltip,
  legend,
  series,
  colors,
  stacked = false,
  layout = 'vertical',
  barSize,
  radius,
  onClick,
}: BarChartProps) {
  return (
    <BarChart data={data} layout={layout} margin={margin} onClick={onClick as any}>
      {grid && <CartesianGrid strokeDasharray="3 3" className="stroke-gray-200 dark:stroke-gray-700" />}
      <XAxis
        dataKey={layout === 'horizontal' ? undefined : xAxisKey}
        type={layout === 'horizontal' ? 'number' : 'category'}
        tick={{ fill: '#667085', fontSize: 12 }}
        axisLine={{ stroke: '#e4e7ec' }}
        tickLine={{ stroke: '#e4e7ec' }}
      />
      <YAxis
        dataKey={layout === 'horizontal' ? xAxisKey : undefined}
        type={layout === 'horizontal' ? 'category' : 'number'}
        tick={{ fill: '#667085', fontSize: 12 }}
        axisLine={{ stroke: '#e4e7ec' }}
        tickLine={{ stroke: '#e4e7ec' }}
      />
      {tooltip && <Tooltip content={<DefaultTooltip />} />}
      {legend && <Legend content={<DefaultLegend />} wrapperStyle={{ paddingTop: 20 }} />}
      {series.map((seriesItem, index) => (
        <Bar
          key={seriesItem.key}
          dataKey={seriesItem.key}
          name={seriesItem.name}
          fill={seriesItem.color ?? getColor(index, colors)}
          radius={radius}
          barSize={barSize}
          stackId={stacked ? 'stack' : undefined}
          isAnimationActive={true}
        />
      ))}
    </BarChart>
  );
}

function renderPieChart({
  data,
  xAxisKey,
  tooltip,
  legend,
  series,
  colors,
  innerRadius = 60,
  outerRadius = 100,
  startAngle = 0,
  endAngle = 360,
  label,
  labelLine = true,
  onClick,
}: PieChartProps) {
  return (
    <PieChart onClick={onClick as any}>
      <Pie
        data={data}
        cx="50%"
        cy="50%"
        innerRadius={innerRadius}
        outerRadius={outerRadius}
        startAngle={startAngle}
        endAngle={endAngle}
        dataKey={series.key}
        nameKey={xAxisKey ?? 'name'}
        label={label ?? ((payload: any) => `${payload.name} ${(payload.percent * 100).toFixed(0)}%`)}
        labelLine={labelLine}
      >
        {data.map((_, index) => (
          <Cell key={`cell-${index}`} fill={getColor(index, colors)} />
        ))}
      </Pie>
      {tooltip && <Tooltip content={<DefaultTooltip />} />}
      {legend && <Legend content={<DefaultLegend />} />}
    </PieChart>
  );
}

function renderRadialBarChart({
  data,
  xAxisKey,
  tooltip,
  legend,
  series,
  colors,
  innerRadius = 60,
  background = false,
  onClick,
}: RadialBarChartProps) {
  return (
    <RadialBarChart data={data} cx="50%" cy="50%" innerRadius={innerRadius} onClick={onClick as any}>
      <RadialBar
        dataKey={series.key}
        background={background}
      >
        {data.map((_, index) => (
          <Cell key={`cell-${index}`} fill={getColor(index, colors)} />
        ))}
      </RadialBar>
      {tooltip && <Tooltip content={<DefaultTooltip />} />}
      {legend && <Legend content={<DefaultLegend />} />}
    </RadialBarChart>
  );
}

export function TailAdminChart({
  data,
  width,
  height,
  margin = { top: 10, right: 20, bottom: 20, left: 20 },
  className,
  loading = false,
  emptyMessage = 'No data available',
  title,
  subtitle,
  legend = true,
  tooltip = true,
  grid = true,
  xAxisKey,
  yAxisKeys,
  colors,
  onClick,
  ...rest
}: TailAdminChartProps) {
  const hasData = data && data.length > 0;

  if (loading) {
    return (
      <TailAdminCard className={className}>
        <div role="status" aria-label="Loading chart" className="animate-pulse h-full w-full flex items-center justify-center">
          <div className="h-[200px] w-full rounded-lg bg-canvas" />
        </div>
      </TailAdminCard>
    );
  }

  if (!hasData) {
    return (
      <TailAdminCard className={clsx('flex items-center justify-center min-h-[300px]', className)}>
        <div className="text-center text-muted">
          <svg className="mx-auto mb-3 size-12 text-gray-300 dark:text-gray-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M3 3v18h18" />
            <path d="m19 9-5 5-4-4-3 3" />
          </svg>
          <p className="font-medium">{emptyMessage}</p>
        </div>
      </TailAdminCard>
    );
  }

  let chartContent: ReactNode = null;

  switch (rest.type) {
    case 'line':
      chartContent = renderLineChart(rest as LineChartProps);
      break;
    case 'area':
      chartContent = renderAreaChart(rest as AreaChartProps);
      break;
    case 'bar':
      chartContent = renderBarChart(rest as BarChartProps);
      break;
    case 'pie':
      chartContent = renderPieChart(rest as PieChartProps);
      break;
    case 'radial':
      chartContent = renderRadialBarChart(rest as RadialBarChartProps);
      break;
  }

  return (
    <TailAdminCard className={clsx('overflow-hidden', className)}>
      {(title || subtitle) && (
        <div className="px-5 py-4 border-b border-line">
          {title && <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{title}</h3>}
          {subtitle && <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">{subtitle}</p>}
        </div>
      )}
      <div className="p-5">
        <ResponsiveContainer width={width ?? '100%'} height={height}>
          {chartContent}
        </ResponsiveContainer>
      </div>
    </TailAdminCard>
  );
}

/**
 * Simple sparkline chart for inline metrics
 */
interface SparklineProps {
  data: number[];
  color?: 'primary' | 'success' | 'warning' | 'error' | 'info';
  width?: number;
  height?: number;
  className?: string;
  onClick?: () => void;
}

export function Sparkline({ data, color = 'primary', width = 120, height = 40, className, onClick }: SparklineProps) {
  if (!data.length) return null;

  const colorMap = {
    primary: '#465fff',
    success: '#12b76a',
    warning: '#f79009',
    error: '#f04438',
    info: '#2e90fa',
  };

  const strokeColor = colorMap[color];
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;

  const points = data.map((value, index) => {
    const x = (index / (data.length - 1)) * width;
    const y = height - ((value - min) / range) * height;
    return `${x},${y}`;
  }).join(' ');

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className={clsx('cursor-pointer', className)}
      onClick={onClick}
      role="img"
      aria-label={`Sparkline chart with ${data.length} data points`}
    >
      <defs>
        <linearGradient id="sparkline-gradient" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={strokeColor} stopOpacity="0.3" />
          <stop offset="100%" stopColor={strokeColor} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path
        d={`M${points}`}
        fill="none"
        stroke={strokeColor}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d={`M${points} L${width},${height} L0,${height} Z`}
        fill="url(#sparkline-gradient)"
      />
    </svg>
  );
}