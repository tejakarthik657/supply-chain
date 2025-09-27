// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "hardhat/console.sol";

contract SupplyChainV2 {
    uint256 public batchCounter;

    // Use an enum for clearer, safer state management
    enum BatchState { HARVESTED, IN_TRANSIT, DELIVERED }

    struct Batch {
        uint256 id;
        string details;          // "Organic Avocados"
        uint256 quantity;        // 50
        string origin;           // "Farm Location, CA"
        address farmer;
        address currentCustodian; // Track who currently has the batch
        BatchState currentState;
        address[] custodianHistory; // A full history of owners
    }

    mapping(uint256 => Batch) public batches;

    // Modifier to restrict functions to only the current custodian
    /*
    modifier onlyCustodian(uint256 _batchId) {
        require(batches[_batchId].currentCustodian == msg.sender, "Only the current custodian can perform this action.");
        _;
    }
    */

    event BatchCreated(uint256 indexed batchId, address indexed farmer, string details);
    event CustodyTransferred(uint256 indexed batchId, address indexed newCustodian, BatchState newState);

    constructor() {
        batchCounter = 0;
    }

    function createBatch(string memory _details, uint256 _quantity, string memory _origin) public returns (uint256) {
        batchCounter++;
        uint256 newId = batchCounter;

        address[] memory initialHistory = new address[](1);
        initialHistory[0] = msg.sender; // The creator is the first custodian

        batches[newId] = Batch({
            id: newId,
            details: _details,
            quantity: _quantity,
            origin: _origin,
            farmer: msg.sender,
            currentCustodian: msg.sender,
            currentState: BatchState.HARVESTED,
            custodianHistory: initialHistory
        });

        emit BatchCreated(newId, msg.sender, _details);
        return newId;
    }

    function transferCustody(uint256 _batchId, address _newCustodian, BatchState _newState) public {
        require(_newCustodian != address(0), "Invalid new custodian address.");
        
        batches[_batchId].currentCustodian = _newCustodian;
        batches[_batchId].currentState = _newState;
        batches[_batchId].custodianHistory.push(_newCustodian);

        emit CustodyTransferred(_batchId, _newCustodian, _newState);
    }

    function getBatch(uint256 _batchId) public view returns (Batch memory) {
        require(batches[_batchId].id != 0, "Batch does not exist.");
        return batches[_batchId];
    }
}