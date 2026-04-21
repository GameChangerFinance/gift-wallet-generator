const dappId="gift-wallet-generator";
const dappVersion="0.1.1";

const ui=createLocalStorageProxy(dappId,(target,prop,value,oldValue)=>{
    console.log({prop,value})
    updateUi();
},{
    dappId,
    dappVersion,
    useNetwork:'preprod',        
    useCodec:'gzip',    
    exports:{},
    error:undefined,    
    args:{        
        "event-name"                :"HackQuest",
        "event-URL"                 :"https://www.hackquest.io/en",
        "event-msg"                 :"Created with gift-wallet-generator.netlify.app",
        "number-of-wallets"         : 20,
        "wallet-name-pattern"       :"HQ Jakarta {index}",
        "wallet-password-pattern"   :"Hackquest_{index}",
        "wallet-hint-pattern"       :"Ask organizers!",    
        "coin-amount"               : 6.02,
        "num-of-outputs-per-tx"     : 30,
        "use-testnet"               :true,
        "use-debug"                 :false,
    }
});



async function renderUi(){
    
    // Automatic form generation based on script arguments

    const {inputs}=renderFormFromArgs('args',"form", 
        (type,name,value)=>{        
            let newValue=value;
            if(type==="string")
                newValue=(value||"").trim();
            if(type==="number")
                newValue=value||0;        
            if(name==="use-testnet"){
                const useNetwork=!!value//ui.args["use-testnet"]
                    ?'preprod'
                    :'mainnet';
                ui.useNetwork=useNetwork;                
            }
            return newValue;
        },
        (type,name,value,error)=>{            
            // const useNetwork=ui.args["use-testnet"]
            //     ?'preprod'
            //     :'mainnet';
            // ui.useNetwork=useNetwork;
            //uiState(oldUi=>({...oldUi,useNetwork}));
            console.log(ui.args);            
        }
    );

    //Form customizations

    inputs["number-of-wallets"]    .min =0;
    inputs["coin-amount"]          .min =0;
    inputs["num-of-outputs-per-tx"].min =0;


    //GameChanger Wallet is pure Web3, zero backend procesing of user data. 
    //Dapp connector links are fully processed on end-user browsers.

    // Triggering UI updates on UI state changes and incoming data exports from wallet    
    window.addEventListener("storage", async (e) => {
        // UI state and data exports from wallet are stored on localstorage
        if(e.key===dappId){  
            console.log(e)  
            ui.refresh();
            setTimeout(()=>updateUi(),100);
            
        }        
    });
  

    //Capturing exports and redirections:
    try {
        const urlParams = new URLSearchParams(window.location.search);
        const resultRaw = urlParams.get("result");                    
        if (resultRaw) {
            //redirection on script execution success
            //Read: https://wallet.gamechanger.finance/doc/api/v2/api.html#returnURLPattern
            //lets try to capture the execution results by decoding/decompressing the return URL
            const {exports} = await gc.encodings.msg.decoder(resultRaw);
            ui.exports={
                ...(ui.exports||{}),
                ...(exports||{})
            };
            // uiState(oldUi=>{
            //     const oldExports=oldUi?.exports;
            //     return {
            //         ...oldUi,
            //         exports:{
            //             ...(oldExports||{}),
            //             ...(exports||{})
            //         }
            //     }
            // });
        }
        //avoids current url carrying latest results all the time 
        history.pushState({}, '', window.location.pathname);
        window.close();
    } catch (err) {
        ui.error=`Failed to capture results.${err?.message || "unknown error"}`;
        console.error(`${err?.message || "unknown error"}`);
        //uiState(oldUi=>({...oldUi,error:`Failed to capture results.${err?.message || "unknown error"}`}));                
    }

}



async function updateUi() {
    console.trace("updateUi()")
    //UI elements:
    const actionBtn  = document.getElementById("connectBtn");    
    const errorBox   = document.getElementById("errorBox");
    const resultsBox = document.getElementById("resultBox");
    const walletsBox = document.getElementById("walletsBox");
    const airdropBox = document.getElementById("airdropBox");
    
    //Now lets render the current application state
    let addresses=[];
    let airdrop=undefined;

    if (ui.error && errorBox) {
        console.error(ui.error);
        errorBox.innerHTML = "Error: " + ui.error;        
    }

    if (Object.keys(ui.exports||{}).length>0 ) {
        resultsBox.innerHTML = JSON.stringify(ui.exports, null, 2);
        if(ui.args["use-debug"])
            resultsBox.style.display = "block";
        else 
            resultsBox.style.display = "none";

        //lets capture generated wallets
        addresses=Object.values(ui.exports?.wallets||{})
        if(addresses.length>0){
            const pairUrl= await buildPairWalletsActionUrl();
            walletsBox.innerHTML =`
            <h3>
                ✅ Wallets created: ${addresses.length}
                ( <a href="#" onclick="window.confirm('Do you really want to forget generated wallets?')?ui.exports={}:null; return false;">Reset</a>  |  <a href="${pairUrl}" class="a-styled" id="pairLink" class="text-success" onclick="window.open(this.href, 'dapp connection', 'noopener,width=460,height=600'); return false;">Monitor</a>)
            </h3>
            `;
        } else {
            walletsBox.innerHTML =""
        }

        airdrop=ui.exports?.airdrop
        if(airdrop){
            airdropBox.innerHTML =`
            <h3>
                ✅ Wallets funded: ${addresses.length}                
            </h3>
            `;
        } else {
            airdropBox.innerHTML =""
        }

    }else {
        resultsBox.innerHTML =""
        walletsBox.innerHTML =""
        resultsBox.style.display = "none";        
    }
    

    //GameChanger Wallet is pure Web3, zero backend procesing of user data. 
    //Dapp connector links are fully processed on end-user browsers.

    if(actionBtn){
        // Generating the dapp connection URL to run script wallet-side
        let actionUrl=undefined; // not set in ui state to avoid infinite update loops     
        try {
            //GCScript (dapp connector code) will be packed inside this URL                
            if(addresses.length<=0){
                actionUrl               = await buildGenerateWalletsActionUrl();                                
                actionBtn.innerHTML     = `Generate ${ui.args['number-of-wallets']} wallets`;                
            }else{
                actionUrl = await buildFundWalletsActionUrl();                
                actionBtn.innerHTML = `Fund ${addresses.length} wallets ${airdrop?'again':''}`;                                
            }                             
            actionBtn.href = actionUrl;
            actionBtn.style.display = "block";
            errorBox.innerHTML = "";
        } catch (err) {       
            const msg=`${err?.message || "unknown error"}`;       
            console.error(msg);
            errorBox.innerHTML = msg;
            actionBtn.href = '#';
            actionBtn.innerHTML = "Loading...";
            actionBtn.style.display = "none";       
        }
    }

}


///////////////////////////
////    Dapp Logic    /////
///////////////////////////
async function main() {
    renderUi();
    updateUi();    
}


window.onload = function () {
    main();
}