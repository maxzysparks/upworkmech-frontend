import React, { useState, useEffect } from "react";
import { useWallet } from "../../hooks/useWallet";
import { WalletTransaction, WithdrawalRequest } from "../../types/payment";
import Button from "../ui/Button";
import Input from "../ui/Input";
import { Modal } from "../ui/Modal";
import "./WalletDashboard.css";

interface WalletDashboardProps {
	className?: string;
}

export const WalletDashboard: React.FC<WalletDashboardProps> = ({
	className = "",
}) => {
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
	});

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

	const handleWithdrawal = async () => {
		const amount = parseFloat(withdrawalData.amount);
		if (!amount || amount <= 0 || amount > availableBalance) return;

		const withdrawal = await requestWithdrawal({
			amount,
			bankCode: withdrawalData.bankCode,
			accountNumber: withdrawalData.accountNumber,
			accountName: withdrawalData.accountName,
			pin: "0000", // In a real app, this would be entered by user
			description: withdrawalData.description,
		});

		if (withdrawal) {
			setShowWithdrawModal(false);
			resetWithdrawalForm();
		}
	};

	const resetWithdrawalForm = () => {
		setWithdrawalData({
			amount: "",
			bankCode: "",
			accountNumber: "",
			accountName: "",
			description: "",
		});
	};

	const formatCurrency = (amount: number) => {
		return new Intl.NumberFormat("en-NG", {
			style: "currency",
			currency: "NGN",
		}).format(amount);
	};

	// Show loading state while wallet data is being fetched
	if (loading || !wallet) {
		return (
			<div className={`wallet-dashboard ${className}`}>
				<div className="wallet-loading">
					<div className="loading-spinner"></div>
					<span>Loading wallet data...</span>
				</div>
			</div>
		);
	}

	return (
		<div className={`wallet-dashboard ${className}`}>
			<div className="wallet-header">
				<h3>💳 My Wallet</h3>
				<Button
					onClick={() => setShowWithdrawModal(true)}
					disabled={availableBalance <= 0}
					className="withdraw-btn">
					Withdraw Funds
				</Button>
			</div>

			{error && (
				<div className="error-message">
					{error}
					<button onClick={clearError} className="close-error">
						×
					</button>
				</div>
			)}

			{loading && (
				<div className="loading-spinner">
					<div className="spinner"></div>
					Loading wallet data...
				</div>
			)}

			{wallet && (
				<>
					{/* Wallet Overview */}
					<div className="wallet-overview">
						<div className="balance-cards">
							<div className="balance-card main-balance">
								<div className="balance-info">
									<h4>Available Balance</h4>
									<div className="balance-amount">
										{formatCurrency(availableBalance)}
									</div>
								</div>
								<div className="balance-icon">💰</div>
							</div>

							<div className="balance-card pending-balance">
								<div className="balance-info">
									<h4>Pending Balance</h4>
									<div className="balance-amount">
										{formatCurrency(pendingBalance)}
									</div>
								</div>
								<div className="balance-icon">⏳</div>
							</div>

							<div className="balance-card total-earnings">
								<div className="balance-info">
									<h4>Total Earnings</h4>
									<div className="balance-amount">
										{formatCurrency(totalEarnings)}
									</div>
								</div>
								<div className="balance-icon">📈</div>
							</div>

							<div className="balance-card withdrawn">
								<div className="balance-info">
									<h4>Total Withdrawn</h4>
									<div className="balance-amount">
										{formatCurrency(wallet?.totalWithdrawn || 0)}
									</div>
								</div>
								<div className="balance-icon">🏦</div>
							</div>
						</div>

						{/* Wallet Stats */}
						<div className="wallet-stats">
							<div className="stat-item">
								<span className="stat-label">Verification Level:</span>
								<span
									className={`verification-badge ${(
										wallet?.verificationLevel || "basic"
									).toLowerCase()}`}>
									{wallet?.verificationLevel || "BASIC"}
								</span>
							</div>
							<div className="stat-item">
								<span className="stat-label">Daily Limit:</span>
								<span className="stat-value">
									{formatCurrency(wallet?.dailyWithdrawalLimit || 0)}
								</span>
							</div>
							<div className="stat-item">
								<span className="stat-label">Monthly Limit:</span>
								<span className="stat-value">
									{formatCurrency(wallet?.monthlyWithdrawalLimit || 0)}
								</span>
							</div>
						</div>
					</div>

					{/* Tab Navigation */}
					<div className="wallet-tabs">
						<button
							className={`tab-button ${
								activeTab === "overview" ? "active" : ""
							}`}
							onClick={() => setActiveTab("overview")}>
							Overview
						</button>
						<button
							className={`tab-button ${
								activeTab === "transactions" ? "active" : ""
							}`}
							onClick={() => setActiveTab("transactions")}>
							Transactions
						</button>
						<button
							className={`tab-button ${
								activeTab === "withdrawals" ? "active" : ""
							}`}
							onClick={() => setActiveTab("withdrawals")}>
							Withdrawals
						</button>
					</div>

					{/* Tab Content */}
					<div className="tab-content">
						{activeTab === "overview" && (
							<div className="overview-section">
								<h4>📊 Wallet Overview</h4>

								<div className="overview-content">
									<div className="quick-stats">
										<div className="stat-group">
											<div className="stat-item-overview">
												<span className="stat-icon">💰</span>
												<div className="stat-details">
													<span className="stat-label">Available Balance</span>
													<span className="stat-value">
														{formatCurrency(availableBalance)}
													</span>
												</div>
											</div>

											<div className="stat-item-overview">
												<span className="stat-icon">⏳</span>
												<div className="stat-details">
													<span className="stat-label">Pending Balance</span>
													<span className="stat-value">
														{formatCurrency(pendingBalance)}
													</span>
												</div>
											</div>
										</div>

										<div className="stat-group">
											<div className="stat-item-overview">
												<span className="stat-icon">📈</span>
												<div className="stat-details">
													<span className="stat-label">Total Earnings</span>
													<span className="stat-value">
														{formatCurrency(totalEarnings)}
													</span>
												</div>
											</div>

											<div className="stat-item-overview">
												<span className="stat-icon">🏦</span>
												<div className="stat-details">
													<span className="stat-label">Total Withdrawn</span>
													<span className="stat-value">
														{formatCurrency(wallet?.totalWithdrawn || 0)}
													</span>
												</div>
											</div>
										</div>
									</div>

									<div className="quick-actions">
										<h5>Quick Actions</h5>
										<div className="action-buttons">
											<Button
												onClick={() => setShowWithdrawModal(true)}
												variant="primary"
												disabled={availableBalance < 1000}
												className="action-btn">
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

									<div className="recent-activity">
										<h5>Recent Activity</h5>
										{!transactions || transactions.length === 0 ? (
											<div className="no-activity">
												<p>No recent activity</p>
												<p>Your recent transactions will appear here</p>
											</div>
										) : (
											<div className="activity-list">
												{transactions?.slice(0, 3).map((transaction) => (
													<div key={transaction.id} className="activity-item">
														<div className="activity-icon">
															{transaction.type === "CREDIT_JOB_PAYMENT"
																? "💰"
																: "💸"}
														</div>
														<div className="activity-details">
															<span className="activity-description">
																{transaction.description}
															</span>
															<span className="activity-date">
																{new Date(
																	transaction.createdAt
																).toLocaleDateString()}
															</span>
														</div>
														<div
															className={`activity-amount ${
																transaction.type === "CREDIT_JOB_PAYMENT"
																	? "credit"
																	: "debit"
															}`}>
															{transaction.type === "CREDIT_JOB_PAYMENT"
																? "+"
																: "-"}
															{formatCurrency(transaction.amount)}
														</div>
													</div>
												))}
											</div>
										)}
									</div>
								</div>
							</div>
						)}

						{activeTab === "transactions" && (
							<div className="transactions-section">
								<h4>Recent Transactions</h4>
								{!transactions || transactions.length === 0 ? (
									<div className="no-transactions">
										<p>No transactions yet.</p>
										<p>
											Your transactions will appear here once you start
											receiving payments.
										</p>
									</div>
								) : (
									<div className="transactions-list">
										{transactions?.map((transaction) => (
											<TransactionCard
												key={transaction.id}
												transaction={transaction}
											/>
										))}
									</div>
								)}
							</div>
						)}

						{activeTab === "withdrawals" && (
							<div className="withdrawals-section">
								<h4>Withdrawal History</h4>
								{!withdrawals || withdrawals.length === 0 ? (
									<div className="no-withdrawals">
										<p>No withdrawals yet.</p>
										<p>
											Request a withdrawal to transfer your earnings to your
											bank account.
										</p>
									</div>
								) : (
									<div className="withdrawals-list">
										{withdrawals?.map((withdrawal) => (
											<WithdrawalCard
												key={withdrawal.id}
												withdrawal={withdrawal}
											/>
										))}
									</div>
								)}
							</div>
						)}
					</div>
				</>
			)}

			{/* Withdrawal Modal */}
			<Modal
				isOpen={showWithdrawModal}
				onClose={() => setShowWithdrawModal(false)}
				title="Request Withdrawal"
				className="withdrawal-modal">
				<div className="withdrawal-form">
					<div className="withdrawal-info">
						<h4>Available Balance: {formatCurrency(availableBalance)}</h4>
						<p>
							Withdraw your earnings to your bank account. Processing typically
							takes 1-3 business days.
						</p>
					</div>

					<div className="form-field">
						<Input
							label="Withdrawal Amount (₦)"
							type="number"
							placeholder="Enter amount"
							value={withdrawalData.amount}
							onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
								setWithdrawalData((prev) => ({
									...prev,
									amount: e.target.value,
								}))
							}
							max={availableBalance}
						/>
						<small className="field-hint">
							Minimum: ₦1,000 | Maximum: {formatCurrency(availableBalance)}
						</small>
					</div>

					<div className="form-row">
						<div className="form-field">
							<Input
								label="Bank Code"
								placeholder="e.g., 011"
								value={withdrawalData.bankCode}
								onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
									setWithdrawalData((prev) => ({
										...prev,
										bankCode: e.target.value,
									}))
								}
							/>
						</div>
						<div className="form-field">
							<Input
								label="Account Number"
								placeholder="1234567890"
								value={withdrawalData.accountNumber}
								onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
									setWithdrawalData((prev) => ({
										...prev,
										accountNumber: e.target.value,
									}))
								}
							/>
						</div>
					</div>

					<div className="form-field">
						<Input
							label="Account Name"
							placeholder="John Doe"
							value={withdrawalData.accountName}
							onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
								setWithdrawalData((prev) => ({
									...prev,
									accountName: e.target.value,
								}))
							}
						/>
					</div>

					<div className="form-field">
						<label>Description (Optional)</label>
						<textarea
							placeholder="Purpose of withdrawal"
							value={withdrawalData.description}
							onChange={(e) =>
								setWithdrawalData((prev) => ({
									...prev,
									description: e.target.value,
								}))
							}
							rows={3}
						/>
					</div>

					<div className="withdrawal-fees">
						<div className="fee-item">
							<span>Withdrawal Amount:</span>
							<span>
								{withdrawalData.amount
									? formatCurrency(parseFloat(withdrawalData.amount))
									: "₦0.00"}
							</span>
						</div>
						<div className="fee-item">
							<span>Processing Fee:</span>
							<span>₦50.00</span>
						</div>
						<div className="fee-item total">
							<span>Total Deduction:</span>
							<span>
								{withdrawalData.amount
									? formatCurrency(parseFloat(withdrawalData.amount) + 50)
									: "₦50.00"}
							</span>
						</div>
					</div>

					<div className="modal-actions">
						<Button
							onClick={() => setShowWithdrawModal(false)}
							variant="secondary">
							Cancel
						</Button>
						<Button
							onClick={handleWithdrawal}
							disabled={
								loading ||
								!withdrawalData.amount ||
								!withdrawalData.accountNumber
							}>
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
				className={`transaction-amount ${
					transaction.type === "DEBIT_PLATFORM_FEE" ? "negative" : "positive"
				}`}>
				{transaction.type === "DEBIT_PLATFORM_FEE" ||
				transaction.type === "DEBIT_WITHDRAWAL" ||
				transaction.type === "DEBIT_CHARGEBACK"
					? "-"
					: "+"}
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
				</div>
				<div
					className={`withdrawal-status ${getStatusColor(withdrawal.status)}`}>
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
				{withdrawal.providerReference && (
					<div className="detail-item">
						<span>Reference:</span>
						<span className="reference">{withdrawal.providerReference}</span>
					</div>
				)}
			</div>
		</div>
	);
};

export default WalletDashboard;
