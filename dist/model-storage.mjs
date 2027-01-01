let dbPromise;
function open(){
 if(!dbPromise)dbPromise=new Promise((resolve,reject)=>{const req=indexedDB.open('xueshan-vehicle-glb-v1',1);req.onupgradeneeded=()=>{req.result.createObjectStore('models',{keyPath:'key'});};req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);});return dbPromise;
}
export async function allModels(){const db=await open();return new Promise((resolve,reject)=>{const req=db.transaction('models').objectStore('models').getAll();req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);});}
export async function putModel(entry){const db=await open();return new Promise((resolve,reject)=>{const tx=db.transaction('models','readwrite');tx.objectStore('models').put(entry);tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error||Error('本機儲存失敗'));});}
export async function sha256(buffer){const digest=await crypto.subtle.digest('SHA-256',buffer);return [...new Uint8Array(digest)].map(b=>b.toString(16).padStart(2,'0')).join('');}
