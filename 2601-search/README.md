# Bing 搜索 · 本地天气

一个浅色、纯净的 Bing 风格静态首页。支持直接使用 Bing 搜索，并根据网络位置或浏览器精确定位，展示实时天气、空气质量与未来 5 天预报。

![页面预览](preview.jpg)

## 使用方式

直接双击 `index.html` 即可打开。若希望 “精确定位” 在本地也能正常调用浏览器定位权限，建议在当前目录启动一个本地服务器：

```powershell
python -m http.server 8000
```

然后访问 <http://localhost:8000>。

无需安装依赖，也无需构建。

## 功能

- **Bing 搜索**：输入内容后回车或点击放大镜，跳转至 Bing 搜索结果页；也支持快捷搜索词与本地搜索建议。
- **本地天气**：自动通过 IP 获取大致位置，并展示当前温度、体感温度、天气状况、湿度、风速、空气质量与降水概率。
- **中文地名**：城市名称优先使用中文，英文地名会通过中文地理编码或常用城市对照表翻译，例如 Zhengzhou → 郑州。
- **精确定位**：点击天气卡片右上角的定位按钮，使用浏览器地理定位刷新本地天气。
- **5 日预报**：包含每日天气图标、最高/最低温度、降水概率和星期。
- **℃ / ℉ 切换**：温度单位会被记住。
- **壁纸与自定义背景**：内置三张壁纸，右下角可切换；点击“自定义”上传本地图片，图片会压缩后保存到浏览器 IndexedDB，刷新页面后仍然保留。
- **响应式布局**：适配桌面、平板和手机。
- **优雅降级**：断网或天气接口不可用时，会显示标注清楚的示例天气和重试入口。
- **语音搜索**：支持 Web Speech API 的浏览器可使用搜索框中的麦克风。

所有个性化更改（温度单位、当前壁纸、自定义背景、最近搜索、最近位置）都只保存在当前浏览器的本地存储中。

## 快捷键

| 按键 | 功能 |
| --- | --- |
| `/` | 聚焦搜索框 |
| `↑` / `↓` | 在搜索建议中移动 |
| `Enter` | 搜索或确认当前建议 |
| `Esc` | 关闭搜索建议 |

## 数据来源与隐私

| 数据 | 服务 |
| --- | --- |
| 天气、空气质量 | [Open-Meteo](https://open-meteo.com/)（无需 API Key） |
| IP 大致位置 | [GeoJS](https://www.geojs.io/)、[ipwho.is](https://ipwho.is/) |
| 城市反查 | [Photon](https://photon.komoot.io/)（OpenStreetMap 数据）、[BigDataCloud](https://www.bigdatacloud.com/) |
| 中文地名匹配 | [Open-Meteo Geocoding](https://open-meteo.com/en/docs/geocoding-api) |
| 壁纸 | [Unsplash](https://unsplash.com/) |
| 搜索 | [Bing](https://www.bing.com/) |

- 页面首次打开时，会向 IP 定位服务查询大致城市；不会主动请求浏览器精确定位。
- 只有点击 “精确定位” 后，浏览器才会请求地理定位权限，坐标随后用于向 Open-Meteo 查询天气。
- 自定义背景只在本地读取、压缩并保存在浏览器的 IndexedDB 中，不会上传到任何服务器。
- 最近一次位置、温度单位和壁纸选择会保存在浏览器的 `localStorage` 中；可在浏览器站点数据中清除。
- 天气数据仅供日常参考。

## 文件结构

```text
bing-weather/
├─ index.html          # 页面结构
├─ styles.css          # 浅色玻璃质感视觉与响应式样式
├─ app.js              # 搜索、天气、定位、壁纸与交互逻辑
├─ preview.jpg         # 页面预览
└─ assets/
   ├─ favicon.svg
   ├─ hero.webp        # 布莱耶斯湖
   ├─ hero-2.webp      # 多洛米蒂晨雾
   └─ hero-3.webp      # 仙女谷
```

## 自定义

- **默认位置**：修改 `app.js` 顶部的 `DEFAULT_LOCATION`。
- **快捷搜索词**：修改 `app.js` 中的 `POPULAR_SEARCHES` 和 `index.html` 中的 `.quick-links` 按钮。
- **城市中文名**：可在 `app.js` 的 `CITY_NAME_ZH` 中补充常用地名；其他英文地名会尝试通过 Open-Meteo 地理编码翻译。
- **壁纸**：替换 `assets/` 中的图片，并更新 `app.js` 里的 `WALLPAPERS` 与 `index.html` 中的初始壁纸路径。
- **主色与玻璃效果**：修改 `styles.css` 顶部的 CSS 变量。
