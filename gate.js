document.querySelector('form').onsubmit=async e=>{
 e.preventDefault()
 try{
 const r=await fetch('/api/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({password:document.querySelector('input').value})})
 if(r.ok)location.reload()
 else document.querySelector('output').textContent=(await r.json()).error
 }catch{document.querySelector('output').textContent='连接失败，请稍后再试'}
}
