import React, { type ReactNode } from "react";
import Heading from "@theme/Heading";
import Link from "@docusaurus/Link";
import Translate, { translate } from "@docusaurus/Translate";
import useBaseUrl from "@docusaurus/useBaseUrl";
import styles from "./styles.module.css";

export default function HomepageShowcase(): ReactNode {
  const teamScreenshot = useBaseUrl("/img/team-mode.png");
  const vaultScreenshot = useBaseUrl("/img/v060/vault.png");

  return (
    <div className={styles.section}>
      <div className="container">
        <section className={styles.grid}>
          <div>
            <div className={styles.eyebrow}>
              <Translate id="homepage.showcase.eyebrow">团队模式</Translate>
            </div>
            <Heading as="h2" className={styles.title}>
              <Translate id="homepage.showcase.title">
                分工执行，独立复核
              </Translate>
            </Heading>
            <p className={styles.lead}>
              <Translate id="homepage.showcase.lead">
                指导者拆解任务，执行者汇报进展，评审员检查证据、指出盲点。三个 AI 角色在同一段对话里协作，你不用在多个窗口之间转述背景。
              </Translate>
            </p>
            <ul className={styles.bullets}>
              <li>
                <Translate id="homepage.showcase.review">
                  分角色查看执行结果和评审意见，再决定下一步。
                </Translate>
              </li>
              <li>
                <Translate id="homepage.showcase.mention">
                  用 @ 直接向某个角色追问，或请评审员专门复核。
                </Translate>
              </li>
              <li>
                <Translate id="homepage.showcase.models">
                  一个模型就能组队，也可以按任务为各角色分配不同模型。
                </Translate>
              </li>
            </ul>
            <div className={styles.actions}>
              <Link className="button button--primary" to="/docs/usage/ui/run-mode-and-profile">
                <Translate id="homepage.showcase.cta.ui">了解团队模式 →</Translate>
              </Link>
              <Link
                className="button button--secondary"
                href="https://github.com/MIRA-Intelligence/mira-ui/releases"
              >
                <Translate id="homepage.showcase.cta.download">下载安装包</Translate>
              </Link>
            </div>
          </div>
          <div className={styles.shotWrap}>
            <img
              src={teamScreenshot}
              alt={translate({
                id: "homepage.showcase.screenshot.alt",
                message: "团队模式的成员栏与 @ 点名菜单，可选择指导者、评审员或执行者",
              })}
              width={1380}
              height={710}
              className={styles.shot}
              loading="lazy"
            />
          </div>
        </section>
        <section className={`${styles.grid} ${styles.vault}`}>
          <div>
            <div className={styles.eyebrow}>
              <Translate id="homepage.vault.eyebrow">Vault 保险库 · 个人隐私</Translate>
            </div>
            <Heading as="h2" className={styles.title}>
              <Translate id="homepage.vault.title">为私密文件划定访问范围</Translate>
            </Heading>
            <p className={styles.lead}>
              <Translate id="homepage.vault.lead">
                你选定的文件夹受保险库保护，普通文件工具无法直接读取。通过保险库读取资料时，MIRA 会自动将会话设为私密，并记录每次访问。
              </Translate>
            </p>
            <p className={styles.lead}>
              <Translate id="homepage.vault.control">
                收到外发请求时，先看清发给谁、发什么，再决定是否允许。事后可在「发送记录」中核对数据去向。
              </Translate>
            </p>
            <p className={styles.note}>
              <Translate id="homepage.vault.boundary">
                私密不等于离线。远程模型仍会收到对话内容和读入的文件片段。
              </Translate>
            </p>
            <Link className="button button--primary" to="/docs/usage/ui/privacy">
              <Translate id="homepage.vault.cta">了解保险库与隐私设置 →</Translate>
            </Link>
          </div>
          <div className={styles.shotWrap}>
            <img
              src={vaultScreenshot}
              alt={translate({
                id: "homepage.vault.screenshot.alt",
                message: "保险库设置，列出受保护的文件夹并提供添加路径的入口",
              })}
              width={1480}
              height={356}
              className={styles.shot}
              loading="lazy"
            />
          </div>
        </section>
      </div>
    </div>
  );
}
