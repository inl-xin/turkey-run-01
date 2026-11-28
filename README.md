[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/inl-xin/turkey-run-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/inl-xin/turkey-run-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

# Turkey Run — The Great Escape

make.fun 火鸡逃亡游戏比赛参赛作品：一只火鸡要在感恩节晚餐前逃出农场、穿过厨房，跑完 1000 米抵达自由谷仓。

玩法：火鸡自动奔跑，↑/空格跳跃、↓蹲伏（躲飞刀、钻干草垛藏身）、Shift 冲刺。农夫在后方追赶——会加速扑、会被障碍绊倒、你藏起来时他会丢失目标。玉米 +50 分，派回复 1 颗心；3 颗心耗尽或被农夫抓住就被抓，被抓或逃脱都有结局屏可以重开。

纯静态网页游戏：game/index.html 在浏览器打开即玩，无网络请求；美术与音效全部由代码程序化生成。main.ts 是交付程序，把 game/ 与 screenshots/ 拷到输出目录并生成 dossier.json。
