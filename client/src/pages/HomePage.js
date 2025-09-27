import React from 'react';

const HomePage = ({ connectWallet }) => {
    return (
        <div className="homepage">
            <h2>Welcome to the Decentralized Supply Chain</h2>
            <p>Please connect your MetaMask wallet to begin creating, updating, and tracing product batches.</p>
            <button className="connect-wallet-btn-large" onClick={connectWallet}>Connect Wallet</button>
        </div>
    );
};

export default HomePage;