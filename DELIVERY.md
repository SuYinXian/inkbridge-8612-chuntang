# 椿堂小馆 · 交付核验

题号 #8612。本件为独立题包。[打开网页](solution/index.html)，另见 [运行与验收说明](README.md)。

## 参考画面

在本地离线 Chrome 159、1440 × 920 视口下打开，启用减少动态效果。部分画面包含可滚动区域。图片为本题程序的实际运行截图，仅作验收对照，其来源与授权范围同本题自制程序及图形。

[打开初始画面](evidence/entry.png)　·　[打开操作结果](evidence/action.png)

复验方法　按顺序点小橙的酱烧五花饭、山竹的葱油鸡腿饭、小橙的味付溏心蛋、山竹的冷泡青茶。标准饭量同桌拼单，核对 58 元和两组跨人搭配。

## 本地复验

在保持目录结构的副本中，以 Node.js v24.16.0 从根目录执行以下命令，退出码为 0。下面保留了这次运行的控制台输出。

~~~sh
node tests/verify.cjs
~~~

~~~text
Checked 2200 cart/pricing cases with an independent enumerator, 8353 add attempts. 1100 cancellations restored all supplies.
D07 OK. Optimized 5800 vs individual 6100 cents. Stock, editing, validity, tie rule, receipt replay passed.
~~~

命令行检查覆盖脚本列明的项目。画面、操作与可用性还需按本题的验收材料复核。手机尺寸来自浏览器模拟，未作实体机兼容性承诺。

## 文件一致性

[SHA256SUMS.txt](SHA256SUMS.txt) 包含本清单以外的全部文件，路径从题包根目录算起，采用 SHA-256 逐文件校验。请在原始字节上比对，切换行尾会改变校验值。
