import React, { useState } from "react";
import { DisputeList } from "../components/dispute/DisputeList";
import { DisputeDetails } from "../components/dispute/DisputeDetails";
import { Dispute } from "../types/dispute";
import "./DisputesPage.css";

export const DisputesPage: React.FC = () => {
	const [selectedDispute, setSelectedDispute] = useState<Dispute | null>(null);

	const handleDisputeSelect = (dispute: Dispute) => {
		setSelectedDispute(dispute);
	};

	const handleCloseDetails = () => {
		setSelectedDispute(null);
	};

	const handleDisputeUpdate = (updatedDispute: Dispute) => {
		setSelectedDispute(updatedDispute);
	};

	return (
		<div className="disputes-page">
			<div className="disputes-page-header">
				<h1>Dispute Resolution Center</h1>
				<p>Manage and resolve disputes related to your automotive services</p>
			</div>

			<DisputeList onDisputeSelect={handleDisputeSelect} />

			<DisputeDetails
				dispute={selectedDispute}
				isOpen={!!selectedDispute}
				onClose={handleCloseDetails}
				onUpdate={handleDisputeUpdate}
			/>
		</div>
	);
};
