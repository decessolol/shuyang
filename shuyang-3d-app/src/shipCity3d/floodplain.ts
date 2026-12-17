import * as THREE from 'three';

// One shared seed tile. Each channel supplies independent soil structure.
// Hardware mipmaps integrate the fine grains as the camera moves away.
export function topsoil() {
  const data=new Uint8Array(256*256*4);
  let n=0x76a1b5;
  for(let i=0;i<data.length;i++) {
    n^=n<<13;n^=n>>>17;n^=n<<5;
    data[i]=n>>>24;
  }
  const map=new THREE.DataTexture(data,256,256,THREE.RGBAFormat);
  map.name='SoilGrain';
  map.wrapS=map.wrapT=THREE.RepeatWrapping;
  map.magFilter=THREE.LinearFilter;
  map.minFilter=THREE.LinearMipmapLinearFilter;
  map.generateMipmaps=true;
  map.needsUpdate=true;
  return map;
}

// Parcels follow a gently curving axis with independent division points
// across neighbouring strips. Browning grass takes over at neglected edges.
// The same courtyard and path footprints displace crops at every distance.
export const fields=`
  vec2 belt=mat2(.984,-.178,.178,.984)*q;
  vec2 driftWide=texture(uSoil,q/25800.+.35).xy-.5;
  vec2 ripple=texture(uSoil,belt/7120.).xz-.5;
  belt+=driftWide*29.+ripple*3.4;
  belt.y+=10.*sin(.009*q.x+.004*q.y)+5.7*sin(.019*q.x+.8);
  belt.x+=9.*sin(q.y*.014+.1);
  float course=belt.y/41.+.24*sin(belt.y*.019+sin(belt.x*.007))+.064*sin(belt.x*.038);
  float band=floor(course);
  float farmSeed=cityMacroHash(vec2(band,24.6));
  float lengthM=mix(40.,103.,farmSeed);
  float run=belt.x/lengthM+farmSeed*11.2;
  float parcel=cityMacroHash(vec2(floor(run),band));
  float seam=min(min(fract(run),1.-fract(run))*lengthM,min(fract(course),1.-fract(course))*39.);
  float edge=1.-smoothstep(.32,1.34+span*.25,seam+clods*.33);
  float wide=textureLod(uGroundWear,wearUv,4.25).g;
  float district=textureLod(uGroundWear,wearUv,5.8).g;
  float homes=smoothstep(.003,.21,wide*.71+district*.29);
  float outfield=smoothstep(255.,370.,abs(q.y)) + smoothstep(890.,1300.,abs(q.x));
  float meadow=mix(.26,.84,smoothstep(.45,.89,driftWide.x+.5+ripple.y*.3));
  float distanceFade=1.-.86*smoothstep(1530.,3010.,distance(cameraPosition,vCityWorldPos));
  float crop=min(1.,outfield)*(1.-homes)*(.32+.67*meadow)*distanceFade;
  float furrow=(parcel>.75?belt.x:belt.y)+ripple.y*2.8+pebbles*.052;
  float rows=(.5+.5*cos(furrow*6.3+drift*.7))*(1.-smoothstep(.25,.81,span));
  float leaf=smoothstep(.23,.78,drift*.27+clods*.24+grit*.18+.31*(.5+ripple.x));
  vec3 turf=mix(vec3(.068,.082,.027),vec3(.253,.237,.088),leaf);
  turf*=.69+.34*grit+.22*clods+.20*pebbles;
  turf=mix(turf,vec3(.15,.121,.067),smoothstep(.65,.89,grit*.47+clods*.4+flecks.x*.13)*.54);
  vec3 harvest=mix(vec3(.087,.141,.034),vec3(.336,.245,.082),smoothstep(.09,.88,parcel));
  harvest=mix(harvest,vec3(.186,.115,.056),.52*smoothstep(.87,.95,farmSeed));
  harvest*=.76+.30*leaf+.22*rows+.068*grit;
  vec3 grass=mix(turf,harvest,crop);
  grass=mix(grass,vec3(.077,.089,.027)*(.65+.69*drift),edge*crop*.86);
  grass*=1.+.38*driftWide.y+.22*ripple.x;
  float bank=smoothstep(.001,.14,textureLod(uGroundWear,wearUv,2.76).g);
  grass=mix(grass,grass*vec3(.81,.91,.86),bank*(1.-walked));
  vec3 trail=sand*mix(vec3(1.36,1.26,1.1),vec3(.91,.88,.86),smoothstep(.74,1.,wear.g));
  // A hint of cut stubble along the trampled verges.
  float strawMark=smoothstep(.79,.98,texture(uSoil,mat2(.6,.8,-.8,.6)*q*vec2(.38,.036)).r);
  grass+=vec3(.13,.104,.041)*strawMark;
  // Shared position-based shading across the separately modelled eastern bank.
  vec3 damp=vec3(.083,.088,.043)*(.72+.38*drift+.24*grit);
  float wetBank=(1.-smoothstep(-.62,-.04,vCityWorldPos.y))*(1.-smoothstep(.6,.99,vCityWorldNormal.y));
  grass=mix(grass,damp,wetBank*.77);
  diffuseColor.rgb=mix(grass,trail,walked);
`;
