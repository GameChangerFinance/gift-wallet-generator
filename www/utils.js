
// function uiState(modifierCb){
//     if(!dappId)
//         throw new Error("missing global dappId variable")
//     if(!updateUi)
//         throw new Error("missing global updateUi function")        
//     const oldUi=JSON.parse(window.localStorage.getItem(dappId));
//     if(!modifierCb)
//         return oldUi;
//     const newUi=modifierCb(oldUi);
//     window.localStorage.setItem(dappId,JSON.stringify(newUi));
//     updateUi(newUi,oldUi);
//     return newUi;    
// }

function createLocalStorageProxy(key, cb,defaultValue = {}) {
    // Initialize localStorage with defaultValue if it doesn't exist
    if (!localStorage.getItem(key)) {
      localStorage.setItem(key, JSON.stringify(defaultValue));
    }
    
    // Load initial data from localStorage
    let _storedData = JSON.parse(localStorage.getItem(key));
    
    if(_storedData.dappVersion!==dappVersion){
        localStorage.setItem(key, JSON.stringify({...defaultValue||{},..._storedData||{}}));
        alert(`Dapp state updated to version '${dappVersion}'!`)
        _storedData = JSON.parse(localStorage.getItem(key));
    }
    const storedData = _storedData;

    // Create a proxy
    return new Proxy(storedData, {
      get(target, prop) {
        const value = target[prop];
        if (prop === 'refresh') {
            return () => {
                const newData = JSON.parse(localStorage.getItem(key) || '{}');
                Object.keys(target).forEach((key) => delete target[key]); // Clear the target object
                Object.assign(target, newData); // Load new values into the target object
            };
        }
        //TODO:
        // If the value is an object, return a new proxy for it, otherwise proxy[lvl1][lvl2]...[lvlN]="foo" wont work
        // if (value && typeof value === 'object') {
        //   return createLocalStorageProxy(key, cb,defaultValue = {});
        // }

        return value; // Return the value for non-object properties
      },
      set(target, prop, value) {
        const oldValue=target[prop];
        // Update the object
        target[prop] = value;
  
        // Save updated object to localStorage
        localStorage.setItem(key, JSON.stringify(target));
        cb(target,prop,value,oldValue)
        // Indicate success
        return true;
      },
      deleteProperty(target, prop) {
        // Delete the property from the object
        if (prop in target) {
          const oldValue=target[prop];
          delete target[prop];
  
          // Save updated object to localStorage
          localStorage.setItem(key, JSON.stringify(target));
          cb(target,prop,undefined,oldValue);
          // Indicate success
          return true;
        }
        return false;
      },
      has(target, prop) {
        // Support the `in` operator
        return prop in target;
      },
      ownKeys(target) {
        // Support `Object.keys` or similar methods
        return Reflect.ownKeys(target);
      },
      getOwnPropertyDescriptor(target, prop) {
        // Support for methods like `Object.getOwnPropertyDescriptor`
        return Object.getOwnPropertyDescriptor(target, prop);
      }      
    });
  }
  
  

const formInputRenderer={
    'string':function(name,value,argsName,handler,onChange){   
        const type  ='string';     
        const input = document.createElement('input');
        input.type  = 'text';
        input.name  = `${name}StringInput`;
        input.id    = `${name}StringInput`;
        input.value = value||"";
        const onChangeHandler=(e)=>{
            try{
                ui[argsName]={
                    ...ui[argsName]||{},
                    [name]:handler(type,name,e.target.value)
                }                
                onChange(type,name,ui[argsName][name],undefined)
            }catch(err){
                onChange(type,name,undefined,err)
                console.warn(`${err?.message || "unknown error"}`);
            }
        }
        input.onkeyup  = onChangeHandler.bind(this)
        input.onchange = onChangeHandler.bind(this)
        return input;
    },
    'number':function(name,value,argsName,handler,onChange){        
        const type  ='number';     
        const input = document.createElement('input');
        input.type  = 'number';
        input.name  = `${name}NumberInput`;
        input.id    = `${name}NumberInput`;
        input.value = value||"0";
        const onChangeHandler=(e)=>{            
            try{       
                ui[argsName]={
                    ...ui[argsName]||{},
                    [name]:handler(type,name,parseInt(e.target.value.trim()))
                }                         
                onChange(type,name,ui[argsName][name],undefined)
            }catch(err){
                onChange(type,name,undefined,err)
                console.warn(`${err?.message || "unknown error"}`);
            }
        }        
        input.onkeyup  = onChangeHandler.bind(this)
        //input.onchange = onChangeHandler
        return input;
    },
    'boolean':function(name,value,argsName,handler,onChange){        
        const type    ='boolean';     
        const input   = document.createElement('input');
        input.type    = 'checkbox';
        input.name    = `${name}NumberInput`;
        input.id      = `${name}NumberInput`;
        input.checked = value;
        input.onchange = (function(e){
            try{
                ui[argsName]={
                    ...ui[argsName]||{},
                    [name]:handler(type,name,!!e.target.checked)
                }     
                onChange(type,name,ui[argsName][name],undefined)
            }catch(err){
                onChange(type,name,undefined,err)
                console.warn(`${err?.message || "unknown error"}`);
            }
        }).bind(this)
        return input;
    },
}

function kebabToSentence(kebabString) {
    return kebabString
      .split('-') // Split the string by "-"
      .map((word, index) => 
        index === 0 
          ? word.charAt(0).toUpperCase() + word.slice(1) // Capitalize the first word
          : word // Keep other words as is
      )
      .join(' '); // Join words with a space
  }

function renderFormFromArgs(argsName, parentId,handler,onChange){
    const result={inputs:{}};
    for (const name in ui[argsName]){
        const value = ui[argsName][name]
        const type  = typeof value
        const parentElement= document.getElementById(parentId);
        // Creates a container
        const container = document.createElement('div');        
        // Create the input element
        const input = formInputRenderer[type](name,value,argsName,handler,onChange);        
        result.inputs[name]=input;
        // Create a label
        const label = document.createElement('label');
        label.setAttribute('for', input.id);
        label.textContent = kebabToSentence(name);
        // Append elements
        container.appendChild(label);
        container.appendChild(input);
        // Append the container to the body or any desired parent
        parentElement.appendChild(container);
    }
    return result;
}


