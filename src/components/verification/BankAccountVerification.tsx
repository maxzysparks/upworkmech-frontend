import React, { useState } from "react";
import { useVerification } from "../../hooks/useVerification";
import {
	CreditCard,
	CheckCircle,
	AlertCircle,
	Clock,
	DollarSign,
	Building,
	Shield,
	Plus,
	Trash2,
	Eye,
	EyeOff,
} from "lucide-react";
import { BankAccountVerification } from "../../types/verification";
import "./BankAccountVerification.css";

interface BankAccountVerificationProps {
	onAccountVerified?: (account: BankAccountVerification) => void;
}

const BankAccountVerificationComponent: React.FC<
	BankAccountVerificationProps
> = ({ onAccountVerified }) => {
	const {
		bankVerification,
		addBankAccount,
		verifyBankAccount,
		deleteBankAccount,
		loading,
	} = useVerification();
	const [showAddForm, setShowAddForm] = useState(false);
	const [showAccountNumber, setShowAccountNumber] = useState<{
		[key: string]: boolean;
	}>({});
	const [formData, setFormData] = useState({
		bankName: "",
		accountNumber: "",
		accountName: "",
		bankCode: "",
		accountType: "SAVINGS" as const,
	});
	const [activeVerification, setActiveVerification] = useState<string | null>(
		null
	);

	const nigerianBanks = [
		{ name: "Access Bank", code: "044" },
		{ name: "Citibank Nigeria", code: "023" },
		{ name: "Ecobank Nigeria", code: "050" },
		{ name: "Fidelity Bank", code: "070" },
		{ name: "First Bank of Nigeria", code: "011" },
		{ name: "First City Monument Bank", code: "214" },
		{ name: "Guaranty Trust Bank", code: "058" },
		{ name: "Heritage Banking Company", code: "030" },
		{ name: "Keystone Bank", code: "082" },
		{ name: "Polaris Bank", code: "076" },
		{ name: "Providus Bank", code: "101" },
		{ name: "Stanbic IBTC Bank", code: "221" },
		{ name: "Standard Chartered Bank", code: "068" },
		{ name: "Sterling Bank", code: "232" },
		{ name: "Union Bank of Nigeria", code: "032" },
		{ name: "United Bank For Africa", code: "033" },
		{ name: "Unity Bank", code: "215" },
		{ name: "Wema Bank", code: "035" },
		{ name: "Zenith Bank", code: "057" },
	];

	const getStatusIcon = (status: string) => {
		switch (status) {
			case "VERIFIED":
				return <CheckCircle className="w-5 h-5 text-green-500" />;
			case "PENDING":
			case "AWAITING_MICRO_DEPOSIT":
				return <Clock className="w-5 h-5 text-yellow-500" />;
			case "FAILED":
				return <AlertCircle className="w-5 h-5 text-red-500" />;
			default:
				return <CreditCard className="w-5 h-5 text-gray-400" />;
		}
	};

	const getStatusColor = (status: string) => {
		switch (status) {
			case "VERIFIED":
				return "text-green-600 bg-green-50 border-green-200";
			case "PENDING":
			case "AWAITING_MICRO_DEPOSIT":
				return "text-yellow-600 bg-yellow-50 border-yellow-200";
			case "FAILED":
				return "text-red-600 bg-red-50 border-red-200";
			default:
				return "text-gray-600 bg-gray-50 border-gray-200";
		}
	};

	const handleFormChange = (
		e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
	) => {
		const { name, value } = e.target;
		setFormData((prev) => ({ ...prev, [name]: value }));

		// Auto-fill bank code when bank name is selected
		if (name === "bankName") {
			const selectedBank = nigerianBanks.find((bank) => bank.name === value);
			if (selectedBank) {
				setFormData((prev) => ({ ...prev, bankCode: selectedBank.code }));
			}
		}
	};

	const handleAddAccount = async (e: React.FormEvent) => {
		e.preventDefault();

		try {
			const result = await addBankAccount(formData);
			if (result) {
				setFormData({
					bankName: "",
					accountNumber: "",
					accountName: "",
					bankCode: "",
					accountType: "SAVINGS",
				});
				setShowAddForm(false);

				if (onAccountVerified) {
					onAccountVerified(result);
				}
			}
		} catch (error) {
			console.error("Failed to add bank account:", error);
		}
	};

	const handleVerifyAccount = async (accountId: string) => {
		setActiveVerification(accountId);
		try {
			const result = await verifyBankAccount({ verificationId: accountId });
			if (result && onAccountVerified) {
				onAccountVerified(result);
			}
		} catch (error) {
			console.error("Failed to verify bank account:", error);
		} finally {
			setActiveVerification(null);
		}
	};

	const handleDeleteAccount = async (accountId: string) => {
		if (window.confirm("Are you sure you want to delete this bank account?")) {
			try {
				await deleteBankAccount(accountId);
			} catch (error) {
				console.error("Failed to delete bank account:", error);
			}
		}
	};

	const toggleAccountVisibility = (accountId: string) => {
		setShowAccountNumber((prev) => ({
			...prev,
			[accountId]: !prev[accountId],
		}));
	};

	const maskAccountNumber = (accountNumber: string) => {
		if (accountNumber.length <= 4) return accountNumber;
		return `****${accountNumber.slice(-4)}`;
	};

	const formatDate = (dateString: string) => {
		return new Date(dateString).toLocaleDateString("en-US", {
			year: "numeric",
			month: "short",
			day: "numeric",
		});
	};

	const accounts = bankVerification.accounts || [];
	const verifiedAccounts = accounts.filter(
		(account: any) =>
			account.status === "APPROVED" || account.status === "VERIFIED"
	);
	const pendingAccounts = accounts.filter(
		(account: any) =>
			account.status === "PENDING" || account.status === "IN_REVIEW"
	);

	return (
		<div className="bank-account-verification">
			<div className="bank-verification-header">
				<h2 className="text-2xl font-bold text-gray-900">
					Bank Account Verification
				</h2>
				<p className="text-gray-600 mt-2">
					Verify your bank accounts to enable secure payments and withdrawals.
				</p>
			</div>

			{/* Summary Stats */}
			<div className="verification-stats">
				<div className="stat-card verified">
					<div className="stat-icon">
						<CheckCircle className="w-6 h-6" />
					</div>
					<div className="stat-info">
						<h3 className="stat-number">{verifiedAccounts.length}</h3>
						<p className="stat-label">Verified Accounts</p>
					</div>
				</div>
				<div className="stat-card pending">
					<div className="stat-icon">
						<Clock className="w-6 h-6" />
					</div>
					<div className="stat-info">
						<h3 className="stat-number">{pendingAccounts.length}</h3>
						<p className="stat-label">Pending Verification</p>
					</div>
				</div>
				<div className="stat-card total">
					<div className="stat-icon">
						<CreditCard className="w-6 h-6" />
					</div>
					<div className="stat-info">
						<h3 className="stat-number">{accounts.length}</h3>
						<p className="stat-label">Total Accounts</p>
					</div>
				</div>
			</div>

			{/* Add Account Button */}
			<div className="add-account-section">
				<button
					onClick={() => setShowAddForm(!showAddForm)}
					className="add-account-btn">
					<Plus className="w-5 h-5 mr-2" />
					Add Bank Account
				</button>
			</div>

			{/* Add Account Form */}
			{showAddForm && (
				<div className="add-account-form">
					<h3 className="form-title">Add New Bank Account</h3>
					<form onSubmit={handleAddAccount} className="form-grid">
						<div className="form-group">
							<label htmlFor="bankName" className="form-label">
								Bank Name
							</label>
							<select
								id="bankName"
								name="bankName"
								value={formData.bankName}
								onChange={handleFormChange}
								className="form-select"
								required>
								<option value="">Select Bank</option>
								{nigerianBanks.map((bank) => (
									<option key={bank.code} value={bank.name}>
										{bank.name}
									</option>
								))}
							</select>
						</div>

						<div className="form-group">
							<label htmlFor="accountNumber" className="form-label">
								Account Number
							</label>
							<input
								type="text"
								id="accountNumber"
								name="accountNumber"
								value={formData.accountNumber}
								onChange={handleFormChange}
								className="form-input"
								placeholder="Enter 10-digit account number"
								maxLength={10}
								pattern="[0-9]{10}"
								required
							/>
						</div>

						<div className="form-group">
							<label htmlFor="accountName" className="form-label">
								Account Name
							</label>
							<input
								type="text"
								id="accountName"
								name="accountName"
								value={formData.accountName}
								onChange={handleFormChange}
								className="form-input"
								placeholder="Account holder name"
								required
							/>
						</div>

						<div className="form-group">
							<label htmlFor="accountType" className="form-label">
								Account Type
							</label>
							<select
								id="accountType"
								name="accountType"
								value={formData.accountType}
								onChange={handleFormChange}
								className="form-select"
								required>
								<option value="SAVINGS">Savings</option>
								<option value="CURRENT">Current</option>
								<option value="DOMICILIARY">Domiciliary</option>
							</select>
						</div>

						<div className="form-actions">
							<button type="submit" disabled={loading} className="submit-btn">
								{loading ? (
									<>
										<div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
										Adding Account...
									</>
								) : (
									<>
										<CreditCard className="w-4 h-4 mr-2" />
										Add Account
									</>
								)}
							</button>
							<button
								type="button"
								onClick={() => setShowAddForm(false)}
								className="cancel-btn">
								Cancel
							</button>
						</div>
					</form>
				</div>
			)}

			{/* Bank Accounts List */}
			{accounts.length > 0 && (
				<div className="accounts-section">
					<h3 className="section-title">Your Bank Accounts</h3>
					<div className="accounts-list">
						{accounts.map((account) => {
							const isVerifying = loading && activeVerification === account.id;
							const showNumber = showAccountNumber[account.id];

							return (
								<div
									key={account.id}
									className={`account-card ${getStatusColor(account.status)}`}>
									<div className="account-header">
										<div className="account-info">
											<div className="account-bank">
												<Building className="w-5 h-5 mr-2" />
												<span className="bank-name">{account.bankName}</span>
											</div>
											<div className="account-details">
												<span className="account-name">
													{account.accountName}
												</span>
												<div className="account-number-section">
													<span className="account-number">
														{showNumber
															? account.accountNumber
															: maskAccountNumber(account.accountNumber)}
													</span>
													<button
														onClick={() => toggleAccountVisibility(account.id)}
														className="visibility-btn"
														title={
															showNumber
																? "Hide account number"
																: "Show account number"
														}>
														{showNumber ? (
															<EyeOff className="w-4 h-4" />
														) : (
															<Eye className="w-4 h-4" />
														)}
													</button>
												</div>
												<span className="account-type">
													{account.accountType}
												</span>
											</div>
										</div>

										<div className="account-actions">
											<span
												className={`status-badge ${getStatusColor(
													account.status
												)}`}>
												{getStatusIcon(account.status)}
												{account.status.replace("_", " ")}
											</span>
											<button
												onClick={() => handleDeleteAccount(account.id)}
												className="delete-btn"
												title="Delete account">
												<Trash2 className="w-4 h-4" />
											</button>
										</div>
									</div>

									{account.status === "PENDING" && (
										<div className="verification-actions">
											<button
												onClick={() => handleVerifyAccount(account.id)}
												disabled={isVerifying}
												className="verify-btn">
												{isVerifying ? (
													<>
														<div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
														Verifying...
													</>
												) : (
													<>
														<Shield className="w-4 h-4 mr-2" />
														Verify Account
													</>
												)}
											</button>
										</div>
									)}

									{account.status === "AWAITING_MICRO_DEPOSIT" && (
										<div className="micro-deposit-info">
											<div className="info-header">
												<DollarSign className="w-5 h-5 text-yellow-500" />
												<span className="info-title">
													Micro-deposit Verification
												</span>
											</div>
											<p className="info-text">
												We've sent small amounts to your account. Check your
												bank statement and enter the amounts to complete
												verification.
											</p>
											<div className="micro-deposit-form">
												<input
													type="number"
													placeholder="Amount 1 (kobo)"
													className="micro-input"
													min="1"
													max="99"
												/>
												<input
													type="number"
													placeholder="Amount 2 (kobo)"
													className="micro-input"
													min="1"
													max="99"
												/>
												<button className="verify-micro-btn">
													Verify Amounts
												</button>
											</div>
										</div>
									)}

									<div className="account-metadata">
										<span className="added-date">
											Added: {formatDate(account.createdAt)}
										</span>
										{account.verifiedAt && (
											<span className="verified-date">
												Verified: {formatDate(account.verifiedAt)}
											</span>
										)}
										<span className="verification-method">
											Method: {account.verificationMethod}
										</span>
									</div>

									{account.failureReason && (
										<div className="failure-reason">
											<AlertCircle className="w-4 h-4" />
											{account.failureReason}
										</div>
									)}
								</div>
							);
						})}
					</div>
				</div>
			)}

			{/* Information Section */}
			<div className="verification-info">
				<h3 className="info-title">Bank Account Verification Information</h3>
				<div className="info-grid">
					<div className="info-card">
						<h4 className="info-card-title">Verification Methods</h4>
						<ul className="info-list">
							<li>
								<strong>Instant Verification:</strong> Real-time account
								validation (recommended)
							</li>
							<li>
								<strong>Micro-deposits:</strong> Small amounts sent to verify
								ownership
							</li>
							<li>
								<strong>Paystack Integration:</strong> Secure third-party
								verification
							</li>
						</ul>
					</div>
					<div className="info-card">
						<h4 className="info-card-title">Security & Privacy</h4>
						<ul className="info-list">
							<li>Bank details are encrypted with 256-bit SSL</li>
							<li>No sensitive information stored on our servers</li>
							<li>Compliant with PCI-DSS standards</li>
							<li>Account numbers are masked in the interface</li>
						</ul>
					</div>
					<div className="info-card">
						<h4 className="info-card-title">Verification Benefits</h4>
						<ul className="info-list">
							<li>Enable instant withdrawals and payments</li>
							<li>Increased trust score and profile credibility</li>
							<li>Access to higher-value projects</li>
							<li>Reduced transaction processing time</li>
						</ul>
					</div>
				</div>
			</div>
		</div>
	);
};

export default BankAccountVerificationComponent;
