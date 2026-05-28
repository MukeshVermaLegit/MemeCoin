const { expect } = require("chai");
const { ethers } = require("hardhat");
const { loadFixture } = require("@nomicfoundation/hardhat-toolbox/network-helpers");

describe("ToTheMoon (THM)", function () {
  // ── Fixture ──────────────────────────────────────────────────────────────
  async function deployTokenFixture() {
    const [owner, alice, bob] = await ethers.getSigners();
    const ToTheMoon = await ethers.getContractFactory("ToTheMoon");
    const token = await ToTheMoon.deploy(owner.address);
    await token.waitForDeployment();
    return { token, owner, alice, bob };
  }

  // ── Deployment ────────────────────────────────────────────────────────────
  describe("Deployment", function () {
    it("sets the correct name and symbol", async function () {
      const { token } = await loadFixture(deployTokenFixture);
      expect(await token.name()).to.equal("ToTheMoon");
      expect(await token.symbol()).to.equal("THM");
    });

    it("sets decimals to 18", async function () {
      const { token } = await loadFixture(deployTokenFixture);
      expect(await token.decimals()).to.equal(18);
    });

    it("mints the entire supply to the deployer", async function () {
      const { token, owner } = await loadFixture(deployTokenFixture);
      const EXPECTED = ethers.parseUnits("1000000000", 18); // 1 Billion
      expect(await token.totalSupply()).to.equal(EXPECTED);
      expect(await token.balanceOf(owner.address)).to.equal(EXPECTED);
    });

    it("sets owner correctly", async function () {
      const { token, owner } = await loadFixture(deployTokenFixture);
      expect(await token.owner()).to.equal(owner.address);
    });

    it("emits TokensLaunched on deployment", async function () {
      const [owner] = await ethers.getSigners();
      const ToTheMoon = await ethers.getContractFactory("ToTheMoon");
      const token = await ToTheMoon.deploy(owner.address);
      const receipt = await token.deploymentTransaction().wait();
      const iface = token.interface;
      const parsed = receipt.logs
        .map((log) => { try { return iface.parseLog(log); } catch { return null; } })
        .find((e) => e?.name === "TokensLaunched");
      expect(parsed).to.not.be.undefined;
      expect(parsed.args[0]).to.equal(owner.address);
      expect(parsed.args[1]).to.equal(ethers.parseUnits("1000000000", 18));
    });
  });

  // ── Transfers ─────────────────────────────────────────────────────────────
  describe("Transfers", function () {
    it("allows owner to transfer tokens", async function () {
      const { token, owner, alice } = await loadFixture(deployTokenFixture);
      const amount = ethers.parseUnits("1000", 18);
      await token.connect(owner).transfer(alice.address, amount);
      expect(await token.balanceOf(alice.address)).to.equal(amount);
    });

    it("reverts when sender has insufficient balance", async function () {
      const { token, alice, bob } = await loadFixture(deployTokenFixture);
      const amount = ethers.parseUnits("1", 18);
      await expect(
        token.connect(alice).transfer(bob.address, amount)
      ).to.be.revertedWithCustomError(token, "ERC20InsufficientBalance");
    });

    it("reverts transfer to zero address", async function () {
      const { token, owner } = await loadFixture(deployTokenFixture);
      await expect(
        token.connect(owner).transfer(ethers.ZeroAddress, 1n)
      ).to.be.revertedWithCustomError(token, "ERC20InvalidReceiver");
    });
  });

  // ── Allowances ────────────────────────────────────────────────────────────
  describe("Allowances", function () {
    it("approve and transferFrom work correctly", async function () {
      const { token, owner, alice, bob } = await loadFixture(deployTokenFixture);
      const amount = ethers.parseUnits("500", 18);

      await token.connect(owner).approve(alice.address, amount);
      expect(await token.allowance(owner.address, alice.address)).to.equal(amount);

      await token.connect(alice).transferFrom(owner.address, bob.address, amount);
      expect(await token.balanceOf(bob.address)).to.equal(amount);
      expect(await token.allowance(owner.address, alice.address)).to.equal(0n);
    });

    it("reverts transferFrom when allowance is exceeded", async function () {
      const { token, owner, alice, bob } = await loadFixture(deployTokenFixture);
      await token.connect(owner).approve(alice.address, ethers.parseUnits("10", 18));

      await expect(
        token
          .connect(alice)
          .transferFrom(owner.address, bob.address, ethers.parseUnits("100", 18))
      ).to.be.revertedWithCustomError(token, "ERC20InsufficientAllowance");
    });
  });

  // ── Burn ──────────────────────────────────────────────────────────────────
  describe("Burn", function () {
    it("allows token holders to burn their tokens", async function () {
      const { token, owner } = await loadFixture(deployTokenFixture);
      const burnAmount = ethers.parseUnits("1000000", 18);
      const supplyBefore = await token.totalSupply();

      await token.connect(owner).burn(burnAmount);

      expect(await token.totalSupply()).to.equal(supplyBefore - burnAmount);
      expect(await token.balanceOf(owner.address)).to.equal(
        supplyBefore - burnAmount
      );
    });

    it("reverts when burning more than balance", async function () {
      const { token, alice } = await loadFixture(deployTokenFixture);
      await expect(
        token.connect(alice).burn(ethers.parseUnits("1", 18))
      ).to.be.revertedWithCustomError(token, "ERC20InsufficientBalance");
    });
  });

  // ── Ownership ─────────────────────────────────────────────────────────────
  describe("Ownership", function () {
    it("owner can renounce ownership", async function () {
      const { token, owner } = await loadFixture(deployTokenFixture);
      await token.connect(owner).renounceOwnership();
      expect(await token.owner()).to.equal(ethers.ZeroAddress);
    });

    it("owner can transfer ownership", async function () {
      const { token, owner, alice } = await loadFixture(deployTokenFixture);
      await token.connect(owner).transferOwnership(alice.address);
      expect(await token.owner()).to.equal(alice.address);
    });

    it("non-owner cannot transfer ownership", async function () {
      const { token, alice, bob } = await loadFixture(deployTokenFixture);
      await expect(
        token.connect(alice).transferOwnership(bob.address)
      ).to.be.revertedWithCustomError(token, "OwnableUnauthorizedAccount");
    });
  });

  // ── Constants ─────────────────────────────────────────────────────────────
  describe("Constants", function () {
    it("TOTAL_SUPPLY constant equals 1 Billion * 10^18", async function () {
      const { token } = await loadFixture(deployTokenFixture);
      const expected = ethers.parseUnits("1000000000", 18);
      expect(await token.TOTAL_SUPPLY()).to.equal(expected);
    });
  });
});
