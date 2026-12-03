import React, { useState, useRef, useCallback } from "react";
import "./ImageOptimizer.css";

// ================== INTERFACES ==================

interface OptimizationSettings {
	quality: number;
	maxWidth: number;
	maxHeight: number;
	format: "jpeg" | "webp" | "png";
	progressive: boolean;
}

interface OptimizedImage {
	original: File;
	optimized: Blob;
	originalSize: number;
	optimizedSize: number;
	compressionRatio: number;
	width: number;
	height: number;
	preview: string;
}

interface ImageOptimizerProps {
	onOptimizedImages?: (images: OptimizedImage[]) => void;
	defaultSettings?: Partial<OptimizationSettings>;
	className?: string;
}

// ================== DEFAULT SETTINGS ==================

const defaultOptimizationSettings: OptimizationSettings = {
	quality: 85,
	maxWidth: 1920,
	maxHeight: 1080,
	format: "jpeg",
	progressive: true,
};

// ================== UTILITY FUNCTIONS ==================

const formatFileSize = (bytes: number): string => {
	if (bytes === 0) return "0 Bytes";
	const k = 1024;
	const sizes = ["Bytes", "KB", "MB", "GB"];
	const i = Math.floor(Math.log(bytes) / Math.log(k));
	return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
};

const calculateCompressionRatio = (
	original: number,
	optimized: number
): number => {
	return Math.round(((original - optimized) / original) * 100);
};

const loadImage = (file: File): Promise<HTMLImageElement> => {
	return new Promise((resolve, reject) => {
		const img = new Image();
		img.onload = () => resolve(img);
		img.onerror = reject;
		img.src = URL.createObjectURL(file);
	});
};

const resizeImage = (
	img: HTMLImageElement,
	maxWidth: number,
	maxHeight: number
): { width: number; height: number } => {
	let { width, height } = img;

	// Calculate new dimensions while maintaining aspect ratio
	if (width > maxWidth) {
		height = (height * maxWidth) / width;
		width = maxWidth;
	}

	if (height > maxHeight) {
		width = (width * maxHeight) / height;
		height = maxHeight;
	}

	return { width: Math.round(width), height: Math.round(height) };
};

const optimizeImage = async (
	file: File,
	settings: OptimizationSettings
): Promise<OptimizedImage> => {
	const img = await loadImage(file);
	const { width, height } = resizeImage(
		img,
		settings.maxWidth,
		settings.maxHeight
	);

	const canvas = document.createElement("canvas");
	const ctx = canvas.getContext("2d");

	if (!ctx) {
		throw new Error("Failed to get canvas context");
	}

	canvas.width = width;
	canvas.height = height;

	// Draw image on canvas with new dimensions
	ctx.drawImage(img, 0, 0, width, height);

	// Convert to blob with optimization settings
	const optimizedBlob = await new Promise<Blob>((resolve, reject) => {
		const mimeType = `image/${settings.format}`;
		const quality = settings.quality / 100;

		canvas.toBlob(
			(blob) => {
				if (blob) {
					resolve(blob);
				} else {
					reject(new Error("Failed to optimize image"));
				}
			},
			mimeType,
			quality
		);
	});

	// Create preview URL
	const preview = canvas.toDataURL("image/jpeg", 0.8);

	// Clean up
	URL.revokeObjectURL(img.src);

	return {
		original: file,
		optimized: optimizedBlob,
		originalSize: file.size,
		optimizedSize: optimizedBlob.size,
		compressionRatio: calculateCompressionRatio(file.size, optimizedBlob.size),
		width,
		height,
		preview,
	};
};

// ================== MAIN COMPONENT ==================

export const ImageOptimizer: React.FC<ImageOptimizerProps> = ({
	onOptimizedImages,
	defaultSettings = {},
	className = "",
}) => {
	const [settings, setSettings] = useState<OptimizationSettings>({
		...defaultOptimizationSettings,
		...defaultSettings,
	});
	const [originalImages, setOriginalImages] = useState<File[]>([]);
	const [optimizedImages, setOptimizedImages] = useState<OptimizedImage[]>([]);
	const [isOptimizing, setIsOptimizing] = useState(false);
	const [progress, setProgress] = useState(0);
	const fileInputRef = useRef<HTMLInputElement>(null);

	// Handle file selection
	const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
		const files = Array.from(e.target.files || []);
		const imageFiles = files.filter((file) => file.type.startsWith("image/"));

		setOriginalImages(imageFiles);
		setOptimizedImages([]);

		// Reset input value
		e.target.value = "";
	};

	// Handle optimization
	const handleOptimize = useCallback(async () => {
		if (originalImages.length === 0) return;

		setIsOptimizing(true);
		setProgress(0);

		const optimizedResults: OptimizedImage[] = [];

		for (let i = 0; i < originalImages.length; i++) {
			try {
				const optimized = await optimizeImage(originalImages[i], settings);
				optimizedResults.push(optimized);
				setProgress(((i + 1) / originalImages.length) * 100);
			} catch (error) {
				console.error("Failed to optimize image:", error);
			}
		}

		setOptimizedImages(optimizedResults);
		setIsOptimizing(false);

		if (onOptimizedImages) {
			onOptimizedImages(optimizedResults);
		}
	}, [originalImages, settings, onOptimizedImages]);

	// Handle settings change
	const handleSettingChange = (key: keyof OptimizationSettings, value: any) => {
		setSettings((prev) => ({ ...prev, [key]: value }));
	};

	// Download optimized images
	const downloadOptimized = (optimizedImage: OptimizedImage) => {
		const url = URL.createObjectURL(optimizedImage.optimized);
		const a = document.createElement("a");
		a.href = url;
		a.download = `optimized_${optimizedImage.original.name}`;
		document.body.appendChild(a);
		a.click();
		document.body.removeChild(a);
		URL.revokeObjectURL(url);
	};

	// Download all optimized images as zip (simplified - would need zip library)
	const downloadAllOptimized = () => {
		optimizedImages.forEach((img, index) => {
			setTimeout(() => downloadOptimized(img), index * 100);
		});
	};

	// Clear all images
	const clearImages = () => {
		setOriginalImages([]);
		setOptimizedImages([]);
		setProgress(0);
	};

	// Calculate total compression
	const totalOriginalSize = optimizedImages.reduce(
		(sum, img) => sum + img.originalSize,
		0
	);
	const totalOptimizedSize = optimizedImages.reduce(
		(sum, img) => sum + img.optimizedSize,
		0
	);
	const totalCompressionRatio =
		totalOriginalSize > 0
			? calculateCompressionRatio(totalOriginalSize, totalOptimizedSize)
			: 0;

	return (
		<div className={`image-optimizer ${className}`}>
			{/* Header */}
			<div className="optimizer-header">
				<h2>Image Optimizer</h2>
				<p>Compress and optimize images for web use</p>
			</div>

			{/* Upload Section */}
			<div className="upload-section">
				<input
					ref={fileInputRef}
					type="file"
					multiple
					accept="image/*"
					onChange={handleFileSelect}
					className="file-input"
					aria-label="Select images to optimize"
				/>

				<button
					type="button"
					onClick={() => fileInputRef.current?.click()}
					className="upload-btn"
					disabled={isOptimizing}>
					📁 Select Images
				</button>

				{originalImages.length > 0 && (
					<div className="upload-info">
						<span>{originalImages.length} images selected</span>
						<button
							type="button"
							onClick={clearImages}
							className="clear-btn"
							disabled={isOptimizing}>
							Clear
						</button>
					</div>
				)}
			</div>

			{/* Settings */}
			{originalImages.length > 0 && (
				<div className="settings-section">
					<h3>Optimization Settings</h3>

					<div className="settings-grid">
						<div className="setting-group">
							<label htmlFor="quality">Quality: {settings.quality}%</label>
							<input
								id="quality"
								type="range"
								min="10"
								max="100"
								value={settings.quality}
								onChange={(e) =>
									handleSettingChange("quality", parseInt(e.target.value))
								}
								className="range-input"
								disabled={isOptimizing}
							/>
						</div>

						<div className="setting-group">
							<label htmlFor="maxWidth">Max Width (px)</label>
							<input
								id="maxWidth"
								type="number"
								min="100"
								max="4000"
								value={settings.maxWidth}
								onChange={(e) =>
									handleSettingChange("maxWidth", parseInt(e.target.value))
								}
								className="number-input"
								disabled={isOptimizing}
							/>
						</div>

						<div className="setting-group">
							<label htmlFor="maxHeight">Max Height (px)</label>
							<input
								id="maxHeight"
								type="number"
								min="100"
								max="4000"
								value={settings.maxHeight}
								onChange={(e) =>
									handleSettingChange("maxHeight", parseInt(e.target.value))
								}
								className="number-input"
								disabled={isOptimizing}
							/>
						</div>

						<div className="setting-group">
							<label htmlFor="format">Output Format</label>
							<select
								id="format"
								value={settings.format}
								onChange={(e) => handleSettingChange("format", e.target.value)}
								className="format-select"
								disabled={isOptimizing}>
								<option value="jpeg">JPEG</option>
								<option value="webp">WebP</option>
								<option value="png">PNG</option>
							</select>
						</div>
					</div>

					<div className="settings-actions">
						<button
							type="button"
							onClick={handleOptimize}
							className="optimize-btn"
							disabled={isOptimizing || originalImages.length === 0}>
							{isOptimizing ? "🔄 Optimizing..." : "⚡ Optimize Images"}
						</button>

						{optimizedImages.length > 0 && (
							<button
								type="button"
								onClick={downloadAllOptimized}
								className="download-all-btn">
								📥 Download All
							</button>
						)}
					</div>
				</div>
			)}

			{/* Progress */}
			{isOptimizing && (
				<div className="progress-section">
					<div className="progress-bar">
						<div
							className="progress-fill"
							data-progress={Math.round(progress)}
						/>
					</div>
					<span className="progress-text">
						{Math.round(progress)}% Complete
					</span>
				</div>
			)}

			{/* Results */}
			{optimizedImages.length > 0 && (
				<div className="results-section">
					<div className="results-header">
						<h3>Optimization Results</h3>
						<div className="total-savings">
							<span>
								Total Savings:{" "}
								{formatFileSize(totalOriginalSize - totalOptimizedSize)}
							</span>
							<span className="compression-ratio">
								({totalCompressionRatio}% reduction)
							</span>
						</div>
					</div>

					<div className="results-grid">
						{optimizedImages.map((img, index) => (
							<div key={index} className="result-item">
								<div className="result-preview">
									<img src={img.preview} alt={img.original.name} />
								</div>

								<div className="result-info">
									<h4 className="result-filename">{img.original.name}</h4>

									<div className="size-comparison">
										<div className="size-row">
											<span>Original:</span>
											<span>{formatFileSize(img.originalSize)}</span>
										</div>
										<div className="size-row">
											<span>Optimized:</span>
											<span>{formatFileSize(img.optimizedSize)}</span>
										</div>
										<div className="size-row savings">
											<span>Savings:</span>
											<span>{img.compressionRatio}%</span>
										</div>
									</div>

									<div className="dimensions">
										{img.width} × {img.height}px
									</div>

									<button
										type="button"
										onClick={() => downloadOptimized(img)}
										className="download-btn">
										📥 Download
									</button>
								</div>
							</div>
						))}
					</div>
				</div>
			)}
		</div>
	);
};

export default ImageOptimizer;
