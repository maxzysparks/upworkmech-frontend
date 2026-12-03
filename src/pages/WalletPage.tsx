import React, { useState, useEffect } from "react";
import { useWallet } from "../hooks/useWallet";
import { WalletTransaction, WithdrawalRequest } from "../types/payment";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";
import { Modal } from "../components/ui/Modal";
import "./WalletPage.css";

const WalletPage: React.FC = () => {
	const [showWithdrawModal, setShowWithdrawModal] = useState(false);
	const [activeTab, setActiveTab] = useState<
		"overview" | "transactions" | "withdrawals"
	>("overview");
	const [withdrawalData, setWithdrawalData] = useState({
		amount: "",
		bankCode: "",
		accountNumber: "",
		accountName: "",
		description: "",
		pin: "",
	});
	const [withdrawalErrors, setWithdrawalErrors] = useState<
		Record<string, string>
	>({});

	const {
		loading,
		error,
		wallet,
		transactions,
		withdrawals,
		availableBalance,
		pendingBalance,
		totalEarnings,
		loadWallet,
		loadTransactions,
		requestWithdrawal,
		loadWithdrawalHistory,
		clearError,
	} = useWallet();

	useEffect(() => {
		loadWallet();
		loadTransactions();
		loadWithdrawalHistory();
	}, [loadWallet, loadTransactions, loadWithdrawalHistory]);

	// Nigerian bank codes for the dropdown
	const nigerianBanks = [
		{ code: "011", name: "First Bank of Nigeria" },
		{ code: "058", name: "Guaranty Trust Bank" },
		{ code: "033", name: "United Bank for Africa" },
		{ code: "044", name: "Access Bank" },
		{ code: "221", name: "Stanbic IBTC Bank" },
		{ code: "070", name: "Fidelity Bank" },
		{ code: "035", name: "Wema Bank" },
		{ code: "232", name: "Sterling Bank" },
		{ code: "032", name: "Union Bank" },
		{ code: "215", name: "Unity Bank" },
		{ code: "057", name: "Zenith Bank" },
		{ code: "076", name: "Polaris Bank" },
	];

	const validateWithdrawal = () => {
		const errors: Record<string, string> = {};
		const amount = parseFloat(withdrawalData.amount);

		if (!withdrawalData.amount) {
			errors.amount = "Amount is required";
		} else if (isNaN(amount) || amount <= 0) {
			errors.amount = "Please enter a valid amount";
		} else if (amount < 1000) {
			errors.amount = "Minimum withdrawal amount is ₦1,000";
		} else if (amount > availableBalance) {
			errors.amount = "Amount exceeds available balance";
		}

		if (!withdrawalData.bankCode) {
			errors.bankCode = "Please select a bank";
		}

		if (!withdrawalData.accountNumber) {
			errors.accountNumber = "Account number is required";
		} else if (withdrawalData.accountNumber.length < 10) {
			errors.accountNumber = "Account number must be at least 10 digits";
		}

		if (!withdrawalData.accountName) {
			errors.accountName = "Account name is required";
		}

		if (!withdrawalData.pin) {
			errors.pin = "Transaction PIN is required";
		} else if (withdrawalData.pin.length !== 4) {
			errors.pin = "PIN must be 4 digits";
		}

		setWithdrawalErrors(errors);
		return Object.keys(errors).length === 0;
	};

	const handleWithdrawal = async () => {
		if (!validateWithdrawal()) return;

		const amount = parseFloat(withdrawalData.amount);

		const withdrawal = await requestWithdrawal({
			amount,
			bankCode: withdrawalData.bankCode,
			accountNumber: withdrawalData.accountNumber,
			accountName: withdrawalData.accountName,
			pin: withdrawalData.pin,
			description:
				withdrawalData.description ||
				`Withdrawal to ${withdrawalData.accountName}`,
		});

		if (withdrawal) {
			setShowWithdrawModal(false);
			resetWithdrawalForm();
			// Refresh data
			loadWallet();
			loadWithdrawalHistory();
		}
	};

	const resetWithdrawalForm = () => {
		setWithdrawalData({
			amount: "",
			bankCode: "",
			accountNumber: "",
			accountName: "",
			description: "",
			pin: "",
		});
		setWithdrawalErrors({});
	};

	const handleInputChange = (field: string, value: string) => {
		setWithdrawalData((prev) => ({ ...prev, [field]: value }));
		// Clear error when user starts typing
		if (withdrawalErrors[field]) {
			setWithdrawalErrors((prev) => ({ ...prev, [field]: "" }));
		}
	};

	const formatCurrency = (amount: number) => {
		return new Intl.NumberFormat("en-NG", {
			style: "currency",
			currency: "NGN",
		}).format(amount);
	};

	const calculateProcessingFee = (amount: number) => {
		// 0.5% processing fee with minimum of ₦50
		return Math.max(amount * 0.005, 50);
	};

	if (loading && !wallet) {
		return (
			<div className="wallet-page">
				<div className="wallet-loading">
					<div className="loading-spinner"></div>
					<span>Loading wallet data...</span>
				</div>
			</div>
		);
	}

	return (
		<div className="wallet-page">
			<div className="wallet-header">
				<div className="header-content">
					<div className="page-title-section">
						<div className="page-icon">💳</div>
						<div className="page-title-content">
							<h1 className="page-title">My Wallet</h1>
							<p className="page-subtitle">
								Manage your earnings and withdrawals
							</p>
						</div>
					</div>
					<div className="header-actions">
						<Button
							onClick={() => setShowWithdrawModal(true)}
							disabled={availableBalance < 1000}
							className="withdraw-btn"
							variant="primary">
							💸 Withdraw Funds
						</Button>
					</div>
				</div>
			</div>

			{error && (
				<div className="error-message">
					<span>{error}</span>
					<button onClick={clearError} className="close-error">
						×
					</button>
				</div>
			)}

			{wallet && (
				<>
					{/* Balance Overview */}
					<div className="balance-overview">
						<div className="balance-cards">
							<div className="balance-card primary">
								<div className="card-content">
									<div className="card-icon">💰</div>
									<div className="card-info">
										<h3>Available Balance</h3>
										<div className="amount">
											{formatCurrency(availableBalance)}
										</div>
										<p>Ready for withdrawal</p>
									</div>
								</div>
							</div>

							<div className="balance-card secondary">
								<div className="card-content">
									<div className="card-icon">⏳</div>
									<div className="card-info">
										<h3>Pending Balance</h3>
										<div className="amount">
											{formatCurrency(pendingBalance)}
										</div>
										<p>In escrow or processing</p>
									</div>
								</div>
							</div>

							<div className="balance-card success">
								<div className="card-content">
									<div className="card-icon">📈</div>
									<div className="card-info">
										<h3>Total Earnings</h3>
										<div className="amount">
											{formatCurrency(totalEarnings)}
										</div>
										<p>All time earnings</p>
									</div>
								</div>
							</div>

							<div className="balance-card info">
								<div className="card-content">
									<div className="card-icon">🏦</div>
									<div className="card-info">
										<h3>Total Withdrawn</h3>
										<div className="amount">
											{formatCurrency(wallet?.totalWithdrawn || 0)}
										</div>
										<p>Successfully withdrawn</p>
									</div>
								</div>
							</div>
						</div>
					</div>

					{/* Wallet Stats */}
					<div className="wallet-stats">
						<div className="stats-card">
							<h3>📊 Account Information</h3>
							<div className="stats-grid">
								<div className="stat-item">
									<span className="stat-label">Verification Level</span>
									<span
										className={`verification-badge ${(
											wallet?.verificationLevel || "basic"
										).toLowerCase()}`}>
										{wallet?.verificationLevel || "BASIC"}
									</span>
								</div>
								<div className="stat-item">
									<span className="stat-label">Daily Withdrawal Limit</span>
									<span className="stat-value">
										{formatCurrency(wallet?.dailyWithdrawalLimit || 0)}
									</span>
								</div>
								<div className="stat-item">
									<span className="stat-label">Monthly Withdrawal Limit</span>
									<span className="stat-value">
										{formatCurrency(wallet?.monthlyWithdrawalLimit || 0)}
									</span>
								</div>
								<div className="stat-item">
									<span className="stat-label">Account Status</span>
									<span className="status-badge active">Active</span>
								</div>
							</div>
						</div>
					</div>

					{/* Navigation Tabs */}
					<div className="wallet-tabs">
						<button
							className={`tab-button ${
								activeTab === "overview" ? "active" : ""
							}`}
							onClick={() => setActiveTab("overview")}>
							<span className="tab-icon">📊</span>
							Overview
						</button>
						<button
							className={`tab-button ${
								activeTab === "transactions" ? "active" : ""
							}`}
							onClick={() => setActiveTab("transactions")}>
							<span className="tab-icon">💳</span>
							Transactions
						</button>
						<button
							className={`tab-button ${
								activeTab === "withdrawals" ? "active" : ""
							}`}
							onClick={() => setActiveTab("withdrawals")}>
							<span className="tab-icon">🏦</span>
							Withdrawals
						</button>
					</div>

					{/* Tab Content */}
					<div className="tab-content">
						{activeTab === "overview" && (
							<div className="overview-section">
								<div className="overview-grid">
									<div className="overview-card">
										<h4>💰 Quick Actions</h4>
										<div className="quick-actions">
											<Button
												onClick={() => setShowWithdrawModal(true)}
												disabled={availableBalance < 1000}
												className="action-btn primary">
												💸 Request Withdrawal
											</Button>
											<Button
												onClick={() => setActiveTab("transactions")}
												variant="outline"
												className="action-btn">
												💳 View Transactions
											</Button>
											<Button
												onClick={() => setActiveTab("withdrawals")}
												variant="outline"
												className="action-btn">
												🏦 Withdrawal History
											</Button>
										</div>
									</div>

									<div className="overview-card">
										<h4>📈 Recent Activity</h4>
										<div className="recent-transactions">
											{transactions.slice(0, 3).map((transaction) => (
												<TransactionCard
													key={transaction.id}
													transaction={transaction}
												/>
											))}
											{transactions.length === 0 && (
												<p className="no-data">No recent transactions</p>
											)}
										</div>
									</div>
								</div>
							</div>
						)}

						{activeTab === "transactions" && (
							<div className="transactions-section">
								<div className="section-header">
									<h4>💳 Transaction History</h4>
									<Button
										onClick={() => loadTransactions()}
										variant="outline"
										size="sm">
										🔄 Refresh
									</Button>
								</div>
								<div className="transactions-list">
									{transactions.map((transaction) => (
										<TransactionCard
											key={transaction.id}
											transaction={transaction}
										/>
									))}
									{transactions.length === 0 && (
										<div className="no-data">
											<span className="no-data-icon">💳</span>
											<p>No transactions found</p>
										</div>
									)}
								</div>
							</div>
						)}

						{activeTab === "withdrawals" && (
							<div className="withdrawals-section">
								<div className="section-header">
									<h4>🏦 Withdrawal History</h4>
									<Button
										onClick={() => loadWithdrawalHistory()}
										variant="outline"
										size="sm">
										🔄 Refresh
									</Button>
								</div>
								<div className="withdrawals-list">
									{withdrawals.map((withdrawal) => (
										<WithdrawalCard
											key={withdrawal.id}
											withdrawal={withdrawal}
										/>
									))}
									{withdrawals.length === 0 && (
										<div className="no-data">
											<span className="no-data-icon">🏦</span>
											<p>No withdrawal requests found</p>
										</div>
									)}
								</div>
							</div>
						)}
					</div>
				</>
			)}

			{/* Withdrawal Modal */}
			<Modal
				isOpen={showWithdrawModal}
				onClose={() => {
					setShowWithdrawModal(false);
					resetWithdrawalForm();
				}}
				title="💸 Request Withdrawal">
				<div className="withdrawal-modal">
					<div className="modal-content">
						<div className="withdrawal-info">
							<div className="info-item">
								<span>Available Balance:</span>
								<span className="balance-amount">
									{formatCurrency(availableBalance)}
								</span>
							</div>
							<div className="info-item">
								<span>Minimum Withdrawal:</span>
								<span>₦1,000</span>
							</div>
						</div>

						<div className="form-section">
							<div className="form-group">
								<label htmlFor="amount">Withdrawal Amount</label>
								<Input
									id="amount"
									type="number"
									placeholder="Enter amount"
									value={withdrawalData.amount}
									onChange={(e) => handleInputChange("amount", e.target.value)}
									error={withdrawalErrors.amount}
									min="1000"
									max={availableBalance}
								/>
							</div>

							<div className="form-group">
								<label htmlFor="bankCode">Select Bank</label>
								<select
									id="bankCode"
									value={withdrawalData.bankCode}
									onChange={(e) =>
										handleInputChange("bankCode", e.target.value)
									}
									className={`form-select ${
										withdrawalErrors.bankCode ? "error" : ""
									}`}>
									<option value="">Choose your bank</option>
									{nigerianBanks.map((bank) => (
										<option key={bank.code} value={bank.code}>
											{bank.name}
										</option>
									))}
								</select>
								{withdrawalErrors.bankCode && (
									<span className="error-text">
										{withdrawalErrors.bankCode}
									</span>
								)}
							</div>

							<div className="form-group">
								<label htmlFor="accountNumber">Account Number</label>
								<Input
									id="accountNumber"
									type="text"
									placeholder="Enter account number"
									value={withdrawalData.accountNumber}
									onChange={(e) =>
										handleInputChange(
											"accountNumber",
											e.target.value.replace(/\D/g, "")
										)
									}
									error={withdrawalErrors.accountNumber}
									maxLength={10}
								/>
							</div>

							<div className="form-group">
								<label htmlFor="accountName">Account Name</label>
								<Input
									id="accountName"
									type="text"
									placeholder="Enter account name"
									value={withdrawalData.accountName}
									onChange={(e) =>
										handleInputChange("accountName", e.target.value)
									}
									error={withdrawalErrors.accountName}
								/>
							</div>

							<div className="form-group">
								<label htmlFor="description">Description (Optional)</label>
								<Input
									id="description"
									type="text"
									placeholder="Brief description"
									value={withdrawalData.description}
									onChange={(e) =>
										handleInputChange("description", e.target.value)
									}
								/>
							</div>

							<div className="form-group">
								<label htmlFor="pin">Transaction PIN</label>
								<Input
									id="pin"
									type="password"
									placeholder="Enter 4-digit PIN"
									value={withdrawalData.pin}
									onChange={(e) =>
										handleInputChange(
											"pin",
											e.target.value.replace(/\D/g, "").slice(0, 4)
										)
									}
									error={withdrawalErrors.pin}
									maxLength={4}
								/>
							</div>
						</div>

						{/* Fee Breakdown */}
						{withdrawalData.amount && parseFloat(withdrawalData.amount) > 0 && (
							<div className="fee-breakdown">
								<h5>💰 Fee Breakdown</h5>
								<div className="fee-item">
									<span>Withdrawal Amount:</span>
									<span>
										{formatCurrency(parseFloat(withdrawalData.amount))}
									</span>
								</div>
								<div className="fee-item">
									<span>Processing Fee:</span>
									<span>
										{formatCurrency(
											calculateProcessingFee(parseFloat(withdrawalData.amount))
										)}
									</span>
								</div>
								<div className="fee-item total">
									<span>You will receive:</span>
									<span>
										{formatCurrency(
											parseFloat(withdrawalData.amount) -
												calculateProcessingFee(
													parseFloat(withdrawalData.amount)
												)
										)}
									</span>
								</div>
							</div>
						)}
					</div>

					<div className="modal-actions">
						<Button
							onClick={() => {
								setShowWithdrawModal(false);
								resetWithdrawalForm();
							}}
							variant="secondary">
							Cancel
						</Button>
						<Button
							onClick={handleWithdrawal}
							disabled={
								loading ||
								!withdrawalData.amount ||
								!withdrawalData.accountNumber ||
								!withdrawalData.bankCode ||
								!withdrawalData.accountName ||
								!withdrawalData.pin
							}
							className="primary">
							{loading ? "Processing..." : "Request Withdrawal"}
						</Button>
					</div>
				</div>
			</Modal>
		</div>
	);
};

// Transaction Card Component
interface TransactionCardProps {
	transaction: WalletTransaction;
}

const TransactionCard: React.FC<TransactionCardProps> = ({ transaction }) => {
	const formatCurrency = (amount: number) => {
		return new Intl.NumberFormat("en-NG", {
			style: "currency",
			currency: "NGN",
		}).format(amount);
	};

	const formatDate = (dateString: string) => {
		return new Date(dateString).toLocaleDateString("en-US", {
			month: "short",
			day: "numeric",
			hour: "2-digit",
			minute: "2-digit",
		});
	};

	const getTransactionIcon = (type: string) => {
		switch (type) {
			case "JOB_PAYMENT":
				return "💰";
			case "ESCROW_RELEASE":
				return "🔓";
			case "COMMISSION_FEE":
				return "💼";
			case "WITHDRAWAL":
				return "🏦";
			case "REFUND":
				return "↩️";
			case "TIP":
				return "🎁";
			default:
				return "💳";
		}
	};

	const getStatusColor = (status: string) => {
		switch (status) {
			case "COMPLETED":
				return "status-completed";
			case "PENDING":
				return "status-pending";
			case "PROCESSING":
				return "status-processing";
			case "FAILED":
				return "status-failed";
			case "CANCELLED":
				return "status-cancelled";
			default:
				return "status-default";
		}
	};

	const isDebit =
		transaction.type === "DEBIT_PLATFORM_FEE" ||
		transaction.type === "DEBIT_WITHDRAWAL" ||
		transaction.type === "DEBIT_CHARGEBACK";

	return (
		<div className="transaction-card">
			<div className="transaction-icon">
				{getTransactionIcon(transaction.type)}
			</div>
			<div className="transaction-details">
				<div className="transaction-title">{transaction.description}</div>
				<div className="transaction-meta">
					<span className="transaction-date">
						{formatDate(transaction.createdAt)}
					</span>
					<span
						className={`transaction-status ${getStatusColor(
							transaction.status
						)}`}>
						{transaction.status}
					</span>
				</div>
			</div>
			<div
				className={`transaction-amount ${isDebit ? "negative" : "positive"}`}>
				{isDebit ? "-" : "+"}
				{formatCurrency(transaction.amount)}
			</div>
		</div>
	);
};

// Withdrawal Card Component
interface WithdrawalCardProps {
	withdrawal: WithdrawalRequest;
}

const WithdrawalCard: React.FC<WithdrawalCardProps> = ({ withdrawal }) => {
	const formatCurrency = (amount: number) => {
		return new Intl.NumberFormat("en-NG", {
			style: "currency",
			currency: "NGN",
		}).format(amount);
	};

	const formatDate = (dateString: string) => {
		return new Date(dateString).toLocaleDateString("en-US", {
			year: "numeric",
			month: "short",
			day: "numeric",
			hour: "2-digit",
			minute: "2-digit",
		});
	};

	const getStatusColor = (status: string) => {
		switch (status) {
			case "PENDING":
				return "status-pending";
			case "PROCESSING":
				return "status-processing";
			case "COMPLETED":
				return "status-completed";
			case "FAILED":
				return "status-failed";
			case "CANCELLED":
				return "status-cancelled";
			default:
				return "status-default";
		}
	};

	const getStatusIcon = (status: string) => {
		switch (status) {
			case "PENDING":
				return "⏳";
			case "PROCESSING":
				return "⚡";
			case "COMPLETED":
				return "✅";
			case "FAILED":
				return "❌";
			case "CANCELLED":
				return "🚫";
			default:
				return "❓";
		}
	};

	return (
		<div className="withdrawal-card">
			<div className="withdrawal-header">
				<div className="withdrawal-info">
					<div className="withdrawal-amount">
						{formatCurrency(withdrawal.amount)}
					</div>
					<div className="withdrawal-account">
						{withdrawal.bankName} • ***{withdrawal.accountNumber.slice(-4)}
					</div>
					<div className="withdrawal-account-name">
						{withdrawal.accountName}
					</div>
				</div>
				<div
					className={`withdrawal-status ${getStatusColor(withdrawal.status)}`}>
					<span className="status-icon">
						{getStatusIcon(withdrawal.status)}
					</span>
					{withdrawal.status}
				</div>
			</div>
			<div className="withdrawal-details">
				<div className="detail-item">
					<span>Requested:</span>
					<span>{formatDate(withdrawal.requestedAt)}</span>
				</div>
				{withdrawal.processedAt && (
					<div className="detail-item">
						<span>Processed:</span>
						<span>{formatDate(withdrawal.processedAt)}</span>
					</div>
				)}
				<div className="detail-item">
					<span>Processing Fee:</span>
					<span>{formatCurrency(withdrawal.processingFee)}</span>
				</div>
				<div className="detail-item">
					<span>Net Amount:</span>
					<span className="net-amount">
						{formatCurrency(withdrawal.netAmount)}
					</span>
				</div>
				{withdrawal.providerReference && (
					<div className="detail-item">
						<span>Reference:</span>
						<span className="reference">{withdrawal.providerReference}</span>
					</div>
				)}
				{withdrawal.failureReason && (
					<div className="detail-item error">
						<span>Reason:</span>
						<span>{withdrawal.failureReason}</span>
					</div>
				)}
			</div>
		</div>
	);
};

export default WalletPage;
