

async function buildGenerateWalletsActionUrl() {
    // import gc from '@gamechanger-finance/gc'
    const { gc } = window;    
    //This is the GCScript code that GameChanger Wallet will execute
    //JSON code that will be encoded/compressed inside 'actionUrl'
    var gcscript = {
        "type": "script",
        "title": `Generating ${ui.args["number-of-wallets"]} wallets`,
        "description": "This will generate Gift wallets in bulk, the image files will be downloaded",
        "args":{
            "event-name"                : ui.args["event-name"],
            "number-of-wallets"         : ui.args["number-of-wallets"],
            "wallet-name-pattern"       : ui.args["wallet-name-pattern"],
            "wallet-password-pattern"   : ui.args["wallet-password-pattern"],
            "wallet-description-pattern": ui.args["wallet-description-pattern"],
            "wallet-hint-pattern"       : ui.args["wallet-hint-pattern"],    
        },
        "return":{
            "mode":"last"
        },
        "exportAs": "wallets",
        "run": [
            {
                "type"                      : "walletGenerator",
                "amount"                    : "{get('args.number-of-wallets')}",
                "defaultNamePattern"        : "{get('args.wallet-name-pattern')}",
                "defaultPasswordPattern"    : "{get('args.wallet-password-pattern')}",
                "defaultHintPattern"        : "{get('args.wallet-hint-pattern')}",
                "defaultDescriptionPattern" : "{get('args.wallet-description-pattern')}",
                "defaultKeyPattern"         : "{index}",                
                "qr"                        : true,
                "printable"                 : false,
                "download"                  : true
            },            
        ]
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

