const assert = require("node:assert/strict");
const { ethers } = require("hardhat");

describe("SimpleToken", function () {
  const INITIAL_SUPPLY = 1_000_000;
  const TOTAL_SUPPLY = ethers.utils.parseUnits("1000000", 18);

  let token;
  let owner;
  let alice;
  let bob;

  beforeEach(async function () {
    [owner, alice, bob] = await ethers.getSigners();
    const SimpleToken = await ethers.getContractFactory("SimpleToken");
    token = await SimpleToken.deploy(INITIAL_SUPPLY);
    await token.deployed();
  });

  it("mints the full supply to the deployer", async function () {
    assert.equal((await token.totalSupply()).toString(), TOTAL_SUPPLY.toString());
    assert.equal((await token.balanceOf(owner.address)).toString(), TOTAL_SUPPLY.toString());
    assert.equal((await token.balanceOf(alice.address)).toString(), "0");
    assert.equal(await token.name(), "Layer1 Token");
    assert.equal(await token.symbol(), "L1T");
    assert.equal((await token.decimals()).toString(), "18");
  });

  it("transfers tokens and emits Transfer", async function () {
    const amount = ethers.utils.parseEther("25");
    const receipt = await (await token.transfer(alice.address, amount)).wait();
    const event = receipt.events.find((e) => e.event === "Transfer");

    assert.ok(event, "expected a Transfer event");
    assert.equal(event.args.from, owner.address);
    assert.equal(event.args.to, alice.address);
    assert.equal(event.args.value.toString(), amount.toString());
    assert.equal((await token.balanceOf(alice.address)).toString(), amount.toString());
    assert.equal(
      (await token.balanceOf(owner.address)).toString(),
      TOTAL_SUPPLY.sub(amount).toString()
    );
  });

  it("rejects a transfer larger than the sender balance", async function () {
    await assert.rejects(
      token.connect(alice).transfer(bob.address, TOTAL_SUPPLY.add(1)),
      /Insufficient balance/
    );
    assert.equal((await token.balanceOf(bob.address)).toString(), "0");
  });

  it("approves a spender and updates the allowance", async function () {
    const amount = ethers.utils.parseEther("10");
    const receipt = await (await token.approve(alice.address, amount)).wait();
    const event = receipt.events.find((e) => e.event === "Approval");

    assert.ok(event, "expected an Approval event");
    assert.equal(event.args.owner, owner.address);
    assert.equal(event.args.spender, alice.address);
    assert.equal(event.args.value.toString(), amount.toString());
    assert.equal(
      (await token.allowance(owner.address, alice.address)).toString(),
      amount.toString()
    );
  });

  it("lets an approved spender transfer tokens on the owner's behalf", async function () {
    const allowance = ethers.utils.parseEther("50");
    const amount = ethers.utils.parseEther("20");
    await token.approve(alice.address, allowance);
    await token.connect(alice).transferFrom(owner.address, bob.address, amount);

    assert.equal((await token.balanceOf(bob.address)).toString(), amount.toString());
    assert.equal(
      (await token.allowance(owner.address, alice.address)).toString(),
      allowance.sub(amount).toString()
    );
    assert.equal(
      (await token.balanceOf(owner.address)).toString(),
      TOTAL_SUPPLY.sub(amount).toString()
    );
  });

  it("rejects transferFrom above the allowance", async function () {
    const allowance = ethers.utils.parseEther("5");
    const amount = ethers.utils.parseEther("6");
    await token.approve(alice.address, allowance);
    await assert.rejects(
      token.connect(alice).transferFrom(owner.address, bob.address, amount),
      /Insufficient allowance/
    );
    assert.equal((await token.balanceOf(bob.address)).toString(), "0");
    assert.equal(
      (await token.allowance(owner.address, alice.address)).toString(),
      allowance.toString()
    );
  });
});
