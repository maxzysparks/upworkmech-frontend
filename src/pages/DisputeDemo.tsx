import React, { useState } from "react";
import DisputeFilingForm from "../components/dispute/DisputeFilingForm";
import Button from "../components/ui/Button";

export const DisputeDemo: React.FC = () => {
	const [showFilingForm, setShowFilingForm] = useState(false);

	const handleFileDispute = () => {
		setShowFilingForm(true);
	};

	const handleCloseForm = () => {
		setShowFilingForm(false);
	};

	const handleDisputeFiled = () => {
		setShowFilingForm(false);
		alert(
			"✅ Dispute filed successfully! You can view it in the Disputes page."
		);
	};

	return (
		<div className="p-8 max-w-4xl mx-auto">
			<div className="text-center mb-8">
				<h1 className="text-3xl font-bold text-gray-900 mb-4">
					🚀 Dispute Resolution System Demo
				</h1>
				<p className="text-lg text-gray-600 mb-6">
					Complete dispute management system for automotive services
				</p>
			</div>

			<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
				<div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
					<div className="text-center">
						<div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
							<span className="text-2xl">📋</span>
						</div>
						<h3 className="text-lg font-semibold text-gray-900 mb-2">
							File New Dispute
						</h3>
						<p className="text-gray-600 text-sm mb-4">
							Report issues with automotive services and initiate dispute
							resolution
						</p>
						<Button
							onClick={handleFileDispute}
							className="w-full bg-blue-600 hover:bg-blue-700 text-white">
							File Dispute
						</Button>
					</div>
				</div>

				<div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
					<div className="text-center">
						<div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
							<span className="text-2xl">📋</span>
						</div>
						<h3 className="text-lg font-semibold text-gray-900 mb-2">
							View Disputes
						</h3>
						<p className="text-gray-600 text-sm mb-4">
							Manage existing disputes, track progress, and communicate
						</p>
						<Button
							onClick={() => (window.location.href = "/disputes")}
							className="w-full bg-green-600 hover:bg-green-700 text-white">
							View All Disputes
						</Button>
					</div>
				</div>

				<div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
					<div className="text-center">
						<div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
							<span className="text-2xl">📊</span>
						</div>
						<h3 className="text-lg font-semibold text-gray-900 mb-2">
							Dashboard Access
						</h3>
						<p className="text-gray-600 text-sm mb-4">
							Quick access from user dashboard with dedicated dispute button
						</p>
						<Button
							onClick={() => (window.location.href = "/dashboard")}
							className="w-full bg-purple-600 hover:bg-purple-700 text-white">
							Go to Dashboard
						</Button>
					</div>
				</div>
			</div>

			<div className="bg-gray-50 rounded-lg p-6">
				<h2 className="text-xl font-semibold text-gray-900 mb-4">
					✅ Integration Complete
				</h2>
				<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
					<div>
						<h4 className="font-medium text-gray-900 mb-2">
							Frontend Features:
						</h4>
						<ul className="text-sm text-gray-600 space-y-1">
							<li>• Complete dispute type system with evidence support</li>
							<li>• Multi-step filing form with validation</li>
							<li>• Dispute list with filtering and search</li>
							<li>• Detailed dispute view with tabs and timeline</li>
							<li>• Evidence upload and management</li>
							<li>• Messaging and communication system</li>
							<li>• Mediation and escalation workflows</li>
							<li>• Responsive design and error handling</li>
						</ul>
					</div>
					<div>
						<h4 className="font-medium text-gray-900 mb-2">
							Navigation Integration:
						</h4>
						<ul className="text-sm text-gray-600 space-y-1">
							<li>• Added to main app navigation menu</li>
							<li>• Integrated in dashboard sidebar</li>
							<li>• Quick access buttons in dashboard</li>
							<li>• Protected routes with authentication</li>
							<li>• Can be linked from job pages</li>
							<li>• Mock data for development testing</li>
							<li>• Ready for backend API integration</li>
							<li>• Professional styling and UX</li>
						</ul>
					</div>
				</div>
			</div>

			<DisputeFilingForm
				jobId="demo-job-123"
				jobTitle="Demo Vehicle Repair Service"
				jobAmount={250000}
				isOpen={showFilingForm}
				onClose={handleCloseForm}
				onDisputeFiled={handleDisputeFiled}
			/>
		</div>
	);
};
