# MIRA Academy 第 05 课｜从 CSV 核对康复率

下载[原始表 hospitals.csv](https://mira-intelligence.github.io/academy-media/hospitals.csv)，先独立计算，再核对[答案表 rates.csv](rates.csv)和[分组柱状图 rates.png](rates.png)。四行都是虚构的汇总数据，仅供练习。

## 1. 检查输入

用表格软件打开原始表。`hospital` 是医院 X 或 Y，`severity` 是轻症（`mild`）或重症（`severe`）。每家医院各有一行轻症、一行重症。`recovered` 是康复人数，`total` 是收治人数。

## 2. 独立复算

每列只使用对应医院的数据。先算总体，再分层，最后改变两组的权重。

| 口径 | 医院 X | 医院 Y |
| --- | --- | --- |
| 总体 | (81 + 4) ÷ (90 + 10) = 85% | (10 + 45) ÷ (10 + 90) = 55% |
| 轻症 | 81 ÷ 90 = 90% | 10 ÷ 10 = 100% |
| 重症 | 4 ÷ 10 = 40% | 45 ÷ 90 = 50% |
| 等权（假设值） | (90% + 40%) ÷ 2 = 65% | (100% + 50%) ÷ 2 = 75% |

如果总体算出了 65% 和 75%，请检查是否直接平均了两个分层比例。原表中 X 的轻症占 90%，Y 的轻症占 10%。只有在假设两院轻症、重症各占一半时，才用等权平均。

## 3. 核对输出

1. 打开 `rates.csv`，逐格核对四行、两列共八个百分比。
2. 打开 `rates.png`，核对图例、柱顶数值与表格是否一致。轻症组医院 Y 的柱顶应到达 100% 刻度，最后一组应注明“假设值”。
3. 在这份虚构样本中，X 的总体康复率较高，Y 在两个分层中的康复率都较高。病例构成不同，不能据此判断治疗效果。

## 可选：从源码重新生成

在文档仓库根目录运行 `python3 scripts/academy/csv-exercise.py`（macOS、Python 3、Pillow、Hiragino Sans GB 字体）。脚本读取 `static/academy-media/hospitals.csv`，在 `static/academy-media/practice/csv/` 重新生成 `rates.csv` 和 `rates.png`，不修改原表。
