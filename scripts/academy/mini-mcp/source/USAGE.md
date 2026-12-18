# 离线运行原函数

解压 `mae-source.zip`，在含 `mae.py` 的目录中运行（Python 3.11，只有标准库；Windows 可将 `python3` 换为 `py -3.11`）：

```sh
python3 mae.py
```

程序读取同目录的 `example.json`，将以下两个数组传给 `mae(actual, predicted)`：

```json
{"actual": [10, 20, 30], "predicted": [12, 19, 33]}
```

应输出 `2.0`，单位与输入相同。两个数组都要非空、等长，元素为有限数值。

再把 `predicted` 改为 `[10, 20, 30]`，重跑应得到 `0.0`。删去最后一个预测再运行，应看到 `ValueError`，不会只计算前两对。可重新解压恢复样例。
