import React, { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import HomePage from './pages/HomePage';
import Dashboard from './components/Dashboard';
import './App.css';

// Import contract ABI
import contractABI from './artifacts/contracts/SupplyChainV2.sol/SupplyChainV2.json';
const contractAddress = "0xCCFa01d2E22F6b9e631455dC2fA5A6245c0e54D9";

function App() {
    const [account, setAccount] = useState(null);
    const [contract, setContract] = useState(null);
    const [provider, setProvider] = useState(null);

    const connectWallet = async () => {
        const sepoliaChainId = '0xaa36a7';

        if (window.ethereum) {
            try {
                const provider = new ethers.BrowserProvider(window.ethereum);

                const network = await provider.getNetwork();
                const currentChainId = `0x${network.chainId.toString(16)}`;

                if (currentChainId !== sepoliaChainId) {
                    console.log("Requesting switch to Sepolia...");
                    try {
                        await window.ethereum.request({
                            method: 'wallet_switchEthereumChain',
                            params: [{ chainId: sepoliaChainId }],
                        });

                        // **** THIS IS THE NEW, CRUCIAL LINE ****
                        // After a successful switch, reload the page to get a fresh provider.
                        window.location.reload();
                        return; // Stop execution of this function here

                    } catch (switchError) {
                        console.error("Could not switch to Sepolia network:", switchError);
                        alert("Please switch your MetaMask network to Sepolia to use this app.");
                        return;
                    }
                }

                // This part will now only run if we are already on the correct network
                await provider.send("eth_requestAccounts", []);
                const signer = await provider.getSigner();
                const address = await signer.getAddress();
                setAccount(address);
                setProvider(provider);

                const contractInstance = new ethers.Contract(contractAddress, contractABI.abi, signer);
                setContract(contractInstance);

            } catch (error) {
                console.error("Error connecting wallet", error);
            }
        } else {
            alert("MetaMask is not installed. Please install it to use this DApp.");
        }
    };

    useEffect(() => {
        // Optional: Listen for account changes
        if (window.ethereum) {
            window.ethereum.on('accountsChanged', (accounts) => {
                if (accounts.length > 0) {
                    connectWallet();
                } else {
                    setAccount(null);
                }
            });
        }
    }, []);

    return (
        <Router>
            <div className="App">
                <header className="App-header">
                    <h1>Supply Chain Transparency v2.0</h1>
                    {account ? (
                        <p className="wallet-info">Connected: {`${account.substring(0, 6)}...${account.substring(38)}`}</p>
                    ) : (
                        <button className="connect-wallet-btn" onClick={connectWallet}>Connect Wallet</button>
                    )}
                </header>
                <Routes>
                    <Route path="/" element={!account ? <HomePage connectWallet={connectWallet} /> : <Dashboard contract={contract} />} />
                </Routes>
            </div>
        </Router>
    );
}

export default App;