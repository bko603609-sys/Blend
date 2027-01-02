document.getElementById('go').onclick=async function(){
  const k=await crypto.subtle.generateKey({name:'ECDSA',namedCurve:'P-256'},true,['sign','verify']);
  const raw=new Uint8Array(await crypto.subtle.exportKey('raw',k.publicKey));
  document.getElementById('pub').value=btoa(String.fromCharCode(...raw)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
  document.getElementById('priv').value=(await crypto.subtle.exportKey('jwk',k.privateKey)).d;
  this.disabled=true;
};
