// SPDX-License-Identifier: MIT
pragma solidity ^0.8.27;


import {FHE, euint64, externalEuint64} from "@fhevm/solidity/lib/FHE.sol";
import {SepoliaConfig} from "@fhevm/solidity/config/ZamaConfig.sol";
import {Faucet} from "./Faucet.sol";


contract ConfidentialNewsTip is SepoliaConfig {

    Faucet faucet;
    uint256 public newsLength = 0; 
 

	struct News {
		address owner;
		string title;
		string description;
		uint256 likes;
        euint64 tips;
        uint64 clearTips;
	}


	//mapping for posted news
    mapping(uint256 => News) internal postedNews;

    mapping(uint256 => mapping(address => bool)) public likers;
    mapping(address => mapping (uint256 => euint64)) public userTips;
    mapping(uint256 => uint256) public newsIndexByRequestId;

   event newsPost(uint256 indexed id, address indexed creator);
   event tip(uint256 indexed id, address indexed sender, euint64 amount);
    

    constructor(address token) {
        faucet = Faucet(token);
    }

    // post news
    function postNews(string calldata _title, string calldata _description) public {
        require(bytes(_title).length > 0, "Title cannot be empty");
        require(bytes(_description).length > 0, "Description cannot be empty");

        newsLength++;
        
        News storage news = postedNews[newsLength];
        news.owner = msg.sender;
        news.title = _title;
        news.description = _description;
        news.likes = 0;
        news.clearTips = 0;
    

        emit newsPost(newsLength, msg.sender);
        
    }

    function getNews(uint256 _index) public view returns(address, string memory, string memory, uint256, euint64, uint64) {
        return 
        (
            postedNews[_index].owner,
            postedNews[_index].title,
            postedNews[_index].description,
            postedNews[_index].likes,
            postedNews[_index].tips,
            postedNews[_index].clearTips

        );
    }

    function getUserTips(uint256 _index) public view returns(euint64) {
        return userTips[msg.sender][_index];
    }

    function getLikeStatus(uint256 _index) public view returns(bool) {
        return likers[_index][msg.sender];
    }

    function deleteNews(uint256 _index) public {
        require(msg.sender == postedNews[_index].owner, "Only news creator can delete news");

        delete postedNews[_index];
    }


    // Like and dislike news
    function likeAndDislikeNews(uint256 _index) public {

        if(likers[_index][msg.sender] == false) {
            likers[_index][msg.sender] = true;
            postedNews[_index].likes++;
            
        } else if(likers[_index][msg.sender] == true) {
            likers[_index][msg.sender] = false;
            postedNews[_index].likes--;
        }
    }


    function tipCreator(uint256 _index, externalEuint64 encryptedAmount, bytes calldata proof) public {
        News storage newsItem = postedNews[_index];

        address newsCreator = newsItem.owner;
        
        // Transfer Faucet to news owner
        euint64 amount = FHE.fromExternal(encryptedAmount, proof);  
        FHE.allowTransient(amount, address(faucet));
        // FHE.allowTransient(amount, address(this));
        euint64 transferred = faucet.confidentialTransferFrom(msg.sender, newsCreator, amount);

        // Increment tips
        newsItem.tips = FHE.add(newsItem.tips, transferred);
        
         // Increment user tip
         userTips[msg.sender][_index] = FHE.add(userTips[msg.sender][_index], transferred);

         FHE.allowThis(newsItem.tips);  
         FHE.allow(newsItem.tips, newsCreator);      

         FHE.allowThis(userTips[msg.sender][_index]);
         FHE.allow(userTips[msg.sender][_index], msg.sender);

         emit tip(_index, msg.sender, transferred);

    }


    function decryptTips(uint256 _index) public {

        News storage newsItem = postedNews[_index];
        bytes32[] memory cts = new bytes32[](1);
        cts[0] = FHE.toBytes32(newsItem.tips);
        uint256 requestId = FHE.requestDecryption(cts, this.resolveTipCallback.selector);
        newsIndexByRequestId[requestId] = _index;
    }

    function resolveTipCallback(uint256 requestId, bytes memory cleartexts, bytes memory decryptionProof) public {

        FHE.checkSignatures(requestId, cleartexts, decryptionProof);
        (uint64 decryptedTips) = abi.decode(cleartexts, (uint64));

        uint256 _index = newsIndexByRequestId[requestId];
        News storage newsItem = postedNews[_index];
        newsItem.clearTips = decryptedTips;

    }

    
}