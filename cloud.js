// Cloud Court • browser sprite library • MIT
window.Cloud = (() => {
  const { sprites, images } = window.CloudData;
  const cache = new Map();
  const ids = Object.keys(sprites).filter(id => sprites[id].name);
  function load(id) {
    if (!images[id]) throw Error('Unknown sprite ' + id);
    if (!cache.has(id)) {
      const img = new Image();
      const ready = new Promise((resolve,reject) => {
        img.onload = () => resolve(img);
        img.onerror = () => reject(Error('Could not decode '+id));
      });
      cache.set(id,{img,ready});
      img.src = images[id];
    }
    return cache.get(id).ready;
  }
  function draw(ctx,id,x,y,frame=0,flip=false,scale=1) {
    const img=cache.get(id)?.img;
    if (!img?.naturalWidth) return;
    const d=sprites[id], w=d.frameWidth,h=d.frameHeight, cols=d.width/w;
    ctx.save();
    ctx.imageSmoothingEnabled=/^(motion|portrait|poses|wild|slash|bolt|ice|circle|fireball)/.test(id);ctx.imageSmoothingQuality='high';
    ctx.translate(x,y);
    ctx.scale(flip?-scale:scale,scale);
    ctx.drawImage(img,(frame%cols)*w,Math.floor(frame/cols)*h,w,h,-d.x,-d.y,w,h);
    ctx.restore();
  }
  return {ids,sprites,load,draw,preload:(list=Object.keys(images))=>Promise.all(list.map(load))};
})();
