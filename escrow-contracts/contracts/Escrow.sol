// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract Escrow {

    // =========================================================
    // ENUMS
    // =========================================================

    enum Status {
        PAID,
        SHIPPED,
        DELIVERED,
        COMPLETED,
        DISPUTED,
        REFUNDED
    }

    enum DisputeDecision {
        NONE,
        BUYER_WON,
        SELLER_WON
    }

    // =========================================================
    // STRUCTS
    // =========================================================

    struct Order {
        address buyer;
        address seller;
        uint256 amount;
        Status status;
    }

    struct Dispute {
        address openedBy;

        string reason;

        string buyerEvidence;
        string sellerEvidence;

        DisputeDecision decision;

        bool resolved;
    }

    // =========================================================
    // STATE VARIABLES
    // =========================================================

    address public immutable arbiter;

    uint256 public nextOrderId;

    mapping(uint256 => Order) public orders;

    mapping(uint256 => Dispute) public disputes;

    // =========================================================
    // EVENTS
    // =========================================================

    event OrderCreated(
        uint256 indexed orderId,
        address indexed buyer,
        address indexed seller,
        uint256 amount
    );

    event OrderShipped(
        uint256 indexed orderId
    );

    event DeliveryConfirmed(
        uint256 indexed orderId
    );

    event PaymentReleased(
        uint256 indexed orderId,
        address indexed seller,
        uint256 amount
    );

    event DisputeOpened(
        uint256 indexed orderId,
        address indexed initiator,
        string reason
    );

    event EvidenceSubmitted(
        uint256 indexed orderId,
        address indexed submitter,
        string evidence
    );

    event DisputeResolved(
        uint256 indexed orderId,
        DisputeDecision decision
    );

    event PaymentRefunded(
        uint256 indexed orderId,
        address indexed buyer,
        uint256 amount
    );

    // =========================================================
    // MODIFIERS
    // =========================================================

    modifier onlyBuyer(uint256 orderId) {
        require(
            msg.sender == orders[orderId].buyer,
            "Only buyer can call this function"
        );
        _;
    }

    modifier onlySeller(uint256 orderId) {
        require(
            msg.sender == orders[orderId].seller,
            "Only seller can call this function"
        );
        _;
    }

    modifier onlyArbiter() {
        require(
            msg.sender == arbiter,
            "Only arbiter can call this function"
        );
        _;
    }

    modifier validOrder(uint256 orderId) {
        require(
            orderId < nextOrderId,
            "Order does not exist"
        );
        _;
    }

    // =========================================================
    // CONSTRUCTOR
    // =========================================================

    

    constructor(address _arbiter) {
    require(_arbiter != address(0), "Invalid arbiter");
    arbiter = _arbiter;
    }

    // =========================================================
    // CREATE ORDER
    // =========================================================

    function createOrder(address seller)
        external
        payable
        returns (uint256)
    {
        require(
            seller != address(0),
            "Invalid seller address"
        );

        require(
            seller != msg.sender,
            "Buyer and seller must be different"
        );

        require(
            msg.value > 0,
            "Payment must be greater than zero"
        );

        uint256 orderId = nextOrderId;

        orders[orderId] = Order({
            buyer: msg.sender,
            seller: seller,
            amount: msg.value,
            status: Status.PAID
        });

        nextOrderId++;

        emit OrderCreated(
            orderId,
            msg.sender,
            seller,
            msg.value
        );

        return orderId;
    }

    // =========================================================
    // SELLER SHIPS ORDER
    // =========================================================

    function shipOrder(uint256 orderId)
        external
        validOrder(orderId)
        onlySeller(orderId)
    {
        require(
            orders[orderId].status == Status.PAID,
            "Order is not awaiting shipment"
        );

        orders[orderId].status = Status.SHIPPED;

        emit OrderShipped(orderId);
    }

    // =========================================================
    // BUYER CONFIRMS DELIVERY
    // =========================================================

    function confirmDelivery(uint256 orderId)
        external
        validOrder(orderId)
        onlyBuyer(orderId)
    {
        require(
            orders[orderId].status == Status.SHIPPED,
            "Order is not shipped"
        );

        orders[orderId].status = Status.DELIVERED;

        emit DeliveryConfirmed(orderId);
    }

    // =========================================================
    // NORMAL PAYMENT RELEASE
    // =========================================================

    function releasePayment(uint256 orderId)
        external
        validOrder(orderId)
        onlyBuyer(orderId)
    {
        require(
            orders[orderId].status == Status.DELIVERED,
            "Delivery not confirmed"
        );

        Order storage order = orders[orderId];

        uint256 paymentAmount = order.amount;

        order.status = Status.COMPLETED;

     (bool success, ) = payable(order.seller).call{
         value: paymentAmount
        }("");

        require(
            success,
            "Payment transfer failed"
        );

        emit PaymentReleased(
            orderId,
            order.seller,
            paymentAmount
     );
    }

    // =========================================================
    // OPEN DISPUTE
    // =========================================================

    function openDispute(
        uint256 orderId,
        string calldata reason
    )
        external
        validOrder(orderId)
    {
        Order storage order = orders[orderId];

        require(
            msg.sender == order.buyer ||
            msg.sender == order.seller,
            "Only buyer or seller can open dispute"
        );

        require(
            order.status == Status.PAID ||
            order.status == Status.SHIPPED,
            "Cannot dispute this order"
        );

        require(
            bytes(reason).length > 0,
            "Dispute reason required"
        );

        order.status = Status.DISPUTED;

        disputes[orderId] = Dispute({
            openedBy: msg.sender,
            reason: reason,
            buyerEvidence: "",
            sellerEvidence: "",
            decision: DisputeDecision.NONE,
            resolved: false
        });

        emit DisputeOpened(
            orderId,
            msg.sender,
            reason
        );
    }

    // =========================================================
    // SUBMIT BUYER EVIDENCE
    // =========================================================

    function submitBuyerEvidence(
        uint256 orderId,
        string calldata evidence
    )
        external
        validOrder(orderId)
        onlyBuyer(orderId)
    {
        require(
            orders[orderId].status == Status.DISPUTED,
            "Order is not disputed"
        );

        require(
            !disputes[orderId].resolved,
            "Dispute already resolved"
        );

        require(
            bytes(evidence).length > 0,
            "Evidence required"
        );

        disputes[orderId].buyerEvidence = evidence;

        emit EvidenceSubmitted(
            orderId,
            msg.sender,
            evidence
        );
    }

    // =========================================================
    // SUBMIT SELLER EVIDENCE
    // =========================================================

    function submitSellerEvidence(
        uint256 orderId,
        string calldata evidence
    )
        external
        validOrder(orderId)
        onlySeller(orderId)
    {
        require(
            orders[orderId].status == Status.DISPUTED,
            "Order is not disputed"
        );

        require(
            !disputes[orderId].resolved,
            "Dispute already resolved"
        );

        require(
            bytes(evidence).length > 0,
            "Evidence required"
        );

        disputes[orderId].sellerEvidence = evidence;

        emit EvidenceSubmitted(
            orderId,
            msg.sender,
            evidence
        );
    }

    // =========================================================
    // ARBITER: BUYER WINS
    // =========================================================

    function resolveDisputeForBuyer(
        uint256 orderId
    )
        external
        validOrder(orderId)
        onlyArbiter
    {
        Order storage order = orders[orderId];
        Dispute storage dispute = disputes[orderId];

        require(
            order.status == Status.DISPUTED,
            "Order is not disputed"
        );

        require(
            !dispute.resolved,
            "Dispute already resolved"
        );

        uint256 refundAmount = order.amount;

        order.status = Status.REFUNDED;

        dispute.decision = DisputeDecision.BUYER_WON;
        dispute.resolved = true;

        (bool success, ) = payable(order.buyer).call{
            value: refundAmount
        }("");

        require(
            success,
            "Refund transfer failed"
        );

        emit DisputeResolved(
            orderId,
            DisputeDecision.BUYER_WON
        );

        emit PaymentRefunded(
            orderId,
            order.buyer,
            refundAmount
        );
    }

    // =========================================================
    // ARBITER: SELLER WINS
    // =========================================================

    function resolveDisputeForSeller(
        uint256 orderId
    )
        external
        validOrder(orderId)
        onlyArbiter
    {
        Order storage order = orders[orderId];
        Dispute storage dispute = disputes[orderId];

        require(
            order.status == Status.DISPUTED,
            "Order is not disputed"
        );

        require(
            !dispute.resolved,
            "Dispute already resolved"
        );

        uint256 paymentAmount = order.amount;

        order.status = Status.COMPLETED;

        dispute.decision = DisputeDecision.SELLER_WON;
        dispute.resolved = true;

        (bool success, ) = payable(order.seller).call{
            value: paymentAmount
        }("");

        require(
            success,
            "Payment transfer failed"
        );

        emit DisputeResolved(
            orderId,
            DisputeDecision.SELLER_WON
        );

        emit PaymentReleased(
            orderId,
            order.seller,
            paymentAmount
        );
    }

    // =========================================================
    // CONTRACT BALANCE
    // =========================================================

    function getContractBalance()
        external
        view
        returns (uint256)
    {
        return address(this).balance;
    }
}




