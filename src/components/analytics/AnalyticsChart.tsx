import React from "react";
import { AnalyticsDataPoint, ChartType } from "../../types/analytics";
import "./AnalyticsChart.css";

// ================== CHART COMPONENT INTERFACES ==================

interface AnalyticsChartProps {
	data: AnalyticsDataPoint[];
	type: ChartType;
	title: string;
	height?: number;
	width?: number;
	color?: string;
	backgroundColor?: string;
	showGrid?: boolean;
	showLegend?: boolean;
	showLabels?: boolean;
	animate?: boolean;
	className?: string;
}

interface ChartTooltipProps {
	data: AnalyticsDataPoint;
	position: { x: number; y: number };
	visible: boolean;
}

// ================== UTILITY FUNCTIONS ==================

const formatValue = (value: number): string => {
	if (value >= 1000000) {
		return `${(value / 1000000).toFixed(1)}M`;
	} else if (value >= 1000) {
		return `${(value / 1000).toFixed(1)}K`;
	}
	return value.toFixed(0);
};

const formatDate = (dateString: string): string => {
	const date = new Date(dateString);
	return date.toLocaleDateString("en-US", {
		month: "short",
		day: "numeric",
	});
};

const getMaxValue = (data: AnalyticsDataPoint[]): number => {
	return Math.max(...data.map((d) => d.value));
};

const getMinValue = (data: AnalyticsDataPoint[]): number => {
	return Math.min(...data.map((d) => d.value));
};

// ================== CHART TOOLTIP COMPONENT ==================

const ChartTooltip: React.FC<ChartTooltipProps> = ({
	data,
	position,
	visible,
}) => {
	const tooltipRef = React.useRef<HTMLDivElement>(null);

	React.useEffect(() => {
		if (tooltipRef.current) {
			tooltipRef.current.style.left = `${position.x}px`;
			tooltipRef.current.style.top = `${position.y}px`;
		}
	}, [position]);

	if (!visible) return null;

	return (
		<div ref={tooltipRef} className="chart-tooltip">
			<div className="tooltip-content">
				<div className="tooltip-date">{formatDate(data.date)}</div>
				<div className="tooltip-value">{formatValue(data.value)}</div>
				{data.label && <div className="tooltip-label">{data.label}</div>}
			</div>
		</div>
	);
};

// ================== LINE CHART COMPONENT ==================

const LineChart: React.FC<{
	data: AnalyticsDataPoint[];
	width: number;
	height: number;
	color: string;
	showGrid: boolean;
	onHover: (
		data: AnalyticsDataPoint | null,
		position: { x: number; y: number }
	) => void;
}> = ({ data, width, height, color, showGrid, onHover }) => {
	const padding = 40;
	const chartWidth = width - padding * 2;
	const chartHeight = height - padding * 2;

	const maxValue = getMaxValue(data);
	const minValue = getMinValue(data);
	const valueRange = maxValue - minValue || 1;

	// Generate points for the line
	const points = data.map((point, index) => {
		const x = padding + (index / (data.length - 1)) * chartWidth;
		const y = padding + ((maxValue - point.value) / valueRange) * chartHeight;
		return { x, y, data: point };
	});

	// Generate path string
	const pathString = points.reduce((path, point, index) => {
		const command = index === 0 ? "M" : "L";
		return `${path} ${command} ${point.x} ${point.y}`;
	}, "");

	// Generate area path for gradient fill
	const areaPathString = `${pathString} L ${points[points.length - 1].x} ${
		height - padding
	} L ${padding} ${height - padding} Z`;

	return (
		<svg width={width} height={height} className="line-chart">
			{/* Gradient definition */}
			<defs>
				<linearGradient
					id={`gradient-${color}`}
					x1="0%"
					y1="0%"
					x2="0%"
					y2="100%">
					<stop offset="0%" stopColor={color} stopOpacity={0.3} />
					<stop offset="100%" stopColor={color} stopOpacity={0.1} />
				</linearGradient>
			</defs>

			{/* Grid lines */}
			{showGrid && (
				<g className="grid">
					{/* Horizontal grid lines */}
					{[0, 1, 2, 3, 4].map((i) => {
						const y = padding + (i / 4) * chartHeight;
						return (
							<line
								key={`h-grid-${i}`}
								x1={padding}
								y1={y}
								x2={width - padding}
								y2={y}
								stroke="#e5e7eb"
								strokeWidth={1}
								strokeDasharray="3,3"
							/>
						);
					})}

					{/* Vertical grid lines */}
					{[0, 1, 2, 3, 4].map((i) => {
						const x = padding + (i / 4) * chartWidth;
						return (
							<line
								key={`v-grid-${i}`}
								x1={x}
								y1={padding}
								x2={x}
								y2={height - padding}
								stroke="#e5e7eb"
								strokeWidth={1}
								strokeDasharray="3,3"
							/>
						);
					})}
				</g>
			)}

			{/* Area fill */}
			<path
				d={areaPathString}
				fill={`url(#gradient-${color})`}
				className="area-fill"
			/>

			{/* Line */}
			<path
				d={pathString}
				fill="none"
				stroke={color}
				strokeWidth={2}
				className="line-path"
			/>

			{/* Data points */}
			{points.map((point, index) => (
				<circle
					key={index}
					cx={point.x}
					cy={point.y}
					r={4}
					fill={color}
					className="data-point"
					onMouseEnter={(e) => {
						const rect = e.currentTarget.getBoundingClientRect();
						onHover(point.data, { x: rect.left + rect.width / 2, y: rect.top });
					}}
					onMouseLeave={() => onHover(null, { x: 0, y: 0 })}
				/>
			))}

			{/* Y-axis labels */}
			{[0, 1, 2, 3, 4].map((i) => {
				const value = maxValue - (i / 4) * valueRange;
				const y = padding + (i / 4) * chartHeight;
				return (
					<text
						key={`y-label-${i}`}
						x={padding - 10}
						y={y + 4}
						textAnchor="end"
						fontSize="12"
						fill="#6b7280"
						className="axis-label">
						{formatValue(value)}
					</text>
				);
			})}

			{/* X-axis labels */}
			{points
				.filter((_, index) => index % Math.ceil(points.length / 5) === 0)
				.map((point, index) => (
					<text
						key={`x-label-${index}`}
						x={point.x}
						y={height - padding + 20}
						textAnchor="middle"
						fontSize="12"
						fill="#6b7280"
						className="axis-label">
						{formatDate(point.data.date)}
					</text>
				))}
		</svg>
	);
};

// ================== BAR CHART COMPONENT ==================

const BarChart: React.FC<{
	data: AnalyticsDataPoint[];
	width: number;
	height: number;
	color: string;
	showGrid: boolean;
	onHover: (
		data: AnalyticsDataPoint | null,
		position: { x: number; y: number }
	) => void;
}> = ({ data, width, height, color, showGrid, onHover }) => {
	const padding = 40;
	const chartWidth = width - padding * 2;
	const chartHeight = height - padding * 2;

	const maxValue = getMaxValue(data);
	const barWidth = (chartWidth / data.length) * 0.8;
	const barSpacing = (chartWidth / data.length) * 0.2;

	return (
		<svg width={width} height={height} className="bar-chart">
			{/* Grid lines */}
			{showGrid && (
				<g className="grid">
					{[0, 1, 2, 3, 4].map((i) => {
						const y = padding + (i / 4) * chartHeight;
						return (
							<line
								key={`h-grid-${i}`}
								x1={padding}
								y1={y}
								x2={width - padding}
								y2={y}
								stroke="#e5e7eb"
								strokeWidth={1}
								strokeDasharray="3,3"
							/>
						);
					})}
				</g>
			)}

			{/* Bars */}
			{data.map((point, index) => {
				const barHeight = (point.value / maxValue) * chartHeight;
				const x = padding + index * (barWidth + barSpacing) + barSpacing / 2;
				const y = height - padding - barHeight;

				return (
					<rect
						key={index}
						x={x}
						y={y}
						width={barWidth}
						height={barHeight}
						fill={color}
						className="bar"
						onMouseEnter={(e) => {
							const rect = e.currentTarget.getBoundingClientRect();
							onHover(point, { x: rect.left + rect.width / 2, y: rect.top });
						}}
						onMouseLeave={() => onHover(null, { x: 0, y: 0 })}
					/>
				);
			})}

			{/* Y-axis labels */}
			{[0, 1, 2, 3, 4].map((i) => {
				const value = maxValue - (i / 4) * maxValue;
				const y = padding + (i / 4) * chartHeight;
				return (
					<text
						key={`y-label-${i}`}
						x={padding - 10}
						y={y + 4}
						textAnchor="end"
						fontSize="12"
						fill="#6b7280"
						className="axis-label">
						{formatValue(value)}
					</text>
				);
			})}

			{/* X-axis labels */}
			{data
				.filter((_, index) => index % Math.ceil(data.length / 5) === 0)
				.map((point, index) => {
					const x =
						padding +
						index * Math.ceil(data.length / 5) * (barWidth + barSpacing) +
						barWidth / 2;
					return (
						<text
							key={`x-label-${index}`}
							x={x}
							y={height - padding + 20}
							textAnchor="middle"
							fontSize="12"
							fill="#6b7280"
							className="axis-label">
							{formatDate(point.date)}
						</text>
					);
				})}
		</svg>
	);
};

// ================== PIE CHART COMPONENT ==================

const PieChart: React.FC<{
	data: AnalyticsDataPoint[];
	width: number;
	height: number;
	colors: string[];
	onHover: (
		data: AnalyticsDataPoint | null,
		position: { x: number; y: number }
	) => void;
}> = ({ data, width, height, colors, onHover }) => {
	const centerX = width / 2;
	const centerY = height / 2;
	const radius = Math.min(width, height) / 2 - 20;

	const total = data.reduce((sum, point) => sum + point.value, 0);
	let currentAngle = -90; // Start from top

	const slices = data.map((point, index) => {
		const sliceAngle = (point.value / total) * 360;
		const startAngle = currentAngle;
		const endAngle = currentAngle + sliceAngle;

		const startAngleRad = (startAngle * Math.PI) / 180;
		const endAngleRad = (endAngle * Math.PI) / 180;

		const x1 = centerX + radius * Math.cos(startAngleRad);
		const y1 = centerY + radius * Math.sin(startAngleRad);
		const x2 = centerX + radius * Math.cos(endAngleRad);
		const y2 = centerY + radius * Math.sin(endAngleRad);

		const largeArcFlag = sliceAngle > 180 ? 1 : 0;

		const pathString = [
			`M ${centerX} ${centerY}`,
			`L ${x1} ${y1}`,
			`A ${radius} ${radius} 0 ${largeArcFlag} 1 ${x2} ${y2}`,
			"Z",
		].join(" ");

		currentAngle += sliceAngle;

		return {
			path: pathString,
			color: colors[index % colors.length],
			data: point,
			percentage: ((point.value / total) * 100).toFixed(1),
		};
	});

	return (
		<svg width={width} height={height} className="pie-chart">
			{slices.map((slice, index) => (
				<path
					key={index}
					d={slice.path}
					fill={slice.color}
					className="pie-slice"
					onMouseEnter={(e) => {
						const rect = e.currentTarget.getBoundingClientRect();
						onHover(slice.data, { x: rect.left + rect.width / 2, y: rect.top });
					}}
					onMouseLeave={() => onHover(null, { x: 0, y: 0 })}
				/>
			))}
		</svg>
	);
};

// ================== MAIN CHART COMPONENT ==================

export const AnalyticsChart: React.FC<AnalyticsChartProps> = ({
	data,
	type,
	title,
	height = 300,
	width = 500, // Default width, but will be overridden by container
	color = "#3b82f6",
	backgroundColor = "#ffffff",
	showGrid = true,
	showLegend = false,
	showLabels = true,
	animate = true,
	className = "",
}) => {
	// Create a reference to measure the container width
	const chartContainerRef = React.useRef<HTMLDivElement>(null);
	const [containerWidth, setContainerWidth] = React.useState(width);

	// Update width based on container size
	React.useEffect(() => {
		const updateWidth = () => {
			if (chartContainerRef.current) {
				setContainerWidth(chartContainerRef.current.clientWidth);
			}
		};

		// Set initial width
		updateWidth();

		// Update on resize
		window.addEventListener("resize", updateWidth);
		return () => window.removeEventListener("resize", updateWidth);
	}, []);
	const [tooltip, setTooltip] = React.useState<{
		data: AnalyticsDataPoint | null;
		position: { x: number; y: number };
		visible: boolean;
	}>({
		data: null,
		position: { x: 0, y: 0 },
		visible: false,
	});

	const handleHover = (
		data: AnalyticsDataPoint | null,
		position: { x: number; y: number }
	) => {
		setTooltip({
			data,
			position,
			visible: data !== null,
		});
	};

	const chartColors = [
		"#3b82f6",
		"#ef4444",
		"#10b981",
		"#f59e0b",
		"#8b5cf6",
		"#ec4899",
		"#14b8a6",
		"#f97316",
		"#84cc16",
		"#6366f1",
	];

	if (!data || data.length === 0) {
		return (
			<div className={`analytics-chart empty ${className}`}>
				<div className="empty-state">
					<div className="empty-icon">📊</div>
					<div className="empty-text">No data available</div>
				</div>
			</div>
		);
	}

	return (
		<div className={`analytics-chart ${className}`} ref={chartContainerRef}>
			{showLabels && (
				<div className="chart-header">
					<h3 className="chart-title">{title}</h3>
				</div>
			)}

			<div className="chart-container">
				{type === "LINE" || type === "AREA" ? (
					<LineChart
						data={data}
						width={containerWidth}
						height={height - (showLabels ? 40 : 0)}
						color={color}
						showGrid={showGrid}
						onHover={handleHover}
					/>
				) : type === "BAR" ? (
					<BarChart
						data={data}
						width={containerWidth}
						height={height - (showLabels ? 40 : 0)}
						color={color}
						showGrid={showGrid}
						onHover={handleHover}
					/>
				) : type === "PIE" || type === "DOUGHNUT" ? (
					<PieChart
						data={data}
						width={containerWidth}
						height={height - (showLabels ? 40 : 0)}
						colors={chartColors}
						onHover={handleHover}
					/>
				) : (
					<div className="unsupported-chart">
						<div className="unsupported-text">
							Chart type "{type}" not supported
						</div>
					</div>
				)}
			</div>

			{showLegend && type === "PIE" && (
				<div className="chart-legend">
					{data.map((point, index) => (
						<div key={index} className="legend-item">
							<div
								className="legend-color"
								data-color={chartColors[index % chartColors.length]}
							/>
							<span className="legend-label">
								{point.label || formatDate(point.date)}
							</span>
							<span className="legend-value">{formatValue(point.value)}</span>
						</div>
					))}
				</div>
			)}

			<ChartTooltip
				data={tooltip.data!}
				position={tooltip.position}
				visible={tooltip.visible}
			/>
		</div>
	);
};

export default AnalyticsChart;
