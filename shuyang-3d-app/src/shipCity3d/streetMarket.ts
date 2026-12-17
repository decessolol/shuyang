import * as THREE from 'three';

// Grade C scenery. Only common trades, never a named business or an inscription
// attributed to the gazetteer. The placement of the underlying shops is unchanged.
const trades = [
  ['茶', '#27483d', '#ebd598'], ['米', '#edd6a0', '#562d21'],
  ['布', '#2f435c', '#f2d6a4'], ['酒', '#7a281b', '#f7dd9a'],
  ['瓷', '#e0dbbe', '#234050'], ['油', '#734333', '#e9cf8f'],
  ['紙', '#eadcbc', '#422e23'], ['藥', '#2c4643', '#e6cc8f'],
];

export interface ShopFront {
  x: number; z: number; yaw: number; depth: number;
  height: number; width: number; trade: number; awning: boolean;
}

function clothAtlas() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  trades.forEach(([label, paper, ink], i) => {
    ctx.save();
    ctx.translate(i % 4 * 256, Math.floor(i / 4) * 256);
    ctx.fillStyle = paper;
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = ink;
    ctx.lineWidth = 4;
    ctx.strokeRect(13, 11, 230, 234);
    ctx.lineWidth = 1.5;
    ctx.strokeRect(20, 17, 216, 222);
    ctx.fillStyle = ink;
    for (const y of [43, 213]) {
      ctx.beginPath();
      ctx.moveTo(46, y); ctx.lineTo(210, y); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(128, y - 7); ctx.lineTo(141, y);
      ctx.lineTo(128, y + 7); ctx.lineTo(115, y); ctx.fill();
    }
    ctx.translate(128, 130);
    ctx.scale(1, 0.74);
    ctx.font = 'bold 175px KaiTi, STKaiti, SimSun, serif';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'center';
    ctx.fillText(label, 0, 0);
    const fold = ctx.createLinearGradient(-128, 0, 128, 0);
    for (let stripe=0; stripe<=10; stripe++) {
      fold.addColorStop(stripe / 10, stripe%2 ? 'rgba(255,236,178,.05)' : 'rgba(32,22,17,.14)');
    }
    ctx.fillStyle = fold;
    ctx.fillRect(-128,-180,256,360);
    ctx.restore();
  });
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}

// Local +Z is perpendicular to the storefront. All solid fittings share one
// geometry. Signs share a second mesh with a single atlas for both faces.
export function buildStreetMarket(shops: ShopFront[], textures: THREE.Texture[]) {
  const root = new THREE.Group();
  root.name = 'SouthStreetMarket';
  root.visible = false;
  const points: number[] = [], colors: number[] = [], cloth: number[] = [], uv: number[] = [];
  const position = new THREE.Vector3();
  const tint = new THREE.Color();
  const box = new THREE.BoxGeometry(), ball = new THREE.SphereGeometry(1, 8, 5);
  const jar = new THREE.LatheGeometry([
    [0, 0], [.68, 0], [.95, .39], [1, .65], [.56, .84], [.58, .94], [.66, .97], [.66, 1], [0, 1],
  ].map(([x, y]) => new THREE.Vector2(x, y)), 10);
  const roll=new THREE.CylinderGeometry(1,1,1,8).rotateZ(Math.PI/2);
  const bowl=new THREE.LatheGeometry([
    [.46,0],[.49,.14],[.8,.45],[1,1],[.89,.94],[.69,.5],[.34,.24],[0,.23],
  ].map(([x,y])=>new THREE.Vector2(x,y)),9);
  const footings: {x: number; y: number; z: number; radius: number}[] = [];
  for (const s of shops) {
    const sn = Math.sin(s.yaw), cs = Math.cos(s.yaw);
    const d = s.depth, h = s.height, j = s.trade;
    const eave = 3.05 * h, side = s.width * 0.77;
    const wood = j % 2 ? 0x56301d : 0x48281a;
    const edge = 0x9a683e;
    function point(array: number[], u: number, y: number, v: number) {
      array.push(s.x + u * cs + v * sn, y, s.z - u * sn + v * cs);
    }
    function part(u: number, y: number, v: number, sx: number, sy: number, sz: number,
      rgb: number, shape: THREE.BufferGeometry = box, angle = 0) {
      const a = shape.attributes.position, index = shape.index!;
      const cos = Math.cos(angle), sin = Math.sin(angle);
      tint.setHex(rgb);
      for (let i = 0; i < index.count; i++) {
        position.fromBufferAttribute(a, index.getX(i));
        const up = position.y * sy, out = position.z * sz;
        point(points, u + position.x * sx, y + up * cos - out * sin, v + up * sin + out * cos);
        colors.push(tint.r, tint.g, tint.b);
      }
    }
    // Uprights, plinths, the underside of the drip edge and timber rail.
    for (const sign of [-1, 1]) {
      const u = sign * side;
      part(u, eave / 2 + .08, d + .13, .18, eave - .16, .24, wood);
      part(u, .37, d + .14, .28, .42, .32, 0x696257);
      part(u, eave - .17, d + .29, .27, .15, .78, wood);
      part(u, eave - .37, d + .34, .12, .14, .68, edge, box, -.76);
    }
    part(0, eave - .13, d + .13, side * 2 + .4, .26, .26, wood);
    part(0, eave - .23, d + .272, side * 2 + .28, .035, .04, edge);
    for (const sign of [-1, 1]) {
      part(sign * (side - .12), eave + .87, d + .05, .13, 1.85, .2, wood);
    }
    part(0, eave + .44, d + .08, side * 2, .13, .21, wood);
    // A woven sunshade beneath the tiles. Its weight bows the leading edge.
    // No posts or displays in the central walkway.
    if(!s.awning && j!==1 && j!==3) {
      const width=side*1.67, mid=j%2?.13:-.14;
      const outer=d+1.27, high=eave-.13, low=high-.33;
      const dye=[0x687554,0x947a50,0x465969,0x8b4b37,0x637a72,0x9b6840,0xb09763,0x646744][j];
      const at=(n:number,q:number,hang=0):[number,number,number]=>{
        const f=n/24;
        return [mid+width*(f-.5),high-(high-low)*q-.071*Math.sin(f*Math.PI)*q-hang,d+.38+q*.89+.019*Math.sin(n*3)];
      };
      function piece(a:number[],b:number[],c:number[],e:number[],col:number,shade:number){
        tint.setHex(col).multiplyScalar(shade);
        for(const p of [a,b,c,a,c,e,c,b,a,e,c,a]) {
          point(points,p[0],p[1],p[2]);
          colors.push(tint.r,tint.g,tint.b);
        }
      }
      for(let i=0;i<24;i++) {
        const col=i===1||i===22?0x9e9061:dye;
        const drop=.133+.029*Math.cos(i*4.82);
        piece(at(i,0),at(i,1),at(i+1,1),at(i+1,0),col,.81+.037*Math.cos(i*3.1));
        piece(at(i,1),at(i,1,drop),at(i+1,1,drop),at(i+1,1),col,.68+.08*Math.sin(i*2.6));
        piece(at(i,1,drop-.029),at(i,1,drop),at(i+1,1,drop),at(i+1,1,drop-.029),0xc4aa75,.78);
      }
      for(const sign of [-1,1]) {
        part(mid+sign*width*.5,high-.19,d+.79,.053,.061,1.08,edge,box,.355);
        part(mid+sign*width*.46,high-.55,d+.78,.048,.048,.82,wood,box,-.42);
      }
      part(mid,low-.038,outer-.02,width+.24,.037,.037,edge,roll);
    } else if(!s.awning) {
      // Narrow roll of tied bamboo under the wine-shop eaves.
      const span=side*1.69;
      part(0,eave-.25,d+.39,span,.101,.101,0xb68d51,roll);
      for(const n of [-.45,-.34,.34,.45]) part(span*n,eave-.25,d+.39,.036,.108,.109,0x56402a,roll);
    }
    // Relief moulding on the blank timber fascia. No invented shop name.
    if(j%2===0) {
      const length=side*1.17;
      for(const y of [.26,.62]) part(0,eave+y,d+.193,length,.028,.032,0x94683f);
      // Carved openwork along the rail, with the trade on the hanging flag.
      for(let n=-5;n<=5;n++) {
        const x=n*length*.078;
        part(x,eave+.44,d+.202,.033,.317,.042,0x996c42);
        if(n<5) {
          for(const k of [-1,1]) part(x+length*.039,eave+.44+k*.078,d+.215,length*.078,.025,.033,0x9a7547);
          part(x+length*.039,eave+.44,d+.215,.023,.154,.033,0x9a7547);
        }
      }
      for(const sign of [-1,1]) {
        part(sign*length*.5,eave+.44,d+.195,.042,.39,.043,0xaa8753);
        part(sign*(length*.5-.14),eave+.44,d+.203,.071,.072,.029,0x977142,ball);
      }
    }
    // A bracket and a two-sided cloth trade sign, lettered independently on each side.
    const u = (s.x < -8 ? 1 : -1) * side;
    const top = eave + 1.47 + (j%3) * .09, v0 = d + 1.04, v1 = d + 1.92 + .07 * (j%3);
    const drop = j % 2 ? 1.63 : 1.39;
    part(u, top - .02, d + 1.05, .1, .115, 2.4, wood);
    part(u, top - .35, d + .6, .095, .12, 1.14, wood, box, -.55);
    part(u, top, v1 + .12, .098, .098, .098, 0xc39a51, ball);
    for (const v of [v0 + .09, v1 - .09]) part(u, top - .12, v, .025, .24, .025, 0x3c2b1a);
    for (const y of [top - .22, top - drop]) part(u, y, (v0 + v1) * .5, .055, .06, 1.17, edge);
    for (const v of [v0 + .05,v1 - .05]) {
      part(u, top - drop - .12, v, .027, .12, .027, j%2 ? 0xad4022 : 0xb98745, ball);
    }
    for (const sign of [-1, 1]) {
      for (const i of [0, 2, 1, 2, 3, 1]) {
        const x = i % 2, y = i < 2 ? 0 : 1;
        point(cloth, u + sign * .008, top - .22 - y * (drop - .22), (sign > 0 ? x : 1 - x) ? v0 : v1);
        uv.push((j % 4 + .01 + .98 * x) * .25, 1 - (Math.floor(j / 4) + .01 + .98 * y) * .5);
      }
    }
    // Paper lanterns sit beside the awning, suspended from projecting beams.
    for (const sign of (j % 3 === 0 ? [-1, 1] : [s.x < -8 ? -1 : 1])) {
      const x = sign * side, v = d + .6, y = eave - .64;
      part(x, y + .34, v, .03, .25, .03, wood);
      part(x, y, v, .238, .31, .238, j === 2 ? 0xdbb373 : 0xc43619, ball);
      for (const offset of [-.28,.28]) part(x, y + offset, v, .132, .048, .132, 0x51281c, ball);
      part(x, y - .445, v, .034, .16, .034, 0xb58c43, ball);
    }
    // Goods stay within the stall on one side, leaving the entrance clear.
    const center = s.awning ? .87 : -1.44, z = d + .84;
    for (const x of [-.6,.6]) for (const offset of [-.26,.26]) {
      part(center + x, .5, z + offset, .086, .68, .086, wood);
    }
    part(center, .84, z, 1.58, .13, .76, edge);
    part(center, .7, z + .27, 1.4, .13, .1, wood);
    footings.push({ x:s.x + center*cs + z*sn, y:.16, z:s.z-center*sn+z*cs, radius:1.16 });
    // Cloth draped over the edge and a different display by trade.
    if(j===4 || j===0 || j===3) {
      const cover=j===4?0x374c50:j===3?0x723523:0x827444;
      part(center,.907,z,1.31,.019,.77,cover);
      part(center,.802,z+.387,1.31,.217,.02,cover);
      for(const x of [-.552,.552]) part(center+x,.801,z+.403,.036,.213,.014,0xd1b787);
      part(center,.725,z+.401,1.31,.018,.013,0xb5995c);
    }
    if(j===4) {
      for(let i=0;i<5;i++) {
        part(center+.47,.916+i*.053,z,.209,.132,.209,i%2?0xd5d4b9:0x9eafa1,bowl);
        part(center+.47,1.03+i*.053,z,.21,.014,.21,0x3f5c61,ball);
      }
      part(center-.46,.916,z,.201,.53,.201,0x7b9f9b,jar);
      part(center-.46,1.3,z,.15,.021,.15,0x536660,ball);
      part(center,.915,z+.035,.166,.335,.166,0xcecfb8,jar);
      part(center+.83,.16,z,.246,.59,.246,0x79523a,jar);
    } else if (j === 2 || j === 6) {
      for (let n=0; n<5; n++) part(center, .965+n*.116, z, 1.32-n*.095, .113, .6,
        [0x253e53,0xa98b64,0x653733,0xe9d8ae,0x3e6467][n]);
    } else {
      for (let n = 0; n < 3; n++) {
        const x = center + (n-1)*.475;
        if (j === 1 || j === 7) {
          part(x, 1, z, .43, .22, .56, edge);
          part(x, 1.11, z, .204, .102, .24, j===1 ? 0xd8be88 : 0x926735, ball);
        } else {
          const height = .3 + ((n+j)%3)*.093;
          part(x, .904, z, .186, height, .186, j===0 ? 0x695c38 : 0x71402c, jar);
          part(x, .921 + height, z, .128, .034, .128, j===3 ? 0xb83719 : 0x3e281c, ball);
        }
      }
    }
  }
  box.dispose(); ball.dispose(); jar.dispose(); bowl.dispose(); roll.dispose();
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  g.computeVertexNormals();
  const fittings = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .88 }));
  fittings.name = 'MarketFittings';
  fittings.receiveShadow = true;
  root.add(fittings);
  g.computeBoundingBox();
  root.userData.marketBounds = g.boundingBox;
  const map = clothAtlas();
  if (map) {
    textures.push(map);
    const panels = new THREE.BufferGeometry();
    panels.setAttribute('position', new THREE.Float32BufferAttribute(cloth, 3));
    panels.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    panels.computeVertexNormals();
    const flags = new THREE.Mesh(panels, new THREE.MeshBasicMaterial({ map, toneMapped: false }));
    flags.name = 'TradeCloth';
    root.add(flags);
  }
  return { root, footings };
}
