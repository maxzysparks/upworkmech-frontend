import React, { useState, useRef, useCallback } from "react";
import "./FileUpload.css";

// ================== INTERFACES ==================

interface FileUploadProps {
	onFileUpload: (files: File[]) => void;
	acceptedTypes?: string[];
	maxFileSize?: number; // in MB
	maxFiles?: number;
	multiple?: boolean;
	disabled?: boolean;
	className?: string;
}

interface UploadedFile {
	file: File;
	id: string;
	progress: number;
	status: "pending" | "uploading" | "success" | "error";
	preview?: string;
	error?: string;
}

// ================== UTILITY FUNCTIONS ==================

const formatFileSize = (bytes: number): string => {
	if (bytes === 0) return "0 Bytes";
	const k = 1024;
	const sizes = ["Bytes", "KB", "MB", "GB"];
	const i = Math.floor(Math.log(bytes) / Math.log(k));
	return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
};

const isImageFile = (file: File): boolean => {
	return file.type.startsWith("image/");
};

const generateFileId = (): string => {
	return Date.now().toString(36) + Math.random().toString(36).substr(2);
};

const createFilePreview = (file: File): Promise<string> => {
	return new Promise((resolve, reject) => {
		if (!isImageFile(file)) {
			resolve("");
			return;
		}

		const reader = new FileReader();
		reader.onload = (e) => resolve(e.target?.result as string);
		reader.onerror = reject;
		reader.readAsDataURL(file);
	});
};

// ================== MAIN COMPONENT ==================

export const FileUpload: React.FC<FileUploadProps> = ({
	onFileUpload,
	acceptedTypes = ["image/*", ".pdf", ".doc", ".docx"],
	maxFileSize = 10, // 10MB default
	maxFiles = 5,
	multiple = true,
	disabled = false,
	className = "",
}) => {
	const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
	const [isDragOver, setIsDragOver] = useState(false);
	const [isUploading, setIsUploading] = useState(false);
	const fileInputRef = useRef<HTMLInputElement>(null);

	// Handle file validation
	const validateFile = useCallback(
		(file: File): string | null => {
			// Check file size
			if (file.size > maxFileSize * 1024 * 1024) {
				return `File size must be less than ${maxFileSize}MB`;
			}

			// Check file type if acceptedTypes is specified
			if (acceptedTypes.length > 0) {
				const isAccepted = acceptedTypes.some((type) => {
					if (type.startsWith(".")) {
						return file.name.toLowerCase().endsWith(type.toLowerCase());
					}
					return file.type.match(type);
				});

				if (!isAccepted) {
					return `File type not supported. Accepted: ${acceptedTypes.join(
						", "
					)}`;
				}
			}

			return null;
		},
		[maxFileSize, acceptedTypes]
	);

	// Handle file processing
	const processFiles = useCallback(
		async (files: FileList | File[]) => {
			const fileArray = Array.from(files);

			// Check max files limit
			if (uploadedFiles.length + fileArray.length > maxFiles) {
				alert(`Maximum ${maxFiles} files allowed`);
				return;
			}

			setIsUploading(true);

			const newFiles: UploadedFile[] = [];

			for (const file of fileArray) {
				const validation = validateFile(file);
				const fileId = generateFileId();

				if (validation) {
					newFiles.push({
						file,
						id: fileId,
						progress: 0,
						status: "error",
						error: validation,
					});
				} else {
					try {
						const preview = await createFilePreview(file);
						newFiles.push({
							file,
							id: fileId,
							progress: 0,
							status: "pending",
							preview,
						});
					} catch (error) {
						newFiles.push({
							file,
							id: fileId,
							progress: 0,
							status: "error",
							error: "Failed to process file",
						});
					}
				}
			}

			setUploadedFiles((prev) => [...prev, ...newFiles]);

			// Simulate upload progress for valid files
			const validFiles = newFiles.filter((f) => f.status === "pending");

			for (const uploadFile of validFiles) {
				setUploadedFiles((prev) =>
					prev.map((f) =>
						f.id === uploadFile.id ? { ...f, status: "uploading" } : f
					)
				);

				// Simulate upload progress
				for (let progress = 0; progress <= 100; progress += 10) {
					await new Promise((resolve) => setTimeout(resolve, 100));
					setUploadedFiles((prev) =>
						prev.map((f) => (f.id === uploadFile.id ? { ...f, progress } : f))
					);
				}

				setUploadedFiles((prev) =>
					prev.map((f) =>
						f.id === uploadFile.id
							? { ...f, status: "success", progress: 100 }
							: f
					)
				);
			}

			// Call parent callback with successful files
			const successfulFiles = validFiles.map((f) => f.file);
			if (successfulFiles.length > 0) {
				onFileUpload(successfulFiles);
			}

			setIsUploading(false);
		},
		[uploadedFiles.length, maxFiles, validateFile, onFileUpload]
	);

	// Handle drag and drop
	const handleDragOver = useCallback(
		(e: React.DragEvent) => {
			e.preventDefault();
			if (!disabled) {
				setIsDragOver(true);
			}
		},
		[disabled]
	);

	const handleDragLeave = useCallback((e: React.DragEvent) => {
		e.preventDefault();
		setIsDragOver(false);
	}, []);

	const handleDrop = useCallback(
		(e: React.DragEvent) => {
			e.preventDefault();
			setIsDragOver(false);

			if (disabled) return;

			const files = e.dataTransfer.files;
			if (files.length > 0) {
				processFiles(files);
			}
		},
		[disabled, processFiles]
	);

	// Handle file input change
	const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const files = e.target.files;
		if (files && files.length > 0) {
			processFiles(files);
		}
		// Reset input value to allow selecting the same file again
		e.target.value = "";
	};

	// Handle click to open file dialog
	const handleClick = () => {
		if (!disabled && fileInputRef.current) {
			fileInputRef.current.click();
		}
	};

	// Remove file
	const removeFile = (fileId: string) => {
		setUploadedFiles((prev) => prev.filter((f) => f.id !== fileId));
	};

	// Clear all files
	const clearAllFiles = () => {
		setUploadedFiles([]);
	};

	return (
		<div className={`file-upload ${className}`}>
			{/* Upload Area */}
			<div
				className={`upload-area ${isDragOver ? "drag-over" : ""} ${
					disabled ? "disabled" : ""
				}`}
				onDragOver={handleDragOver}
				onDragLeave={handleDragLeave}
				onDrop={handleDrop}
				onClick={handleClick}>
				<input
					ref={fileInputRef}
					type="file"
					multiple={multiple}
					accept={acceptedTypes.join(",")}
					onChange={handleFileInputChange}
					className="file-input"
					disabled={disabled}
					aria-label="File upload input"
					title="Select files to upload"
				/>

				<div className="upload-content">
					<div className="upload-icon">
						{isUploading ? (
							<div className="spinner">⟳</div>
						) : (
							<div className="upload-symbol">📁</div>
						)}
					</div>

					<div className="upload-text">
						<h3>Drop files here or click to browse</h3>
						<p>
							Supported formats: {acceptedTypes.join(", ")} • Max size:{" "}
							{maxFileSize}MB • Max files: {maxFiles}
						</p>
					</div>

					{uploadedFiles.length > 0 && (
						<button
							type="button"
							onClick={(e) => {
								e.stopPropagation();
								clearAllFiles();
							}}
							className="clear-all-btn"
							disabled={isUploading}>
							Clear All
						</button>
					)}
				</div>
			</div>

			{/* File List */}
			{uploadedFiles.length > 0 && (
				<div className="file-list">
					<h4>
						Uploaded Files ({uploadedFiles.length}/{maxFiles})
					</h4>

					<div className="files-grid">
						{uploadedFiles.map((uploadFile) => (
							<div
								key={uploadFile.id}
								className={`file-item ${uploadFile.status}`}>
								{/* File Preview */}
								<div className="file-preview">
									{uploadFile.preview ? (
										<img src={uploadFile.preview} alt={uploadFile.file.name} />
									) : (
										<div className="file-icon">
											{uploadFile.file.type.includes("pdf")
												? "📄"
												: uploadFile.file.type.includes("doc")
												? "📝"
												: "📎"}
										</div>
									)}
								</div>

								{/* File Info */}
								<div className="file-info">
									<div className="file-name" title={uploadFile.file.name}>
										{uploadFile.file.name}
									</div>
									<div className="file-size">
										{formatFileSize(uploadFile.file.size)}
									</div>

									{/* Progress Bar */}
									{uploadFile.status === "uploading" && (
										<div className="progress-bar">
											<div
												className="progress-fill"
												data-progress={uploadFile.progress}
											/>
										</div>
									)}

									{/* Status */}
									<div className="file-status">
										{uploadFile.status === "pending" && (
											<span className="status-pending">Pending</span>
										)}
										{uploadFile.status === "uploading" && (
											<span className="status-uploading">
												Uploading {uploadFile.progress}%
											</span>
										)}
										{uploadFile.status === "success" && (
											<span className="status-success">✓ Uploaded</span>
										)}
										{uploadFile.status === "error" && (
											<span className="status-error">✗ {uploadFile.error}</span>
										)}
									</div>
								</div>

								{/* Remove Button */}
								<button
									type="button"
									onClick={() => removeFile(uploadFile.id)}
									className="remove-file-btn"
									disabled={uploadFile.status === "uploading"}>
									×
								</button>
							</div>
						))}
					</div>
				</div>
			)}
		</div>
	);
};

export default FileUpload;
