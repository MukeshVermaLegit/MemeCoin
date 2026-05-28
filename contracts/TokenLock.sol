// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";

/**
 * @title TokenLock
 * @dev Locks any ERC-20 token for a fixed duration.
 *
 * Usage:
 *   1. Deploy with (tokenAddress, beneficiary, durationInSeconds).
 *   2. Approve this contract then call lock(amount) to deposit tokens.
 *   3. After the unlock timestamp, the beneficiary calls release() to withdraw.
 *
 * Anyone can top up the lock by calling lock() again before release.
 * Only the beneficiary can release, and only after unlockTime has passed.
 */
contract TokenLock {
    using SafeERC20 for IERC20;

    IERC20  public immutable token;
    address public immutable beneficiary;
    uint256 public immutable unlockTime; // unix timestamp

    event Locked(address indexed sender, uint256 amount, uint256 unlockTime);
    event Released(address indexed beneficiary, uint256 amount);

    error ZeroDuration();
    error ZeroAddress();
    error ZeroAmount();
    error NotBeneficiary();
    error StillLocked(uint256 unlockTime, uint256 currentTime);
    error NothingToRelease();

    /**
     * @param token_           ERC-20 token to lock.
     * @param beneficiary_     Address that can release the tokens after the lock expires.
     * @param durationSeconds  Lock duration in seconds from deployment.
     */
    constructor(address token_, address beneficiary_, uint256 durationSeconds) {
        if (token_ == address(0) || beneficiary_ == address(0)) revert ZeroAddress();
        if (durationSeconds == 0) revert ZeroDuration();

        token       = IERC20(token_);
        beneficiary = beneficiary_;
        unlockTime  = block.timestamp + durationSeconds;
    }

    /**
     * @dev Transfer `amount` tokens into the lock.
     *      Caller must have approved this contract for at least `amount`.
     */
    function lock(uint256 amount) external {
        if (amount == 0) revert ZeroAmount();
        token.safeTransferFrom(msg.sender, address(this), amount);
        emit Locked(msg.sender, amount, unlockTime);
    }

    /**
     * @dev Release all locked tokens to the beneficiary.
     *      Reverts if called before unlockTime or by anyone other than the beneficiary.
     */
    function release() external {
        if (msg.sender != beneficiary) revert NotBeneficiary();
        if (block.timestamp < unlockTime) revert StillLocked(unlockTime, block.timestamp);

        uint256 amount = token.balanceOf(address(this));
        if (amount == 0) revert NothingToRelease();

        token.safeTransfer(beneficiary, amount);
        emit Released(beneficiary, amount);
    }

    /**
     * @dev Returns seconds remaining until the lock expires.
     *      Returns 0 if already unlocked.
     */
    function timeRemaining() external view returns (uint256) {
        if (block.timestamp >= unlockTime) return 0;
        return unlockTime - block.timestamp;
    }
}
