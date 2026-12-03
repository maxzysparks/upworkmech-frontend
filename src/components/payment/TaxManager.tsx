import React, { useState, useEffect } from "react";
import { TaxInfo, TaxDocument } from "../../types/payment";
import Button from "../ui/Button";
import Input from "../ui/Input";
import { Modal } from "../ui/Modal";
import "./TaxManager.css";

interface TaxManagerProps {
	className?: string;
}

interface TaxCalculation {
	grossAmount: number;
	vatAmount: number;
	withholdingTax: number;
	netAmount: number;
	taxBreakdown: TaxBreakdownItem[];
}

interface TaxBreakdownItem {
	type: "VAT" | "WHT" | "INCOME_TAX";
	rate: number;
	amount: number;
	description: string;
}

interface TaxReportData {
	period: string;
	totalIncome: number;
	totalVAT: number;
	totalWHT: number;
	totalTaxable: number;
	reportUrl?: string;
}

export const TaxManager: React.FC<TaxManagerProps> = ({ className = "" }) => {
	const [activeTab, setActiveTab] = useState<
		"calculator" | "reports" | "documents" | "settings"
	>("calculator");
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);

	// Tax Calculator State
	const [calculatorAmount, setCalculatorAmount] = useState("");
	const [calculatorType, setCalculatorType] = useState<"freelancer" | "client">(
		"freelancer"
	);
	const [taxCalculation, setTaxCalculation] = useState<TaxCalculation | null>(
		null
	);

	// Tax Info State
	const [taxInfo, setTaxInfo] = useState<TaxInfo>({
		id: "1",
		userId: "current-user",
		tinNumber: "",
		vatNumber: "",
		vatRate: 0.075, // 7.5% VAT for Nigeria
		withholdingTaxRate: 0.05, // 5% WHT
		isVatRegistered: false,
		isTaxExempt: false,
		taxCertificates: [],
		createdAt: new Date().toISOString(),
		updatedAt: new Date().toISOString(),
	});

	// Tax Reports State
	const [taxReports, setTaxReports] = useState<TaxReportData[]>([]);
	const [selectedPeriod, setSelectedPeriod] = useState("");

	// Modal States
	const [showUploadModal, setShowUploadModal] = useState(false);
	const [uploadData, setUploadData] = useState({
		type: "TIN_CERTIFICATE" as const,
		description: "",
		file: null as File | null,
	});

	useEffect(() => {
		loadTaxInfo();
		loadTaxReports();
	}, []);

	const loadTaxInfo = async () => {
		setLoading(true);
		try {
			// Mock data - in real app, fetch from API
			const mockTaxInfo: TaxInfo = {
				id: "1",
				userId: "current-user",
				tinNumber: "12345678-0001",
				vatNumber: "VAT-NG-001",
				vatRate: 0.075,
				withholdingTaxRate: 0.05,
				isVatRegistered: true,
				isTaxExempt: false,
				createdAt: new Date().toISOString(),
				updatedAt: new Date().toISOString(),
				taxCertificates: [
					{
						id: "1",
						type: "TIN_CERTIFICATE",
						documentUrl: "/mock-documents/tin-cert.pdf",
						fileName: "tin-certificate.pdf",
						uploadedAt: new Date().toISOString(),
						expiresAt: new Date(
							Date.now() + 365 * 24 * 60 * 60 * 1000
						).toISOString(),
						verifiedAt: new Date().toISOString(),
					},
					{
						id: "2",
						type: "VAT_CERTIFICATE",
						documentUrl: "/mock-documents/vat-cert.pdf",
						fileName: "vat-certificate.pdf",
						uploadedAt: new Date().toISOString(),
						expiresAt: new Date(
							Date.now() + 365 * 24 * 60 * 60 * 1000
						).toISOString(),
						verifiedAt: new Date().toISOString(),
					},
				],
			};
			setTaxInfo(mockTaxInfo);
		} catch (error) {
			console.error("Error loading tax info:", error);
			setError("Failed to load tax information");
		} finally {
			setLoading(false);
		}
	};

	const loadTaxReports = async () => {
		try {
			// Mock data - in real app, fetch from API
			const mockReports: TaxReportData[] = [
				{
					period: "2024-Q1",
					totalIncome: 500000,
					totalVAT: 37500,
					totalWHT: 25000,
					totalTaxable: 475000,
					reportUrl: "/mock-reports/2024-q1.pdf",
				},
				{
					period: "2024-Q2",
					totalIncome: 750000,
					totalVAT: 56250,
					totalWHT: 37500,
					totalTaxable: 712500,
					reportUrl: "/mock-reports/2024-q2.pdf",
				},
			];
			setTaxReports(mockReports);
		} catch (error) {
			console.error("Error loading tax reports:", error);
		}
	};

	const calculateTax = () => {
		const amount = parseFloat(calculatorAmount);
		if (isNaN(amount) || amount <= 0) {
			setError("Please enter a valid amount");
			return;
		}

		const vatRate = taxInfo.vatRate;
		const whtRate = taxInfo.withholdingTaxRate;

		let calculation: TaxCalculation;

		if (calculatorType === "freelancer") {
			// For freelancers: amount is gross, subtract WHT
			const withholdingTax = amount * whtRate;
			const vatAmount = 0; // Freelancers typically don't charge VAT on services
			const netAmount = amount - withholdingTax;

			calculation = {
				grossAmount: amount,
				vatAmount,
				withholdingTax,
				netAmount,
				taxBreakdown: [
					{
						type: "WHT",
						rate: whtRate * 100,
						amount: withholdingTax,
						description: "Withholding Tax (5%)",
					},
				],
			};
		} else {
			// For clients: amount is net, add VAT
			const vatAmount = amount * vatRate;
			const grossAmount = amount + vatAmount;
			const withholdingTax = 0;

			calculation = {
				grossAmount,
				vatAmount,
				withholdingTax,
				netAmount: amount,
				taxBreakdown: [
					{
						type: "VAT",
						rate: vatRate * 100,
						amount: vatAmount,
						description: "Value Added Tax (7.5%)",
					},
				],
			};
		}

		setTaxCalculation(calculation);
		setError(null);
	};

	const generateTaxReport = async (period: string) => {
		setLoading(true);
		try {
			// Mock report generation
			console.log(`Generating tax report for period: ${period}`);
			// In real app, this would call an API to generate a PDF report
			alert(`Tax report for ${period} would be generated and downloaded.`);
		} catch (error) {
			console.error("Error generating tax report:", error);
			setError("Failed to generate tax report");
		} finally {
			setLoading(false);
		}
	};

	const uploadTaxDocument = async () => {
		if (!uploadData.file) {
			setError("Please select a file to upload");
			return;
		}

		setLoading(true);
		try {
			// Mock upload - in real app, upload to server
			const newDocument: TaxDocument = {
				id: Date.now().toString(),
				type: uploadData.type,
				documentUrl: URL.createObjectURL(uploadData.file),
				fileName: uploadData.file.name,
				uploadedAt: new Date().toISOString(),
				expiresAt: new Date(
					Date.now() + 365 * 24 * 60 * 60 * 1000
				).toISOString(),
			};

			setTaxInfo((prev) => ({
				...prev,
				taxCertificates: [...prev.taxCertificates, newDocument],
			}));

			setShowUploadModal(false);
			setUploadData({
				type: "TIN_CERTIFICATE",
				description: "",
				file: null,
			});
		} catch (error) {
			console.error("Error uploading document:", error);
			setError("Failed to upload document");
		} finally {
			setLoading(false);
		}
	};

	const updateTaxSettings = async () => {
		setLoading(true);
		try {
			// Mock update - in real app, save to server
			console.log("Updating tax settings:", taxInfo);
			alert("Tax settings updated successfully");
		} catch (error) {
			console.error("Error updating tax settings:", error);
			setError("Failed to update tax settings");
		} finally {
			setLoading(false);
		}
	};

	const formatCurrency = (amount: number) => {
		return new Intl.NumberFormat("en-NG", {
			style: "currency",
			currency: "NGN",
		}).format(amount);
	};

	const renderTabContent = () => {
		switch (activeTab) {
			case "calculator":
				return (
					<div className="tax-calculator">
						<h3>Tax Calculator</h3>
						<div className="calculator-form">
							<div className="form-group">
								<label htmlFor="calculatorType">Calculation Type</label>
								<select
									id="calculatorType"
									value={calculatorType}
									onChange={(e) =>
										setCalculatorType(e.target.value as "freelancer" | "client")
									}
									className="form-select">
									<option value="freelancer">
										Freelancer (Calculate Net Amount)
									</option>
									<option value="client">
										Client (Calculate Total with VAT)
									</option>
								</select>
							</div>

							<div className="form-group">
								<label>Amount (₦)</label>
								<Input
									type="number"
									value={calculatorAmount}
									onChange={(e) => setCalculatorAmount(e.target.value)}
									placeholder="Enter amount"
								/>
							</div>

							<Button onClick={calculateTax} className="calculate-btn">
								Calculate Tax
							</Button>
						</div>

						{taxCalculation && (
							<div className="tax-calculation-result">
								<h4>Tax Calculation Result</h4>
								<div className="calculation-summary">
									<div className="calculation-item">
										<span>Gross Amount:</span>
										<span>{formatCurrency(taxCalculation.grossAmount)}</span>
									</div>
									{taxCalculation.vatAmount > 0 && (
										<div className="calculation-item">
											<span>VAT (7.5%):</span>
											<span>{formatCurrency(taxCalculation.vatAmount)}</span>
										</div>
									)}
									{taxCalculation.withholdingTax > 0 && (
										<div className="calculation-item">
											<span>Withholding Tax (5%):</span>
											<span>
												-{formatCurrency(taxCalculation.withholdingTax)}
											</span>
										</div>
									)}
									<div className="calculation-item total">
										<span>Net Amount:</span>
										<span>{formatCurrency(taxCalculation.netAmount)}</span>
									</div>
								</div>
							</div>
						)}
					</div>
				);

			case "reports":
				return (
					<div className="tax-reports">
						<h3>Tax Reports</h3>
						<div className="reports-actions">
							<div className="form-group">
								<label htmlFor="selectedPeriod">
									Generate Report for Period
								</label>
								<select
									id="selectedPeriod"
									value={selectedPeriod}
									onChange={(e) => setSelectedPeriod(e.target.value)}
									className="form-select">
									<option value="">Select Period</option>
									<option value="2024-Q1">Q1 2024</option>
									<option value="2024-Q2">Q2 2024</option>
									<option value="2024-Q3">Q3 2024</option>
									<option value="2024-Q4">Q4 2024</option>
								</select>
							</div>
							<Button
								onClick={() =>
									selectedPeriod && generateTaxReport(selectedPeriod)
								}
								disabled={!selectedPeriod || loading}
								className="generate-report-btn">
								{loading ? "Generating..." : "Generate Report"}
							</Button>
						</div>

						<div className="reports-list">
							<h4>Previous Reports</h4>
							{taxReports.map((report) => (
								<div key={report.period} className="report-item">
									<div className="report-info">
										<h5>{report.period}</h5>
										<div className="report-stats">
											<span>Income: {formatCurrency(report.totalIncome)}</span>
											<span>VAT: {formatCurrency(report.totalVAT)}</span>
											<span>WHT: {formatCurrency(report.totalWHT)}</span>
										</div>
									</div>
									<div className="report-actions">
										{report.reportUrl && (
											<Button
												variant="outline"
												size="sm"
												onClick={() => window.open(report.reportUrl, "_blank")}>
												Download
											</Button>
										)}
									</div>
								</div>
							))}
						</div>
					</div>
				);

			case "documents":
				return (
					<div className="tax-documents">
						<div className="documents-header">
							<h3>Tax Documents</h3>
							<Button onClick={() => setShowUploadModal(true)}>
								Upload Document
							</Button>
						</div>

						<div className="documents-list">
							{taxInfo.taxCertificates.map((doc) => (
								<div key={doc.id} className="document-item">
									<div className="document-info">
										<h5>{doc.fileName}</h5>
										<div className="document-meta">
											<span
												className={`document-type ${doc.type.toLowerCase()}`}>
												{doc.type.replace("_", " ")}
											</span>
											<span>
												Uploaded:{" "}
												{new Date(doc.uploadedAt).toLocaleDateString()}
											</span>
											{doc.expiresAt && (
												<span>
													Expires:{" "}
													{new Date(doc.expiresAt).toLocaleDateString()}
												</span>
											)}
											<span
												className={`verification-status ${
													doc.verifiedAt ? "verified" : "pending"
												}`}>
												{doc.verifiedAt ? "Verified" : "Pending Verification"}
											</span>
										</div>
									</div>
									<div className="document-actions">
										<Button
											variant="outline"
											size="sm"
											onClick={() => window.open(doc.documentUrl, "_blank")}>
											View
										</Button>
									</div>
								</div>
							))}
						</div>
					</div>
				);

			case "settings":
				return (
					<div className="tax-settings">
						<h3>Tax Settings</h3>
						<div className="settings-form">
							<div className="form-group">
								<label>Tax Identification Number (TIN)</label>
								<Input
									value={taxInfo.tinNumber || ""}
									onChange={(e) =>
										setTaxInfo((prev) => ({
											...prev,
											tinNumber: e.target.value,
										}))
									}
									placeholder="Enter TIN"
								/>
							</div>

							<div className="form-group">
								<label>VAT Number</label>
								<Input
									value={taxInfo.vatNumber || ""}
									onChange={(e) =>
										setTaxInfo((prev) => ({
											...prev,
											vatNumber: e.target.value,
										}))
									}
									placeholder="Enter VAT Number"
								/>
							</div>

							<div className="form-group checkbox-group">
								<label>
									<input
										type="checkbox"
										checked={taxInfo.isVatRegistered}
										onChange={(e) =>
											setTaxInfo((prev) => ({
												...prev,
												isVatRegistered: e.target.checked,
											}))
										}
									/>
									Registered for VAT
								</label>
							</div>

							<div className="form-group checkbox-group">
								<label>
									<input
										type="checkbox"
										checked={taxInfo.isTaxExempt}
										onChange={(e) =>
											setTaxInfo((prev) => ({
												...prev,
												isTaxExempt: e.target.checked,
											}))
										}
									/>
									Tax Exempt
								</label>
							</div>

							<div className="form-group">
								<label>VAT Rate (%)</label>
								<Input
									type="number"
									step="0.01"
									value={taxInfo.vatRate * 100}
									onChange={(e) =>
										setTaxInfo((prev) => ({
											...prev,
											vatRate: parseFloat(e.target.value) / 100,
										}))
									}
									placeholder="7.5"
								/>
							</div>

							<div className="form-group">
								<label>Withholding Tax Rate (%)</label>
								<Input
									type="number"
									step="0.01"
									value={taxInfo.withholdingTaxRate * 100}
									onChange={(e) =>
										setTaxInfo((prev) => ({
											...prev,
											withholdingTaxRate: parseFloat(e.target.value) / 100,
										}))
									}
									placeholder="5.0"
								/>
							</div>

							<Button onClick={updateTaxSettings} disabled={loading}>
								{loading ? "Updating..." : "Update Settings"}
							</Button>
						</div>
					</div>
				);

			default:
				return null;
		}
	};

	return (
		<div className={`tax-manager ${className}`}>
			{error && (
				<div className="error-message">
					<span>{error}</span>
					<button onClick={() => setError(null)}>×</button>
				</div>
			)}

			<div className="tax-manager-header">
				<h2>Tax Management</h2>
				<p>Manage your tax compliance and reporting for Nigerian regulations</p>
			</div>

			<div className="tax-manager-tabs">
				<button
					className={`tab-button ${activeTab === "calculator" ? "active" : ""}`}
					onClick={() => setActiveTab("calculator")}>
					Tax Calculator
				</button>
				<button
					className={`tab-button ${activeTab === "reports" ? "active" : ""}`}
					onClick={() => setActiveTab("reports")}>
					Tax Reports
				</button>
				<button
					className={`tab-button ${activeTab === "documents" ? "active" : ""}`}
					onClick={() => setActiveTab("documents")}>
					Documents
				</button>
				<button
					className={`tab-button ${activeTab === "settings" ? "active" : ""}`}
					onClick={() => setActiveTab("settings")}>
					Settings
				</button>
			</div>

			<div className="tax-manager-content">{renderTabContent()}</div>

			{/* Upload Document Modal */}
			<Modal
				isOpen={showUploadModal}
				onClose={() => setShowUploadModal(false)}
				title="Upload Tax Document">
				<div className="upload-modal-content">
					<div className="form-group">
						<label htmlFor="documentType">Document Type</label>
						<select
							id="documentType"
							value={uploadData.type}
							onChange={(e) =>
								setUploadData((prev) => ({
									...prev,
									type: e.target.value as any,
								}))
							}
							className="form-select">
							<option value="TIN_CERTIFICATE">TIN Certificate</option>
							<option value="VAT_CERTIFICATE">VAT Certificate</option>
							<option value="TAX_CLEARANCE">Tax Clearance</option>
						</select>
					</div>

					<div className="form-group">
						<label>Description</label>
						<Input
							value={uploadData.description}
							onChange={(e) =>
								setUploadData((prev) => ({
									...prev,
									description: e.target.value,
								}))
							}
							placeholder="Enter document description"
						/>
					</div>

					<div className="form-group">
						<label htmlFor="documentFile">File</label>
						<input
							id="documentFile"
							type="file"
							accept=".pdf,.jpg,.jpeg,.png"
							onChange={(e) =>
								setUploadData((prev) => ({
									...prev,
									file: e.target.files?.[0] || null,
								}))
							}
							className="file-input"
						/>
					</div>

					<div className="modal-actions">
						<Button variant="outline" onClick={() => setShowUploadModal(false)}>
							Cancel
						</Button>
						<Button onClick={uploadTaxDocument} disabled={loading}>
							{loading ? "Uploading..." : "Upload"}
						</Button>
					</div>
				</div>
			</Modal>
		</div>
	);
};

export default TaxManager;
