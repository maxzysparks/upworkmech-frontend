import React, { useState } from "react";
import {
	FileUpload,
	PortfolioMedia,
	ImageOptimizer,
} from "../components/filemanagement";
import "./FileManagementDemo.css";

interface FileManagementDemoProps {
	className?: string;
}

export const FileManagementDemo: React.FC<FileManagementDemoProps> = ({
	className = "",
}) => {
	const [activeTab, setActiveTab] = useState<
		"upload" | "portfolio" | "optimizer"
	>("upload");

	const handleFileUpload = (files: File[]) => {
		console.log("Files uploaded:", files);
		// In a real app, you would send these to your backend
	};

	const handleOptimizedImages = (images: any[]) => {
		console.log("Images optimized:", images);
		// In a real app, you would save these optimized images
	};

	const tabs = [
		{
			id: "upload" as const,
			label: "File Upload",
			icon: "📤",
			description: "Drag & drop file upload with validation",
		},
		{
			id: "portfolio" as const,
			label: "Portfolio Media",
			icon: "🖼️",
			description: "Manage portfolio images and documents",
		},
		{
			id: "optimizer" as const,
			label: "Image Optimizer",
			icon: "⚡",
			description: "Compress and optimize images for web",
		},
	];

	return (
		<div className={`file-management-demo ${className}`}>
			{/* Header */}
			<div className="demo-header">
				<h1>File Management System</h1>
				<p>
					Complete file upload, portfolio management, and image optimization
					solution
				</p>
			</div>

			{/* Tabs */}
			<div className="demo-tabs">
				{tabs.map((tab) => (
					<button
						key={tab.id}
						onClick={() => setActiveTab(tab.id)}
						className={`demo-tab ${activeTab === tab.id ? "active" : ""}`}>
						<span className="tab-icon">{tab.icon}</span>
						<div className="tab-content">
							<span className="tab-label">{tab.label}</span>
							<span className="tab-description">{tab.description}</span>
						</div>
					</button>
				))}
			</div>

			{/* Content */}
			<div className="demo-content">
				{activeTab === "upload" && (
					<div className="demo-section">
						<h2>File Upload Component</h2>
						<p>
							A comprehensive file upload component with drag & drop support,
							file validation, progress tracking, and preview functionality.
						</p>

						<div className="component-demo">
							<FileUpload
								onFileUpload={handleFileUpload}
								acceptedTypes={["image/*", ".pdf", ".doc", ".docx"]}
								maxFileSize={10}
								maxFiles={5}
								multiple={true}
							/>
						</div>

						<div className="feature-list">
							<h3>Features:</h3>
							<ul>
								<li>✅ Drag & drop interface</li>
								<li>✅ File type validation</li>
								<li>✅ Size limit enforcement</li>
								<li>✅ Upload progress tracking</li>
								<li>✅ Image preview generation</li>
								<li>✅ Multiple file support</li>
								<li>✅ Error handling & feedback</li>
							</ul>
						</div>
					</div>
				)}

				{activeTab === "portfolio" && (
					<div className="demo-section">
						<h2>Portfolio Media Manager</h2>
						<p>
							Complete portfolio management system with categorization, search,
							sorting, and batch operations for mechanic portfolios.
						</p>

						<div className="component-demo">
							<PortfolioMedia
								onMediaUpdate={(media) =>
									console.log("Portfolio updated:", media)
								}
							/>
						</div>

						<div className="feature-list">
							<h3>Features:</h3>
							<ul>
								<li>✅ Category-based organization</li>
								<li>✅ Search and filter functionality</li>
								<li>✅ Grid and list view modes</li>
								<li>✅ File metadata management</li>
								<li>✅ Tag system for categorization</li>
								<li>✅ Batch selection and operations</li>
								<li>✅ File download capabilities</li>
								<li>✅ Preview and thumbnail generation</li>
							</ul>
						</div>
					</div>
				)}

				{activeTab === "optimizer" && (
					<div className="demo-section">
						<h2>Image Optimizer</h2>
						<p>
							Advanced image compression and optimization tool to reduce file
							sizes while maintaining quality for faster web performance.
						</p>

						<div className="component-demo">
							<ImageOptimizer
								onOptimizedImages={handleOptimizedImages}
								defaultSettings={{
									quality: 85,
									maxWidth: 1920,
									maxHeight: 1080,
									format: "jpeg",
								}}
							/>
						</div>

						<div className="feature-list">
							<h3>Features:</h3>
							<ul>
								<li>✅ Adjustable quality settings</li>
								<li>✅ Automatic image resizing</li>
								<li>✅ Multiple format support (JPEG, WebP, PNG)</li>
								<li>✅ Batch optimization</li>
								<li>✅ Compression ratio visualization</li>
								<li>✅ Before/after comparison</li>
								<li>✅ Individual and bulk downloads</li>
								<li>✅ Real-time optimization progress</li>
							</ul>
						</div>
					</div>
				)}
			</div>

			{/* Integration Notes */}
			<div className="integration-notes">
				<h3>Backend Integration Requirements</h3>
				<div className="notes-grid">
					<div className="note-card">
						<h4>🔧 File Storage</h4>
						<ul>
							<li>AWS S3 / Google Cloud Storage</li>
							<li>Local filesystem with backups</li>
							<li>CDN integration for fast delivery</li>
						</ul>
					</div>

					<div className="note-card">
						<h4>🔒 Security</h4>
						<ul>
							<li>File type validation on server</li>
							<li>Virus scanning for uploads</li>
							<li>Access control and permissions</li>
						</ul>
					</div>

					<div className="note-card">
						<h4>⚡ Processing</h4>
						<ul>
							<li>Server-side image optimization</li>
							<li>Thumbnail generation</li>
							<li>Metadata extraction</li>
						</ul>
					</div>

					<div className="note-card">
						<h4>📊 Database</h4>
						<ul>
							<li>File metadata storage</li>
							<li>User portfolio associations</li>
							<li>Category and tag management</li>
						</ul>
					</div>
				</div>
			</div>
		</div>
	);
};

export default FileManagementDemo;
