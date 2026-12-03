import { expect } from "chai";
import { network } from "hardhat";

describe("Escrow", function () {

  // =========================================================
  // 1. CREATE ORDER
  // =========================================================

  it("should create an order and lock the payment", async function () {
    const { ethers } = await network.connect();

    const [buyer, seller, arbiter] = await ethers.getSigners();

    const Escrow = await ethers.getContractFactory("Escrow");
    const escrow = await Escrow.deploy(arbiter.address);

    await escrow.waitForDeployment();

    const payment = ethers.parseEther("1");

    await escrow.createOrder(seller.address, {
      value: payment
    });

    const order = await escrow.orders(0);

    expect(order.buyer).to.equal(buyer.address);
    expect(order.seller).to.equal(seller.address);
    expect(order.amount).to.equal(payment);
    expect(order.status).to.equal(0);
  });


  // =========================================================
  // 2. SELLER CAN SHIP
  // =========================================================

  it("should allow the seller to ship the order", async function () {
    const { ethers } = await network.connect();

    const [buyer, seller, arbiter] = await ethers.getSigners();

    const Escrow = await ethers.getContractFactory("Escrow");
    const escrow = await Escrow.deploy(arbiter.address);

    await escrow.waitForDeployment();

    const payment = ethers.parseEther("1");

    await escrow.createOrder(seller.address, {
      value: payment
    });

    await escrow.connect(seller).shipOrder(0);

    const order = await escrow.orders(0);

    expect(order.status).to.equal(1);
  });


  // =========================================================
  // 3. BUYER CAN CONFIRM DELIVERY
  // =========================================================

  it("should allow the buyer to confirm delivery", async function () {
    const { ethers } = await network.connect();

    const [buyer, seller, arbiter] = await ethers.getSigners();

    const Escrow = await ethers.getContractFactory("Escrow");
    const escrow = await Escrow.deploy(arbiter.address);

    await escrow.waitForDeployment();

    const payment = ethers.parseEther("1");

    await escrow.createOrder(seller.address, {
      value: payment
    });

    await escrow.connect(seller).shipOrder(0);

    await escrow.connect(buyer).confirmDelivery(0);

    const order = await escrow.orders(0);

    expect(order.status).to.equal(2);
  });


  // =========================================================
  // 4. RELEASE PAYMENT
  // =========================================================

  it("should release payment to the seller after delivery confirmation", async function () {
    const { ethers } = await network.connect();

    const [buyer, seller, arbiter] = await ethers.getSigners();

    const Escrow = await ethers.getContractFactory("Escrow");
    const escrow = await Escrow.deploy(arbiter.address);

    await escrow.waitForDeployment();

    const payment = ethers.parseEther("1");

    await escrow.createOrder(seller.address, {
      value: payment
    });

    await escrow.connect(seller).shipOrder(0);

    await escrow.connect(buyer).confirmDelivery(0);

    await escrow.connect(buyer).releasePayment(0);

    const order = await escrow.orders(0);

    expect(order.status).to.equal(3);
    expect(order.amount).to.equal(payment);
  });


  // =========================================================
  // 5. BUYER OPENS DISPUTE
  // =========================================================

  it("should allow the buyer to open a dispute", async function () {
    const { ethers } = await network.connect();

    const [buyer, seller, arbiter] = await ethers.getSigners();

    const Escrow = await ethers.getContractFactory("Escrow");
    const escrow = await Escrow.deploy(arbiter.address);

    await escrow.waitForDeployment();

    const payment = ethers.parseEther("1");

    await escrow.createOrder(seller.address, {
      value: payment
    });

    await escrow.connect(seller).shipOrder(0);

    await escrow.connect(buyer).openDispute(
      0,
      "Product was not delivered correctly"
    );

    const order = await escrow.orders(0);

    expect(order.status).to.equal(4);
  });


  // =========================================================
  // 6. ARBITER REFUNDS BUYER AFTER DISPUTE
  // =========================================================

  it("should refund the buyer after a dispute", async function () {
    const { ethers } = await network.connect();

    const [buyer, seller, arbiter] = await ethers.getSigners();

    const Escrow = await ethers.getContractFactory("Escrow");
    const escrow = await Escrow.deploy(arbiter.address);

    await escrow.waitForDeployment();

    const payment = ethers.parseEther("1");

    await escrow.createOrder(seller.address, {
      value: payment
    });

    await escrow.connect(seller).shipOrder(0);

    await escrow.connect(buyer).openDispute(
      0,
      "Product was not delivered correctly"
    );

    await escrow
      .connect(arbiter)
      .resolveDisputeForBuyer(0);

    const order = await escrow.orders(0);
    const dispute = await escrow.disputes(0);

    expect(order.status).to.equal(5);
    expect(order.amount).to.equal(payment);

    // BUYER_WON = 1
    expect(dispute.decision).to.equal(1);
    expect(dispute.resolved).to.equal(true);
  });


  // =========================================================
  // 7. BUYER CANNOT SHIP
  // =========================================================

  it("should not allow the buyer to ship the order", async function () {
    const { ethers } = await network.connect();

    const [buyer, seller, arbiter] = await ethers.getSigners();

    const Escrow = await ethers.getContractFactory("Escrow");
    const escrow = await Escrow.deploy(arbiter.address);

    await escrow.waitForDeployment();

    const payment = ethers.parseEther("1");

    await escrow.createOrder(seller.address, {
      value: payment
    });

    await expect(
      escrow.connect(buyer).shipOrder(0)
    ).to.be.revertedWith("Only seller can call this function");
  });


  // =========================================================
  // 8. SELLER CANNOT CONFIRM DELIVERY
  // =========================================================

  it("should not allow the seller to confirm delivery", async function () {
    const { ethers } = await network.connect();

    const [buyer, seller, arbiter] = await ethers.getSigners();

    const Escrow = await ethers.getContractFactory("Escrow");
    const escrow = await Escrow.deploy(arbiter.address);

    await escrow.waitForDeployment();

    const payment = ethers.parseEther("1");

    await escrow.createOrder(seller.address, {
      value: payment
    });

    await escrow.connect(seller).shipOrder(0);

    await expect(
      escrow.connect(seller).confirmDelivery(0)
    ).to.be.revertedWith("Only buyer can call this function");
  });


  // =========================================================
  // 9. UNAUTHORIZED USER CANNOT SHIP
  // =========================================================

  it("should not allow an unauthorized user to ship the order", async function () {
    const { ethers } = await network.connect();

    const [buyer, seller, attacker, arbiter] =
      await ethers.getSigners();

    const Escrow = await ethers.getContractFactory("Escrow");
    const escrow = await Escrow.deploy(arbiter.address);

    await escrow.waitForDeployment();

    const payment = ethers.parseEther("1");

    await escrow.createOrder(seller.address, {
      value: payment
    });

    await expect(
      escrow.connect(attacker).shipOrder(0)
    ).to.be.revertedWith("Only seller can call this function");
  });


  // =========================================================
  // 10. INVALID ORDER ID
  // =========================================================

  it("should reject an invalid order ID", async function () {
    const { ethers } = await network.connect();

    const [buyer, seller, arbiter] = await ethers.getSigners();

    const Escrow = await ethers.getContractFactory("Escrow");
    const escrow = await Escrow.deploy(arbiter.address);

    await escrow.waitForDeployment();

    const payment = ethers.parseEther("1");

    await escrow.createOrder(seller.address, {
      value: payment
    });

    await expect(
      escrow.connect(seller).shipOrder(999)
    ).to.be.revertedWith("Order does not exist");
  });


  // =========================================================
  // 11. SELLER CANNOT SHIP TWICE
  // =========================================================

  it("should not allow the seller to ship an already shipped order", async function () {
    const { ethers } = await network.connect();

    const [buyer, seller, arbiter] = await ethers.getSigners();

    const Escrow = await ethers.getContractFactory("Escrow");
    const escrow = await Escrow.deploy(arbiter.address);

    await escrow.waitForDeployment();

    const payment = ethers.parseEther("1");

    await escrow.createOrder(seller.address, {
      value: payment
    });

    await escrow.connect(seller).shipOrder(0);

    await expect(
      escrow.connect(seller).shipOrder(0)
    ).to.be.revertedWith("Order is not awaiting shipment");
  });


  // =========================================================
  // 12. BUYER CANNOT CONFIRM DELIVERY TWICE
  // =========================================================

  it("should not confirm delivery twice", async function () {
    const { ethers } = await network.connect();

    const [buyer, seller, arbiter] = await ethers.getSigners();

    const Escrow = await ethers.getContractFactory("Escrow");
    const escrow = await Escrow.deploy(arbiter.address);

    await escrow.waitForDeployment();

    const payment = ethers.parseEther("1");

    await escrow.createOrder(seller.address, {
      value: payment
    });

    await escrow.connect(seller).shipOrder(0);

    await escrow.connect(buyer).confirmDelivery(0);

    await expect(
      escrow.connect(buyer).confirmDelivery(0)
    ).to.be.revertedWith("Order is not shipped");
  });


  // =========================================================
  // 13. PAYMENT CANNOT BE RELEASED TWICE
  // =========================================================

  it("should not release payment twice", async function () {
    const { ethers } = await network.connect();

    const [buyer, seller, arbiter] = await ethers.getSigners();

    const Escrow = await ethers.getContractFactory("Escrow");
    const escrow = await Escrow.deploy(arbiter.address);

    await escrow.waitForDeployment();

    const payment = ethers.parseEther("1");

    await escrow.createOrder(seller.address, {
      value: payment
    });

    await escrow.connect(seller).shipOrder(0);

    await escrow.connect(buyer).confirmDelivery(0);

    await escrow.connect(buyer).releasePayment(0);

    await expect(
      escrow.connect(buyer).releasePayment(0)
    ).to.be.revertedWith("Delivery not confirmed");
  });


  // =========================================================
  // 14. PAYMENT CANNOT BE RELEASED AFTER DISPUTE
  // =========================================================

  it("should not release payment after dispute", async function () {
    const { ethers } = await network.connect();

    const [buyer, seller, arbiter] = await ethers.getSigners();

    const Escrow = await ethers.getContractFactory("Escrow");
    const escrow = await Escrow.deploy(arbiter.address);

    await escrow.waitForDeployment();

    const payment = ethers.parseEther("1");

    await escrow.createOrder(seller.address, {
      value: payment
    });

    await escrow.connect(seller).shipOrder(0);

    await escrow.connect(buyer).openDispute(
      0,
      "Product problem"
    );

    await expect(
      escrow.connect(buyer).releasePayment(0)
    ).to.be.revertedWith("Delivery not confirmed");
  });


  // =========================================================
  // 15. DISPUTE CANNOT BE RESOLVED TWICE
  // =========================================================

  it("should not refund twice", async function () {
    const { ethers } = await network.connect();

    const [buyer, seller, arbiter] = await ethers.getSigners();

    const Escrow = await ethers.getContractFactory("Escrow");
    const escrow = await Escrow.deploy(arbiter.address);

    await escrow.waitForDeployment();

    const payment = ethers.parseEther("1");

    await escrow.createOrder(seller.address, {
      value: payment
    });

    await escrow.connect(seller).shipOrder(0);

    await escrow.connect(buyer).openDispute(
      0,
      "Product problem"
    );

    await escrow
      .connect(arbiter)
      .resolveDisputeForBuyer(0);

    await expect(
      escrow
        .connect(arbiter)
        .resolveDisputeForBuyer(0)
    ).to.be.revertedWith("Order is not disputed");
  });


  // =========================================================
  // 16. SELLER WINS DISPUTE
  // =========================================================

  it("should allow the arbiter to resolve a dispute for the seller", async function () {
    const { ethers } = await network.connect();

    const [buyer, seller, arbiter] = await ethers.getSigners();

    const Escrow = await ethers.getContractFactory("Escrow");
    const escrow = await Escrow.deploy(arbiter.address);

    await escrow.waitForDeployment();

    const payment = ethers.parseEther("1");

    await escrow.createOrder(seller.address, {
      value: payment
    });

    await escrow.connect(seller).shipOrder(0);

    await escrow.connect(buyer).openDispute(
      0,
      "Dispute for testing"
    );

    await escrow
      .connect(arbiter)
      .resolveDisputeForSeller(0);

    const order = await escrow.orders(0);
    const dispute = await escrow.disputes(0);

    expect(order.status).to.equal(3);
    expect(order.amount).to.equal(payment);

    // SELLER_WON = 2
    expect(dispute.decision).to.equal(2);
    expect(dispute.resolved).to.equal(true);
  });


  // =========================================================
  // 17. ONLY ARBITER CAN RESOLVE DISPUTE
  // =========================================================

  it("should not allow a non-arbiter to resolve a dispute", async function () {
    const { ethers } = await network.connect();

    const [buyer, seller, attacker, arbiter] =
      await ethers.getSigners();

    const Escrow = await ethers.getContractFactory("Escrow");
    const escrow = await Escrow.deploy(arbiter.address);

    await escrow.waitForDeployment();

    const payment = ethers.parseEther("1");

    await escrow.createOrder(seller.address, {
      value: payment
    });

    await escrow.connect(seller).shipOrder(0);

    await escrow.connect(buyer).openDispute(
      0,
      "Unauthorized resolution test"
    );

    await expect(
      escrow.connect(attacker).resolveDisputeForBuyer(0)
    ).to.be.revertedWith("Only arbiter can call this function");
  });

});

