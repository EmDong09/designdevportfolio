// Keep the space for the painting white until the whole picture is ready, then fade it in.
// Without this, a flat color shows first and the painting arrives in slices.
window.artReady=(()=>{
 const root=document.documentElement,image=document.currentScript.previousElementSibling.querySelector('img');
 const pictures=[image.decode()];
 // The About title shows brushwork through its letters, so wait for that too.
 if(image.closest('.about-hero')){const brushwork=new Image();brushwork.src='/assets/about/brushwork.webp';pictures.push(brushwork.decode());}
 // Never hold the page for long: a failed or very slow picture falls back to its plain color.
 const limit=new Promise(resolve=>setTimeout(resolve,4000));
 return Promise.race([Promise.allSettled(pictures),limit]).then(()=>root.classList.remove('art-wait'));
})();
