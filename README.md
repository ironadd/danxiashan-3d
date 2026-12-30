# 丹霞山 · 锦江与长老峰 ｜ Mount Danxia

**[在线游览 · Live tour ↗](https://ironadd.github.io/danxiashan-3d/)**　·　[模型下载 · Blender + GLB](https://github.com/ironadd/danxiashan-3d/releases/latest/download/danxiashan-3d-models.zip)　·　[山河入境 · Explore China in 3D](https://ironadd.github.io/)

乘船穿过锦江赤壁，再从长老峰回看水路。<br>
[Board a boat on the Jin River](https://ironadd.github.io/danxiashan-3d/#piers/walk/1/0) for a view of red cliffs from the water. Climb to the ridge and trace the same bends from above.

[![从长老峰方向看锦江与丹霞群峰，Blender 场景渲染](docs/preview.jpg)](https://ironadd.github.io/danxiashan-3d/)

[从船上出发](https://ironadd.github.io/danxiashan-3d/#piers/walk/1/0)

在桥下看锦江两岸的赤壁，再上山寻找刚刚驶过的河湾。另一侧的阳元山上，沿着云崖栈道可以登上嘉遁亭，穿过细美寨，走到九九天梯。

## 沿江与登山

28 个机位可以直接跳转。选择游船或徒步后，可切换线路、分段前行、拖动里程或从任意一站继续。将地址栏的链接发给同伴，可分享当前线路和里程。表内距离和站点以模型为准。

| 线路 | 里程 | 站点 |
| --- | ---: | ---: |
| [水上丹霞 · 锦江游船](https://ironadd.github.io/danxiashan-3d/#piers/walk/1/0) | 4.79 km | 12 |
| [长老峰 · 古寺与丹梯铁索](https://ironadd.github.io/danxiashan-3d/#gate/walk/2/0) | 1.13 km | 11 |
| [观日亭至韶音台和舵石](https://ironadd.github.io/danxiashan-3d/#sunrise/walk/3/0) | 1.68 km | 9 |
| [经福音峡下山至翔龙湖](https://ironadd.github.io/danxiashan-3d/#descent/walk/4/0) | 1.98 km | 10 |
| [过阳元山桥登云崖栈道](https://ironadd.github.io/danxiashan-3d/#pillar/walk/5/0) | 2.12 km | 11 |
| [码头至博物馆与长老峰山门](https://ironadd.github.io/danxiashan-3d/#museum/walk/6/0) | 1.43 km | 5 |
| [翔龙湖东岸登韶音台](https://ironadd.github.io/danxiashan-3d/#east/walk/7/0) | 1.34 km | 3 |
| [跨江纵贯 · 细美寨经长老峰至舵石](https://ironadd.github.io/danxiashan-3d/#fort/walk/8/0) | 6.20 km | 32 |
| [锦江码头至翔龙湖](https://ironadd.github.io/danxiashan-3d/#piers/walk/9/0) | 4.54 km | 24 |
| [观日亭至翔龙湖往返](https://ironadd.github.io/danxiashan-3d/#sunrise/walk/10/0) | 4.12 km | 17 |

## 场景结构

- 局部原点在北纬 25.03°、东经 113.735°，地形覆盖约 36.86 公里见方。每单位为一米，向东为 +X，向南为 +Z，Y 从海拔 100 米起算。
- `src/sandstone.js` 生成残柱和 32 组砂岩台地。岩壁颜色按层理、剥蚀面和雨痕分布，风化凹槽与顶部林冠各自生成。阳元石柱顶和下部承台之间的高差约 28 米。
- `src/boats.js` 控制游船和水面。网页有动态水纹与行船视角，GLB 和 Blender 文件保留静态游船、河面及沿江场景。
- `src/route.js` 定义线路及朝向。测试检查游线是否接续、机位切换、树冠避让和网格有效性。另有沿游船及步道的中心与两侧发射的垂直射线，抽查过桥、转角和落脚面。

## 本地运行与导出

使用 Node.js 22。构建和导出共用同一套地形与近景生成器，网页按需生成几何体，无需先下载模型包。

```sh
npm ci
npm run dev
npm run build
npm run export
blender -b --factory-startup -P tools/blender_scene.py -- --glb exports/danxiashan-3d.glb --width 1920 --samples 36
```

## 参考与许可

本作由 AI 辅助创作。山体轮廓以公开高程为基础，近景的岩层、建筑、江岸、水位与步道为艺术化重建。景点间的模型线路经过简化，不适合实地导航、地质分析或测绘。

- [丹霞山景区介绍](https://dxs.sg.gov.cn/lyfw/jqjs/cydx/content/post_2655121.html)、[景区风光](https://dxs.sg.gov.cn/lyfw/jqjs/dxfg/content/post_2643480.html)与[韶关市政府的游览介绍](https://www.sg.gov.cn/bmpdlm/whgdlvtyjj/tsfw/zwgk/csjqzx/yzsg/content/post_2424503.html)用于核对地貌与景点。
- [锦江河谷](https://commons.wikimedia.org/wiki/File:View_of_Mt_Danxia_%28China_2021%29.jpg)、[阳元石](https://commons.wikimedia.org/wiki/File:Mount_Danxia_Yangyuan_Stone.jpg)、[俯瞰丹崖](https://commons.wikimedia.org/wiki/File:丹霞山_04.jpg)及[桥面与灯柱](https://commons.wikimedia.org/wiki/File:韶关丹霞山_-_panoramio_%281%29.jpg)仅供目视参考，照片未打包或用作贴图。
- 地标位置参考 Mapcarta 的[阳元石](https://mapcarta.com/N4837011668)、[嘉遁亭](https://mapcarta.com/N2054808016)、[韶音台](https://mapcarta.com/N4836984178)、[舵石](https://mapcarta.com/N4836984180)，底图信息来自 [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright)。
- 原创代码与造型按 [MIT](LICENSE) 发布。地形与包含地形的导出模型须保留 [Copernicus 数据许可和声明](public/DATA.txt)。[Three.js 声明](public/THREE-LICENSE.txt) 另附。

## 下一站 · Where to next?

<table>
<tr>
<td align="center" width="33%"><a href="https://ironadd.github.io/longhushan-3d/"><img width="235" src="https://raw.githubusercontent.com/ironadd/ironadd.github.io/main/assets/longhushan.webp" alt="龙虎山 · Mount Longhu"><br><strong>龙虎山</strong><br><sub>Mount Longhu</sub></a><br><a href="https://github.com/ironadd/longhushan-3d">源码 · Code</a></td>
<td align="center" width="33%"><a href="https://ironadd.github.io/wuyishan-3d/"><img width="235" src="https://raw.githubusercontent.com/ironadd/ironadd.github.io/main/assets/wuyishan.webp" alt="武夷山 · Wuyi Mountains"><br><strong>武夷山</strong><br><sub>Wuyi Mountains</sub></a><br><a href="https://github.com/ironadd/wuyishan-3d">源码 · Code</a></td>
<td align="center" width="33%"><a href="https://ironadd.github.io/zhangye-danxia-3d/"><img width="235" src="https://raw.githubusercontent.com/ironadd/ironadd.github.io/main/assets/zhangye-danxia.webp" alt="张掖七彩丹霞 · Zhangye Rainbow Mountains"><br><strong>张掖七彩丹霞</strong><br><sub>Zhangye Rainbow Mountains</sub></a><br><a href="https://github.com/ironadd/zhangye-danxia-3d">源码 · Code</a></td>
</tr>
</table>

**[山河入境 · 数字中国 3D 山河](https://ironadd.github.io/)**　·　[查找游线 · Find a route](https://ironadd.github.io/#routes)　·　[系列索引 · All 35 projects](https://github.com/ironadd/ironadd.github.io)

---

**[访问统计说明 · Privacy](https://ironadd.github.io/privacy.html)**　官方演示页只按日期和项目汇总浏览次数，不设置统计 Cookie。自行部署的副本不会上报。

The official demo counts page views by day and project. No analytics cookies. Self-hosted copies do not report.
