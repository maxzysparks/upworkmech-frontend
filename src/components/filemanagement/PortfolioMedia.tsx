import React, { useState } from "react";
import "./PortfolioMedia.css";

// ================== INTERFACES ==================

interface MediaFile {
	id: string;
	name: string;
	type: "image" | "video" | "document";
	url: string;
	thumbnail?: string;
	size: number;
	uploadDate: string;
	category: string;
	tags: string[];
	description?: string;
}

interface PortfolioMediaProps {
	onMediaUpdate?: (media: MediaFile[]) => void;
	initialMedia?: MediaFile[];
	allowedTypes?: string[];
	maxFileSize?: number;
	categories?: string[];
	className?: string;
}

interface MediaCategory {
	id: string;
	name: string;
	count: number;
	icon: string;
}

// ================== UTILITY FUNCTIONS ==================

const formatFileSize = (bytes: number): string => {
	if (bytes === 0) return "0 Bytes";
	const k = 1024;
	const sizes = ["Bytes", "KB", "MB", "GB"];
	const i = Math.floor(Math.log(bytes) / Math.log(k));
	return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
};

const formatDate = (dateString: string): string => {
	const date = new Date(dateString);
	return date.toLocaleDateString("en-US", {
		year: "numeric",
		month: "short",
		day: "numeric",
	});
};

const defaultCategories: MediaCategory[] = [
	{ id: "all", name: "All Media", count: 0, icon: "📁" },
	{ id: "projects", name: "Project Work", count: 0, icon: "🔧" },
	{ id: "certificates", name: "Certificates", count: 0, icon: "🏆" },
	{ id: "before-after", name: "Before/After", count: 0, icon: "🔄" },
	{ id: "tools", name: "Tools & Equipment", count: 0, icon: "🛠️" },
	{ id: "testimonials", name: "Testimonials", count: 0, icon: "💬" },
];

// ================== MOCK DATA ==================

const mockMediaFiles: MediaFile[] = [
	{
		id: "1",
		name: "engine_repair_before.jpg",
		type: "image",
		url: "/portfolio/engine_before.jpg",
		thumbnail: "/portfolio/thumbs/engine_before_thumb.jpg",
		size: 2048000,
		uploadDate: "2024-01-15",
		category: "before-after",
		tags: ["engine", "repair", "before"],
		description: "Engine condition before major overhaul",
	},
	{
		id: "2",
		name: "engine_repair_after.jpg",
		type: "image",
		url: "/portfolio/engine_after.jpg",
		thumbnail: "/portfolio/thumbs/engine_after_thumb.jpg",
		size: 1920000,
		uploadDate: "2024-01-16",
		category: "before-after",
		tags: ["engine", "repair", "after"],
		description: "Completed engine overhaul - like new condition",
	},
	{
		id: "3",
		name: "ase_certification.pdf",
		type: "document",
		url: "/portfolio/ase_cert.pdf",
		size: 512000,
		uploadDate: "2024-01-10",
		category: "certificates",
		tags: ["ASE", "certification", "qualification"],
		description: "ASE Master Technician Certification",
	},
	{
		id: "4",
		name: "diagnostic_tools.jpg",
		type: "image",
		url: "/portfolio/tools.jpg",
		thumbnail: "/portfolio/thumbs/tools_thumb.jpg",
		size: 1536000,
		uploadDate: "2024-01-12",
		category: "tools",
		tags: ["diagnostic", "tools", "equipment"],
		description: "Professional diagnostic equipment setup",
	},
];

// ================== MAIN COMPONENT ==================

export const PortfolioMedia: React.FC<PortfolioMediaProps> = ({
	onMediaUpdate,
	initialMedia = mockMediaFiles,
	allowedTypes = ["image/*", ".pdf", ".doc", ".docx", ".mp4", ".webm"],
	maxFileSize = 10,
	categories: propCategories = [],
	className = "",
}) => {
	const [mediaFiles, setMediaFiles] = useState<MediaFile[]>(initialMedia);
	const [selectedCategory, setSelectedCategory] = useState("all");
	const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
	const [sortBy, setSortBy] = useState<"date" | "name" | "size">("date");
	const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
	const [searchTerm, setSearchTerm] = useState("");
	const [selectedFiles, setSelectedFiles] = useState<string[]>([]);
	const [showUploadModal, setShowUploadModal] = useState(false);
	const [editingFile, setEditingFile] = useState<MediaFile | null>(null);

	// Calculate categories with counts
	const categoriesWithCounts = React.useMemo(() => {
		const cats = [...defaultCategories];

		cats.forEach((cat) => {
			if (cat.id === "all") {
				cat.count = mediaFiles.length;
			} else {
				cat.count = mediaFiles.filter(
					(file) => file.category === cat.id
				).length;
			}
		});

		return cats;
	}, [mediaFiles]);

	// Filter and sort media files
	const filteredMedia = React.useMemo(() => {
		let filtered = mediaFiles;

		// Filter by category
		if (selectedCategory !== "all") {
			filtered = filtered.filter((file) => file.category === selectedCategory);
		}

		// Filter by search term
		if (searchTerm) {
			const term = searchTerm.toLowerCase();
			filtered = filtered.filter(
				(file) =>
					file.name.toLowerCase().includes(term) ||
					file.description?.toLowerCase().includes(term) ||
					file.tags.some((tag) => tag.toLowerCase().includes(term))
			);
		}

		// Sort files
		filtered.sort((a, b) => {
			let comparison = 0;

			switch (sortBy) {
				case "name":
					comparison = a.name.localeCompare(b.name);
					break;
				case "size":
					comparison = a.size - b.size;
					break;
				case "date":
					comparison =
						new Date(a.uploadDate).getTime() - new Date(b.uploadDate).getTime();
					break;
			}

			return sortOrder === "asc" ? comparison : -comparison;
		});

		return filtered;
	}, [mediaFiles, selectedCategory, searchTerm, sortBy, sortOrder]);

	// Handle file deletion
	const handleDeleteFiles = () => {
		if (selectedFiles.length === 0) return;

		const confirmed = window.confirm(
			`Are you sure you want to delete ${selectedFiles.length} file(s)?`
		);

		if (confirmed) {
			const updatedFiles = mediaFiles.filter(
				(file) => !selectedFiles.includes(file.id)
			);
			setMediaFiles(updatedFiles);
			setSelectedFiles([]);

			if (onMediaUpdate) {
				onMediaUpdate(updatedFiles);
			}
		}
	};

	// Handle file selection
	const handleFileSelect = (fileId: string) => {
		setSelectedFiles((prev) =>
			prev.includes(fileId)
				? prev.filter((id) => id !== fileId)
				: [...prev, fileId]
		);
	};

	// Handle select all
	const handleSelectAll = () => {
		if (selectedFiles.length === filteredMedia.length) {
			setSelectedFiles([]);
		} else {
			setSelectedFiles(filteredMedia.map((file) => file.id));
		}
	};

	// Handle file edit
	const handleEditFile = (file: MediaFile) => {
		setEditingFile(file);
	};

	// Handle save edit
	const handleSaveEdit = (updatedFile: MediaFile) => {
		setMediaFiles((prev) =>
			prev.map((file) => (file.id === updatedFile.id ? updatedFile : file))
		);
		setEditingFile(null);

		if (onMediaUpdate) {
			onMediaUpdate(mediaFiles);
		}
	};

	return (
		<div className={`portfolio-media ${className}`}>
			{/* Header */}
			<div className="media-header">
				<div className="header-left">
					<h2>Portfolio Media</h2>
					<p>
						{filteredMedia.length} of {mediaFiles.length} files
					</p>
				</div>

				<div className="header-actions">
					<button
						type="button"
						onClick={() => setShowUploadModal(true)}
						className="upload-btn">
						📤 Upload Files
					</button>

					{selectedFiles.length > 0 && (
						<button
							type="button"
							onClick={handleDeleteFiles}
							className="delete-btn">
							🗑️ Delete ({selectedFiles.length})
						</button>
					)}
				</div>
			</div>

			{/* Controls */}
			<div className="media-controls">
				<div className="controls-left">
					{/* Search */}
					<div className="search-box">
						<input
							type="text"
							placeholder="Search files..."
							value={searchTerm}
							onChange={(e) => setSearchTerm(e.target.value)}
							className="search-input"
						/>
						<span className="search-icon">🔍</span>
					</div>

					{/* Category Filter */}
					<select
						value={selectedCategory}
						onChange={(e) => setSelectedCategory(e.target.value)}
						className="category-select"
						title="Filter by category">
						{categoriesWithCounts.map((category) => (
							<option key={category.id} value={category.id}>
								{category.icon} {category.name} ({category.count})
							</option>
						))}
					</select>
				</div>

				<div className="controls-right">
					{/* Select All */}
					<button
						type="button"
						onClick={handleSelectAll}
						className="select-all-btn">
						{selectedFiles.length === filteredMedia.length ? "☑️" : "☐"}
						Select All
					</button>

					{/* Sort */}
					<select
						value={`${sortBy}-${sortOrder}`}
						onChange={(e) => {
							const [by, order] = e.target.value.split("-");
							setSortBy(by as "date" | "name" | "size");
							setSortOrder(order as "asc" | "desc");
						}}
						className="sort-select"
						title="Sort files">
						<option value="date-desc">📅 Newest First</option>
						<option value="date-asc">📅 Oldest First</option>
						<option value="name-asc">🔤 Name A-Z</option>
						<option value="name-desc">🔤 Name Z-A</option>
						<option value="size-desc">📏 Largest First</option>
						<option value="size-asc">📏 Smallest First</option>
					</select>

					{/* View Mode */}
					<div className="view-toggle">
						<button
							type="button"
							onClick={() => setViewMode("grid")}
							className={`view-btn ${viewMode === "grid" ? "active" : ""}`}>
							⊞
						</button>
						<button
							type="button"
							onClick={() => setViewMode("list")}
							className={`view-btn ${viewMode === "list" ? "active" : ""}`}>
							☰
						</button>
					</div>
				</div>
			</div>

			{/* Media Grid/List */}
			<div className={`media-container ${viewMode}`}>
				{filteredMedia.length === 0 ? (
					<div className="empty-state">
						<div className="empty-icon">📁</div>
						<h3>No files found</h3>
						<p>
							{searchTerm
								? `No files match "${searchTerm}"`
								: selectedCategory !== "all"
								? `No files in this category`
								: "Upload some files to get started"}
						</p>
					</div>
				) : (
					filteredMedia.map((file) => (
						<div key={file.id} className={`media-item ${file.type}`}>
							{/* Selection Checkbox */}
							<div className="item-checkbox">
								<input
									type="checkbox"
									checked={selectedFiles.includes(file.id)}
									onChange={() => handleFileSelect(file.id)}
									aria-label={`Select ${file.name}`}
								/>
							</div>

							{/* Media Preview */}
							<div className="media-preview">
								{file.type === "image" ? (
									<img src={file.thumbnail || file.url} alt={file.name} />
								) : file.type === "video" ? (
									<video controls preload="metadata">
										<source src={file.url} />
										<track kind="captions" />
									</video>
								) : (
									<div className="document-icon">
										{file.name.toLowerCase().includes("pdf") ? "📄" : "📝"}
									</div>
								)}
							</div>

							{/* Media Info */}
							<div className="media-info">
								<h4 className="file-name" title={file.name}>
									{file.name}
								</h4>

								{file.description && (
									<p className="file-description">{file.description}</p>
								)}

								<div className="file-meta">
									<span className="file-size">{formatFileSize(file.size)}</span>
									<span className="file-date">
										{formatDate(file.uploadDate)}
									</span>
								</div>

								{file.tags.length > 0 && (
									<div className="file-tags">
										{file.tags.map((tag) => (
											<span key={tag} className="tag">
												#{tag}
											</span>
										))}
									</div>
								)}
							</div>

							{/* Actions */}
							<div className="media-actions">
								<button
									type="button"
									onClick={() => handleEditFile(file)}
									className="edit-btn"
									title="Edit file details">
									✏️
								</button>

								<button
									type="button"
									onClick={() => {
										// For cross-browser compatibility, open in new tab
										window.open(file.url, "_blank");
									}}
									className="download-btn"
									title="View/Download file">
									📥
								</button>

								<button
									type="button"
									onClick={() => setSelectedFiles([file.id])}
									className="delete-btn"
									title="Delete file">
									🗑️
								</button>
							</div>
						</div>
					))
				)}
			</div>

			{/* Upload Modal */}
			{showUploadModal && (
				<div className="modal-overlay">
					<div className="upload-modal">
						<div className="modal-header">
							<h3>Upload Media Files</h3>
							<button
								type="button"
								onClick={() => setShowUploadModal(false)}
								className="close-btn">
								×
							</button>
						</div>

						<div className="modal-content">
							<div className="upload-placeholder">
								<p>
									File upload functionality will be integrated with FileUpload
									component
								</p>
								<p>This is a placeholder for the upload interface</p>
								<button
									type="button"
									onClick={() => setShowUploadModal(false)}
									className="cancel-btn">
									Close
								</button>
							</div>
						</div>
					</div>
				</div>
			)}

			{/* Edit Modal */}
			{editingFile && (
				<div className="modal-overlay">
					<div className="edit-modal">
						<div className="modal-header">
							<h3>Edit File Details</h3>
							<button
								type="button"
								onClick={() => setEditingFile(null)}
								className="close-btn">
								×
							</button>
						</div>

						<div className="modal-content">
							<form
								onSubmit={(e) => {
									e.preventDefault();
									const formData = new FormData(e.currentTarget);
									const updatedFile: MediaFile = {
										...editingFile,
										description: formData.get("description") as string,
										category: formData.get("category") as string,
										tags: (formData.get("tags") as string)
											.split(",")
											.map((t) => t.trim())
											.filter((t) => t),
									};
									handleSaveEdit(updatedFile);
								}}>
								<div className="form-group">
									<label htmlFor="fileName">File Name</label>
									<input
										type="text"
										id="fileName"
										value={editingFile.name}
										readOnly
										className="form-input readonly"
									/>
								</div>

								<div className="form-group">
									<label htmlFor="fileDescription">Description</label>
									<textarea
										id="fileDescription"
										name="description"
										defaultValue={editingFile.description}
										placeholder="Add a description for this file..."
										className="form-textarea"
										rows={3}
									/>
								</div>

								<div className="form-group">
									<label htmlFor="fileCategory">Category</label>
									<select
										id="fileCategory"
										name="category"
										defaultValue={editingFile.category}
										className="form-select">
										{defaultCategories
											.filter((cat) => cat.id !== "all")
											.map((category) => (
												<option key={category.id} value={category.id}>
													{category.icon} {category.name}
												</option>
											))}
									</select>
								</div>

								<div className="form-group">
									<label htmlFor="fileTags">Tags (comma-separated)</label>
									<input
										type="text"
										id="fileTags"
										name="tags"
										defaultValue={editingFile.tags.join(", ")}
										placeholder="e.g. engine, repair, before"
										className="form-input"
									/>
								</div>

								<div className="form-actions">
									<button
										type="button"
										onClick={() => setEditingFile(null)}
										className="cancel-btn">
										Cancel
									</button>
									<button type="submit" className="save-btn">
										Save Changes
									</button>
								</div>
							</form>
						</div>
					</div>
				</div>
			)}
		</div>
	);
};

export default PortfolioMedia;
