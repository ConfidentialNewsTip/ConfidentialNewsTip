import { ethers } from "hardhat";
import { DeployFunction } from "hardhat-deploy/types";
import { HardhatRuntimeEnvironment } from "hardhat/types";

const func: DeployFunction = async function (hre: HardhatRuntimeEnvironment) {
  const { deployer } = await hre.getNamedAccounts();
  const { deploy } = hre.deployments;

  const deployFaucet = await deploy("Faucet", {
    from: deployer,
    log: true,
    args: ["0x44f57b08d3bc9f95a5b9dabb936194e76b8f6abb", ethers.parseUnits("1000000", 6), 'ConfidentialNewsTip Token', 'CNF']
  });

  console.log(`Faucet contract: `, deployFaucet.address);
};
export default func;
func.id = "deploy_Faucet"; // id required to prevent reexecution
func.tags = ["Faucet"]; //
