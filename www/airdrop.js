









async function buildFundWalletsActionUrl() {    
    // import gc from '@gamechanger-finance/gc'
    const { gc } = window;    


//     "event-name"                :"HackQuest",
//     "event-URL"                 :"https://www.hackquest.io/en",
//     "event-msg"                 :"Sponsored by GameChanger Wallet",
//     "number-of-wallets"         : 5,
//     "wallet-name-pattern"       :"HQ Jakarta {index}",
//     "wallet-password-pattern"   :"Hackquest_{index}",
//     "wallet-hint-pattern"       :"Ask organizers!",    
//     "coin-amount"               : 5,
//     "num-of-outputs-per-tx"     : 30,
//     "use-testnet"               :true,
// }

    const outputsPerTx  = ui.args["num-of-outputs-per-tx"];
    const walletCount   = ui.args["number-of-wallets"];    
    const eventLabel    = ui.args["event-name"];    
    const txCount       = Math.ceil(walletCount / outputsPerTx);
    
    const buildTxData = (txIndex, offset, amount) => {
        console.log({ txIndex, offset, amount })
        const auxiliaryData = {
            "674": {
                "msg": `{strToMetadataStr(get('args.event-msg'))}`,            
            }
        }
        const outputs = [
            ...[...Array(amount)].map((_, x) => ({
                "address": `{get('args.wallets.${offset + x}.address')}`,
                "assets": [
                    {
                        "policyId": "ada",
                        "assetName": "ada",
                        "quantity": "{get('args.lovelace-amount')}"
                    }
                ]
            })),
        ];
        const tx = `{get('cache.build${txIndex}.txHex')}`;
        return {        
            auxiliaryData,
            outputs,
            tx,
            txIndex,
            offset,
        }
    }
    let txData = [];
    for (let index = 0; index < txCount; index++) {
        const txOutsLeft = walletCount - (index * outputsPerTx)
        if (txOutsLeft < outputsPerTx) {
            txData.push(buildTxData(index, index * outputsPerTx, txOutsLeft))
            break;
        } else {
            txData.push(buildTxData(index, index * outputsPerTx, outputsPerTx))
        }
    }
    
    const buildTxs = {};
    txData.forEach(({ assets, mints, auxiliaryData, outputs, tx, offset }, txIndex) => {
        buildTxs[`build${txIndex}`] = {
            "type": "buildTx",
            "title": "{get('args.event-name')}",            
            "tags": ["airdrop", "gift"],
            "returnURLPattern": "{get('args.event-URL')}", 
            "indexOf": txIndex,
            "group": `${txCount} txs`,
            "id": `${eventLabel}-tx${txIndex}`,
            "tx": {
                outputs,
                auxiliaryData,
                // "options": {
                //     "changeOptimizer": "NO"
                // }
            }
        }
    });



   //This is the GCScript code that GameChanger Wallet will execute
   //JSON code that will be encoded/compressed inside 'actionUrl'    
    const gcscript = {
        "type": "script",
        "title": `Airdrop for ${walletCount} wallets`,
        "description": `About to create transactions to send ${ui.args["coin-amount"]} coins to ${walletCount} wallets for the event ${eventLabel}`,
        "args":{
            "event-name"                : ui.args["event-name"],
            "event-URL"                 : ui.args["event-URL"],
            "event-msg"                 : ui.args["event-msg"],
            "number-of-wallets"         : ui.args["number-of-wallets"],
            "coin-amount"               : String(ui.args["coin-amount"]),
            "lovelace-amount"           : String(ui.args["coin-amount"]*1000000),
            "num-of-outputs-per-tx"     : ui.args["num-of-outputs-per-tx"],
            "wallets"                   : ui.exports["wallets"],
        },
        "exportAs": "airdrop",
        "return": {
            "mode": "last"
        },
        "run": {
            ...buildTxs,
            "sign": {
                "type": "signTxs",                
                "detailedPermissions": false,
                "txs": [
                    ...txData.map(({ tx }) => tx),
                ]
            },
            "submit": {
                "type": "submitTxs",                
                "txs": "{get('cache.sign')}"
            },
            "finally": {
                "type": "macro",
                "run": {                    
                    txHash:Object.fromEntries(
                        Object.keys(buildTxs).map((key,index)=>[String(index),`{get('cache.${key}.txHash')}`]),
                    ),                    
                    outputsPerTx,
                    walletCount,
                    txCount,                    
                }
            }
        }
    };
 
    //This is a patch to adapt the return URL of the script to the origin that is hosting this html file.
    //so this way executed scripts data exports can be captured back on dapp side
    gcscript.returnURLPattern = window.location.origin + window.location.pathname;
    const url = await gc.encode.url({
        input       : JSON.stringify(gcscript),
        apiVersion  : '2',
        network     : ui.useNetwork,
        encoding    : ui.useCodec,
    });
    return url;
}