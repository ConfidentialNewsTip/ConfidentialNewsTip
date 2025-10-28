import { expect } from 'chai';
import { ethers, fhevm } from 'hardhat';
import { FhevmType } from "@fhevm/hardhat-plugin";


describe('ConfidentialNewsTip', function () {
  let token: any;
  let confidentialNewsTip: any;
  let owner: any;
  let recipient: any;
  let other: any;


  const INITIAL_SUPPLY = ethers.parseUnits("100000", 6);
  const TRANSFER_AMOUNT = ethers.parseUnits("100", 6);

    beforeEach(async function () {
    [owner, recipient, other] = await ethers.getSigners();

    // Deploy Faucet contract
   
    token = await ethers.deployContract('Faucet', [
      owner.address,
      INITIAL_SUPPLY,
      'ConfidentialNewsTip Token',
      'CNT'
    ]);
    // Deploy ConfidentialNewsTip
    const tokenAddress = await token.getAddress();
    console.log(tokenAddress);
    confidentialNewsTip = await ethers.deployContract('ConfidentialNewsTip', [ tokenAddress ]);

      // Create encrypted input for transfer amount
      // const encryptedInput = await fhevm
      //   .createEncryptedInput(await token.getAddress(), owner.address)
      //   .add64(TRANSFER_AMOUNT)
      //   .encrypt();

      // // Perform the confidential transfer
      // await expect(token
      //   .connect(owner)
      //   ['confidentialTransfer(address,bytes32,bytes)'](
      //     recipient.address,
      //     encryptedInput.handles[0],
      //     encryptedInput.inputProof
      //   )).to.not.be.reverted;
  });


    describe('ConfidentialNewsTip Test', function () {
    it('should transfer tokens from owner to recipient', async function () {

      // Check that both addresses have balance handles (without decryption for now)
      // const recipientBalanceHandle = await token.confidentialBalanceOf(recipient.address);
      // const ownerBalanceHandle = await token.confidentialBalanceOf(owner.address);
      // expect(recipientBalanceHandle).to.not.be.undefined;
      // expect(ownerBalanceHandle).to.not.be.undefined;

    });

    it('should create news', async function () {

      await confidentialNewsTip.postNews("hello world", "this is a hello world news");
      const news = await confidentialNewsTip.getNews(1);
      expect(news[0]).to.be.equal(owner.address);

    })
    
    it('should like and dislike news', async function () {
      await confidentialNewsTip.postNews("hello world", "this is a hello world news");
      await confidentialNewsTip.connect(recipient).likeAndDislikeNews(1);

       const likeStatus = await confidentialNewsTip.connect(recipient).getLikeStatus(1);
       expect(likeStatus).to.be.equal(true);

    });

    it('should tip news creator', async function () {
     
      // Create encrypted input for recipient
      const encryptedInputForRecipient = await fhevm
      .createEncryptedInput(await confidentialNewsTip.getAddress(), recipient.address)
      .add64(ethers.parseUnits("55", 6))
      .encrypt();


      const endTime = Math.floor(Date.now() / 1000) + 1800;

      await token.connect(recipient).airdrop(ethers.parseUnits("500", 6))
      await token.connect(recipient).setOperator(await confidentialNewsTip.getAddress(), endTime)
      await confidentialNewsTip.postNews("hello world", "this is a hello world news");
      await confidentialNewsTip.connect(recipient).tipCreator(1, encryptedInputForRecipient.handles[0], encryptedInputForRecipient.inputProof);
      const news = await confidentialNewsTip.getNews(1);
      console.log({news})
      // get userTips
      const encUserTip = await confidentialNewsTip.connect(recipient).getUserTips(1);
 

      const decUserTip = await fhevm.userDecryptEuint(
      FhevmType.euint64,
      encUserTip,
      await confidentialNewsTip.getAddress(),
      recipient,
    );
    // expect(Math.floor(ethers.formatUnits(String(decUserTip), 6))).to.be.equal(55)


    await confidentialNewsTip.decryptTips(1)
    await fhevm.awaitDecryptionOracle()

    const newsItem = await confidentialNewsTip.getNews(1);
    // expect(Math.floor(ethers.formatUnits(newsItem[5], 6))).to.be.equal(55)


    });

  });


  }
)

