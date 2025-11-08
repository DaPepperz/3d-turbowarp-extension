(function(Scratch) {
  'use strict';

  class Simple3DExtension {
    constructor() {
      this.iframe = null;
      this.iframeReady = false;
      this.pendingMessages = [];
      window.addEventListener('message', (e) => {
        if (e.data && e.data.__simple3d === 'ready') {
          this.iframeReady = true;
          while (this.pendingMessages.length) {
            this._post(this.pendingMessages.shift());
          }
        }
      });
    }

    _post(obj) {
      if (!this.iframe || !this.iframe.contentWindow) return;
      if (this.iframeReady) {
        this.iframe.contentWindow.postMessage(obj, '*');
      } else {
        this.pendingMessages.push(obj);
      }
    }

    _ensureIframe() {
      if (this.iframe && document.body.contains(this.iframe)) {
        this.iframe.style.display = 'block';
        return;
      }
      this.iframeReady = false;
      const iframe = document.createElement('iframe');
      iframe.style.position = 'fixed';
      iframe.style.right = '12px';
      iframe.style.bottom = '12px';
      iframe.style.width = '480px';
      iframe.style.height = '360px';
      iframe.style.border = '2px solid #555';
      iframe.style.zIndex = 99999;
      iframe.style.background = '#111';
      iframe.setAttribute('sandbox', 'allow-scripts allow-same-origin');

      iframe.srcdoc = `
<!doctype html>
<html>
<head><meta charset="utf-8"/>
<style>body{margin:0;overflow:hidden;background:#111;}</style>
<script src="https://unpkg.com/three@0.150.1/build/three.min.js"></script>
<script src="https://unpkg.com/three@0.150.1/examples/js/loaders/GLTFLoader.js"></script>
</head>
<body>
<script>
  const scene=new THREE.Scene();
  const camera=new THREE.PerspectiveCamera(60,window.innerWidth/window.innerHeight,0.1,1000);
  camera.position.set(0,1.5,3);
  const renderer=new THREE.WebGLRenderer({antialias:true});
  renderer.setSize(window.innerWidth,window.innerHeight);
  document.body.appendChild(renderer.domElement);
  const light=new THREE.HemisphereLight(0xffffff,0x444444,1);
  scene.add(light);
  const dir=new THREE.DirectionalLight(0xffffff,0.6);
  dir.position.set(5,10,7);
  scene.add(dir);
  const grid=new THREE.GridHelper(10,10,0x444444,0x222222);
  scene.add(grid);
  let model=null;
  const loader=new THREE.GLTFLoader();
  function addCube(){
    if(model)scene.remove(model);
    const mesh=new THREE.Mesh(new THREE.BoxGeometry(),new THREE.MeshStandardMaterial({color:0x66aaff}));
    model=new THREE.Object3D();
    model.add(mesh);
    scene.add(model);
  }
  addCube();
  function loop(){requestAnimationFrame(loop);renderer.render(scene,camera);}loop();
  window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});
  window.addEventListener('message',(ev)=>{
    const d=ev.data;
    if(!d||typeof d!=='object')return;
    if(d.cmd==='loadModel'){
      if(!d.url){addCube();return;}
      loader.load(d.url,(gltf)=>{
        if(model)scene.remove(model);
        model=gltf.scene;
        scene.add(model);
      });
    }else if(d.cmd==='setRotation'&&model){model.rotation.set(d.x*Math.PI/180,d.y*Math.PI/180,d.z*Math.PI/180);}
    else if(d.cmd==='setPosition'&&model){model.position.set(d.x,d.y,d.z);}
    else if(d.cmd==='setScale'&&model){model.scale.setScalar(d.s);}
  });
  parent.postMessage({__simple3d:'ready'},'*');
</script>
</body></html>`;
      document.body.appendChild(iframe);
      this.iframe = iframe;
    }

    open3d() {
      this._ensureIframe();
    }

    close3d() {
      if (this.iframe) this.iframe.remove();
      this.iframe = null;
      this.iframeReady = false;
    }

    loadModel(args) {
      this._ensureIframe();
      this._post({ cmd: 'loadModel', url: args.URL });
    }

    setModelRotation(args) {
      this._post({ cmd: 'setRotation', x: +args.X, y: +args.Y, z: +args.Z });
    }

    setModelPosition(args) {
      this._post({ cmd: 'setPosition', x: +args.X, y: +args.Y, z: +args.Z });
    }

    setModelScale(args) {
      thi
