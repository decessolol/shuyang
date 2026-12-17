import * as THREE from 'three';

/**
 * 《3D 沭阳船城 V2.2》第三章 & 第四章（4.3 节）共享材质与差异化合批 Shader 系统
 * -------------------------------------------------------------------------
 * 架构要点：
 * 1. 严禁为 4,400 栋建筑克隆多套材质，严禁使用普通 instanceColor 整栋统一偏色；
 * 2. 支持双轨合批：
 *    - 不规则主建筑（墙体+屋顶）：分区静态合批（Chunked Merged BufferGeometry）+ 顶点属性
 *    - 重复模块化构件（门窗/檐口/柱础/烟囱）：InstancedMesh + InstancedBufferAttribute
 * 3. 完整支持 5 个独立自定义属性通道：
 *    - aWallColor (vec3)：独立控制墙面色差
 *    - aRoofColor (vec3)：独立控制屋顶瓦片色差（含硬蓝钳位防塑料蓝顶）
 *    - aWeathering (float)：独立控制檐下雨水垂流、中段剥落与墙脚泥苔程度
 *    - aVariationSeed (float)：每栋建筑独立随机种子
 *    - aVertexAO (float)：Cycles 离线烘焙固化的建筑底脚与檐下 AO（零额外位图显存）
 *    - aSurfaceRole (float)：0=青砖, 1=老灰墙, 2=小青瓦, 3=青石板, 4=木材, 5=草屋泥墙, 6=苫草, 7=砖木, 8=长板门, 9=窗洞, 10=瓦屋泥墙, 11=原色构件, 12=土基与泥脊
 */

export interface V22ArchShaderUniforms {
  uTime: { value: number };
  uWetness: { value: number };
  uAtlasArray?: { value: THREE.DataArrayTexture | null };
}

export interface V22BuildingVariationAttr {
  wallColor: [number, number, number];
  roofColor: [number, number, number];
  weathering: number;
  variationSeed: number;
  surfaceRole: 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;
}

/**
 * 为共享 MeshStandardMaterial 注入 V2.2 差异化合批着色器（同批次 100% 共享 1 个 Material、零额外 DrawCall）。
 */
export function enhanceV22BatchArchMaterial(
  mat: THREE.MeshStandardMaterial,
  uniforms: V22ArchShaderUniforms,
  isInstancedKit = false,
  fabric = false,
): THREE.MeshStandardMaterial {
  if (mat.userData.__v22BatchArchEnhanced) return mat;
  mat.userData.__v22BatchArchEnhanced = true;
  // 合批几何体在 normalizeProtoGeometry 中剥离了 COLOR_0（由 aVertexAO 接管），必须关闭 vertexColors 防止 WebGL 乘以黑属性 (0,0,0)
  mat.vertexColors = false;

  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uV22Time = uniforms.uTime;
    shader.uniforms.uV22Wetness = uniforms.uWetness;

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        attribute vec3 aWallColor;
        attribute vec3 aRoofColor;
        attribute float aWeathering;
        attribute float aVariationSeed;
        attribute float aVertexAO;
        attribute float aSurfaceRole;
        ${fabric ? 'attribute vec4 aPart; attribute vec2 aSashUV;' : ''}

        varying vec3 vV22WorldPos;
        varying vec3 vV22WorldNormal;
        varying vec3 vV22LocalPos;
        varying vec3 vV22WallColor;
        varying vec3 vV22RoofColor;
        varying float vV22Weathering;
        varying float vV22Seed;
        varying float vV22AO;
        varying float vV22Role;
        ${fabric ? 'varying vec3 vFabricColor; varying vec3 vFabricNormal; varying vec2 vSashUV;' : ''}
        ${isInstancedKit ? 'varying float vEaveHeight;' : ''}`,
      )
      .replace(
        '#include <project_vertex>',
        `#include <project_vertex>
        vV22LocalPos = position;
        ${isInstancedKit ? 'vEaveHeight = 3.0 * length(instanceMatrix[1].xyz);' : ''}
        vV22WallColor = aWallColor;
        vV22RoofColor = aRoofColor;
        vV22Weathering = aWeathering;
        vV22Seed = aVariationSeed;
        vV22AO = clamp(aVertexAO, 0.22, 1.0);
        vV22Role = aSurfaceRole;
        ${fabric ? `
        vFabricColor=aPart.yzw;
        vSashUV=aSashUV;
        vFabricNormal=objectNormal;
        bool clayHouse=aSurfaceRole==5.0 || aSurfaceRole==10.0;
        if(clayHouse && (aPart.x==3.0 || aPart.x==13.0)) vV22Role=12.;
        else if(aPart.x==13.) vV22Role=4.;
        else if(aPart.x>.5) vV22Role=(aPart.x==2.0 && aSurfaceRole==5.0) ? 6.0 : aPart.x;` : ''}

        vec4 v22Wp = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          v22Wp = instanceMatrix * v22Wp;
        #endif
        v22Wp = modelMatrix * v22Wp;
        vV22WorldPos = v22Wp.xyz;

        vec3 v22Wn = objectNormal;
        #ifdef USE_INSTANCING
          v22Wn = mat3(instanceMatrix) * v22Wn;
        #endif
        vV22WorldNormal = normalize(mat3(modelMatrix) * v22Wn);`,
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform float uV22Time;
        uniform float uV22Wetness;
        varying vec3 vV22WorldPos;
        varying vec3 vV22WorldNormal;
        varying vec3 vV22LocalPos;
        varying vec3 vV22WallColor;
        varying vec3 vV22RoofColor;
        varying float vV22Weathering;
        varying float vV22Seed;
        varying float vV22AO;
        varying float vV22Role;
        ${fabric ? 'varying vec3 vFabricColor; varying vec3 vFabricNormal; varying vec2 vSashUV;' : ''}
        ${isInstancedKit ? 'varying float vEaveHeight;' : ''}

        float v22Hash(vec2 p) {
          vec3 p3 = fract(vec3(p.xyx) * 0.1031);
          p3 += dot(p3, p3.yzx + 33.33);
          return fract((p3.x + p3.y) * p3.z);
        }
        float v22Noise(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          vec2 u = f * f * (3.0 - 2.0 * f);
          return mix(
            mix(v22Hash(i), v22Hash(i + vec2(1.0, 0.0)), u.x),
            mix(v22Hash(i + vec2(0.0, 1.0)), v22Hash(i + vec2(1.0, 1.0)), u.x),
            u.y
          );
        }
        float v22Fbm(vec2 p) {
          return v22Noise(p);
        }`,
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        // 按语义角色独立调制墙色与瓦色（彻底杜绝 instanceColor 整栋统一偏色）
        ${fabric ? 'diffuseColor.rgb=vFabricColor;' : ''}
        bool straw = abs(vV22Role-6.)<.5;
        bool earth = abs(vV22Role-5.)<.5 || abs(vV22Role-10.)<.5;
        bool frame = abs(vV22Role-7.)<.5;
        bool isRoofRole = abs(vV22Role-2.)<.5 || straw;
        bool isWallRole = vV22Role<1.5 || frame || earth;
        vec3 faceNormal=${fabric ? 'vFabricNormal' : 'vV22WorldNormal'};
        float across=abs(faceNormal.x)>abs(faceNormal.z) ? vV22LocalPos.z : vV22LocalPos.x;
        float height=vV22LocalPos.y;
        vec3 baseTint = isRoofRole ? vV22RoofColor : (isWallRole ? vV22WallColor : vec3(1.0));
        diffuseColor.rgb *= mix(vec3(1.0), baseTint, 0.85);

        float wFactor = clamp(vV22Weathering, 0.0, 1.0);
        float verticalMask = clamp(1.0 - abs(vV22WorldNormal.y), 0.0, 1.0);
        // Integrate subpixel weathering into each house's persistent colours.
        // The same material blends these means over a wide distance interval.
        float filterAmount=smoothstep(155.,385.,length(cameraPosition-vV22WorldPos));
        vec3 meanColor=diffuseColor.rgb;
        if(filterAmount>0.) {
        if(straw) meanColor=mix(vec3(.156,.087,.033),vec3(.34,.226,.093),vV22Seed)*.95;
        else if(isRoofRole) {
          float roofPatch=v22Fbm(vV22WorldPos.xz*.16+vV22Seed*5.);
          meanColor=mix(vec3(.047,.061,.069),vec3(.155,.16,.15),smoothstep(.24,.78,roofPatch));
          meanColor*=.89*baseTint*mix(.76,1.16,vV22Seed)*mix(vec3(.83,.92,1.),vec3(1.,.91,.78),fract(vV22Seed*5.3));
          meanColor.b=min(meanColor.b,meanColor.r+.028);
        } else if(earth) meanColor=mix(vec3(.267,.164,.082),vec3(.48,.347,.199),vV22Seed)*.93;
        else if(frame || (isWallRole && vV22Role>.5)) {
          meanColor=mix(vec3(.32,.258,.182),vec3(.60,.547,.431),fract(vV22Seed*7.))*baseTint;
          meanColor=mix(vec3(.168,.178,.17),meanColor*.89,smoothstep(.59,1.13,height));
        } else if(isWallRole) meanColor=vec3(.181,.194,.192)*baseTint;
        else if(abs(vV22Role-9.)<.5) meanColor*=.51;
        else if(abs(vV22Role-12.)<.5) meanColor=vec3(.125,.086,.05);
        }
        if(filterAmount<1.) {
        float streakN = v22Fbm(vec2((vV22WorldPos.x + vV22WorldPos.z) * 0.82 + vV22Seed * 7.0, vV22WorldPos.y * 0.14));

        if (isWallRole) {
          // 世界空间精确米制砌筑坐标（零 UV 拉伸！按真实清代青砖 0.36m × 0.11m 尺寸实时生成）
          float horizCoord = (abs(vV22WorldNormal.x) > abs(vV22WorldNormal.z)) ? vV22WorldPos.z : vV22WorldPos.x;
          float brickRow = floor(vV22WorldPos.y / 0.11);
          float brickCol = floor((horizCoord + mod(brickRow, 2.0) * 0.18) / 0.36);
          vec2 brickCell = vec2(fract((horizCoord + mod(brickRow, 2.0) * 0.18) / 0.36), fract(vV22WorldPos.y / 0.11));
          float mortarMask = 1.0 - smoothstep(0.05, 0.10, brickCell.x) * smoothstep(0.08, 0.16, brickCell.y);
          float brickTone = v22Hash(vec2(brickCol, brickRow) + vec2(vV22Seed * 13.0));
          vec3 procBrickCol = mix(vec3(0.178, 0.19, 0.19), vec3(0.29, 0.30, 0.29), brickTone);
          procBrickCol = mix(procBrickCol, vec3(0.435, 0.425, 0.39), mortarMask * .40 * (1.-smoothstep(.05,.14,fwidth(vV22WorldPos.y))));

          float footing=1.-smoothstep(.08,.82+streakN*.22,height);
          float fleck=v22Noise(vec2(across,height)*16.0);
          float mudPatch=v22Noise(vec2(across*.9+vV22Seed*41.,height*.87)+fleck*.12);
          float rain=v22Noise(vec2(across*4.53+vV22Seed*42.,height*.46));
          float stain=1.-smoothstep(.1,1.3,height-.13*rain);
          float erosion=v22Noise(vec2(across*3.,height*4.)+.43*fleck);
          float farFade=1.-smoothstep(24.,81.,length(cameraPosition-vV22WorldPos));
          vec3 bricks=procBrickCol*baseTint*(.64+.15*rain+.08*erosion);
          vec3 wall=bricks;
          if (earth) {
            vec3 clay=mix(vec3(.267,.164,.082),vec3(.48,.347,.199),vV22Seed);
            float chaff=v22Noise(vec2(across*26.+height*9.,height*43.));
            float oldMud=v22Noise(vec2(across*.44+vV22Seed*23.,height*.52));
            clay*=.81+.28*oldMud;
            wall=clay*(.77+.26*mudPatch+.19*fleck+.16*(chaff-.5));
            float seam=v22Noise(vec2(across*5.2+sin(height*9.+streakN),height*1.8));
            float crack=smoothstep(.937,.985,seam)*farFade;
            wall=mix(wall,vec3(.117,.068,.033),footing*.61+crack*.32);
            float coat=smoothstep(.64,.80,vV22Seed);
            float limeBreak=smoothstep(.34,.67,oldMud*.42+erosion*.31+mudPatch*.27);
            float skim=coat*limeBreak*smoothstep(.37,.82,height+.19*rain);
            wall=mix(wall,vec3(.49,.391,.255)*(.82+.20*rain+.13*fleck),skim*.77);
            float earthLift=1.-smoothstep(.0,.06+.09*fwidth(height),abs(fract((height+.044*oldMud)/.43)-.5));
            wall*=(.87+.19*erosion+.11*rain)*(1.-.086*earthLift*farFade);
          } else if (frame || vV22Role>.5) {
            vec3 plaster=mix(vec3(.32,.258,.182),vec3(.60,.547,.431),fract(vV22Seed*7.));
            plaster*=baseTint*(.78+.23*mudPatch+.08*fleck);
            float flake=smoothstep(.66,.88,.58*mudPatch+.26*erosion+.16*fleck)*wFactor;
            vec3 lime=mix(vec3(.78,.81,.82),vec3(1.04,1.,.94),vV22Seed);
            plaster*=lime*(.81+.16*rain+.17*erosion);
            plaster=mix(plaster,vec3(.24,.189,.131),flake*.56);
            float dado=.68+.48*fract(vV22Seed*19.);
            if(vV22Seed<.17) dado=2.59;
            float base=1.-smoothstep(dado-.026,dado+.033,height-fleck*.036);
            wall=mix(plaster,bricks,max(base,flake*.53));
            if(frame) {
              float course=height-3.13*step(3.05,height);
              float bay=2.64+.77*fract(vV22Seed*13.);
              float post=abs(fract(across/bay+.5)-.5);
              float joint=1.-smoothstep(.072,.22,abs(height-dado));
              wall*=1.-joint*.17;
              float beam=abs(course-2.65);
              float edgeAA=min(.06,fwidth(across)*.16);
              float grain=v22Noise(vec2(across*41.,height*1.8));
              float timber=max(1.-smoothstep(.022,.032+edgeAA,post),1.-smoothstep(.078,.101+edgeAA,beam));
              if (vV22Seed>.76) timber*=smoothstep(2.53,2.67,height);
              wall=mix(wall,vec3(.112,.053,.028)*(.62+.31*vV22Seed+.34*grain),timber*(1.-base)*verticalMask);
              wall*=.90+.1*smoothstep(.025,.07,post);
            }
          }
          float splash=stain*smoothstep(.21,.82,erosion*.37+mudPatch*.46+rain*.17);
          wall=mix(wall,vec3(.085,.079,.042),splash*.47);
          diffuseColor.rgb=wall*(.90+streakN*.16)*(1.-footing*.21);
          diffuseColor.rgb*=1.-farFade*verticalMask*.105*smoothstep(.57,.85,rain)*wFactor;

          ${isInstancedKit ? `
          // Match floors to the height of the shell.
          float floors = step(4.40, vEaveHeight);
          float storeyY = vV22LocalPos.y * (1.0 + floors);
          float upper = step(3.0, storeyY) * floors;
          float fy = storeyY - upper * 3.0;
          float eaveBandL2 = smoothstep(2.34, 3.0, fy) * (1.0-smoothstep(3.04,3.78,fy));
          diffuseColor.rgb *= mix(1.0, 0.36, eaveBandL2);
          float plinthL2 = 1.0 - smoothstep(0.32, 0.44, vV22LocalPos.y);
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.32, 0.33, 0.31), plinthL2 * 0.65);

          bool isFrontBackWall = abs(vV22LocalPos.z) > 2.70;
          if (isFrontBackWall) {
            // Minor courtyard wings have timber boards and high vents.
            float width=abs(vV22LocalPos.x);
            float door=step(width,.65)*step(fy,2.15)*(1.-upper)*step(0.,vV22LocalPos.z);
            float seam=smoothstep(.04,.11,fract(vV22LocalPos.x*4.4));
            float vent=step(abs(width-2.1),.46)*step(abs(fy-1.62),.39);
            diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.137,.068,.029)*(.66+.34*seam),door);
            diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.05,.031,.02),vent);
          } else {
            // 山墙克制开 1 扇高小方窗（防千篇一律排窗感）
            float gWin = step(abs(vV22LocalPos.z - (vV22Seed - 0.5) * 1.4), 0.34) * step(1.65, fy) * step(fy, 2.25) * step(0.35, vV22Seed);
            diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.11, 0.10, 0.09), gWin * 0.88);
          }
          ` : ''}
        } else if (straw) {
          // Bundles run down the pitch. Break up the courses and fade fine
          // stalks with the pixel footprint to keep the eaves quiet in motion.
          float pitch=abs(faceNormal.x)>abs(faceNormal.z) ? vV22LocalPos.x : vV22LocalPos.z;
          float fibre=across+.027*v22Noise(vec2(across*3.,pitch*1.7));
          float tufts=v22Noise(vec2(fibre*8.,pitch*1.35));
          float thread=v22Noise(vec2(fibre*93.,pitch*2.5));
          float detail=1.-smoothstep(.007,.06,fwidth(across));
          float laps=fract(abs(pitch)*1.57+.31*tufts+.24*streakN+.1*sin(fibre*2.8));
          float weather=v22Noise(vec2(fibre*1.23,pitch*1.35));
          float layer=mix(.81,1.,smoothstep(0.,.29,laps));
          vec3 reed=mix(vec3(.156,.087,.033),vec3(.34,.226,.093),vV22Seed);
          diffuseColor.rgb=reed*(.83+.23*weather)*(.71+.5*tufts+detail*.69*(thread-.5))*mix(.95,layer,1.-smoothstep(.05,.43,fwidth(pitch)));
        } else if (isRoofRole) {
          // 世界空间精确米制小青瓦（0.24m 竖向瓦垄 + 0.26m 横向搭接叠影 + 宋式烟墨黛瓦 + 硬蓝钳位）
          float tileU = across;
          float tileV = (abs(faceNormal.x)>abs(faceNormal.z)) ? vV22LocalPos.x : vV22LocalPos.z;
          float flute = 0.5 + 0.5 * cos(tileU * (6.28318 / 0.24));
          float lap = fract(abs(tileV)/.27);
          float lapShade = mix(.65,1.02,smoothstep(.0,.14,lap));
          float roofM = v22Fbm(vV22WorldPos.xz * 0.16 + vec2(vV22Seed * 5.0));
          float northSlope = clamp(-vV22WorldNormal.z * 0.5 + 0.5, 0.0, 1.0);
          vec3 darkTile = vec3(0.047, 0.061, 0.069);
          vec3 dustyTile = vec3(0.155, 0.16, 0.15);
          vec3 mossTile = vec3(0.16, 0.21, 0.16);
          vec3 tileCol = mix(darkTile, dustyTile, smoothstep(0.24, 0.78, roofM));
          // Suppress tile shimmer as the spacing drops below a pixel.
          float detail=1.0-smoothstep(.065,.23,max(fwidth(tileU),fwidth(tileV)));
          float ridge=smoothstep(.77,.99,flute);
          float capTint=.87+.21*v22Hash(vec2(floor(tileU/.24+.5),floor(abs(tileV)/.27)));
          tileCol*=mix(.92,(.73+.23*flute+.23*ridge)*lapShade*capTint,detail);
          tileCol *= mix(.76,1.16,vV22Seed)*mix(vec3(.83,.92,1.),vec3(1.,.91,.78),fract(vV22Seed*5.3));
          tileCol = mix(tileCol, mossTile, smoothstep(0.56, 0.84, roofM) * (0.20 + 0.38 * northSlope) * wFactor);
          ${isInstancedKit ? `
          // 远中景屋顶叠加白灰勾边正脊与山墙压顶线，远眺天际线极具水墨立体层次
          float ridgeLine = 1.0 - smoothstep(0.12, 0.26, abs(vV22LocalPos.z));
          float gableEdge = smoothstep(3.77, 3.97, abs(vV22LocalPos.x));
          tileCol = mix(tileCol, vec3(0.46, 0.45, 0.42), clamp(ridgeLine * .28 + gableEdge * .22, 0.0, .4));
          ` : ''}
          float age=v22Noise(vV22WorldPos.xz*.89+vV22Seed);
          float patchy=smoothstep(.61,.89,age)*wFactor*detail;
          diffuseColor.rgb = mix(tileCol,vec3(.098,.107,.06),patchy*.44)*baseTint*(.88+.18*age);
          diffuseColor.b = min(diffuseColor.b, diffuseColor.r + 0.028);
        } else if (vV22Role > 2.5 && vV22Role < 3.5) {
          // 世界空间错缝青石台基/路缘石（0.75m × 0.35m）
          float stoneU = abs(vV22WorldNormal.x) > abs(vV22WorldNormal.z) ? vV22WorldPos.z : vV22WorldPos.x;
          float stoneV = verticalMask > .5 ? vV22WorldPos.y : vV22WorldPos.z;
          float sRow = floor(stoneV / 0.35);
          vec2 sCell = vec2(fract((stoneU + mod(sRow, 2.0) * 0.375) / 0.75), fract(stoneV / 0.35));
          float sSeam = 1.0 - smoothstep(0.03, 0.07, sCell.x) * smoothstep(0.04, 0.09, sCell.y);
          float sTone = v22Hash(vec2(floor(stoneU / 0.75), sRow));
          float foot = 1.0 - smoothstep(0.25, 1.9, vV22WorldPos.y);
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.128,.133,.13), foot * .83);
          diffuseColor.rgb *= mix(0.76, 1.08, sTone) * (1.0 - sSeam * 0.28);
        }

        ${fabric ? `
        if(abs(vV22Role-14.)<.5) {
          vec2 aa=min(vec2(.29,.08),fwidth(vSashUV)*.53);
          float post=1.-smoothstep(.087-aa.x,.10+aa.x,abs(fract(vSashUV.x+.5)-.5));
          float rail=1.-smoothstep(.015-aa.y,.020+aa.y,abs(vSashUV.y-.69));
          float fade=1.-smoothstep(.39,1.35,fwidth(vSashUV.x));
          // Matte paper darkens at the lower rail. Keep an occasional repaired light.
          float fibre=v22Noise(vSashUV*vec2(17.,52.));
          float paperShade=.54+.29*fract(vV22Seed*9.)+.13*fibre+.11*vSashUV.y;
          diffuseColor.rgb*=paperShade*mix(vec3(.85,.92,1.1),vec3(1.04,1.,.89),vV22Seed);
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.064,.031,.018),mix(.19,max(post,rail),fade));
        }` : ''}
        if (abs(vV22Role-12.)<.5) {
          float rough=v22Noise(vV22WorldPos.xz*11.+vV22WorldPos.y*7.);
          vec3 soil=mix(vec3(.099,.072,.047),vec3(.216,.143,.071),smoothstep(.3,2.1,height));
          diffuseColor.rgb=soil*(.72+.37*rough+.21*streakN);
        }
        if (abs(vV22Role-8.)<.5) {
          float groove=across*3.78;
          float warp=v22Noise(vec2(across*11.,height*1.6));
          float grain=v22Noise(vec2(across*115.+warp*2.3,height*1.7));
          float fade=1.-smoothstep(.009,.065,fwidth(across));
          float tint=v22Hash(vec2(floor(groove),vV22Seed));
          diffuseColor.rgb*=.57+.22*vV22Seed+.28*tint+.17*warp+.22*fade*(grain-.5);
          float bleach=v22Noise(vec2(across*15.+warp*.4,height*2.8+vV22Seed*11.));
          float worn=fade*smoothstep(.53,.95,bleach)*smoothstep(.36,.81,grain);
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.244,.153,.081),worn*.52);
          diffuseColor.rgb*=mix(vec3(.61,.65,.68),vec3(1.03,.93,.84),fract(vV22Seed*7.9));
          diffuseColor.rgb*=.59+.41*smoothstep(.06,.61+warp*.19,height);
        }
        if (abs(vV22Role-9.)<.5) diffuseColor.rgb*=.51;
        if (abs(vV22Role-4.)<.5) {
          // Aged horizontal planking at the shop front, faded unevenly by sun and rain.
          float u = abs(vV22WorldNormal.x) > abs(vV22WorldNormal.z) ? vV22WorldPos.z : vV22WorldPos.x;
          vec2 plank = vec2(u * 0.33, vV22WorldPos.y * 4.4);
          float bands = v22Hash(vec2(floor(plank.y), floor(vV22Seed * 16.0)));
          float grain = v22Noise(vec2(plank.x, plank.y * 5.0 + streakN));
          float edge = 1.0 - smoothstep(0.0, 0.047, fract(plank.y));
          float nearGrain = 1.0 - smoothstep(18.0, 48.0, length(cameraPosition - vV22WorldPos));
          vec3 timberTone = mix(vec3(.66,.62,.60),vec3(1.0,.86,.75),vV22Seed);
          diffuseColor.rgb *= timberTone * mix(vec3(0.72,0.67,0.64), vec3(0.97,0.91,0.83), bands);
          diffuseColor.rgb *= 1.0 + ((grain - 0.5) * 0.35 - 0.28 * edge) * verticalMask * nearGrain;
        }
        }
        diffuseColor.rgb=mix(diffuseColor.rgb,meanColor,filterAmount);
        diffuseColor.rgb *= mix(0.64, 1.0, smoothstep(0.05, 0.76, vV22WorldPos.y));
        // 乘入云端 Cycles OptiX 物理光追烘焙的顶点色 AO（下限 0.50，凸显深邃檐下影与凹窗影）
        diffuseColor.rgb *= mix(0.37, 1.0, vV22AO);
        diffuseColor.rgb *= (1.0 - uV22Wetness * (isRoofRole ? 0.12 : 0.05));`,
      )
      .replace(
        '#include <roughnessmap_fragment>',
        `#include <roughnessmap_fragment>
        if (vV22Role > 1.5 && vV22Role < 2.5) {
          roughnessFactor = mix(roughnessFactor, 0.40, uV22Wetness * 0.65);
        } else if (vV22Role > 2.5 && vV22Role < 3.5) {
          roughnessFactor = mix(roughnessFactor, 0.22, uV22Wetness * 0.72);
        }`,
      );
  };

  mat.customProgramCacheKey = () => `v29-house-${fabric ? 'fabric' : isInstancedKit ? 'inst' : 'chunk'}`;
  mat.needsUpdate = true;
  return mat;
}

/**
 * 为分区静态合批几何体写入 6 个 V2.2 自定义顶点属性（aWallColor / aRoofColor / aWeathering / aVariationSeed / aVertexAO / aSurfaceRole）。
 */
export function attachV22VertexAttributes(
  geo: THREE.BufferGeometry,
  attr: V22BuildingVariationAttr,
  vertexAO?: Float32Array,
): THREE.BufferGeometry {
  const posAttr = geo.getAttribute('position');
  const vCount = posAttr ? posAttr.count : 0;
  const wallColors = new Float32Array(vCount * 3);
  const roofColors = new Float32Array(vCount * 3);
  const weatherings = new Float32Array(vCount);
  const seeds = new Float32Array(vCount);
  const aos = new Float32Array(vCount);
  const roles = new Float32Array(vCount);

  for (let i = 0; i < vCount; i++) {
    wallColors[i * 3] = attr.wallColor[0];
    wallColors[i * 3 + 1] = attr.wallColor[1];
    wallColors[i * 3 + 2] = attr.wallColor[2];
    roofColors[i * 3] = attr.roofColor[0];
    roofColors[i * 3 + 1] = attr.roofColor[1];
    roofColors[i * 3 + 2] = attr.roofColor[2];
    weatherings[i] = attr.weathering;
    seeds[i] = attr.variationSeed;
    aos[i] = vertexAO ? vertexAO[i] : 0.94;
    roles[i] = attr.surfaceRole;
  }

  geo.setAttribute('aWallColor', new THREE.BufferAttribute(wallColors, 3));
  geo.setAttribute('aRoofColor', new THREE.BufferAttribute(roofColors, 3));
  geo.setAttribute('aWeathering', new THREE.BufferAttribute(weatherings, 1));
  geo.setAttribute('aVariationSeed', new THREE.BufferAttribute(seeds, 1));
  geo.setAttribute('aVertexAO', new THREE.BufferAttribute(aos, 1));
  geo.setAttribute('aSurfaceRole', new THREE.BufferAttribute(roles, 1));
  return geo;
}

/**
 * 为重复模块化构件 InstancedMesh 批量挂载 GPU 实例属性（同批次仅消耗 1 个 Material、1 次 DrawCall）。
 */
export function attachV22InstancedAttributes(
  instGeo: THREE.BufferGeometry,
  specs: V22BuildingVariationAttr[],
): THREE.BufferGeometry {
  const n = specs.length;
  const wallColors = new Float32Array(n * 3);
  const roofColors = new Float32Array(n * 3);
  const weatherings = new Float32Array(n);
  const seeds = new Float32Array(n);
  const aos = new Float32Array(n);
  const roles = new Float32Array(n);

  for (let i = 0; i < n; i++) {
    const s = specs[i];
    wallColors[i * 3] = s.wallColor[0];
    wallColors[i * 3 + 1] = s.wallColor[1];
    wallColors[i * 3 + 2] = s.wallColor[2];
    roofColors[i * 3] = s.roofColor[0];
    roofColors[i * 3 + 1] = s.roofColor[1];
    roofColors[i * 3 + 2] = s.roofColor[2];
    weatherings[i] = s.weathering;
    seeds[i] = s.variationSeed;
    aos[i] = 0.92;
    roles[i] = s.surfaceRole;
  }

  instGeo.setAttribute('aWallColor', new THREE.InstancedBufferAttribute(wallColors, 3));
  instGeo.setAttribute('aRoofColor', new THREE.InstancedBufferAttribute(roofColors, 3));
  instGeo.setAttribute('aWeathering', new THREE.InstancedBufferAttribute(weatherings, 1));
  instGeo.setAttribute('aVariationSeed', new THREE.InstancedBufferAttribute(seeds, 1));
  instGeo.setAttribute('aVertexAO', new THREE.InstancedBufferAttribute(aos, 1));
  instGeo.setAttribute('aSurfaceRole', new THREE.InstancedBufferAttribute(roles, 1));
  return instGeo;
}
