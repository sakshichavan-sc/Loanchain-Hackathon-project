// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/**
 * @title LoanChain
 * @author LoanChain Team
 * @notice A blockchain-based loan document verification system
 * @dev Stores document hashes on-chain for tamper-proof verification
 */
contract LoanChain {
    
    // ============ Structs ============
    
    struct Document {
        bytes32 documentHash;      // SHA-256 hash of the document
        address uploader;          // Address of the institution that uploaded
        uint256 timestamp;         // Block timestamp when stored
        string documentType;       // Type of document (e.g., "income_proof", "identity")
        string documentId;         // External reference ID
        bool exists;               // Flag to check if document exists
    }
    
    // ============ State Variables ============
    
    /// @notice Mapping from document hash to Document struct
    mapping(bytes32 => Document) public documents;
    
    /// @notice Mapping from uploader address to their document hashes
    mapping(address => bytes32[]) public uploaderDocuments;
    
    /// @notice Total number of documents stored
    uint256 public totalDocuments;
    
    /// @notice Contract owner
    address public owner;
    
    /// @notice Mapping of authorized institutions
    mapping(address => bool) public authorizedInstitutions;
    
    // ============ Events ============
    
    /// @notice Emitted when a new document hash is stored
    event DocumentStored(
        bytes32 indexed documentHash,
        address indexed uploader,
        uint256 timestamp,
        string documentType,
        string documentId
    );
    
    /// @notice Emitted when a document is verified
    event DocumentVerified(
        bytes32 indexed documentHash,
        address indexed verifier,
        bool isValid,
        uint256 timestamp
    );
    
    /// @notice Emitted when an institution is authorized
    event InstitutionAuthorized(address indexed institution, uint256 timestamp);
    
    /// @notice Emitted when an institution authorization is revoked
    event InstitutionRevoked(address indexed institution, uint256 timestamp);
    
    // ============ Modifiers ============
    
    modifier onlyOwner() {
        require(msg.sender == owner, "LoanChain: caller is not owner");
        _;
    }
    
    modifier onlyAuthorized() {
        require(
            authorizedInstitutions[msg.sender] || msg.sender == owner,
            "LoanChain: caller is not authorized"
        );
        _;
    }
    
    // ============ Constructor ============
    
    constructor() {
        owner = msg.sender;
        authorizedInstitutions[msg.sender] = true;
    }
    
    // ============ External Functions ============
    
    /**
     * @notice Store a document hash on the blockchain
     * @param documentHash The SHA-256 hash of the document
     * @param documentType The type of document being stored
     * @param documentId External reference identifier
     */
    function storeDocument(
        bytes32 documentHash,
        string memory documentType,
        string memory documentId
    ) external onlyAuthorized {
        require(documentHash != bytes32(0), "LoanChain: invalid hash");
        require(!documents[documentHash].exists, "LoanChain: document already registered");
        require(bytes(documentType).length > 0, "LoanChain: document type required");
        
        documents[documentHash] = Document({
            documentHash: documentHash,
            uploader: msg.sender,
            timestamp: block.timestamp,
            documentType: documentType,
            documentId: documentId,
            exists: true
        });
        
        uploaderDocuments[msg.sender].push(documentHash);
        totalDocuments++;
        
        emit DocumentStored(
            documentHash,
            msg.sender,
            block.timestamp,
            documentType,
            documentId
        );
    }
    
    /**
     * @notice Verify if a document hash exists and get its details (view function, no gas)
     * @param documentHash The SHA-256 hash to verify
     * @return exists Whether the document is registered
     * @return uploader Address that registered the document
     * @return timestamp When the document was registered
     * @return documentType Type of the document
     * @return documentId External reference ID
     */
    function verifyDocument(bytes32 documentHash) 
        external 
        view 
        returns (
            bool exists,
            address uploader,
            uint256 timestamp,
            string memory documentType,
            string memory documentId
        ) 
    {
        Document memory doc = documents[documentHash];
        
        return (
            doc.exists,
            doc.uploader,
            doc.timestamp,
            doc.documentType,
            doc.documentId
        );
    }
    
    /**
     * @notice Verify and log the verification event (costs gas, creates audit trail)
     * @param documentHash The SHA-256 hash to verify
     */
    function verifyDocumentWithLog(bytes32 documentHash) external {
        Document memory doc = documents[documentHash];
        
        emit DocumentVerified(
            documentHash,
            msg.sender,
            doc.exists,
            block.timestamp
        );
    }
    
    /**
     * @notice Check if a document is registered (simple boolean check)
     * @param documentHash The hash to check
     * @return bool Whether the document exists
     */
    function isDocumentRegistered(bytes32 documentHash) external view returns (bool) {
        return documents[documentHash].exists;
    }
    
    /**
     * @notice Get all document hashes uploaded by an address
     * @param uploader The address to query
     * @return bytes32[] Array of document hashes
     */
    function getDocumentsByUploader(address uploader) 
        external 
        view 
        returns (bytes32[] memory) 
    {
        return uploaderDocuments[uploader];
    }
    
    /**
     * @notice Get the count of documents by an uploader
     * @param uploader The address to query
     * @return uint256 Number of documents
     */
    function getDocumentCount(address uploader) external view returns (uint256) {
        return uploaderDocuments[uploader].length;
    }
    
    // ============ Admin Functions ============
    
    /**
     * @notice Authorize a financial institution to store documents
     * @param institution The address to authorize
     */
    function authorizeInstitution(address institution) external onlyOwner {
        require(institution != address(0), "LoanChain: invalid address");
        require(!authorizedInstitutions[institution], "LoanChain: already authorized");
        
        authorizedInstitutions[institution] = true;
        emit InstitutionAuthorized(institution, block.timestamp);
    }
    
    /**
     * @notice Revoke authorization from an institution
     * @param institution The address to revoke
     */
    function revokeInstitution(address institution) external onlyOwner {
        require(authorizedInstitutions[institution], "LoanChain: not authorized");
        require(institution != owner, "LoanChain: cannot revoke owner");
        
        authorizedInstitutions[institution] = false;
        emit InstitutionRevoked(institution, block.timestamp);
    }
    
    /**
     * @notice Check if an address is authorized
     * @param institution The address to check
     * @return bool Authorization status
     */
    function isAuthorized(address institution) external view returns (bool) {
        return authorizedInstitutions[institution];
    }
    
    /**
     * @notice Transfer contract ownership
     * @param newOwner The new owner address
     */
    function transferOwnership(address newOwner) external onlyOwner {
        require(newOwner != address(0), "LoanChain: invalid address");
        authorizedInstitutions[owner] = false;
        owner = newOwner;
        authorizedInstitutions[newOwner] = true;
    }
}
