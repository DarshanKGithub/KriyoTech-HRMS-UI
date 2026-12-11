'use client';

import { useMemo, type ReactNode } from 'react';
import clsx from 'clsx';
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
import { TailAdminLoadingState } from './LoadingState';

interface TailAdminChartProps {
  type: 'line' | 'area' | 'bar' | 'pie' | 'radial';
  data: Record<string, unknown>[];
  xKey?: string;
  yKeys: string | string[];
  colors?: string[];
  height?: number;
  width?: number;
  className?: string;
  loading?: boolean;
  showLegend?: boolean;
  showGrid?: boolean;
  showTooltip?: boolean;
  showXAxis?: boolean;
  showYAxis?: boolean;
  tooltipFormatter?: (value: number, name: string) => [ReactNode, ReactNode];
  tooltipContent?: ReactNode;
  legendPosition?: 'top' | 'bottom' | 'left' | 'right';
  stacked?: boolean;
  barSize?: number;
  radius?: number;
  innerRadius?: number;
  startAngle?: number;
  endAngle?: number;
}

const defaultColors = [
  '#3B82F6', // brand-500
  '#10B981', // success
  '#F59E0B', // warning
  '#EF4444', // error
  '#06B6D4', // info
  '#8B5CF6', // violet
  '#EC4899', // pink
  '#F97316', // orange
];

export function TailAdminChart({
  type,
  data,
  xKey = 'name',
  yKeys,
  colors = defaultColors,
  height = 300,
  width,
  className,
  loading = false,
  showLegend = true,
  showGrid = true,
  showTooltip = true,
  showXAxis = true,
  showYAxis = true,
  tooltipFormatter,
  tooltipContent,
  legendPosition = 'bottom',
  stacked = false,
  barSize,
  radius,
  innerRadius,
  startAngle = 0,
  endAngle = 360,
}: TailAdminChartProps) {
  const yKeyArray = useMemo(() => (Array.isArray(yKeys) ? yKeys : [yKeys]), [yKeys]);

  if (loading) {
    return (
      <div className={clsx('relative', className)} style={{ height, width }}>
        <TailAdminLoadingState label="Loading chart..." />
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div className={clsx('relative flex items-center justify-center', className)} style={{ height, width }}>
        <p className="text-muted">No data available</p>
      </div>
    );
  }

  const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number; name: string; color: string; dataKey: string }>; label?: string }) => {
    if (active && payload && payload.length) {
      return (
        <div
          className="rounded-lg border border-line bg-white dark:bg-gray-900 shadow-theme-lg p-3"
          style={{ minWidth: 160 }}
        >
          <p className="font-medium text-secondary mb-2">{label}</p>
          {payload.map((entry, index) => (
            <div key={index} className="flex items-center gap-2 text-sm">
              <span className="size-2 rounded-full" style={{ backgroundColor: entry.color }} />
              <span className="text-muted">{entry.name}:</span>
              <span className="font-medium text-secondary">
                {tooltipFormatter ? tooltipFormatter(entry.value, entry.name)[0] : entry.value}
              </span>
            </div>
          ))}
        </div>
      );
    }
    return null;
  };

  const chartProps = {
    data,
    margin: { top: 20, right: 30, left: 20, bottom: showXAxis ? 20 : 0 },
  };

  const showLegendComponent = showLegend;

  switch (type) {
    case 'line':
      return (
        <div className={clsx('relative', className)} style={{ height, width }}>
          <ResponsiveContainer {...chartProps}>
            <LineChart>
              {showGrid && <CartesianGrid strokeDasharray="3 3" className="stroke-line" vertical={false} />}
              {showXAxis && <XAxis dataKey={xKey} className="text-xs text-muted" tickLine={false} axisLine={false} />}
              {showYAxis && <YAxis className="text-xs text-muted" tickLine={false} axisLine={false} />}
              {showTooltip && <Tooltip content={<CustomTooltip />} />}
              {showLegendComponent && <Legend />}
              {yKeyArray.map((key, index) => (
                <Line
                  key={key}
                  type="monotone"
                  dataKey={key}
                  stroke={colors[index % colors.length]}
                  strokeWidth={2}
                  dot={false}
                  activeDot={{ r: 6, strokeWidth: 2 }}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
      );

    case 'area':
      return (
        <div className={clsx('relative', className)} style={{ height, width }}>
          <ResponsiveContainer {...chartProps}>
            <AreaChart>
              {showGrid && <CartesianGrid strokeDasharray="3 3" className="stroke-line" vertical={false} />}
              {showXAxis && <XAxis dataKey={xKey} className="text-xs text-muted" tickLine={false} axisLine={false} />}
              {showYAxis && <YAxis className="text-xs text-muted" tickLine={false} axisLine={false} />}
              {showTooltip && <Tooltip content={<CustomTooltip />} />}
              {showLegendComponent && <Legend />}
              {yKeyArray.map((key, index) => (
                <Area
                  key={key}
                  type="monotone"
                  dataKey={key}
                  stroke={colors[index % colors.length]}
                  fill={colors[index % colors.length]}
                  fillOpacity={0.15}
                  strokeWidth={2}
                />
              ))}
            </AreaChart>
          </ResponsiveContainer>
        </div>
      );

    case 'bar':
      return (
        <div className={clsx('relative', className)} style={{ height, width }}>
          <ResponsiveContainer {...chartProps}>
            <BarChart layout="vertical" data={data}>
              {showGrid && <CartesianGrid strokeDasharray="3 3" className="stroke-line" horizontal={false} />}
              <XAxis type="number" className="text-xs text-muted" tickLine={false} axisLine={false} />
              <YAxis type="category" dataKey={xKey} className="text-xs text-muted" tickLine={false} axisLine={false} width={100} />
              {showTooltip && <Tooltip content={<CustomTooltip />} />}
              {showLegendComponent && <Legend />}
              {yKeyArray.map((key, index) => (
                <Bar
                  key={key}
                  dataKey={key}
                  fill={colors[index % colors.length]}
                  radius={[0, 4, 4, 0]}
                  barSize={barSize}
                  stackId={stacked ? 'a' : undefined}
                />
              ))}
            </BarChart>
          </ResponsiveContainer>
        </div>
      );

    case 'pie':
      return (
        <div className={clsx('relative', className)} style={{ height, width }}>
          <ResponsiveContainer {...chartProps}>
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={innerRadius || 60}
                outerRadius={radius || 80}
                startAngle={startAngle}
                endAngle={endAngle}
                paddingAngle={2}
                dataKey={yKeyArray[0]}
                nameKey={xKey}
                label={({ name, percent }) => `${name} ${((percent ?? 0) * 100).toFixed(0)}%`}
                labelLine={false}
              >
                {data.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
                ))}
              </Pie>
              {showTooltip && <Tooltip content={<CustomTooltip />} />}
              {showLegendComponent && <Legend />}
            </PieChart>
          </ResponsiveContainer>
        </div>
      );

    case 'radial':
      // RadialBarChart uses dataKey on RadialBar, innerRadius/outerRadius are on RadialBarChart
      // data prop goes on RadialBarChart, not RadialBar
      return (
        <div className={clsx('relative', className)} style={{ height, width }}>
          <ResponsiveContainer {...chartProps}>
            <RadialBarChart
              innerRadius={innerRadius || '60%'}
              outerRadius={radius || '80%'}
              startAngle={startAngle}
              endAngle={endAngle}
              data={data}
            >
              {yKeyArray.map((key, index) => (
                <RadialBar
                  key={key}
                  cx="50%"
                  cy="50%"
                  background
                  dataKey={key}
                >
                  <Cell fill={colors[index % colors.length]} />
                </RadialBar>
              ))}
              {showLegendComponent && <Legend />}
            </RadialBarChart>
          </ResponsiveContainer>
        </div>
      );

    default:
      return null;
  }
}

interface TailAdminChartCardProps {
  title: string;
  subtitle?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}

export function TailAdminChartCard({ title, subtitle, action, children, className }: TailAdminChartCardProps) {
  return (
    <div className={clsx('rounded-2xl border border-line bg-white dark:bg-gray-900 p-5', className)}>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-semibold text-secondary">{title}</h3>
          {subtitle && <p className="mt-1 text-xs text-muted">{subtitle}</p>}
        </div>
        {action && <div>{action}</div>}
      </div>
      <div className="h-64">{children}</div>
    </div>
  );
}

interface TailAdminSparklineProps {
  data: number[];
  color?: string;
  height?: number;
  width?: number;
  className?: string;
  showArea?: boolean;
  onClick?: () => void;
}

export function TailAdminSparkline({
  data,
  color = defaultColors[0],
  height = 40,
  width,
  className,
  showArea = true,
  onClick,
}: TailAdminSparklineProps) {
  const points = useMemo(() => {
    if (data.length < 2) return '';
    const max = Math.max(...data);
    const min = Math.min(...data);
    const range = max - min || 1;
    return data
      .map((value, index) => {
        const x = (index / (data.length - 1)) * 100;
        const y = 100 - ((value - min) / range) * 100;
        return `${x}%,${y}%`;
      })
      .join(' ');
  }, [data]);

  return (
    <svg
      className={clsx('overflow-visible', className)}
      width={width}
      height={height}
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      onClick={onClick}
      style={{ cursor: onClick ? 'pointer' : 'default' }}
    >
      {showArea && (
        <path
          d={`M${points} L100,100 L0,100 Z`}
          fill={color}
          fillOpacity="0.1"
        />
      )}
      <path
        d={`M${points}`}
        stroke={color}
        strokeWidth="2"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {data.length > 0 && (
        <circle
          cx={data.length > 1 ? ((data.length - 1) / (data.length - 1)) * 100 : 50}
          cy={100 - ((data[data.length - 1] - Math.min(...data)) / (Math.max(...data) - Math.min(...data) || 1)) * 100}
          r="3"
          fill={color}
        />
      )}
    </svg>
  );
}