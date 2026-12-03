import React, { useState, useEffect } from "react";
import { usePayment } from "../../hooks/usePayment";
import {
	PaymentMethodDetails,
	PaymentMethod,
	PaymentProvider,
} from "../../types/payment";
import Button from "../ui/Button";
import Input from "../ui/Input";
import { Modal } from "../ui/Modal";
import "./PaymentMethods.css";

interface PaymentMethodsProps {
	onMethodSelected?: (method: PaymentMethodDetails) => void;
	showAddButton?: boolean;
	className?: string;
}

export const PaymentMethods: React.FC<PaymentMethodsProps> = ({
	onMethodSelected,
	showAddButton = true,
	className = "",
}) => {
	const [showAddModal, setShowAddModal] = useState(false);
	const [selectedType, setSelectedType] = useState<PaymentMethod>("CARD");
	const [formData, setFormData] = useState({
		type: "CARD" as PaymentMethod,
		cardNumber: "",
		expiryMonth: "",
		expiryYear: "",
		cvv: "",
		cardholderName: "",
		bankCode: "",
		accountNumber: "",
		accountName: "",
		nickname: "",
	});

	const {
		loading,
		error,
		paymentMethods,
		loadPaymentMethods,
		addPaymentMethod,
		deletePaymentMethod,
		setDefaultPaymentMethod,
		clearError,
	} = usePayment();

	useEffect(() => {
		loadPaymentMethods();
	}, [loadPaymentMethods]);

	const handleAddMethod = async () => {
		const methodData = {
			type: formData.type,
			provider: "PAYSTACK" as PaymentProvider, // Default provider
			nickname: formData.nickname,
			...(formData.type === "CARD" && {
				cardNumber: formData.cardNumber,
				cardExpiryMonth: formData.expiryMonth,
				cardExpiryYear: formData.expiryYear,
				cardCvv: formData.cvv,
				cardHolderName: formData.cardholderName,
			}),
			...(formData.type === "BANK_TRANSFER" && {
				bankCode: formData.bankCode,
				accountNumber: formData.accountNumber,
				accountName: formData.accountName,
			}),
		};

		const success = await addPaymentMethod(methodData);
		if (success) {
			setShowAddModal(false);
			resetForm();
		}
	};

	const handleDeleteMethod = async (methodId: string) => {
		if (
			window.confirm("Are you sure you want to delete this payment method?")
		) {
			await deletePaymentMethod(methodId);
		}
	};

	const handleSetDefault = async (methodId: string) => {
		await setDefaultPaymentMethod(methodId);
	};

	const resetForm = () => {
		setFormData({
			type: "CARD",
			cardNumber: "",
			expiryMonth: "",
			expiryYear: "",
			cvv: "",
			cardholderName: "",
			bankCode: "",
			accountNumber: "",
			accountName: "",
			nickname: "",
		});
	};

	const formatCardNumber = (value: string) => {
		// Remove non-digits and add spaces every 4 digits
		const cleaned = value.replace(/\D/g, "");
		const formatted = cleaned.replace(/(.{4})/g, "$1 ").trim();
		return formatted.substring(0, 19); // Limit to 16 digits + 3 spaces
	};

	const maskCardNumber = (cardNumber: string) => {
		if (cardNumber.length < 4) return cardNumber;
		const lastFour = cardNumber.slice(-4);
		const masked = "**** **** **** " + lastFour;
		return masked;
	};

	return (
		<div className={`payment-methods ${className}`}>
			<div className="payment-methods-header">
				<h3>Payment Methods</h3>
				{showAddButton && (
					<Button
						onClick={() => setShowAddModal(true)}
						className="add-method-btn">
						+ Add Payment Method
					</Button>
				)}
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
					Loading payment methods...
				</div>
			)}

			<div className="methods-list">
				{paymentMethods.length === 0 && !loading ? (
					<div className="no-methods">
						<p>No payment methods added yet.</p>
						<p>Add a payment method to get started with payments.</p>
					</div>
				) : (
					paymentMethods.map((method) => (
						<div
							key={method.id}
							className={`method-card ${method.isDefault ? "default" : ""} ${
								onMethodSelected ? "selectable" : ""
							}`}
							onClick={() => onMethodSelected?.(method)}>
							<div className="method-info">
								<div className="method-type">
									{method.type === "CARD" && "💳"}
									{method.type === "BANK_TRANSFER" && "🏦"}
									{method.type === "WALLET" && "📱"}
									<span className="type-name">
										{method.type.replace("_", " ")}
									</span>
								</div>

								<div className="method-details">
									{method.type === "CARD" && (
										<>
											<div className="card-number">
												{maskCardNumber(method.cardLast4 || "")}
											</div>
											<div className="card-info">
												{method.cardBrand} • Expires {method.cardExpiryMonth}/
												{method.cardExpiryYear}
											</div>
										</>
									)}

									{method.type === "BANK_TRANSFER" && (
										<>
											<div className="account-info">{method.bankName}</div>
											<div className="account-number">
												***{method.cardLast4}
											</div>
										</>
									)}

									{/* Display method label based on type and provider */}
									<div className="method-label">
										{method.type === "CARD" && method.cardBrand}
										{method.type === "BANK_TRANSFER" && method.bankName}
									</div>
								</div>
							</div>

							<div className="method-actions">
								{method.isDefault && (
									<span className="default-badge">Default</span>
								)}

								{!onMethodSelected && (
									<div className="action-buttons">
										{!method.isDefault && (
											<button
												onClick={(e) => {
													e.stopPropagation();
													handleSetDefault(method.id);
												}}
												className="set-default-btn">
												Set as Default
											</button>
										)}

										<button
											onClick={(e) => {
												e.stopPropagation();
												handleDeleteMethod(method.id);
											}}
											className="delete-btn">
											Delete
										</button>
									</div>
								)}
							</div>
						</div>
					))
				)}
			</div>

			{/* Add Payment Method Modal */}
			<Modal
				isOpen={showAddModal}
				onClose={() => setShowAddModal(false)}
				title="Add Payment Method"
				className="add-payment-modal">
				<div className="add-method-form">
					<div className="method-type-selector">
						<label>Payment Method Type</label>
						<select
							value={formData.type}
							onChange={(e) => {
								const type = e.target.value as PaymentMethod;
								setFormData((prev) => ({ ...prev, type }));
								setSelectedType(type);
							}}
							title="Select payment method type">
							<option value="CARD">Credit/Debit Card</option>
							<option value="BANK_TRANSFER">Bank Account</option>
						</select>
					</div>

					<div className="form-field">
						<Input
							label="Nickname (Optional)"
							placeholder="e.g., My GTBank Card"
							value={formData.nickname}
							onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
								setFormData((prev) => ({ ...prev, nickname: e.target.value }))
							}
						/>
					</div>

					{selectedType === "CARD" && (
						<>
							<div className="form-field">
								<Input
									label="Card Number"
									placeholder="1234 5678 9012 3456"
									value={formData.cardNumber}
									onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
										setFormData((prev) => ({
											...prev,
											cardNumber: formatCardNumber(e.target.value),
										}))
									}
									maxLength={19}
								/>
							</div>

							<div className="form-row">
								<div className="form-field">
									<Input
										label="Month"
										placeholder="MM"
										value={formData.expiryMonth}
										onChange={(e) =>
											setFormData((prev) => ({
												...prev,
												expiryMonth: e.target.value,
											}))
										}
										maxLength={2}
									/>
								</div>
								<div className="form-field">
									<Input
										label="Year"
										placeholder="YY"
										value={formData.expiryYear}
										onChange={(e) =>
											setFormData((prev) => ({
												...prev,
												expiryYear: e.target.value,
											}))
										}
										maxLength={2}
									/>
								</div>
								<div className="form-field">
									<Input
										label="CVV"
										placeholder="123"
										value={formData.cvv}
										onChange={(e) =>
											setFormData((prev) => ({ ...prev, cvv: e.target.value }))
										}
										maxLength={4}
									/>
								</div>
							</div>

							<div className="form-field">
								<Input
									label="Cardholder Name"
									placeholder="John Doe"
									value={formData.cardholderName}
									onChange={(e) =>
										setFormData((prev) => ({
											...prev,
											cardholderName: e.target.value,
										}))
									}
								/>
							</div>
						</>
					)}

					{selectedType === "BANK_TRANSFER" && (
						<>
							<div className="form-field">
								<Input
									label="Bank Code"
									placeholder="011"
									value={formData.bankCode}
									onChange={(e) =>
										setFormData((prev) => ({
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
									value={formData.accountNumber}
									onChange={(e) =>
										setFormData((prev) => ({
											...prev,
											accountNumber: e.target.value,
										}))
									}
								/>
							</div>

							<div className="form-field">
								<Input
									label="Account Name"
									placeholder="John Doe"
									value={formData.accountName}
									onChange={(e) =>
										setFormData((prev) => ({
											...prev,
											accountName: e.target.value,
										}))
									}
								/>
							</div>
						</>
					)}

					<div className="modal-actions">
						<Button onClick={() => setShowAddModal(false)} variant="secondary">
							Cancel
						</Button>
						<Button onClick={handleAddMethod} disabled={loading}>
							{loading ? "Adding..." : "Add Payment Method"}
						</Button>
					</div>
				</div>
			</Modal>
		</div>
	);
};

export default PaymentMethods;
