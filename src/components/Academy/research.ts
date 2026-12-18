import type { Translate } from "./lessons";

export function researchLessons(t: Translate) {
  return [
    {
      id: "literature",
      title: t("找到原文，核对结论", "Find and verify a source"),
      guide: "/docs/usage/agent-config/skills-and-tools",
      goal: t(
        "用一篇真实统计学论文，练习从检索结果回到原始记录，分清书目、摘要和正文各能证明什么。",
        "Check a real statistics paper against the original records. Separate what the citation, abstract and full text can establish.",
      ),
      materials: [
        { name: t("文献核对清单与答案", "Source checklist and answers"), file: "practice/literature/source-check.md" },
      ],
      steps: [
        t("新建快速对话，选「科研」。点 Skill，搜索并选中 literature-search。", "Start a Quick Chat, select Research, then choose literature-search under Skill."),
        t("分两次发送提示词。打开出版社和 Crossref 的链接，逐项对比。若当前无法联网，可用下载的核对清单练习。", "Send the prompts separately. Compare the publisher and Crossref records, or use the checklist offline."),
        t("把你亲自看到的材料和推论分栏记录。第 03 课的医院数据是虚构示例，不是论文原始数据。", "Record evidence and interpretation separately. The hospitals in lesson 03 are fictional, not data from this paper."),
      ],
      prompts: [
        { label: t("1 · 查出处", "1 · Find the source"), text: t(
          "查找 E. H. Simpson 1951 年在 JRSS Series B 发表的列联表交互作用论文。对照出版社与 Crossref，列出题名、卷期、页码、DOI 和两处链接，区分纸刊与在线年份。",
          "Find E. H. Simpson’s 1951 JRSS Series B paper on interaction in contingency tables. Compare the title, volume, issue, pages, DOI and print versus online dates. Link both publisher and Crossref.",
        ) },
        { label: t("2 · 查证据", "2 · Check the evidence"), text: t(
          "论文是否支持“二阶交互作用为零就足以分别检验三个边际表”？标明依据是书目、摘要还是正文，看不到全文就标记“正文未核”，不要猜页码。",
          "Does zero second-order interaction justify testing the three marginal tables separately? Say which evidence you saw. Mark the full text as unverified if unavailable; do not guess page numbers.",
        ) },
      ],
      check: t(
        "Simpson（1951），13 卷 2 期，238–241 页。2018 年是在线发布年份。出版社摘要指出，仅凭上述条件还不够。仅见书目时，不能据此判断该命题。",
        "Simpson (1951), 13(2), 238–241. The online date is 2018. The publisher’s summary indicates the condition alone is insufficient. Metadata alone cannot support that conclusion.",
      ),
    },
    {
      id: "csv",
      title: t("从 CSV 到分组柱状图", "Plot a grouped chart from CSV"),
      guide: "/docs/usage/ui/quick-chat",
      goal: t("用第 03 课的四组虚构数据独立复算，再把分组和总体结果画在同一张图里。", "Recompute the four fictional groups from lesson 03 and plot the overall and subgroup rates together."),
      materials: [
        { name: t("原始数据 CSV", "Input CSV"), file: "hospitals.csv" },
        { name: t("参考表 CSV", "Reference CSV"), file: "practice/csv/rates.csv" },
        { name: t("参考图 PNG", "Reference chart"), file: "practice/csv/rates.png" },
        { name: t("手算步骤", "Calculation notes (Chinese)"), file: "practice/csv/README.md" },
      ],
      steps: [
        t("下载原始表，放入引擎可读取的练习目录。将提示词里的路径改成实际路径。", "Download the input and put it in a folder readable by your engine. Substitute its actual path below."),
        t("先确认每家医院各有轻症、重症一行，分母为正，康复人数不超过总人数。", "Confirm each hospital has a mild and a severe row, with valid numerators and positive denominators."),
        t("复核算式后再画图。只批准在练习目录写入结果，打开 CSV 和 PNG 与参考文件逐项对照。", "Check the formulas before plotting. Allow output only in the practice folder and compare both files against the references."),
      ],
      prompts: [
        { label: t("1 · 只读检查", "1 · Inspect"), text: t("请只读检查 /data/demo/hospitals.csv，列出四列的含义、每组人数和异常行。先不要画图或改文件。", "Inspect /data/demo/hospitals.csv read-only. Explain each column, count groups and flag bad rows. Do not plot or edit yet.") },
        { label: t("2 · 复算并作图", "2 · Calculate and plot"), text: t(
          "按医院合计 recovered 和 total 后计算总体康复率，分别算轻症和重症，再另算两组各占一半的假设值。列出算式。把结果写到练习目录的 rates.csv，并画并排柱状图 rates.png，纵轴从零开始，标明百分比和等权假设。不要改原文件。",
          "For each hospital, pool recovered and total before dividing. Also show mild and severe rates and an equal-weight scenario. Show formulas. Save rates.csv and a labeled grouped chart rates.png in the practice folder, starting at zero. Do not modify the source.",
        ) },
      ],
      check: t("总体 X 85%、Y 55%；等权假设下 X 65%、Y 75%。后者是假设两组样本量相同，不能写成原始总体。", "Overall: X 85%, Y 55%. Equal weights: X 65%, Y 75%. The second comparison is hypothetical, not the observed overall result."),
    },
    {
      id: "vault",
      title: t("私密资料怎么用", "Practice with Vault"),
      guide: "/docs/usage/ui/privacy",
      goal: t("用一份虚构笔记练习核对模型条款、保护目录和检查外发请求。", "Use a fictional note to check model terms, protect a folder and review outbound requests."),
      materials: [{ name: t("虚构笔记 TXT", "Fictional note (Chinese)"), file: "practice/vault/academy-note.txt" }],
      steps: [
        t("先点底部模型旁的盾牌。私密不等于离线，远程模型仍会收到对话和读入的文件片段。", "Check the model shield first. Private is not offline: a remote model still receives the conversation and any excerpts."),
        t("在设置 → 保险库中确认目录，只放入练习笔记。新开快速对话，点击气泡并确认设为私密。设置后不能切回普通。", "Use Settings → Vault to check the folder. Add only the practice note. Make a new Quick Chat private with the speech bubble. This is irreversible."),
        t("只在看到盾牌后发送。拒绝不必要的外发，点「发送记录」核对请求。无需刻意触发外发弹窗。", "Send only after seeing the shield. Decline unnecessary outbound requests and check the send log. A prompt is not required to finish."),
      ],
      prompts: [{ label: t("只读练习", "Read-only practice"), text: t("请用保险库工具读取 academy-note.txt，提炼三个主题，不引用原句，不检索网络，也不要写入其他目录。", "Use the Vault tool to read academy-note.txt. Summarize three themes without quoting, searching the web or writing elsewhere.") }],
      check: t("三个主题是组会准备、数据检查和后续验证。核对记录，区分模型请求、工具外发和文件访问。", "Look for meeting preparation, data checks and follow-up validation. Distinguish model requests, tool transfers and file access in the log."),
    },
    {
      id: "project",
      title: t("从对话到实验报告", "From chat to a report"),
      guide: "/docs/usage/ui/experiment-inputs",
      goal: t("用三行练习数据比较两套预测。视频演示项目控件，下面的练习可独立手算，不依赖视频中的项目。", "Compare two predictions on three rows. The video shows the controls; the exercise is independent of the demo project."),
      materials: [{ name: t("对照实验 CSV", "Comparison CSV"), file: "practice/project/compare.csv" }],
      steps: [
        t("只用新建的练习对话。转为研究项目会移走原对话，完整内容保存在项目中。选择实验并检查输入与路径。", "Use a fresh practice chat. Conversion moves the original chat into the project as an attachment. Choose Experiment and check the input path."),
        t("启动前选手动。若要设置次数上限，请从项目总览启动实验。只批准对照方案，先核查基线，再决定是否继续。", "Choose Manual before starting. Set limits in the overview launch dialog. Approve only the agreed comparison and check the baseline before continuing."),
        t("在总览中比较候选，从所选结果继续到「结果交付 → 实验报告」。若只选到一组，请明确附上另一组记录。", "Compare candidates, then continue to Delivery → Experiment report. Include the other result explicitly if only one was selected."),
      ],
      prompts: [
        { label: t("1 · 先确定方案", "1 · Plan"), text: t("只规划，不执行。用练习文件 /data/demo/compare.csv 对照同一批样本的 baseline 和 alternative，分别计算相对于 actual 的平均绝对误差。列出输入、算式和两次实验的停止条件。", "Plan only. Use /data/demo/compare.csv to compare baseline and alternative on identical samples. Describe mean absolute error against actual, the inputs and when to stop each run.") },
        { label: t("2 · 核查报告", "2 · Report"), text: t("只根据两次已核实的结果生成一页实验报告，列出每行绝对误差、均值、样本量和证据位置。没有提供的实验不要补写，不推断泛化性能。", "Prepare a one-page report from the two verified runs. Show row errors, means, sample size and evidence paths. Do not invent missing runs or generalize.") },
      ],
      check: t("基线误差为 2、1、3，均值 2；替代方法为 1、1、0，均值约 0.667。打开报告检查两组是否用了同样三行。", "Baseline absolute errors: 2, 1, 3 (mean 2). Alternative: 1, 1, 0 (mean 0.667). Check the report uses the same three rows."),
    },
    {
      id: "paper2mcp",
      title: t("把研究代码做成工具", "Wrap research code as a tool"),
      guide: "/docs/usage/ui/mcp",
      goal: t("用 MIT 授权的微型教学仓库练习 Paper2MCP。安装环节使用手写参考包，并非模型生成或真实论文复现。", "Practice Paper2MCP with a small MIT-licensed example. Installation uses a hand-written reference, not model output or a paper reproduction."),
      materials: [
        { name: t("源码 ZIP · 解压练习", "Source ZIP · extract first"), file: "practice/mcp/mae-source.zip" },
        { name: t("参考服务 ZIP · 检查后安装", "Reference ZIP · inspect before installing"), file: "practice/mcp/mae-mcp.zip" },
      ],
      steps: [
        t("下载源码包，解压到自己的练习目录。读 STUDY.md 和 USAGE.md，先手算再检查原函数。", "Extract the source. Read STUDY.md and USAGE.md and check the calculation by hand before running the function."),
        t("封装练习：在快速对话选择 paper2mcp，把提示中的路径改成实际目录。会使用模型和本地工具，仅执行可信代码。", "To practice wrapping, select paper2mcp in Quick Chat and substitute the source directory. This uses a model and tools. Only run trusted code."),
        t("也可直接核对手写参考包。检查代码后从 MCP 服务读取 mae-mcp.zip，确认入口 server.py 和 Python 3.11。安装后测试连接，打开 mae 的 JSON 模式。", "Alternatively inspect the reference code, then load mae-mcp.zip in MCP Servers. Verify server.py and Python 3.11. Install, test the connection and open JSON mode for mae."),
      ],
      prompts: [
        { label: t("封装提示词", "Wrapping prompt"), text: t("请把 /data/demo/mae-source 封装为 MCP。保留 mae.py 并直接调用原函数，使用 example.json 比较原函数与工具的结果。同时测试相同输入和长度不同的输入，提供 USAGE.md 和验证记录。", "Wrap /data/demo/mae-source as MCP. Call the original function in mae.py unchanged. Compare the original and the tool using example.json. Test identical values and mismatched lengths. Include USAGE.md and evidence.") },
        { label: t("粘贴到工具的 JSON 模式", "Paste in the tool’s JSON mode"), text: '{"actual":[10,20,30],"predicted":[12,19,33]}' },
      ],
      check: t("手算 (2 + 1 + 3) / 3 = 2。参考包中原函数和 stdio 工具都返回 2.0。解压参考包后也可以在其目录运行 python3 -B check.py 独立复核，无需调用模型。", "By hand: (2 + 1 + 3) / 3 = 2. The reference function and stdio tool both return 2.0. Extract the reference ZIP and run python3 -B check.py in its folder to verify without a model."),
    },
  ];
}
