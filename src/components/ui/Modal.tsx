import React, { useEffect, useRef } from "react";
import { X } from "lucide-react";

export interface ModalProps {
	isOpen: boolean;
	onClose: () => void;
	title?: string;
	children: React.ReactNode;
	size?: "sm" | "md" | "lg" | "xl" | "full" | "wide";
	showCloseButton?: boolean;
	closeOnOverlayClick?: boolean;
	closeOnEscape?: boolean;
	className?: string;
	overlayClassName?: string;
	contentClassName?: string;
	headerClassName?: string;
	footerClassName?: string;
	footer?: React.ReactNode;
	preventScroll?: boolean;
	position?: "center" | "top" | "bottom";
}

const sizeClasses = {
	sm: "max-w-sm",
	md: "max-w-md min-h-[400px]",
	lg: "max-w-lg min-h-[500px]",
	xl: "max-w-xl min-h-[600px]",
	full: "max-w-full mx-4 min-h-[70vh]",
	wide: "max-w-4xl min-h-[80vh] w-full",
};

const positionClasses = {
	center: "items-center justify-center",
	top: "items-start justify-center pt-20",
	bottom: "items-end justify-center pb-16",
};

export const Modal: React.FC<ModalProps> = ({
	isOpen,
	onClose,
	title,
	children,
	size = "md",
	showCloseButton = true,
	closeOnOverlayClick = true,
	closeOnEscape = true,
	className = "",
	overlayClassName = "",
	contentClassName = "",
	headerClassName = "",
	footerClassName = "",
	footer,
	preventScroll = true,
	position = "center",
}) => {
	const modalRef = useRef<HTMLDivElement>(null);
	const previousActiveElement = useRef<HTMLElement | null>(null);

	useEffect(() => {
		if (isOpen) {
			// Store the previously focused element
			previousActiveElement.current = document.activeElement as HTMLElement;

			// Focus the modal
			if (modalRef.current) {
				modalRef.current.focus();
			}

			// Prevent body scroll if enabled
			if (preventScroll) {
				document.body.style.overflow = "hidden";
			}
		} else {
			// Restore body scroll
			if (preventScroll) {
				document.body.style.overflow = "unset";
			}

			// Restore focus to previously focused element
			if (previousActiveElement.current) {
				previousActiveElement.current.focus();
			}
		}

		return () => {
			if (preventScroll) {
				document.body.style.overflow = "unset";
			}
		};
	}, [isOpen, preventScroll]);

	useEffect(() => {
		const handleEscape = (event: KeyboardEvent) => {
			if (event.key === "Escape" && closeOnEscape && isOpen) {
				onClose();
			}
		};

		if (isOpen) {
			document.addEventListener("keydown", handleEscape);
		}

		return () => {
			document.removeEventListener("keydown", handleEscape);
		};
	}, [isOpen, closeOnEscape, onClose]);

	const handleOverlayClick = (event: React.MouseEvent<HTMLDivElement>) => {
		if (event.target === event.currentTarget && closeOnOverlayClick) {
			onClose();
		}
	};

	const handleContentClick = (event: React.MouseEvent<HTMLDivElement>) => {
		event.stopPropagation();
	};

	if (!isOpen) return null;

	return (
		<div
			className={`fixed inset-0 z-50 flex ${positionClasses[position]} p-4 ${overlayClassName}`}
			onClick={handleOverlayClick}
			role="dialog"
			aria-modal="true"
			aria-labelledby={title ? "modal-title" : undefined}>
			{/* Backdrop */}
			<div className="absolute inset-0 bg-black bg-opacity-50 transition-opacity" />

			{/* Modal content */}
			<div
				ref={modalRef}
				className={`relative w-full ${sizeClasses[size]} max-h-[95vh] bg-white rounded-lg shadow-xl transform transition-all opacity-100 modal-content-solid flex flex-col ${className}`}
				onClick={handleContentClick}
				tabIndex={-1}>
				{/* Header */}
				{(title || showCloseButton) && (
					<div
						className={`flex items-center justify-between p-6 border-b border-gray-200 ${headerClassName}`}>
						{title && (
							<h2
								id="modal-title"
								className="text-xl font-semibold text-gray-900">
								{title}
							</h2>
						)}
						{showCloseButton && (
							<button
								onClick={onClose}
								className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
								aria-label="Close modal">
								<X size={20} />
							</button>
						)}
					</div>
				)}

				{/* Content */}
				<div className={`p-6 overflow-y-auto flex-1 ${contentClassName}`}>
					{children}
				</div>

				{/* Footer */}
				{footer && (
					<div
						className={`flex items-center justify-end gap-3 p-6 border-t border-gray-200 ${footerClassName}`}>
						{footer}
					</div>
				)}
			</div>
		</div>
	);
};

// Predefined modal variants for common use cases
export const ConfirmationModal: React.FC<{
	isOpen: boolean;
	onClose: () => void;
	onConfirm: () => void;
	title: string;
	message: string;
	confirmText?: string;
	cancelText?: string;
	variant?: "danger" | "warning" | "info";
}> = ({
	isOpen,
	onClose,
	onConfirm,
	title,
	message,
	confirmText = "Confirm",
	cancelText = "Cancel",
	variant = "info",
}) => {
	const variantStyles = {
		danger: "bg-red-600 hover:bg-red-700 text-white",
		warning: "bg-yellow-600 hover:bg-yellow-700 text-white",
		info: "bg-blue-600 hover:bg-blue-700 text-white",
	};

	const footer = (
		<>
			<button
				onClick={onClose}
				className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
				{cancelText}
			</button>
			<button
				onClick={() => {
					onConfirm();
					onClose();
				}}
				className={`px-4 py-2 text-sm font-medium rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 ${variantStyles[variant]}`}>
				{confirmText}
			</button>
		</>
	);

	return (
		<Modal
			isOpen={isOpen}
			onClose={onClose}
			title={title}
			size="sm"
			footer={footer}>
			<p className="text-gray-700">{message}</p>
		</Modal>
	);
};

// Loading modal for async operations
export const LoadingModal: React.FC<{
	isOpen: boolean;
	message?: string;
}> = ({ isOpen, message = "Loading..." }) => {
	return (
		<Modal
			isOpen={isOpen}
			onClose={() => {}}
			showCloseButton={false}
			closeOnOverlayClick={false}
			closeOnEscape={false}
			size="sm"
			className="text-center">
			<div className="flex flex-col items-center gap-4">
				<div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
				<p className="text-gray-700">{message}</p>
			</div>
		</Modal>
	);
};

export default Modal;
