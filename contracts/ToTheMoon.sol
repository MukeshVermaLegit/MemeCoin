// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/token/ERC20/extensions/ERC20Burnable.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Base64.sol";

/**
 * @title ToTheMoon
 * @dev Meme coin token (THM) — ERC20 with burn functionality and on-chain branding.
 *
 * Total Supply: 1,000,000,000 THM (minted once at deployment, no further minting).
 * The owner renounces ownership after deployment to make the supply permanently fixed.
 *
 * Implements EIP-7572: contractURI() returns fully on-chain JSON metadata with
 * an embedded SVG logo — no external hosting required.
 */
contract ToTheMoon is ERC20, ERC20Burnable, Ownable {
    uint256 public constant TOTAL_SUPPLY = 1_000_000_000 * 10 ** 18; // 1 Billion THM

    /// @dev Emitted once when the contract is deployed.
    event TokensLaunched(address indexed deployer, uint256 totalSupply);

    /**
     * @param initialOwner Address that receives the entire initial supply.
     */
    constructor(address initialOwner)
        ERC20("ToTheMoon", "THM")
        Ownable(initialOwner)
    {
        _mint(initialOwner, TOTAL_SUPPLY);
        emit TokensLaunched(initialOwner, TOTAL_SUPPLY);
    }

    /**
     * @dev Returns the number of decimals (standard 18).
     */
    function decimals() public pure override returns (uint8) {
        return 18;
    }

    /**
     * @dev EIP-7572 — Returns fully on-chain contract-level metadata as a
     * base64-encoded data URI. The JSON contains name, symbol, description,
     * and an embedded SVG logo (crescent moon on a starfield).
     */
    function contractURI() public pure returns (string memory) {
        bytes memory svg = abi.encodePacked(
            '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">',
            '<circle cx="100" cy="100" r="100" fill="#0d0d2b"/>',
            '<circle cx="25" cy="35" r="1.5" fill="#fff" opacity=".7"/>',
            '<circle cx="165" cy="25" r="2" fill="#fff" opacity=".9"/>',
            '<circle cx="175" cy="80" r="1.5" fill="#fff" opacity=".6"/>',
            '<circle cx="15" cy="140" r="2" fill="#fff" opacity=".8"/>',
            '<circle cx="185" cy="155" r="1.5" fill="#fff" opacity=".7"/>',
            '<circle cx="60" cy="170" r="1" fill="#fff" opacity=".5"/>',
            '<circle cx="130" cy="70" r="42" fill="#f5c842"/>',
            '<circle cx="150" cy="55" r="32" fill="#0d0d2b"/>',
            '<text x="100" y="158" text-anchor="middle" ',
            'font-family="Arial,sans-serif" font-size="36" ',
            'fill="#f5c842" font-weight="bold" letter-spacing="3">THM</text>',
            '</svg>'
        );

        bytes memory json = abi.encodePacked(
            '{"name":"ToTheMoon",',
            '"symbol":"THM",',
            '"description":"To the moon! 1 billion fixed-supply ERC-20 with burn and renounced ownership.",',
            '"image":"data:image/svg+xml;base64,',
            Base64.encode(svg),
            '"}'
        );

        return string(
            abi.encodePacked("data:application/json;base64,", Base64.encode(json))
        );
    }
}
