// SPDX-License-Identifier: BSD-3-Clause-Clear
pragma solidity ^0.8.27;

import "@fhevm/solidity/lib/FHE.sol";
import {SepoliaConfig} from "@fhevm/solidity/config/ZamaConfig.sol";
import {ERC7984} from "./OZ-confidential-contracts-fork/ERC7984.sol";

contract Faucet is SepoliaConfig, ERC7984 {

    constructor(
        address recipient,
        uint64 amount,
        string memory name_,
        string memory symbol_
    ) ERC7984(name_, symbol_, "") {
        euint64 encryptedAmount = FHE.asEuint64(amount);
        _mint(recipient, encryptedAmount);
    }

    function airdrop(uint64 amount) public {
        euint64 amount_ = FHE.asEuint64(amount);
        _mint(msg.sender, amount_);
    }

}
