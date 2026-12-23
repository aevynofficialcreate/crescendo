// Put your ads here, then redeploy.
window.ADS={
  video:"",        // video ad shown before export, e.g. "ad.mp4" (place the file next to this one)
  skipAfter:5,     // seconds before the Continue button works
  banners:{        // paste HTML per slot, e.g. '<a href="https://..."><img src="banner.png" style="max-width:100%"></a>'
    "top":"","mid":"","bottom":"","studio-top":"","studio-middle":"","studio-bottom":""
  }
};
document.querySelectorAll('[data-ad]').forEach(el=>{const h=window.ADS.banners[el.dataset.ad];if(h){el.innerHTML=h;el.style.border='0'}});
