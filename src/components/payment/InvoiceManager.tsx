import React, { useState, useEffect, useCallback } from "react";
import { usePayment } from "../../hooks/usePayment";
import { Invoice, InvoiceStatus, InvoiceItem } from "../../types/payment";
import "./InvoiceManager.css";

interface InvoiceManagerProps {
	jobId?: string;
	clientId?: string;
	mechanicId?: string;
	onInvoiceCreated?: (invoice: Invoice) => void;
	onInvoicePaid?: (invoiceId: string) => void;
}

const InvoiceManager: React.FC<InvoiceManagerProps> = ({
	jobId,
	clientId,
	mechanicId,
	onInvoiceCreated,
	onInvoicePaid,
}) => {
	const {
		invoices,
		loading,
		error,
		createInvoice,
		updateInvoice,
		getInvoices,
	} = usePayment();
	const [showCreateForm, setShowCreateForm] = useState(false);
	const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
	const [newInvoice, setNewInvoice] = useState({
		items: [] as InvoiceItem[],
		notes: "",
		dueDate: "",
	});

	const loadInvoices = useCallback(async () => {
		try {
			await getInvoices({ jobId, clientId, mechanicId });
		} catch (err) {
			console.error("Failed to load invoices:", err);
		}
	}, [getInvoices, jobId, clientId, mechanicId]);

	useEffect(() => {
		loadInvoices();
	}, [loadInvoices]);

	const addInvoiceItem = () => {
		setNewInvoice((prev) => ({
			...prev,
			items: [
				...prev.items,
				{
					id: Date.now().toString(),
					description: "",
					quantity: 1,
					unitPrice: 0,
					amount: 0,
					total: 0,
					category: "OTHER" as const,
				},
			],
		}));
	};

	const updateInvoiceItem = (
		index: number,
		field: keyof InvoiceItem,
		value: any
	) => {
		setNewInvoice((prev) => {
			const updatedItems = [...prev.items];
			updatedItems[index] = {
				...updatedItems[index],
				[field]: value,
			};

			// Recalculate total for the item
			if (field === "quantity" || field === "unitPrice") {
				updatedItems[index].total =
					updatedItems[index].quantity * updatedItems[index].unitPrice;
			}

			return { ...prev, items: updatedItems };
		});
	};

	const removeInvoiceItem = (index: number) => {
		setNewInvoice((prev) => ({
			...prev,
			items: prev.items.filter((_, i) => i !== index),
		}));
	};

	const calculateInvoiceTotal = () => {
		return newInvoice.items.reduce((sum, item) => sum + item.total, 0);
	};

	const handleCreateInvoice = async () => {
		if (newInvoice.items.length === 0) {
			alert("Please add at least one item to the invoice");
			return;
		}

		const total = calculateInvoiceTotal();
		const taxAmount = total * 0.075; // 7.5% VAT for Nigeria
		const totalWithTax = total + taxAmount;

		const invoiceData = {
			jobId: jobId || "",
			clientId: clientId || "",
			mechanicId: mechanicId || "",
			items: newInvoice.items,
			subtotal: total,
			taxAmount,
			total: totalWithTax,
			status: "PENDING" as InvoiceStatus,
			dueDate: newInvoice.dueDate,
			notes: newInvoice.notes,
		};

		try {
			const invoice = await createInvoice(invoiceData);
			setShowCreateForm(false);
			setNewInvoice({ items: [], notes: "", dueDate: "" });
			onInvoiceCreated?.(invoice);
			await loadInvoices();
		} catch (err) {
			console.error("Failed to create invoice:", err);
		}
	};

	const handlePayInvoice = async (invoice: Invoice) => {
		try {
			await updateInvoice(invoice.id, { status: "PAID" });
			onInvoicePaid?.(invoice.id);
			await loadInvoices();
		} catch (err) {
			console.error("Failed to update invoice:", err);
		}
	};

	const getStatusClass = (status: InvoiceStatus) => {
		switch (status) {
			case "PENDING":
				return "status-pending";
			case "SENT":
				return "status-sent";
			case "PAID":
				return "status-paid";
			case "OVERDUE":
				return "status-overdue";
			case "CANCELLED":
				return "status-cancelled";
			default:
				return "status-pending";
		}
	};

	const formatCurrency = (amount: number) => {
		return new Intl.NumberFormat("en-NG", {
			style: "currency",
			currency: "NGN",
		}).format(amount);
	};

	if (loading) {
		return (
			<div className="invoice-manager loading">
				<div className="loading-spinner">
					<div className="spinner"></div>
					<span>Loading invoices...</span>
				</div>
			</div>
		);
	}

	return (
		<div className="invoice-manager">
			<div className="invoice-header">
				<h3>Invoice Management</h3>
				<button
					className="create-invoice-btn"
					onClick={() => setShowCreateForm(true)}>
					+ Create Invoice
				</button>
			</div>

			{error && (
				<div className="error-message">
					{error}
					<button className="close-error" onClick={() => {}}>
						×
					</button>
				</div>
			)}

			{/* Create Invoice Form */}
			{showCreateForm && (
				<div className="create-invoice-form">
					<div className="form-header">
						<h4>Create New Invoice</h4>
						<button
							className="close-form-btn"
							onClick={() => setShowCreateForm(false)}>
							×
						</button>
					</div>

					<div className="invoice-form-content">
						<div className="invoice-items">
							<div className="items-header">
								<h5>Invoice Items</h5>
								<button className="add-item-btn" onClick={addInvoiceItem}>
									+ Add Item
								</button>
							</div>

							{newInvoice.items.map((item, index) => (
								<div key={item.id} className="invoice-item-row">
									<input
										type="text"
										placeholder="Description"
										value={item.description}
										onChange={(e) =>
											updateInvoiceItem(index, "description", e.target.value)
										}
										className="item-description"
									/>
									<input
										type="number"
										placeholder="Qty"
										value={item.quantity}
										onChange={(e) =>
											updateInvoiceItem(
												index,
												"quantity",
												Number(e.target.value)
											)
										}
										className="item-quantity"
										min="1"
									/>
									<input
										type="number"
										placeholder="Unit Price"
										value={item.unitPrice}
										onChange={(e) =>
											updateInvoiceItem(
												index,
												"unitPrice",
												Number(e.target.value)
											)
										}
										className="item-price"
										min="0"
									/>
									<div className="item-total">{formatCurrency(item.total)}</div>
									<button
										className="remove-item-btn"
										onClick={() => removeInvoiceItem(index)}>
										×
									</button>
								</div>
							))}

							{newInvoice.items.length === 0 && (
								<div className="no-items">
									<p>No items added yet. Click "Add Item" to get started.</p>
								</div>
							)}
						</div>

						<div className="invoice-totals">
							<div className="total-row">
								<span>Subtotal:</span>
								<span>{formatCurrency(calculateInvoiceTotal())}</span>
							</div>
							<div className="total-row">
								<span>VAT (7.5%):</span>
								<span>{formatCurrency(calculateInvoiceTotal() * 0.075)}</span>
							</div>
							<div className="total-row final-total">
								<span>Total:</span>
								<span>{formatCurrency(calculateInvoiceTotal() * 1.075)}</span>
							</div>
						</div>

						<div className="invoice-details">
							<div className="form-group">
								<label htmlFor="invoice-due-date">Due Date:</label>
								<input
									id="invoice-due-date"
									type="date"
									value={newInvoice.dueDate}
									onChange={(e) =>
										setNewInvoice((prev) => ({
											...prev,
											dueDate: e.target.value,
										}))
									}
									min={new Date().toISOString().split("T")[0]}
								/>
							</div>
							<div className="form-group">
								<label>Notes:</label>
								<textarea
									value={newInvoice.notes}
									onChange={(e) =>
										setNewInvoice((prev) => ({
											...prev,
											notes: e.target.value,
										}))
									}
									placeholder="Additional notes or terms..."
									rows={3}
								/>
							</div>
						</div>

						<div className="form-actions">
							<button
								className="cancel-btn"
								onClick={() => setShowCreateForm(false)}>
								Cancel
							</button>
							<button
								className="create-btn"
								onClick={handleCreateInvoice}
								disabled={newInvoice.items.length === 0}>
								Create Invoice
							</button>
						</div>
					</div>
				</div>
			)}

			{/* Invoices List */}
			<div className="invoices-list">
				{invoices.length === 0 ? (
					<div className="no-invoices">
						<div className="no-invoices-icon">📄</div>
						<h4>No invoices found</h4>
						<p>Create your first invoice to get started with billing.</p>
					</div>
				) : (
					invoices.map((invoice) => (
						<div key={invoice.id} className="invoice-card">
							<div className="invoice-info">
								<div className="invoice-main">
									<h4>Invoice #{invoice.invoiceNumber}</h4>
									<span
										className={`invoice-status ${getStatusClass(
											invoice.status
										)}`}>
										{invoice.status}
									</span>
								</div>
								<div className="invoice-details-grid">
									<div className="detail-item">
										<span className="label">Total:</span>
										<span className="value total">
											{formatCurrency(invoice.total)}
										</span>
									</div>
									<div className="detail-item">
										<span className="label">Due Date:</span>
										<span className="value">
											{new Date(invoice.dueDate).toLocaleDateString()}
										</span>
									</div>
									<div className="detail-item">
										<span className="label">Items:</span>
										<span className="value">{invoice.items.length}</span>
									</div>
									<div className="detail-item">
										<span className="label">Created:</span>
										<span className="value">
											{new Date(invoice.createdAt).toLocaleDateString()}
										</span>
									</div>
								</div>
								{invoice.notes && (
									<div className="invoice-notes">
										<strong>Notes:</strong> {invoice.notes}
									</div>
								)}
							</div>
							<div className="invoice-actions">
								<button
									className="view-btn"
									onClick={() => setSelectedInvoice(invoice)}>
									View Details
								</button>
								{invoice.status === "PENDING" && (
									<button
										className="pay-btn"
										onClick={() => handlePayInvoice(invoice)}>
										Mark as Paid
									</button>
								)}
							</div>
						</div>
					))
				)}
			</div>

			{/* Invoice Details Modal */}
			{selectedInvoice && (
				<div className="modal-overlay" onClick={() => setSelectedInvoice(null)}>
					<div
						className="modal-content invoice-details-modal"
						onClick={(e) => e.stopPropagation()}>
						<div className="modal-header">
							<h3>Invoice #{selectedInvoice.invoiceNumber}</h3>
							<button
								className="modal-close-btn"
								onClick={() => setSelectedInvoice(null)}>
								×
							</button>
						</div>
						<div className="invoice-full-details">
							<div className="invoice-info-section">
								<h4>Invoice Information</h4>
								<div className="info-grid">
									<div>
										<strong>Status:</strong> {selectedInvoice.status}
									</div>
									<div>
										<strong>Created:</strong>{" "}
										{new Date(selectedInvoice.createdAt).toLocaleDateString()}
									</div>
									<div>
										<strong>Due Date:</strong>{" "}
										{new Date(selectedInvoice.dueDate).toLocaleDateString()}
									</div>
									<div>
										<strong>Total:</strong>{" "}
										{formatCurrency(selectedInvoice.total)}
									</div>
								</div>
							</div>

							<div className="invoice-items-section">
								<h4>Items</h4>
								<div className="items-table">
									<div className="table-header">
										<span>Description</span>
										<span>Qty</span>
										<span>Unit Price</span>
										<span>Total</span>
									</div>
									{selectedInvoice.items.map((item) => (
										<div key={item.id} className="table-row">
											<span>{item.description}</span>
											<span>{item.quantity}</span>
											<span>{formatCurrency(item.unitPrice)}</span>
											<span>{formatCurrency(item.total)}</span>
										</div>
									))}
								</div>
								<div className="invoice-totals">
									<div className="total-row">
										<span>Subtotal:</span>
										<span>{formatCurrency(selectedInvoice.subtotal)}</span>
									</div>
									<div className="total-row">
										<span>VAT:</span>
										<span>{formatCurrency(selectedInvoice.taxAmount)}</span>
									</div>
									<div className="total-row final-total">
										<span>Total:</span>
										<span>{formatCurrency(selectedInvoice.total)}</span>
									</div>
								</div>
							</div>

							{selectedInvoice.notes && (
								<div className="invoice-notes-section">
									<h4>Notes</h4>
									<p>{selectedInvoice.notes}</p>
								</div>
							)}
						</div>
					</div>
				</div>
			)}
		</div>
	);
};

export default InvoiceManager;
