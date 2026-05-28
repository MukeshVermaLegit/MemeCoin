const { expect } = require("chai");
const { ethers } = require("hardhat");
const {
  loadFixture,
  time,
} = require("@nomicfoundation/hardhat-toolbox/network-helpers");

const DAY = 86400n; // seconds

describe("TokenLock", function () {
  // ── Fixture ────────────────────────────────────────────────────────────────
  async function deployFixture() {
    const [owner, beneficiary, other] = await ethers.getSigners();

    // Deploy the THM token
    const ToTheMoon = await ethers.getContractFactory("ToTheMoon");
    const token = await ToTheMoon.deploy(owner.address);
    await token.waitForDeployment();

    const DURATION = DAY * 30n; // 30 days

    // Deploy the lock
    const TokenLock = await ethers.getContractFactory("TokenLock");
    const lock = await TokenLock.deploy(
      await token.getAddress(),
      beneficiary.address,
      DURATION
    );
    await lock.waitForDeployment();

    return { token, lock, owner, beneficiary, other, DURATION };
  }

  // ── Deployment ─────────────────────────────────────────────────────────────
  describe("Deployment", function () {
    it("stores the token address", async function () {
      const { token, lock } = await loadFixture(deployFixture);
      expect(await lock.token()).to.equal(await token.getAddress());
    });

    it("stores the beneficiary", async function () {
      const { lock, beneficiary } = await loadFixture(deployFixture);
      expect(await lock.beneficiary()).to.equal(beneficiary.address);
    });

    it("sets unlockTime to now + duration", async function () {
      const { lock, DURATION } = await loadFixture(deployFixture);
      const deployedAt = await time.latest();
      expect(await lock.unlockTime()).to.be.closeTo(
        BigInt(deployedAt) + DURATION,
        2n
      );
    });

    it("reverts with ZeroDuration when duration is 0", async function () {
      const [, beneficiary] = await ethers.getSigners();
      const token = await (
        await ethers.getContractFactory("ToTheMoon")
      ).deploy(beneficiary.address);
      const TokenLock = await ethers.getContractFactory("TokenLock");
      await expect(
        TokenLock.deploy(await token.getAddress(), beneficiary.address, 0)
      ).to.be.revertedWithCustomError(
        await ethers.getContractFactory("TokenLock"),
        "ZeroDuration"
      );
    });

    it("reverts with ZeroAddress for zero token address", async function () {
      const [, beneficiary] = await ethers.getSigners();
      const TokenLock = await ethers.getContractFactory("TokenLock");
      await expect(
        TokenLock.deploy(ethers.ZeroAddress, beneficiary.address, DAY)
      ).to.be.revertedWithCustomError(TokenLock, "ZeroAddress");
    });

    it("reverts with ZeroAddress for zero beneficiary", async function () {
      const [owner] = await ethers.getSigners();
      const token = await (
        await ethers.getContractFactory("ToTheMoon")
      ).deploy(owner.address);
      const TokenLock = await ethers.getContractFactory("TokenLock");
      await expect(
        TokenLock.deploy(await token.getAddress(), ethers.ZeroAddress, DAY)
      ).to.be.revertedWithCustomError(TokenLock, "ZeroAddress");
    });
  });

  // ── lock() ─────────────────────────────────────────────────────────────────
  describe("lock()", function () {
    it("transfers tokens into the contract", async function () {
      const { token, lock, owner } = await loadFixture(deployFixture);
      const amount = ethers.parseUnits("1000", 18);

      await token.connect(owner).approve(await lock.getAddress(), amount);
      await lock.connect(owner).lock(amount);

      expect(await token.balanceOf(await lock.getAddress())).to.equal(amount);
    });

    it("emits Locked event with correct args", async function () {
      const { token, lock, owner } = await loadFixture(deployFixture);
      const amount = ethers.parseUnits("500", 18);
      const unlockTime = await lock.unlockTime();

      await token.connect(owner).approve(await lock.getAddress(), amount);
      await expect(lock.connect(owner).lock(amount))
        .to.emit(lock, "Locked")
        .withArgs(owner.address, amount, unlockTime);
    });

    it("allows multiple top-up locks", async function () {
      const { token, lock, owner } = await loadFixture(deployFixture);
      const chunk = ethers.parseUnits("1000", 18);

      await token.connect(owner).approve(await lock.getAddress(), chunk * 3n);
      await lock.connect(owner).lock(chunk);
      await lock.connect(owner).lock(chunk);
      await lock.connect(owner).lock(chunk);

      expect(await token.balanceOf(await lock.getAddress())).to.equal(
        chunk * 3n
      );
    });

    it("reverts with ZeroAmount when amount is 0", async function () {
      const { lock, owner } = await loadFixture(deployFixture);
      await expect(
        lock.connect(owner).lock(0n)
      ).to.be.revertedWithCustomError(lock, "ZeroAmount");
    });
  });

  // ── release() ──────────────────────────────────────────────────────────────
  describe("release()", function () {
    async function lockedFixture() {
      const base = await deployFixture();
      const { token, lock, owner } = base;
      const amount = ethers.parseUnits("10000000", 18); // 10 M THM
      await token.connect(owner).approve(await lock.getAddress(), amount);
      await lock.connect(owner).lock(amount);
      return { ...base, lockedAmount: amount };
    }

    it("reverts with StillLocked before unlockTime", async function () {
      const { lock, beneficiary } = await loadFixture(lockedFixture);
      await expect(
        lock.connect(beneficiary).release()
      ).to.be.revertedWithCustomError(lock, "StillLocked");
    });

    it("reverts with NotBeneficiary when called by non-beneficiary", async function () {
      const { lock, other } = await loadFixture(lockedFixture);
      await time.increase(DAY * 31n);
      await expect(
        lock.connect(other).release()
      ).to.be.revertedWithCustomError(lock, "NotBeneficiary");
    });

    it("releases all tokens to beneficiary after unlock", async function () {
      const { lock, beneficiary, lockedAmount } = await loadFixture(lockedFixture);
      const { token } = await loadFixture(lockedFixture);

      // Re-load to get correct state
      const { token: t, lock: l, beneficiary: b, lockedAmount: la } =
        await loadFixture(lockedFixture);

      await time.increase(DAY * 31n);

      const balBefore = await t.balanceOf(b.address);
      await l.connect(b).release();

      expect(await t.balanceOf(b.address)).to.equal(balBefore + la);
      expect(await t.balanceOf(await l.getAddress())).to.equal(0n);
    });

    it("emits Released event", async function () {
      const { token: t, lock: l, beneficiary: b, lockedAmount: la } =
        await loadFixture(lockedFixture);

      await time.increase(DAY * 31n);
      await expect(l.connect(b).release())
        .to.emit(l, "Released")
        .withArgs(b.address, la);
    });

    it("reverts with NothingToRelease when balance is zero", async function () {
      const { lock, beneficiary } = await loadFixture(deployFixture);
      await time.increase(DAY * 31n);
      await expect(
        lock.connect(beneficiary).release()
      ).to.be.revertedWithCustomError(lock, "NothingToRelease");
    });
  });

  // ── timeRemaining() ────────────────────────────────────────────────────────
  describe("timeRemaining()", function () {
    it("returns a positive value before unlock", async function () {
      const { lock } = await loadFixture(deployFixture);
      expect(await lock.timeRemaining()).to.be.gt(0n);
    });

    it("returns approximately the full duration right after deploy", async function () {
      const { lock, DURATION } = await loadFixture(deployFixture);
      expect(await lock.timeRemaining()).to.be.closeTo(DURATION, 2n);
    });

    it("returns 0 after unlockTime has passed", async function () {
      const { lock } = await loadFixture(deployFixture);
      await time.increase(DAY * 31n);
      expect(await lock.timeRemaining()).to.equal(0n);
    });
  });
});
