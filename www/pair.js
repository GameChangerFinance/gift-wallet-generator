

async function buildPairWalletsActionUrl() {
    // import gc from '@gamechanger-finance/gc'
    const { gc } = window;    
    const wallets=ui.exports["wallets"];
    const walletCount=Object.keys(wallets).length;
    const origin=window.document.location.origin;
    //This is the GCScript code that GameChanger Wallet will execute
    //JSON code that will be encoded/compressed inside 'actionUrl'
    var gcscript = {
        "type": "script",
        "title": `Monitor ${ui.args["number-of-wallets"]} wallets`,
        "description": `This will create a Workspace to monitor ${walletCount} Gift Wallets for event '${ui.args["event-name"]}' `,
        "args":{
            "event-name"                : ui.args["event-name"],
            "wallets"                   : ui.exports["wallets"],
        },
        "return":{
            "mode":"last"
        },
        "exportAs": "paired",
        "run": {
            "walletKeyHashes":{
                "type": "macro",
                "run":[                
                    ...Object.keys(wallets).map((key,index)=>(`{getAddressInfo(get('args.wallets.${key}.address'))}`))
                ]
            },            
            "createWorkspace": {
                "type": "loadConfig",
                "updateId": "{get('args.event-name')}",
                "layers": [
                    {
                        "type": "Workspace",
                        "items": [
                            {
                                "namePattern": "{get('args.event-name')}",
                                "titlePattern": "{get('args.event-name')}",
                                "descriptionPattern": `Read only workspace created by '${origin}' to monitor ${walletCount} Gift Wallets for event '${ui.args["event-name"]}' `
                            }
                        ]
                    },
                    {
                        "type": "Address",
                        "workspaceIds": [
                            "{get('args.event-name')}"
                        ],
                        "items": [
                            ...Object.keys(wallets).map((key,index)=>({                                
                                    "namePattern": `{get('args.wallets.${key}.name')}`,
                                    "spendPubKeyHashHex": `{get('cache.walletKeyHashes.${key}.paymentKeyHash')}`,
                                    "stakePubKeyHashHex": `{get('cache.walletKeyHashes.${key}.stakingKeyHash')}`,
                            }))                                                        
                        ]
                    }
                ]
            },
            "finally":{
                "type":"macro",
                "run":true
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

