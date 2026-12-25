# 松野营地 · Pine Camp

在松林里搭起帐篷，围着篝火转一圈，或把煤油灯拿到眼前看看。松野营地是一个用 Three.js 绘制的低多边形 3D 露营场景，支持自由旋转、单件展示和四季昼夜切换。

**[打开在线营地](https://markljq.github.io/pine-camp/)** · [下载离线版](https://raw.githubusercontent.com/markljq/pine-camp/main/index.html)

[![夏夜营地全景，帐篷前的篝火照亮折叠椅、灯和炊具](home.jpg)](https://markljq.github.io/pine-camp/)

## 场景细节

远山、流云、林间薄雾和松枝随镜头呈现不同层次。靠近营地，可以看到帐篷门帘上的褶皱、睡袋绗缝、煤油灯护网、木柴年轮和炊锅上方升起的蒸汽。布料、树皮、土壤与岩石纹理在本地生成，动态火焰由着色器绘制。

## 营地里的小柴犬

戴红领巾的小狗会绕着篝火跑一两圈、伸懒腰，或趴下闭眼打盹。每轮动作的顺序和持续时间都会随机变化。点击小狗或底栏的爪印，镜头会跟着它走。拖动可以换角度，点「全景」回到营地。

## 探索营地

| 操作 | 桌面与手机 |
| --- | --- |
| 环绕观察 | 用鼠标或单指拖动，滚轮或双指捏合缩放 |
| 查看单件 | 点选场景中的装备，或使用底部图标切换 |
| 返回营地 | 点「全景」或按 Esc |
| 改变环境 | 在顶部选择春、夏、秋、冬，再用太阳和月亮切换昼夜 |
| 自动环绕和视角复位 | 使用右侧两个圆形按钮 |

可单独查看帐篷、篝火、煤油灯、折叠椅、露营桌、炊具和背包。火焰随时间摆动，火星向上飘散，灯芯和周围的光照也会轻微变化。四季会改变地面和松林的颜色，并带来花瓣、萤火、落叶和雪花。

## 离线使用

将离线版链接另存为 `index.html`，用支持 WebGL 2 的现代浏览器打开。Three.js、模型和界面都已打包在这一个文件中，无需启动服务器。手机上建议直接访问在线营地。

## 本地开发

安装 Node.js 22 或更高版本，在终端运行以下命令。

```sh
git clone https://github.com/markljq/pine-camp.git
cd pine-camp
npm ci
npm run build
```

- `main.js` 生成场景几何体、光源、粒子和相机交互。
- `template.html` 定义页面布局和响应式样式。
- `build.cjs` 使用 esbuild 把脚本嵌入模板，输出 `index.html`。

修改源文件后重新构建并打开 `index.html`。本机已安装 Microsoft Edge 时，可运行 `npm test` 验证七组装备的点选和镜头操作，运行 `node dog-test.cjs` 检查小狗的动作截图和竖屏布局，运行 `npm run screenshots` 生成桌面与竖屏截图。

## 发布

GitHub Pages 从 `main` 分支根目录提供静态页面。更新时请将重新构建的 `index.html` 与源文件一同提交。

项目使用 [Three.js](https://threejs.org/)，其许可声明见 [THREE-LICENSE.txt](THREE-LICENSE.txt)。
