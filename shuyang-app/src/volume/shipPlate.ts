// 画卷坐标仅用于标绘。顺序对应 BOAT_CITY_WALL_1616，舆图继续使用原经纬度。
export const artWidth = 2880;
export const artHeight = 1440;
export const wallOnArt: [number,number][] = [
  [388,816],[414,683],[540,528],[823,418],[1130,312],[1425,255],[1635,237],
  [1920,263],[2170,322],[2370,411],[2498,515],[2512,607],[2400,686],
  [2230,839],[2140,851],[2025,852],[1700,925],[1424,991],[1011,1034],
  [647,1026],[464,951],
];

// 闭合曲线经过每一个锚点，城门和城墙共用同一组画面坐标。
function trace(points:[number,number][]) {
  const n=points.length;
  return 'M'+points[0]+points.map(([x,y],i)=>{
    const [px,py]=points[(i+n-1)%n], [nx,ny]=points[(i+1)%n], [sx,sy]=points[(i+2)%n];
    return 'C'+[x+(nx-px)/6,y+(ny-py)/6,nx-(sx-x)/6,ny-(sy-y)/6,nx,ny].map(Math.round).join(' ');
  }).join('')+'Z';
}
export const wallPath = trace(wallOnArt);
