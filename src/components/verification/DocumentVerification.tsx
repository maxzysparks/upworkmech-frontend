import React, { useState, useRef } from "react";
import { useVerification } from "../../hooks/useVerification";
import {
	Upload,
	FileText,
	CheckCircle,
	AlertCircle,
	Clock,
	X,
	Eye,
	Download,
	Camera,
	Trash2,
} from "lucide-react";
import { DocumentType, DocumentUpload } from "../../types/verification";
import "./DocumentVerification.css";

interface DocumentVerificationProps {
	onDocumentUploaded?: (document: DocumentUpload) => void;
}

const DocumentVerification: React.FC<DocumentVerificationProps> = ({
	onDocumentUploaded,
}) => {
	const { documents, uploadDocument, deleteDocument, loading } =
		useVerification();
	const [activeUpload, setActiveUpload] = useState<DocumentType | null>(null);
	const [selectedFiles, setSelectedFiles] = useState<{ [key: string]: File }>(
		{}
	);
	const [previewUrls, setPreviewUrls] = useState<{ [key: string]: string }>({});
	const fileInputRefs = useRef<{ [key: string]: HTMLInputElement | null }>({});

	const documentTypes: {
		type: DocumentType;
		label: string;
		description: string;
		required: boolean;
	}[] = [
		{
			type: "NATIONAL_ID",
			label: "National ID Card",
			description: "Government-issued national identity card",
			required: true,
		},
		{
			type: "INTERNATIONAL_PASSPORT",
			label: "International Passport",
			description: "Valid international passport",
			required: false,
		},
		{
			type: "DRIVERS_LICENSE",
			label: "Driver's License",
			description: "Valid driver's license",
			required: false,
		},
		{
			type: "VOTERS_CARD",
			label: "Voter's Card",
			description: "Permanent voter's card (PVC)",
			required: false,
		},
		{
			type: "PROFESSIONAL_LICENSE",
			label: "Professional License",
			description: "Professional certification or license",
			required: false,
		},
		{
			type: "CERTIFICATION",
			label: "Skills Certification",
			description: "Industry certification or diploma",
			required: false,
		},
		{
			type: "TAX_ID",
			label: "Tax Identification",
			description: "Tax identification number certificate",
			required: false,
		},
		{
			type: "BUSINESS_REGISTRATION",
			label: "Business Registration",
			description: "Business registration certificate",
			required: false,
		},
	];

	const getStatusIcon = (status: string) => {
		switch (status) {
			case "APPROVED":
				return <CheckCircle className="w-5 h-5 text-green-500" />;
			case "PENDING":
			case "IN_REVIEW":
				return <Clock className="w-5 h-5 text-yellow-500" />;
			case "REJECTED":
				return <AlertCircle className="w-5 h-5 text-red-500" />;
			default:
				return <FileText className="w-5 h-5 text-gray-400" />;
		}
	};

	const getStatusColor = (status: string) => {
		switch (status) {
			case "APPROVED":
				return "text-green-600 bg-green-50 border-green-200";
			case "PENDING":
			case "IN_REVIEW":
				return "text-yellow-600 bg-yellow-50 border-yellow-200";
			case "REJECTED":
				return "text-red-600 bg-red-50 border-red-200";
			default:
				return "text-gray-600 bg-gray-50 border-gray-200";
		}
	};

	const handleFileSelect = (
		documentType: DocumentType,
		event: React.ChangeEvent<HTMLInputElement>
	) => {
		const file = event.target.files?.[0];
		if (!file) return;

		// Validate file type
		const allowedTypes = [
			"image/jpeg",
			"image/jpg",
			"image/png",
			"application/pdf",
		];
		if (!allowedTypes.includes(file.type)) {
			alert("Please upload only JPEG, PNG, or PDF files");
			return;
		}

		// Validate file size (5MB max)
		const maxSize = 5 * 1024 * 1024;
		if (file.size > maxSize) {
			alert("File size must be less than 5MB");
			return;
		}

		setSelectedFiles((prev) => ({ ...prev, [documentType]: file }));

		// Create preview URL for images
		if (file.type.startsWith("image/")) {
			const url = URL.createObjectURL(file);
			setPreviewUrls((prev) => ({ ...prev, [documentType]: url }));
		}
	};

	const handleUpload = async (documentType: DocumentType) => {
		const file = selectedFiles[documentType];
		if (!file) return;

		try {
			const result = await uploadDocument(documentType, [file]);
			if (result) {
				// Clear the selected file
				setSelectedFiles((prev) => {
					const newFiles = { ...prev };
					delete newFiles[documentType];
					return newFiles;
				});

				// Clear preview URL
				if (previewUrls[documentType]) {
					URL.revokeObjectURL(previewUrls[documentType]);
					setPreviewUrls((prev) => {
						const newUrls = { ...prev };
						delete newUrls[documentType];
						return newUrls;
					});
				}

				setActiveUpload(null);

				// The result is DocumentUploadResponse, not DocumentUpload
				// We'll let the parent component handle this if needed
				// if (onDocumentUploaded) {
				//   onDocumentUploaded(result);
				// }
			}
		} catch (error) {
			console.error("Upload failed:", error);
		}
	};

	const handleDelete = async (documentId: string) => {
		if (window.confirm("Are you sure you want to delete this document?")) {
			try {
				await deleteDocument(documentId);
			} catch (error) {
				console.error("Delete failed:", error);
			}
		}
	};

	const cancelUpload = (documentType: DocumentType) => {
		setSelectedFiles((prev) => {
			const newFiles = { ...prev };
			delete newFiles[documentType];
			return newFiles;
		});

		if (previewUrls[documentType]) {
			URL.revokeObjectURL(previewUrls[documentType]);
			setPreviewUrls((prev) => {
				const newUrls = { ...prev };
				delete newUrls[documentType];
				return newUrls;
			});
		}

		setActiveUpload(null);
	};

	const existingDocuments = documents.documents || [];

	return (
		<div className="document-verification">
			<div className="document-verification-header">
				<h2 className="text-2xl font-bold text-gray-900">
					Document Verification
				</h2>
				<p className="text-gray-600 mt-2">
					Upload your identity documents to verify your account. All documents
					are securely encrypted and stored.
				</p>
			</div>

			<div className="document-types-grid">
				{documentTypes.map((docType) => {
					const existingDoc = existingDocuments.find(
						(doc) => doc.documentType === docType.type
					);
					const selectedFile = selectedFiles[docType.type];
					const previewUrl = previewUrls[docType.type];
					const isUploading = loading && activeUpload === docType.type;

					return (
						<div
							className={`document-card ${
								existingDoc
									? getStatusColor(existingDoc.verificationStatus)
									: ""
							}`}>
							<div className="document-card-header">
								<div className="flex items-center gap-3">
									{getStatusIcon(
										existingDoc?.verificationStatus || "NOT_UPLOADED"
									)}
									<div>
										<h3 className="font-semibold">{docType.label}</h3>
										{docType.required && (
											<span className="required-badge">Required</span>
										)}
									</div>
								</div>

								{existingDoc && (
									<div className="document-actions">
										<button
											onClick={() =>
												window.open(existingDoc.documentImages[0], "_blank")
											}
											className="action-btn view-btn"
											title="View document">
											<Eye className="w-4 h-4" />
										</button>
										<button
											onClick={() =>
												window.open(
													existingDoc.documentImages[0] + "?download=true",
													"_blank"
												)
											}
											className="action-btn download-btn"
											title="Download document">
											<Download className="w-4 h-4" />
										</button>
										<button
											onClick={() => handleDelete(existingDoc.id)}
											className="action-btn delete-btn"
											title="Delete document">
											<Trash2 className="w-4 h-4" />
										</button>
									</div>
								)}
							</div>

							<p className="document-description">{docType.description}</p>

							{existingDoc && (
								<div className="document-status">
									<span
										className={`status-badge ${getStatusColor(
											existingDoc.verificationStatus
										)}`}>
										{existingDoc.verificationStatus.replace("_", " ")}
									</span>
									<span className="upload-date">
										Uploaded:{" "}
										{new Date(existingDoc.createdAt).toLocaleDateString()}
									</span>
									{existingDoc.rejectionReason && (
										<p className="rejection-reason">
											<AlertCircle className="w-4 h-4" />
											{existingDoc.rejectionReason}
										</p>
									)}
								</div>
							)}

							{selectedFile && (
								<div className="selected-file-preview">
									{previewUrl && (
										<img
											src={previewUrl}
											alt="Document preview"
											className="preview-image"
										/>
									)}
									<div className="file-info">
										<p className="file-name">{selectedFile.name}</p>
										<p className="file-size">
											{(selectedFile.size / 1024 / 1024).toFixed(2)} MB
										</p>
									</div>
									<div className="upload-actions">
										<button
											onClick={() => handleUpload(docType.type)}
											disabled={isUploading}
											className="upload-btn">
											{isUploading ? (
												<>
													<div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
													Uploading...
												</>
											) : (
												<>
													<Upload className="w-4 h-4 mr-2" />
													Upload
												</>
											)}
										</button>
										<button
											onClick={() => cancelUpload(docType.type)}
											className="cancel-btn"
											title="Cancel upload"
											aria-label="Cancel upload">
											<X className="w-4 h-4" />
										</button>
									</div>
								</div>
							)}

							{!existingDoc && !selectedFile && (
								<div className="upload-area">
									<input
										ref={(el) => {
											fileInputRefs.current[docType.type] = el;
										}}
										type="file"
										accept="image/jpeg,image/jpg,image/png,application/pdf"
										onChange={(e) => handleFileSelect(docType.type, e)}
										className="hidden-file-input"
										aria-label={`Select ${docType.label} file`}
										title={`Select ${docType.label} file`}
									/>
									<button
										onClick={() => {
											setActiveUpload(docType.type);
											fileInputRefs.current[docType.type]?.click();
										}}
										className="upload-trigger"
										title={`Upload ${docType.label}`}
										aria-label={`Upload ${docType.label}`}>
										<Camera className="w-6 h-6 mb-2" />
										<span>Upload {docType.label}</span>
										<small>JPEG, PNG, or PDF (max 5MB)</small>
									</button>
								</div>
							)}

							{existingDoc && existingDoc.verificationStatus === "REJECTED" && (
								<div className="reupload-section">
									<input
										ref={(el) => {
											fileInputRefs.current[`${docType.type}_reupload`] = el;
										}}
										type="file"
										accept="image/jpeg,image/jpg,image/png,application/pdf"
										onChange={(e) => handleFileSelect(docType.type, e)}
										className="hidden-file-input"
										aria-label={`Reupload ${docType.label} file`}
										title={`Reupload ${docType.label} file`}
									/>
									<button
										onClick={() => {
											setActiveUpload(docType.type);
											fileInputRefs.current[
												`${docType.type}_reupload`
											]?.click();
										}}
										className="reupload-btn">
										<Upload className="w-4 h-4 mr-2" />
										Upload New Document
									</button>
								</div>
							)}
						</div>
					);
				})}
			</div>

			<div className="verification-tips">
				<h3 className="tips-title">Document Upload Tips</h3>
				<ul className="tips-list">
					<li>Ensure documents are clear and all text is readable</li>
					<li>Take photos in good lighting conditions</li>
					<li>Documents should be valid and not expired</li>
					<li>All four corners of the document should be visible</li>
					<li>File size should not exceed 5MB</li>
					<li>Accepted formats: JPEG, PNG, PDF</li>
				</ul>
			</div>
		</div>
	);
};

export default DocumentVerification;
