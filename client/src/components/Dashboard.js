import React, { useState } from 'react';
import axios from 'axios';

const Dashboard = ({ contract }) => {
    // Farmer state
    const [details, setDetails] = useState('');
    const [quantity, setQuantity] = useState('');
    const [origin, setOrigin] = useState('');
    
    // Actor state
    const [updateId, setUpdateId] = useState('');
    const [newCustodian, setNewCustodian] = useState('');
    
    // Consumer state
    const [traceId, setTraceId] = useState('');
    const [traceResult, setTraceResult] = useState(null);

    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');

    const handleCreate = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage('Sending transaction to MetaMask...');
        try {
            const tx = await contract.createBatch(details, quantity, origin);
            setMessage('Waiting for transaction confirmation...');
            await tx.wait();
            setMessage(`✅ Success! Batch created in transaction: ${tx.hash}`);
        } catch (error) {
            setMessage(`❌ Error: ${error.reason || error.message}`);
        } finally {
            setLoading(false);
        }
    };

    const handleTransfer = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage('Sending transaction to MetaMask...');
        try {
            // NOTE: For this V2, we assume "IN_TRANSIT" for every transfer.
            // A real app would have a dropdown for the state.
            const tx = await contract.transferCustody(updateId, newCustodian, 1); // 1 = IN_TRANSIT
            setMessage('Waiting for transaction confirmation...');
            await tx.wait();
            setMessage(`✅ Success! Batch ${updateId} transferred to ${newCustodian}`);
        } catch (error) {
            setMessage(`❌ Error: ${error.reason || error.message}`);
        } finally {
            setLoading(false);
        }
    };

    const handleTrace = async (e) => {
        e.preventDefault();
        setLoading(true);
        setTraceResult(null);
        setMessage('');

        // ===================================================================
        // NEW STATIC IMPLEMENTATION - This part is completely changed.
        // We now talk directly to the smart contract from the frontend.
        // ===================================================================
        try {
            // Check if the contract is available
            if (!contract) {
                setMessage("❌ Error: Wallet is not connected or contract is not loaded.");
                setLoading(false);
                return;
            }

            setMessage("Querying the blockchain directly...");

            // Call the 'getBatch' function on the smart contract
            const batchData = await contract.getBatch(traceId);

            // The smart contract returns an array-like object. We need to format it nicely.
            const states = ["HARVESTED", "IN_TRANSIT", "DELIVERED"];
            const formattedResult = {
                id: Number(batchData.id),
                details: batchData.details,
                quantity: Number(batchData.quantity),
                origin: batchData.origin,
                farmer: batchData.farmer,
                currentCustodian: batchData.currentCustodian,
                currentState: states[Number(batchData.currentState)],
                custodianHistory: batchData.custodianHistory
            };

            setTraceResult(formattedResult);
            setMessage(""); // Clear any loading messages

        } catch (error) {
            // The error will now come directly from the blockchain/ethers.js
            console.error("Trace failed:", error);
            setMessage(`❌ Blockchain Error: ${error.reason || "Could not find batch."}`);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container">
            {message && <div className={message.includes('Error') ? "error" : "result"}>{message}</div>}
            
            {/* Farmer Module */}
            <div className="module">
                <h2>🧑‍🌾 Create Batch (Farmer)</h2>
                <form onSubmit={handleCreate}>
                    <input type="text" value={details} onChange={(e) => setDetails(e.target.value)} placeholder="Product Details" required />
                    <input type="number" value={quantity} onChange={(e) => setQuantity(e.target.value)} placeholder="Quantity" required />
                    <input type="text" value={origin} onChange={(e) => setOrigin(e.target.value)} placeholder="Origin Location" required />
                    <button type="submit" disabled={loading}>Create Batch</button>
                </form>
            </div>

            {/* Actor Module */}
            <div className="module">
                <h2>🚚 Transfer Custody (Distributor/Retailer)</h2>
                <form onSubmit={handleTransfer}>
                    <input type="text" value={updateId} onChange={(e) => setUpdateId(e.target.value)} placeholder="Batch ID" required />
                    <input type="text" value={newCustodian} onChange={(e) => setNewCustodian(e.target.value)} placeholder="New Custodian's ETH Address" required />
                    <button type="submit" disabled={loading}>Transfer</button>
                </form>
            </div>

            {/* Consumer Module */}
            <div className="module">
                <h2>🛍️ Trace Product (Consumer)</h2>
                <form onSubmit={handleTrace}>
                    <input type="text" value={traceId} onChange={(e) => setTraceId(e.target.value)} placeholder="Batch ID" required />
                    <button type="submit" disabled={loading}>Trace Journey</button>
                </form>
                {traceResult && (
                    <div className="result trace-result">
                        <h3>Journey for Batch ID: {traceResult.id}</h3>
                        <p><strong>Details:</strong> {traceResult.details} ({traceResult.quantity} units)</p>
                        <p><strong>Origin:</strong> {traceResult.origin}</p>
                        <p><strong>Original Farmer:</strong> {traceResult.farmer}</p>
                        <p><strong>Current Custodian:</strong> {traceResult.currentCustodian}</p>
                        <p><strong>Current Status:</strong> {traceResult.currentState}</p>
                        <h4>Custodian History:</h4>
                        <ol>{traceResult.custodianHistory.map((addr, i) => <li key={i}>{addr}</li>)}</ol>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Dashboard;