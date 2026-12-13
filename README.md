# 剪艺小展

中国传统剪纸数字展。公众可以浏览图集、技法、地域和时间轴，听语音、看短片。管理后台负责录入、编辑、发布和撤回展品。

## 本机运行

使用 Node.js 24 和 MySQL。先创建课程数据库，再从 `server/.env.example` 复制出 `server/.env`，填写可用的 `MYSQL_URL`。API 启动时建表并为新库写入演示数据。

在三个 VS Code 终端安装依赖并启动对应服务。

| 服务 | 安装 | 启动 |
| --- | --- | --- |
| Express API | `npm --prefix server ci` | `npm --prefix server start` |
| PC 管理后台 | `npm --prefix admin ci` | `npm --prefix admin run dev -- --host 127.0.0.1 --port 4173` |
| 移动 H5 | `npm --prefix mobile ci` | `npm --prefix mobile run dev:h5 -- --host 127.0.0.1 --port 4174` |

后台地址为 <http://127.0.0.1:4173/>，移动展馆为 <http://127.0.0.1:4174/>。打开 <http://127.0.0.1:3030/api/health> 可以检查数据库类型。

微信小程序在项目根目录执行 `npm --prefix mobile run build:mp-weixin`，再用微信开发者工具导入 `mobile/dist/build/mp-weixin`。小程序模拟器默认使用电脑本机 API。

## 课堂演示

登录管理端，发布「课堂演示草稿」，然后在移动展馆点击「刷新展品」。撤回后再次刷新，确认展品退出公开列表。

主要目录为 `admin`、`mobile` 和 `server`。运行素材位于 `server/public/media`，页面标注 AI 生成示意和 AI 配音。
