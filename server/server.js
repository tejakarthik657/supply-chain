// server/server.js - NEW AND IMPROVED VERSION

const express = require('express');
const { ethers } = require('ethers');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

// --- Blockchain Connection Setup (Read-Only) ---
const contractABI = require('./artifacts/contracts/SupplyChainV2.sol/SupplyChainV2.json').abi;
const contractAddress = process.env.CONTRACT_ADDRESS;
const provider = new ethers.JsonRpcProvider(process.env.SEPOLIA_RPC_URL);
const contract = new ethers.Contract(contractAddress, contractABI, provider);

console.log("Connected to Smart Contract for read-only operations:", contractAddress);

// --- API Endpoint ---
app.get('/api/history/:id', async (req, res) => {
    try {
        const batchId = parseInt(req.params.id, 10);
        if (isNaN(batchId) || batchId <= 0) {
            return res.status(400).json({ success: false, error: "Invalid Batch ID provided." });
        }

        // *** NEW FEATURE: Check if the batch ID could exist ***
        // Get the total number of batches ever created from the contract's public counter.
        const counter = await contract.batchCounter();
        const totalBatches = Number(counter);

        // If the requested ID is greater than the total, it can't exist.
        if (batchId > totalBatches) {
            return res.status(404).json({
                success: false,
                error: `Batch ID ${batchId} not found on this contract. The highest ID is ${totalBatches}. Have you created a new batch after the last deployment?`
            });
        }
        // *** END NEW FEATURE ***

        const batch = await contract.getBatch(batchId);

        const states = ["HARVESTED", "IN_TRANSIT", "DELIVERED"];
        const response = {
            id: Number(batch.id),
            details: batch.details,
            quantity: Number(batch.quantity),
            origin: batch.origin,
            farmer: batch.farmer,
            currentCustodian: batch.currentCustodian,
            currentState: states[Number(batch.currentState)],
            custodianHistory: batch.custodianHistory
        };

        res.json({ success: true, data: response });
    } catch (error) {
        console.error("SERVER-SIDE ERROR:", error);
        res.status(500).json({
            success: false,
            error: "An unexpected blockchain error occurred on the server.",
            details: error.message
        });
    }
});

const PORT = 3001;
app.listen(PORT, () => {
    console.log(`V2 Server is running on http://localhost:${PORT}`);
});