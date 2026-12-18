import media from "../../data/academy.json";
import { researchLessons } from "./research";

export type Translate = (zh: string, en: string) => string;

export function getLessons(t: Translate) {
  const lessons = [
    {
      id: "start",
      title: t("安装与第一次对话", "Install MIRA and start your first chat"),
      guide: "/docs/usage/start",
      goal: t(
        "用 Mira 账号登录，发一条消息，确认桌面端、引擎和 Mira AI 已连通。",
        "Sign in with your Mira account and send one message to check that the desktop app, engine and Mira AI work together.",
      ),
      steps: [
        t(
          "点「下载 MIRA 0.6.0」，在 Assets 里选带引擎的 MIRA-bundle。苹果芯片 Mac 选 mac-arm64.dmg，Windows x64 选 win-x64-setup.zip。",
          "Select Get MIRA 0.6.0 and look under Assets for MIRA-bundle, which includes the engine: mac-arm64.dmg for Apple silicon Macs or win-x64-setup.zip for Windows x64.",
        ),
        t(
          "Mac 打开磁盘映像，把 MIRA 拖入「应用程序」；Windows 全部解压后运行安装程序。打开 MIRA，等本机引擎启动。",
          "On Mac, open the disk image and drag MIRA into Applications. On Windows, extract the ZIP and run the installer. Open MIRA and wait for the local engine to start.",
        ),
        t(
          "在欢迎窗口或「设置 → 账号」登录 Mira 账号。核对浏览器和应用中的登录码，一致再确认。回到应用，选择「切换到 Mira AI」。",
          "Sign in to Mira from the welcome screen or Settings → Account. Confirm only if the browser and app show the same code. Return to the app and choose Switch to Mira AI.",
        ),
      ],
      prompts: [
        {
          label: t("对话 → 新建对话", "Chat → New chat"),
          text: t("请只回答：连接正常", "Reply only with: Connection OK"),
        },
      ],
      check: t(
        "预期回复是「连接正常」。如果只看到了账号头像却没有回复，先检查主模型是否已切到 Mira AI，再确认账号有可用积分。",
        "Look for “Connection OK”. If you see your avatar but get no reply, check that Mira AI is the primary model and that your account has credits.",
      ),
    },
    {
      id: "models",
      title: t("用自己的 API Key 配置模型", "Set up a model with your own API key"),
      guide: "/docs/usage/agent-config/providers-and-runtime",
      goal: t(
        "以 DeepSeek 为例，选定主模型，再用一次新对话验证它能生成回答。",
        "Set a DeepSeek model as your primary model, then check that it can answer in a new chat.",
      ),
      steps: [
        t(
          "打开「设置 → 连接 → 管理供应商」，选中并启用 DeepSeek。只在 API Key 栏填入密钥，不要把密钥发到对话中。",
          "Open Settings → Connection → Manage providers. Enable DeepSeek and enter your key in the API Key field only. Never paste it into a chat.",
        ),
        t(
          "点「测试连接」，成功后先「保存」。测试不会保存输入。例外：新建的自定义供应商要先保存，才能测试或拉取模型。",
          "Select Test connection, then Save. Testing does not save your changes. Exception: save a new custom provider before testing it or fetching models.",
        ),
        t(
          "点「从供应商拉取」，在「可用模型」添加一个有权限的模型。点「设为主模型」，核对供应商和模型 ID，再次「保存」。",
          "Fetch models from the provider. Add one you can access from Available models. Set it as primary, verify the provider and model ID, then save again.",
        ),
      ],
      prompts: [
        {
          label: t("新建对话后试问", "Try this in a new chat"),
          text: t("17 + 25 等于多少？只回答数字。", "What is 17 + 25? Reply with just the number."),
        },
      ],
      check: t(
        "重新打开「活动模型」，确认主模型仍是你选的 DeepSeek 模型。新对话应答出 42。「测试连接」成功只说明模型列表接口可用，不能替代这次试问。",
        "Reopen Active models and confirm your DeepSeek selection was saved. The new chat should return 42. A successful connection test checks the model list, not whether the model can generate a reply.",
      ),
    },
    {
      id: "team",
      title: t("让团队复核一组数据", "Have the team review a dataset"),
      guide: "/docs/usage/ui/quick-chat",
      goal: t(
        "让三个 AI 角色分别计算、质疑和解释：为什么两家医院的分组排名与总体排名相反？",
        "Ask three AI roles to calculate, challenge and explain why two hospitals swap places when the groups are combined.",
      ),
      steps: [
        t(
          "在「对话 → 新建对话」上方选「团队」。确认看到指导者、评审员和执行者，不需要邀请其他用户。",
          "Open Chat → New chat and choose Team. Look for Supervisor, Critic and Student. These are AI roles, so you do not need to invite anyone.",
        ),
        t(
          "在同一条对话里依次发送三条消息，每次只点名一个角色，保留英文角色名后的空格。第一条已包含全部虚构演示数据，无需上传文件。",
          "Send the three messages in order in the same chat. Keep the space after each role name and mention only one role at a time. The first prompt includes all the fictional data. No upload is needed.",
        ),
        t(
          "等「追问 / 补充指令 / 排队新任务」消失再发下一条。核对角色名和计算结果，回答措辞可能不同。",
          "Wait for the follow-up, additional instruction and queue options to disappear before sending the next message. Check the roles and numbers; the wording may vary.",
        ),
      ],
      prompts: [
        {
          label: t("1 · 执行者算数", "1 · Student: calculate"),
          text: t(
            `@Student 请核对这组虚构的医院数据，分数表示康复人数/收治人数。
医院 X：轻症 81/90，重症 4/10。
医院 Y：轻症 10/10，重症 45/90。
请用表格列出两家医院的轻症、重症和总体康复率。总体请先分别合计人数再相除，写出算式。只用给出的数据。`,
            `@Student Check these fictional hospital data. Each fraction is recoveries/admissions.
Hospital X: mild 81/90, severe 4/10.
Hospital Y: mild 10/10, severe 45/90.
Make a table of mild, severe and overall recovery rates for each hospital. For the totals, sum the counts before dividing and show the calculations. Use only the data given.`,
          ),
        },
        {
          label: t("2 · 评审员检查结论", "2 · Critic: check the claim"),
          text: t(
            "@Critic 有人看完上表说：“医院 X 总体康复率更高，所以不论轻症还是重症，去 X 都更好。”请逐组核对这句话，指出遗漏的因素和不能得出的结论。",
            "@Critic Someone says, “Hospital X has a higher overall recovery rate, so X is better for both mild and severe cases.” Check the claim group by group. What does it overlook and what can’t we conclude?",
          ),
        },
        {
          label: t("3 · 指导者解释", "3 · Supervisor: explain"),
          text: t(
            "@Supervisor 请结合上面的计算和评审，用三句话解释为什么总体排名和分组排名相反。点明这个统计现象的名称，并说明还需要什么证据才能比较两家医院的治疗效果。",
            "@Supervisor Use the calculations and review above to explain in three sentences why the overall and subgroup rankings are reversed. Name the statistical phenomenon and say what other evidence we need to compare treatment effectiveness.",
          ),
        },
      ],
      check: t(
        "轻症和重症都是 Y 高，总体却是 X 高。X 的轻症占 90%，Y 只有 10%，所以两组在总体中的权重不同。这就是辛普森悖论。仅凭这张表无法判断哪家医院的治疗更有效。",
        "Y leads in both groups, but X leads overall. Mild cases make up 90% of X’s admissions and only 10% of Y’s, so the groups carry different weights. This is Simpson’s paradox. The table alone cannot establish which hospital’s treatment is more effective.",
      ),
    },
  ];

  return [...lessons, ...researchLessons(t)].map((lesson) => {
    const video = media.find(({ id }) => id === lesson.id);
    if (!video) throw new Error(`Missing Academy video metadata: ${lesson.id}`);
    const materials = "materials" in lesson ? lesson.materials : [];
    return { ...lesson, ...video, materials };
  });
}

export type Lesson = ReturnType<typeof getLessons>[number];
