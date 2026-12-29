import { workshop } from './geometry.js';
import { finishes } from './finishes.js';
import { boats, water } from './boats.js';
import { sandstone } from './sandstone.js';
import { architecture } from './architecture.js';
import { pave } from './paving.js';
import { trails, parts, walkwayHeight } from './route.js';
import { river, onBank } from './river.js';

export function buildLandmarks({ scene, random }) {
  const g = workshop(scene),
    m = finishes(),
    obstacles = [];
  sandstone(g, m, obstacles);
  architecture(g, m, random, obstacles);
  pave(g, m, parts, random);
  const update = water(scene),
    ride = boats(scene, m);
  const views = [];
  function spot(id, name, eye, target, desc, route = 0, close = false) {
    views.push({ id, name, eye, target, desc, route, close });
  }
  function aboard(id, k, name, desc) {
    const p = river[k],
      q = river[k + 9];
    spot(id, name, onBank(p, 0, 4.2), onBank(q, 0, 9), desc, 0, true);
  }
  spot(
    'elders',
    '长老峰',
    [304, 324, 533],
    [-80, 26, -122],
    '从长老峰西南面望向锦江。眼前是铺满常绿林的山脊，锦江在一座座赤色石堡之间拐了几个急弯。',
    1,
  );
  spot(
    'jin',
    '锦江回曲',
    [197, 237, 681],
    [-62, 29, -102],
    '西边露出大片赤壁，沿着岸边的林带，可以一路追到山脚下。',
  );
  spot(
    'piers',
    '水上丹霞码头',
    [589, 43, -1765],
    [508, -9, -1403],
    '从码头上游俯瞰阳元山桥，游船从桥下转入赤壁之间。',
  );
  aboard(
    'crossing',
    river.findIndex((p) => p.z > -1570),
    '阳元山桥',
    '桥灯在白石栏杆上排成一线。往前从两座桥墩间穿过，另一条步行路线从桥上经过。',
  );
  aboard(
    'bend',
    river.findIndex((p) => p.z > -853),
    '碧水丹山',
    '锦江先向西行，再折回东南。岸边稠密的灌木掩住了坡脚。',
  );
  aboard(
    'scarps',
    river.findIndex((p) => p.z > -377),
    '锦水湾',
    '岩层在水面上方露出。深色雨痕沿竖直的节理下垂，和横向的砂岩层纹相交。',
  );
  aboard(
    'turn',
    river.findIndex((p) => p.z > 130),
    '水上赤壁',
    '转过长老峰西麓，山崖渐近。抬头能看到崖顶高低参差的林冠。',
  );
  aboard(
    'delta',
    river.findIndex((p) => p.z > 713) + 52,
    '锦江浅滩',
    '江岸渐渐展宽，沿着下游河段绕过低矮的林丘。',
  );
  spot(
    'pillar',
    '阳元石',
    [-257, 65, -1438],
    [-313, 59, -1481],
    '红色石柱与西侧山体分离，柱头稍向西倾。细看能看到横层、贯穿柱身的深色水痕和下部的剥蚀面。',
    4,
  );
  spot(
    'worship',
    '拜阳台',
    [-247, 52 + 1.8, -1422],
    [-313, 60, -1481],
    '从林间的平台平望石柱与背后的圆顶山墙，沿云崖栈道上行可以从另一侧俯看石柱。',
    4,
    true,
  );
  spot(
    'climb',
    '云崖栈道',
    [-310, 122, -1327],
    [-400, 83, -1434],
    '铁栏杆沿着石壁反复折转。每次转身，视线在岩壁与对岸山林之间切换。',
    4,
  );
  spot(
    'jiadun',
    '嘉遁亭',
    [-428, 126, -1479],
    [-446, 119, -1494],
    '登上山脊，在六角亭下回望来路。顺脊向西是细美寨和九九天梯。',
    4,
    true,
  );
  spot(
    'fort',
    '细美寨',
    [-527, 142, -1468],
    [-554, 133, -1457],
    '石阶越过山头，从寨门中穿过，渐渐变成向山后急降的窄梯。',
    4,
    true,
  );
  spot(
    'museum',
    '丹霞山博物馆',
    [795, 26, -902],
    [783, 15, -951],
    '离开大桥东端沿山路南行，博物馆的横向檐口和红色墙身出现在转弯处。',
    5,
    true,
  );
  spot(
    'gate',
    '长老峰山门',
    [549, 15, -372],
    [542, 13, -347],
    '从山门内的第一段石阶出发，沿北坡登临锦石岩。',
    1,
    true,
  );
  spot(
    'jingshi',
    '锦石岩寺',
    [446, 72, -44.4],
    [444, 71.9, -59],
    '岩廊之下，灰瓦白墙顺着岩壁展开。廊下有木棂和金色匾额。',
    1,
    true,
  );
  spot(
    'biechuan',
    '别传禅寺',
    [459, 141, 54],
    [457, 141, 69],
    '越过半山亭，沿着一字排开的殿宇走到西侧石阶。',
    1,
    true,
  );
  spot(
    'iron',
    '丹梯铁索',
    [342, 206, 52],
    [392, 175, 122],
    '登顶前的陡阶紧贴赤壁，铁索在每个转角处折回。',
    1,
  );
  spot(
    'sunrise',
    '观日亭',
    [480, 261, 323],
    [461, 254, 306.8],
    '八角重檐挑出平台。沿峰顶向东，过海螺峰与虹桥就能到韶音台。',
    2,
    true,
  );
  spot(
    'ridge',
    '海螺峰',
    [533, 268, 317],
    [661, 212, 63],
    '从长老峰向东看，起伏的脊线通往宝珠峰。',
    2,
  );
  spot(
    'shaoyin',
    '韶音台',
    [1063, 222, 69],
    [1050.9, 214, 43],
    '眺望东侧的红层峰群。向南可下到翔龙湖，向北沿岭可到舵石。',
    2,
    true,
  );
  spot(
    'rudder',
    '舵石朝曦',
    [1418, 308, -509],
    [355, 120, 343],
    '从游线东北端回望，宝珠峰、海螺峰和长老峰依次落入远处的山影。',
    2,
  );
  spot(
    'descent',
    '福音峡',
    [227, 187, 588],
    [314, 117, 494],
    '沿西坡反复折返，进入两道岩壁之间。谷底的石阶把长老峰和翔龙湖连在一起。',
    3,
  );
  spot(
    'slot',
    '一线天',
    [313, 79, 580],
    [296, 70, 608],
    '石阶从两侧岩林间穿过，再转向南面的湖岸。',
    3,
    true,
  );
  spot(
    'lake',
    '翔龙湖',
    [466, 275, 1197],
    [136, 26, 944],
    '狭长的湖面在山脚下弯折，岸边的亭子和栈道沿着水线展开。',
    3,
  );
  spot(
    'dragon',
    '龙尾码头',
    [219, 51, 873],
    [248, 15, 801],
    '从长老峰下到龙尾码头，折向西岸，经九龙亭与玉带桥绕湖。',
    3,
  );
  spot(
    'east',
    '翔龙湖东岸',
    [669, 154, 889],
    [269, 17, 987],
    '沿东岸山路往上走，越过树梢后可以看到整个湖湾。',
    6,
  );
  spot(
    'panorama',
    '丹霞群峰',
    [-930, 462, 1279],
    [329, 86, -260],
    '锦江两岸的峰丛、台地与残丘在这里汇入同一幅画面，右侧是长老峰主脊。',
    7,
  );
  return { walk: trails[0].walk, views, trails, update, ride, obstacles, walkwayHeight };
}
