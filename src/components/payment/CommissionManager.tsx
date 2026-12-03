import React, { useState, useEffect } from "react";
import { CommissionConfig, CommissionCalculation } from "../../types/payment";
import Button from "../ui/Button";
import Input from "../ui/Input";
import { Modal } from "../ui/Modal";
import "./CommissionManager.css";

interface CommissionManagerProps {
	className?: string;
}

interface RevenueData {
	period: string;
	totalRevenue: number;
	totalCommissions: number;
	totalFees: number;
	transactionCount: number;
	averageCommission: number;
}

interface CommissionRule {
	id: string;
	name: string;
	category: string;
	minAmount: number;
	maxAmount: number;
	commissionRate: number;
	isActive: boolean;
	createdAt: Date;
}

export const CommissionManager: React.FC<CommissionManagerProps> = ({
	className = "",
}) => {
	const [activeTab, setActiveTab] = useState<
		"overview" | "rules" | "calculator" | "analytics"
	>("overview");
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);

	// Commission Configuration State
	const [commissionConfig, setCommissionConfig] = useState<CommissionConfig>({
		id: "default",
		name: "Standard Commission Config",
		baseCommissionRate: 0.1, // 10%
		freelancerTierRates: {
			bronze: 0.2, // 20%
			silver: 0.15, // 15%
			gold: 0.1, // 10%
			platinum: 0.05, // 5%
		},
		categoryRates: {
			"automotive-repair": 0.12,
			electrical: 0.15,
			plumbing: 0.1,
			hvac: 0.13,
			general: 0.1,
		},
		minimumCommission: 500, // ₦500 minimum
		maximumCommission: 50000, // ₦50,000 maximum
		processingFeeRate: 0.029, // 2.9%
		isActive: true,
		lastUpdated: new Date(),
	});

	// Commission Rules State
	const [commissionRules, setCommissionRules] = useState<CommissionRule[]>([]);
	const [showRuleModal, setShowRuleModal] = useState(false);
	const [editingRule, setEditingRule] = useState<CommissionRule | null>(null);

	// Calculator State
	const [calculatorAmount, setCalculatorAmount] = useState("");
	const [calculatorCategory, setCalculatorCategory] = useState("general");
	const [calculatorTier, setCalculatorTier] = useState<
		"bronze" | "silver" | "gold" | "platinum"
	>("bronze");
	const [calculationResult, setCalculationResult] =
		useState<CommissionCalculation | null>(null);

	// Analytics State
	const [revenueData, setRevenueData] = useState<RevenueData[]>([]);
	const [selectedPeriod, setSelectedPeriod] = useState("2024");

	// New Rule Form State
	const [newRule, setNewRule] = useState({
		name: "",
		category: "general",
		minAmount: "",
		maxAmount: "",
		commissionRate: "",
		isActive: true,
	});

	useEffect(() => {
		loadCommissionRules();
		loadRevenueData();
	}, []);

	const loadCommissionRules = async () => {
		setLoading(true);
		try {
			// Mock data - in real app, fetch from API
			const mockRules: CommissionRule[] = [
				{
					id: "1",
					name: "Automotive Standard",
					category: "automotive-repair",
					minAmount: 0,
					maxAmount: 50000,
					commissionRate: 0.12,
					isActive: true,
					createdAt: new Date("2024-01-15"),
				},
				{
					id: "2",
					name: "High-Value Electrical",
					category: "electrical",
					minAmount: 100000,
					maxAmount: 500000,
					commissionRate: 0.08,
					isActive: true,
					createdAt: new Date("2024-02-01"),
				},
				{
					id: "3",
					name: "Premium HVAC",
					category: "hvac",
					minAmount: 200000,
					maxAmount: 1000000,
					commissionRate: 0.06,
					isActive: true,
					createdAt: new Date("2024-02-15"),
				},
			];
			setCommissionRules(mockRules);
		} catch (error) {
			console.error("Error loading commission rules:", error);
			setError("Failed to load commission rules");
		} finally {
			setLoading(false);
		}
	};

	const loadRevenueData = async () => {
		try {
			// Mock data - in real app, fetch from API
			const mockRevenueData: RevenueData[] = [
				{
					period: "2024-Q1",
					totalRevenue: 25000000, // ₦25M
					totalCommissions: 2500000, // ₦2.5M
					totalFees: 725000, // ₦725K
					transactionCount: 1250,
					averageCommission: 2000,
				},
				{
					period: "2024-Q2",
					totalRevenue: 35000000, // ₦35M
					totalCommissions: 3200000, // ₦3.2M
					totalFees: 1015000, // ₦1.015M
					transactionCount: 1680,
					averageCommission: 1905,
				},
				{
					period: "2024-Q3",
					totalRevenue: 42000000, // ₦42M
					totalCommissions: 3800000, // ₦3.8M
					totalFees: 1218000, // ₦1.218M
					transactionCount: 1890,
					averageCommission: 2011,
				},
			];
			setRevenueData(mockRevenueData);
		} catch (error) {
			console.error("Error loading revenue data:", error);
		}
	};

	const calculateCommission = () => {
		const amount = parseFloat(calculatorAmount);
		if (isNaN(amount) || amount <= 0) {
			setError("Please enter a valid amount");
			return;
		}

		const categoryRate =
			commissionConfig.categoryRates[calculatorCategory] ||
			commissionConfig.baseCommissionRate;
		const tierRate = commissionConfig.freelancerTierRates[calculatorTier];

		// Use tier rate if it's lower (better for freelancer)
		const finalRate = Math.min(categoryRate, tierRate);

		const commissionAmount = Math.max(
			Math.min(amount * finalRate, commissionConfig.maximumCommission),
			commissionConfig.minimumCommission
		);

		const processingFee = amount * commissionConfig.processingFeeRate;
		const netAmount = amount - commissionAmount - processingFee;

		const result: CommissionCalculation = {
			originalAmount: amount,
			baseAmount: amount,
			commissionRate: finalRate,
			commissionAmount,
			processingFee,
			netAmount,
			currency: "NGN",
			tier: calculatorTier,
			breakdown: [
				{
					type: "PLATFORM_FEE",
					amount: commissionAmount,
					rate: finalRate,
					description: `Platform Commission (${(finalRate * 100).toFixed(1)}%)`,
				},
				{
					type: "PAYMENT_PROCESSING",
					amount: processingFee,
					rate: commissionConfig.processingFeeRate,
					description: `Payment Processing (${(
						commissionConfig.processingFeeRate * 100
					).toFixed(1)}%)`,
				},
			],
		};

		setCalculationResult(result);
		setError(null);
	};

	const saveCommissionRule = async () => {
		const minAmount = parseFloat(newRule.minAmount);
		const maxAmount = parseFloat(newRule.maxAmount);
		const commissionRate = parseFloat(newRule.commissionRate) / 100;

		if (
			!newRule.name ||
			isNaN(minAmount) ||
			isNaN(maxAmount) ||
			isNaN(commissionRate)
		) {
			setError("Please fill all required fields with valid values");
			return;
		}

		if (minAmount >= maxAmount) {
			setError("Maximum amount must be greater than minimum amount");
			return;
		}

		if (commissionRate <= 0 || commissionRate > 1) {
			setError("Commission rate must be between 0.1% and 100%");
			return;
		}

		setLoading(true);
		try {
			const ruleToSave: CommissionRule = {
				id: editingRule?.id || Date.now().toString(),
				name: newRule.name,
				category: newRule.category,
				minAmount,
				maxAmount,
				commissionRate,
				isActive: newRule.isActive,
				createdAt: editingRule?.createdAt || new Date(),
			};

			if (editingRule) {
				setCommissionRules((prev) =>
					prev.map((rule) => (rule.id === editingRule.id ? ruleToSave : rule))
				);
			} else {
				setCommissionRules((prev) => [...prev, ruleToSave]);
			}

			setShowRuleModal(false);
			setEditingRule(null);
			setNewRule({
				name: "",
				category: "general",
				minAmount: "",
				maxAmount: "",
				commissionRate: "",
				isActive: true,
			});
		} catch (error) {
			console.error("Error saving commission rule:", error);
			setError("Failed to save commission rule");
		} finally {
			setLoading(false);
		}
	};

	const editRule = (rule: CommissionRule) => {
		setEditingRule(rule);
		setNewRule({
			name: rule.name,
			category: rule.category,
			minAmount: rule.minAmount.toString(),
			maxAmount: rule.maxAmount.toString(),
			commissionRate: (rule.commissionRate * 100).toString(),
			isActive: rule.isActive,
		});
		setShowRuleModal(true);
	};

	const deleteRule = async (ruleId: string) => {
		if (
			!window.confirm("Are you sure you want to delete this commission rule?")
		) {
			return;
		}

		setCommissionRules((prev) => prev.filter((rule) => rule.id !== ruleId));
	};

	const updateCommissionConfig = async () => {
		setLoading(true);
		try {
			// Mock update - in real app, save to server
			console.log("Updating commission config:", commissionConfig);
			alert("Commission configuration updated successfully");
		} catch (error) {
			console.error("Error updating commission config:", error);
			setError("Failed to update commission configuration");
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

	const formatPercentage = (rate: number) => {
		return `${(rate * 100).toFixed(1)}%`;
	};

	const renderTabContent = () => {
		switch (activeTab) {
			case "overview":
				return (
					<div className="commission-overview">
						<div className="overview-stats">
							<div className="stat-card">
								<h4>Active Commission Rate</h4>
								<p className="stat-value">
									{formatPercentage(commissionConfig.baseCommissionRate)}
								</p>
								<span className="stat-label">Base Rate</span>
							</div>
							<div className="stat-card">
								<h4>Total Rules</h4>
								<p className="stat-value">{commissionRules.length}</p>
								<span className="stat-label">Active Rules</span>
							</div>
							<div className="stat-card">
								<h4>Min Commission</h4>
								<p className="stat-value">
									{formatCurrency(commissionConfig.minimumCommission)}
								</p>
								<span className="stat-label">Per Transaction</span>
							</div>
							<div className="stat-card">
								<h4>Max Commission</h4>
								<p className="stat-value">
									{formatCurrency(commissionConfig.maximumCommission)}
								</p>
								<span className="stat-label">Per Transaction</span>
							</div>
						</div>

						<div className="commission-config">
							<h3>Commission Configuration</h3>
							<div className="config-grid">
								<div className="config-section">
									<h4>Base Rates</h4>
									<div className="form-group">
										<label>Base Commission Rate (%)</label>
										<Input
											type="number"
											step="0.1"
											value={commissionConfig.baseCommissionRate * 100}
											onChange={(e) =>
												setCommissionConfig((prev) => ({
													...prev,
													baseCommissionRate: parseFloat(e.target.value) / 100,
												}))
											}
										/>
									</div>
									<div className="form-group">
										<label>Processing Fee Rate (%)</label>
										<Input
											type="number"
											step="0.1"
											value={commissionConfig.processingFeeRate * 100}
											onChange={(e) =>
												setCommissionConfig((prev) => ({
													...prev,
													processingFeeRate: parseFloat(e.target.value) / 100,
												}))
											}
										/>
									</div>
								</div>

								<div className="config-section">
									<h4>Commission Limits</h4>
									<div className="form-group">
										<label>Minimum Commission (₦)</label>
										<Input
											type="number"
											value={commissionConfig.minimumCommission}
											onChange={(e) =>
												setCommissionConfig((prev) => ({
													...prev,
													minimumCommission: parseFloat(e.target.value),
												}))
											}
										/>
									</div>
									<div className="form-group">
										<label>Maximum Commission (₦)</label>
										<Input
											type="number"
											value={commissionConfig.maximumCommission}
											onChange={(e) =>
												setCommissionConfig((prev) => ({
													...prev,
													maximumCommission: parseFloat(e.target.value),
												}))
											}
										/>
									</div>
								</div>

								<div className="config-section">
									<h4>Tier Rates</h4>
									{Object.entries(commissionConfig.freelancerTierRates).map(
										([tier, rate]) => (
											<div key={tier} className="form-group">
												<label>
													{tier.charAt(0).toUpperCase() + tier.slice(1)} Tier
													(%)
												</label>
												<Input
													type="number"
													step="0.1"
													value={rate * 100}
													onChange={(e) =>
														setCommissionConfig((prev) => ({
															...prev,
															freelancerTierRates: {
																...prev.freelancerTierRates,
																[tier]: parseFloat(e.target.value) / 100,
															},
														}))
													}
												/>
											</div>
										)
									)}
								</div>
							</div>

							<Button
								onClick={updateCommissionConfig}
								disabled={loading}
								className="update-config-btn">
								{loading ? "Updating..." : "Update Configuration"}
							</Button>
						</div>
					</div>
				);

			case "rules":
				return (
					<div className="commission-rules">
						<div className="rules-header">
							<h3>Commission Rules</h3>
							<Button onClick={() => setShowRuleModal(true)}>
								Add New Rule
							</Button>
						</div>

						<div className="rules-list">
							{commissionRules.map((rule) => (
								<div key={rule.id} className="rule-item">
									<div className="rule-info">
										<h5>{rule.name}</h5>
										<div className="rule-details">
											<span className="rule-category">{rule.category}</span>
											<span>
												Range: {formatCurrency(rule.minAmount)} -{" "}
												{formatCurrency(rule.maxAmount)}
											</span>
											<span>Rate: {formatPercentage(rule.commissionRate)}</span>
											<span
												className={`rule-status ${
													rule.isActive ? "active" : "inactive"
												}`}>
												{rule.isActive ? "Active" : "Inactive"}
											</span>
										</div>
									</div>
									<div className="rule-actions">
										<Button
											variant="outline"
											size="sm"
											onClick={() => editRule(rule)}>
											Edit
										</Button>
										<Button
											variant="outline"
											size="sm"
											onClick={() => deleteRule(rule.id)}>
											Delete
										</Button>
									</div>
								</div>
							))}
						</div>
					</div>
				);

			case "calculator":
				return (
					<div className="commission-calculator">
						<h3>Commission Calculator</h3>
						<div className="calculator-form">
							<div className="calculator-inputs">
								<div className="form-group">
									<label>Job Amount (₦)</label>
									<Input
										type="number"
										value={calculatorAmount}
										onChange={(e) => setCalculatorAmount(e.target.value)}
										placeholder="Enter job amount"
									/>
								</div>

								<div className="form-group">
									<label htmlFor="jobCategory">Job Category</label>
									<select
										id="jobCategory"
										value={calculatorCategory}
										onChange={(e) => setCalculatorCategory(e.target.value)}
										className="form-select">
										<option value="general">General</option>
										<option value="automotive-repair">Automotive Repair</option>
										<option value="electrical">Electrical</option>
										<option value="plumbing">Plumbing</option>
										<option value="hvac">HVAC</option>
									</select>
								</div>

								<div className="form-group">
									<label htmlFor="freelancerTier">Freelancer Tier</label>
									<select
										id="freelancerTier"
										value={calculatorTier}
										onChange={(e) => setCalculatorTier(e.target.value as any)}
										className="form-select">
										<option value="bronze">Bronze (New)</option>
										<option value="silver">Silver</option>
										<option value="gold">Gold</option>
										<option value="platinum">Platinum</option>
									</select>
								</div>

								<Button onClick={calculateCommission} className="calculate-btn">
									Calculate Commission
								</Button>
							</div>

							{calculationResult && (
								<div className="calculation-result">
									<h4>Commission Breakdown</h4>
									<div className="result-summary">
										<div className="result-item">
											<span>Original Amount:</span>
											<span>
												{formatCurrency(calculationResult.originalAmount)}
											</span>
										</div>
										{calculationResult.breakdown.map((item, index) => (
											<div key={index} className="result-item">
												<span>{item.description}:</span>
												<span>-{formatCurrency(item.amount)}</span>
											</div>
										))}
										<div className="result-item total">
											<span>Net Amount (Freelancer receives):</span>
											<span>{formatCurrency(calculationResult.netAmount)}</span>
										</div>
									</div>
								</div>
							)}
						</div>
					</div>
				);

			case "analytics":
				return (
					<div className="commission-analytics">
						<h3>Revenue & Commission Analytics</h3>

						<div className="analytics-controls">
							<div className="form-group">
								<label htmlFor="analyticsPeriod">Period</label>
								<select
									id="analyticsPeriod"
									value={selectedPeriod}
									onChange={(e) => setSelectedPeriod(e.target.value)}
									className="form-select">
									<option value="2024">2024</option>
									<option value="2023">2023</option>
									<option value="2022">2022</option>
								</select>
							</div>
						</div>

						<div className="analytics-grid">
							{revenueData.map((data) => (
								<div key={data.period} className="analytics-card">
									<h5>{data.period}</h5>
									<div className="analytics-stats">
										<div className="analytics-stat">
											<span className="stat-label">Total Revenue</span>
											<span className="stat-value">
												{formatCurrency(data.totalRevenue)}
											</span>
										</div>
										<div className="analytics-stat">
											<span className="stat-label">Commissions</span>
											<span className="stat-value">
												{formatCurrency(data.totalCommissions)}
											</span>
										</div>
										<div className="analytics-stat">
											<span className="stat-label">Processing Fees</span>
											<span className="stat-value">
												{formatCurrency(data.totalFees)}
											</span>
										</div>
										<div className="analytics-stat">
											<span className="stat-label">Transactions</span>
											<span className="stat-value">
												{data.transactionCount.toLocaleString()}
											</span>
										</div>
										<div className="analytics-stat">
											<span className="stat-label">Avg Commission</span>
											<span className="stat-value">
												{formatCurrency(data.averageCommission)}
											</span>
										</div>
									</div>
								</div>
							))}
						</div>
					</div>
				);

			default:
				return null;
		}
	};

	return (
		<div className={`commission-manager ${className}`}>
			{error && (
				<div className="error-message">
					<span>{error}</span>
					<button onClick={() => setError(null)}>×</button>
				</div>
			)}

			<div className="commission-manager-header">
				<h2>Commission & Fee Management</h2>
				<p>Manage platform commissions, fees, and revenue analytics</p>
			</div>

			<div className="commission-manager-tabs">
				<button
					className={`tab-button ${activeTab === "overview" ? "active" : ""}`}
					onClick={() => setActiveTab("overview")}>
					Overview
				</button>
				<button
					className={`tab-button ${activeTab === "rules" ? "active" : ""}`}
					onClick={() => setActiveTab("rules")}>
					Rules
				</button>
				<button
					className={`tab-button ${activeTab === "calculator" ? "active" : ""}`}
					onClick={() => setActiveTab("calculator")}>
					Calculator
				</button>
				<button
					className={`tab-button ${activeTab === "analytics" ? "active" : ""}`}
					onClick={() => setActiveTab("analytics")}>
					Analytics
				</button>
			</div>

			<div className="commission-manager-content">{renderTabContent()}</div>

			{/* Add/Edit Rule Modal */}
			<Modal
				isOpen={showRuleModal}
				onClose={() => {
					setShowRuleModal(false);
					setEditingRule(null);
					setNewRule({
						name: "",
						category: "general",
						minAmount: "",
						maxAmount: "",
						commissionRate: "",
						isActive: true,
					});
				}}
				title={editingRule ? "Edit Commission Rule" : "Add Commission Rule"}>
				<div className="rule-modal-content">
					<div className="form-group">
						<label>Rule Name</label>
						<Input
							value={newRule.name}
							onChange={(e) =>
								setNewRule((prev) => ({ ...prev, name: e.target.value }))
							}
							placeholder="Enter rule name"
						/>
					</div>

					<div className="form-group">
						<label htmlFor="ruleCategory">Category</label>
						<select
							id="ruleCategory"
							value={newRule.category}
							onChange={(e) =>
								setNewRule((prev) => ({ ...prev, category: e.target.value }))
							}
							className="form-select">
							<option value="general">General</option>
							<option value="automotive-repair">Automotive Repair</option>
							<option value="electrical">Electrical</option>
							<option value="plumbing">Plumbing</option>
							<option value="hvac">HVAC</option>
						</select>
					</div>

					<div className="form-row">
						<div className="form-group">
							<label>Minimum Amount (₦)</label>
							<Input
								type="number"
								value={newRule.minAmount}
								onChange={(e) =>
									setNewRule((prev) => ({ ...prev, minAmount: e.target.value }))
								}
								placeholder="0"
							/>
						</div>
						<div className="form-group">
							<label>Maximum Amount (₦)</label>
							<Input
								type="number"
								value={newRule.maxAmount}
								onChange={(e) =>
									setNewRule((prev) => ({ ...prev, maxAmount: e.target.value }))
								}
								placeholder="1000000"
							/>
						</div>
					</div>

					<div className="form-group">
						<label>Commission Rate (%)</label>
						<Input
							type="number"
							step="0.1"
							value={newRule.commissionRate}
							onChange={(e) =>
								setNewRule((prev) => ({
									...prev,
									commissionRate: e.target.value,
								}))
							}
							placeholder="10.0"
						/>
					</div>

					<div className="form-group checkbox-group">
						<label>
							<input
								type="checkbox"
								checked={newRule.isActive}
								onChange={(e) =>
									setNewRule((prev) => ({
										...prev,
										isActive: e.target.checked,
									}))
								}
							/>
							Active Rule
						</label>
					</div>

					<div className="modal-actions">
						<Button variant="outline" onClick={() => setShowRuleModal(false)}>
							Cancel
						</Button>
						<Button onClick={saveCommissionRule} disabled={loading}>
							{loading ? "Saving..." : editingRule ? "Update Rule" : "Add Rule"}
						</Button>
					</div>
				</div>
			</Modal>
		</div>
	);
};

export default CommissionManager;
