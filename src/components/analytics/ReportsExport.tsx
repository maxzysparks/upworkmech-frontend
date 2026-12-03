import React, { useState } from "react";
import { Download, FileText, Filter, Mail, Eye } from "lucide-react";
import { useAnalytics } from "../../hooks/useAnalytics";
import { AnalyticsTimePeriod } from "../../types/analytics";
import "./ReportsExport.css";

// ================== INTERFACES ==================

interface ReportConfig {
	type: "earnings" | "performance" | "market" | "comprehensive";
	format: "pdf" | "csv" | "excel";
	timePeriod: AnalyticsTimePeriod;
	includeCharts: boolean;
	includeSummary: boolean;
	includeRawData: boolean;
}

interface ReportTemplate {
	id: string;
	name: string;
	description: string;
	type: ReportConfig["type"];
	popular: boolean;
}

// ================== CONSTANTS ==================

const REPORT_TEMPLATES: ReportTemplate[] = [
	{
		id: "earnings-monthly",
		name: "Monthly Earnings Report",
		description: "Comprehensive earnings analysis with trends and breakdowns",
		type: "earnings",
		popular: true,
	},
	{
		id: "performance-quarterly",
		name: "Quarterly Performance Review",
		description: "Performance metrics and quality scores over 3 months",
		type: "performance",
		popular: true,
	},
	{
		id: "market-analysis",
		name: "Market Analysis Report",
		description: "Pricing recommendations and demand insights",
		type: "market",
		popular: false,
	},
	{
		id: "comprehensive-annual",
		name: "Annual Business Report",
		description: "Complete business overview with all metrics",
		type: "comprehensive",
		popular: true,
	},
];

const TIME_PERIOD_OPTIONS = [
	{ value: "LAST_7_DAYS" as AnalyticsTimePeriod, label: "Last 7 Days" },
	{ value: "LAST_30_DAYS" as AnalyticsTimePeriod, label: "Last 30 Days" },
	{ value: "LAST_90_DAYS" as AnalyticsTimePeriod, label: "Last 3 Months" },
	{ value: "LAST_YEAR" as AnalyticsTimePeriod, label: "Last Year" },
];

// ================== UTILITY FUNCTIONS ==================

const formatFileSize = (bytes: number): string => {
	if (bytes === 0) return "0 Bytes";
	const k = 1024;
	const sizes = ["Bytes", "KB", "MB", "GB"];
	const i = Math.floor(Math.log(bytes) / Math.log(k));
	return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
};

const getReportIcon = (type: ReportConfig["type"]) => {
	switch (type) {
		case "earnings":
			return "💰";
		case "performance":
			return "📊";
		case "market":
			return "📈";
		case "comprehensive":
			return "📋";
		default:
			return "📄";
	}
};

const getFormatIcon = (format: ReportConfig["format"]) => {
	switch (format) {
		case "pdf":
			return "📕";
		case "csv":
			return "📗";
		case "excel":
			return "📘";
		default:
			return "📄";
	}
};

const estimateFileSize = (config: ReportConfig): number => {
	let baseSize = 50000; // 50KB base

	if (config.includeCharts) baseSize += 200000; // +200KB for charts
	if (config.includeRawData) baseSize += 100000; // +100KB for raw data
	if (config.type === "comprehensive") baseSize *= 3; // 3x for comprehensive

	switch (config.format) {
		case "pdf":
			return baseSize * 1.5;
		case "excel":
			return baseSize * 1.2;
		case "csv":
			return baseSize * 0.5;
		default:
			return baseSize;
	}
};

// ================== REPORT TEMPLATE CARD ==================

const ReportTemplateCard: React.FC<{
	template: ReportTemplate;
	onSelect: (template: ReportTemplate) => void;
}> = ({ template, onSelect }) => {
	return (
		<div className="report-template-card" onClick={() => onSelect(template)}>
			<div className="template-header">
				<div className="template-icon">{getReportIcon(template.type)}</div>
				{template.popular && <div className="popular-badge">Popular</div>}
			</div>

			<div className="template-content">
				<h4 className="template-name">{template.name}</h4>
				<p className="template-description">{template.description}</p>
			</div>

			<div className="template-footer">
				<span className="template-type">{template.type}</span>
			</div>
		</div>
	);
};

// ================== REPORT CONFIGURATION ==================

const ReportConfiguration: React.FC<{
	config: ReportConfig;
	onChange: (config: ReportConfig) => void;
	onCancel: () => void;
	onGenerate: () => void;
	loading: boolean;
}> = ({ config, onChange, onCancel, onGenerate, loading }) => {
	const estimatedSize = estimateFileSize(config);

	return (
		<div className="report-configuration">
			<div className="config-header">
				<h3>Configure Your Report</h3>
				<button className="cancel-button" onClick={onCancel} disabled={loading}>
					Cancel
				</button>
			</div>

			<div className="config-form">
				{/* Report Type */}
				<div className="form-group">
					<label htmlFor="report-type">Report Type</label>
					<select
						id="report-type"
						value={config.type}
						onChange={(e) =>
							onChange({
								...config,
								type: e.target.value as ReportConfig["type"],
							})
						}
						disabled={loading}>
						<option value="earnings">Earnings Analysis</option>
						<option value="performance">Performance Metrics</option>
						<option value="market">Market Insights</option>
						<option value="comprehensive">Comprehensive Report</option>
					</select>
				</div>

				{/* Time Period */}
				<div className="form-group">
					<label htmlFor="time-period">Time Period</label>
					<select
						id="time-period"
						value={config.timePeriod}
						onChange={(e) =>
							onChange({
								...config,
								timePeriod: e.target.value as AnalyticsTimePeriod,
							})
						}
						disabled={loading}>
						{TIME_PERIOD_OPTIONS.map((option) => (
							<option key={option.value} value={option.value}>
								{option.label}
							</option>
						))}
					</select>
				</div>

				{/* Format */}
				<div className="form-group">
					<label htmlFor="format">Export Format</label>
					<select
						id="format"
						value={config.format}
						onChange={(e) =>
							onChange({
								...config,
								format: e.target.value as ReportConfig["format"],
							})
						}
						disabled={loading}>
						<option value="pdf">PDF Document</option>
						<option value="csv">CSV Spreadsheet</option>
						<option value="excel">Excel Workbook</option>
					</select>
				</div>

				{/* Options */}
				<div className="form-group">
					<label>Include in Report</label>
					<div className="checkbox-group">
						<label className="checkbox-item">
							<input
								type="checkbox"
								checked={config.includeCharts}
								onChange={(e) =>
									onChange({ ...config, includeCharts: e.target.checked })
								}
								disabled={loading}
							/>
							<span>Charts and Visualizations</span>
						</label>

						<label className="checkbox-item">
							<input
								type="checkbox"
								checked={config.includeSummary}
								onChange={(e) =>
									onChange({ ...config, includeSummary: e.target.checked })
								}
								disabled={loading}
							/>
							<span>Executive Summary</span>
						</label>

						<label className="checkbox-item">
							<input
								type="checkbox"
								checked={config.includeRawData}
								onChange={(e) =>
									onChange({ ...config, includeRawData: e.target.checked })
								}
								disabled={loading}
							/>
							<span>Raw Data Tables</span>
						</label>
					</div>
				</div>

				{/* Preview */}
				<div className="report-preview">
					<h4>Report Preview</h4>
					<div className="preview-details">
						<div className="preview-item">
							<span className="preview-label">Type:</span>
							<span className="preview-value">
								{getReportIcon(config.type)} {config.type}
							</span>
						</div>
						<div className="preview-item">
							<span className="preview-label">Format:</span>
							<span className="preview-value">
								{getFormatIcon(config.format)} {config.format.toUpperCase()}
							</span>
						</div>
						<div className="preview-item">
							<span className="preview-label">Period:</span>
							<span className="preview-value">
								{
									TIME_PERIOD_OPTIONS.find(
										(opt) => opt.value === config.timePeriod
									)?.label
								}
							</span>
						</div>
						<div className="preview-item">
							<span className="preview-label">Est. Size:</span>
							<span className="preview-value">
								{formatFileSize(estimatedSize)}
							</span>
						</div>
					</div>
				</div>

				{/* Generate Button */}
				<button
					className="generate-button"
					onClick={onGenerate}
					disabled={loading}>
					{loading ? (
						<>
							<div className="spinner-small"></div>
							Generating Report...
						</>
					) : (
						<>
							<Download size={16} />
							Generate Report
						</>
					)}
				</button>
			</div>
		</div>
	);
};

// ================== MAIN REPORTS EXPORT COMPONENT ==================

export const ReportsExport: React.FC = () => {
	const { loading } = useAnalytics();
	const [selectedTemplate, setSelectedTemplate] =
		useState<ReportTemplate | null>(null);
	const [reportConfig, setReportConfig] = useState<ReportConfig>({
		type: "earnings",
		format: "pdf",
		timePeriod: "LAST_30_DAYS",
		includeCharts: true,
		includeSummary: true,
		includeRawData: false,
	});
	const [isGenerating, setIsGenerating] = useState(false);
	const [generatedReports, setGeneratedReports] = useState<
		Array<{
			id: string;
			name: string;
			type: string;
			format: string;
			size: string;
			date: string;
			downloadUrl: string;
		}>
	>([
		{
			id: "1",
			name: "Monthly Earnings Report - December 2024",
			type: "earnings",
			format: "pdf",
			size: "2.3 MB",
			date: "2024-12-31",
			downloadUrl: "#",
		},
		{
			id: "2",
			name: "Performance Metrics Q4 2024",
			type: "performance",
			format: "excel",
			size: "1.8 MB",
			date: "2024-12-30",
			downloadUrl: "#",
		},
	]);

	const handleTemplateSelect = (template: ReportTemplate) => {
		setSelectedTemplate(template);
		setReportConfig((prev) => ({ ...prev, type: template.type }));
	};

	const handleConfigCancel = () => {
		setSelectedTemplate(null);
	};

	const handleGenerateReport = async () => {
		setIsGenerating(true);

		try {
			// Simulate report generation
			await new Promise((resolve) => setTimeout(resolve, 3000));

			// Add to generated reports
			const newReport = {
				id: Date.now().toString(),
				name: `${
					selectedTemplate?.name || "Custom Report"
				} - ${new Date().toLocaleDateString()}`,
				type: reportConfig.type,
				format: reportConfig.format,
				size: formatFileSize(estimateFileSize(reportConfig)),
				date: new Date().toISOString().split("T")[0],
				downloadUrl: "#",
			};

			setGeneratedReports((prev) => [newReport, ...prev]);
			setSelectedTemplate(null);
		} catch (error) {
			console.error("Failed to generate report:", error);
		} finally {
			setIsGenerating(false);
		}
	};

	const handleDownloadReport = (report: (typeof generatedReports)[0]) => {
		// In a real implementation, this would trigger the actual download
		console.log("Downloading report:", report.name);

		// Create a mock download
		const element = document.createElement("a");
		element.href =
			"data:text/plain;charset=utf-8," +
			encodeURIComponent(`Mock report: ${report.name}`);
		element.download = `${report.name}.${report.format}`;
		element.style.display = "none";
		document.body.appendChild(element);
		element.click();
		document.body.removeChild(element);
	};

	const handleEmailReport = (report: (typeof generatedReports)[0]) => {
		// Mock email functionality
		alert(`Email functionality would send: ${report.name}`);
	};

	if (loading.earnings || loading.performance || loading.market) {
		return (
			<div className="reports-export loading">
				<div className="loading-spinner">
					<div className="spinner"></div>
					<p>Loading analytics data...</p>
				</div>
			</div>
		);
	}

	return (
		<div className="reports-export">
			{/* Header */}
			<div className="reports-header">
				<div className="header-content">
					<h2 className="reports-title">
						<FileText className="title-icon" />
						Reports & Export
					</h2>
					<p className="reports-subtitle">
						Generate and download comprehensive analytics reports
					</p>
				</div>
			</div>

			{selectedTemplate ? (
				<ReportConfiguration
					config={reportConfig}
					onChange={setReportConfig}
					onCancel={handleConfigCancel}
					onGenerate={handleGenerateReport}
					loading={isGenerating}
				/>
			) : (
				<>
					{/* Report Templates */}
					<div className="templates-section">
						<h3 className="section-title">Quick Report Templates</h3>
						<p className="section-description">
							Choose from pre-configured report templates or create a custom
							report
						</p>

						<div className="templates-grid">
							{REPORT_TEMPLATES.map((template) => (
								<ReportTemplateCard
									key={template.id}
									template={template}
									onSelect={handleTemplateSelect}
								/>
							))}
						</div>
					</div>

					{/* Custom Report */}
					<div className="custom-section">
						<h3 className="section-title">Create Custom Report</h3>
						<button
							className="custom-report-button"
							onClick={() =>
								setSelectedTemplate({
									id: "custom",
									name: "Custom Report",
									description: "Build your own report",
									type: "comprehensive",
									popular: false,
								})
							}>
							<Filter size={20} />
							Configure Custom Report
						</button>
					</div>

					{/* Generated Reports */}
					<div className="generated-section">
						<h3 className="section-title">Generated Reports</h3>
						<p className="section-description">
							Download or share your previously generated reports
						</p>

						{generatedReports.length === 0 ? (
							<div className="no-reports">
								<div className="no-reports-icon">📄</div>
								<p>No reports generated yet. Create your first report above!</p>
							</div>
						) : (
							<div className="reports-table">
								<div className="table-header">
									<div className="header-cell">Report Name</div>
									<div className="header-cell">Type</div>
									<div className="header-cell">Format</div>
									<div className="header-cell">Size</div>
									<div className="header-cell">Date</div>
									<div className="header-cell">Actions</div>
								</div>

								{generatedReports.map((report) => (
									<div key={report.id} className="table-row">
										<div className="table-cell">
											<div className="report-name">
												{getReportIcon(report.type as ReportConfig["type"])}
												{report.name}
											</div>
										</div>
										<div className="table-cell">
											<span className="report-type">{report.type}</span>
										</div>
										<div className="table-cell">
											<span className="report-format">
												{getFormatIcon(report.format as ReportConfig["format"])}
												{report.format.toUpperCase()}
											</span>
										</div>
										<div className="table-cell">{report.size}</div>
										<div className="table-cell">
											{new Date(report.date).toLocaleDateString()}
										</div>
										<div className="table-cell">
											<div className="action-buttons">
												<button
													className="action-button download"
													onClick={() => handleDownloadReport(report)}
													title="Download Report">
													<Download size={16} />
												</button>
												<button
													className="action-button email"
													onClick={() => handleEmailReport(report)}
													title="Email Report">
													<Mail size={16} />
												</button>
												<button
													className="action-button preview"
													onClick={() =>
														window.open(report.downloadUrl, "_blank")
													}
													title="Preview Report">
													<Eye size={16} />
												</button>
											</div>
										</div>
									</div>
								))}
							</div>
						)}
					</div>
				</>
			)}
		</div>
	);
};

export default ReportsExport;
