import { DeployFunction } from "hardhat-deploy/types";
import { HardhatRuntimeEnvironment } from "hardhat/types";

const func: DeployFunction = async function (hre: HardhatRuntimeEnvironment) {
  const { deployer } = await hre.getNamedAccounts();
  const { deploy } = hre.deployments;



  const deployConfidentialNewsTip = await deploy("ConfidentialNewsTip", {
    from: deployer,
    log: true,
    args: ["0xD214EeADf1DbD166df11f57eC005dE2a5E096B08"]
  });

  console.log(`ConfidentialNewsTip contract: `, deployConfidentialNewsTip.address);
};
export default func;
func.id = "deploy_ConfidentialNewsTip"; // id required to prevent reexecution
func.tags = ["ConfidentialNewsTip"]; //
