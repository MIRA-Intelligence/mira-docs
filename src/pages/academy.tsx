import React, { useEffect, useRef, useState } from "react";
import Link from "@docusaurus/Link";
import { useLocation } from "@docusaurus/router";
import useBrokenLinks from "@docusaurus/useBrokenLinks";
import useDocusaurusContext from "@docusaurus/useDocusaurusContext";
import useIsBrowser from "@docusaurus/useIsBrowser";
import Layout from "@theme/Layout";
import { getLessons, type Lesson, type Translate } from "../components/Academy/lessons";
import styles from "./academy.module.css";

function clock(seconds: number) {
  const whole = Math.round(seconds);
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
}

const icons = {
  captions: "M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2ZM10 10H7v4h3m7-4h-3v4h3",
  download: "M12 3v12m-5-5 5 5 5-5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4",
  guide: "M12 6c-3-2-6-2-10-1v14c4-1 7-1 10 1 3-2 6-2 10-1V5c-4-1-7-1-10 1Zm0 0v14",
  copy: "M9 9h12v12H9zM5 15H3V3h12v2",
  check: "M4 12l5 5L20 6",
};

function Icon({ name }: { name: keyof typeof icons }) {
  return (
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24"
      fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d={icons[name]} />
    </svg>
  );
}

function Prompt({ label, text, t }: { label: string; text: string; t: Translate }) {
  const body = useRef<HTMLParagraphElement>(null);
  const [state, setState] = useState<"idle" | "copied" | "manual">("idle");

  useEffect(() => {
    if (state !== "copied") return;
    const timeout = window.setTimeout(() => setState("idle"), 2500);
    return () => window.clearTimeout(timeout);
  }, [state]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setState("copied");
    } catch {
      setState("manual");
      const selection = window.getSelection();
      if (body.current && selection) {
        const range = document.createRange();
        range.selectNodeContents(body.current);
        selection.removeAllRanges();
        selection.addRange(range);
      }
    }
  }

  const action = state === "copied" ? t("已复制", "Copied") : t("复制", "Copy");
  return (
    <div className={styles.prompt}>
      <div className={styles.promptHeader}>
        <strong>{label}</strong>
        <button type="button" onClick={copy} aria-label={`${action}: ${label}`}>
          <Icon name={state === "copied" ? "check" : "copy"} />
          {action}
        </button>
      </div>
      <p ref={body}>{text}</p>
      <div role="status" className={styles.status}>
        {state === "copied" && <span className="sr-only">{action}</span>}
        {state === "manual" && t(
          "自动复制失败，请按 ⌘C / Ctrl+C 或长按提示词手动复制。",
          "Copy failed. Press ⌘C / Ctrl+C or long-press the prompt to copy it manually.",
        )}
      </div>
    </div>
  );
}

function Practice({ lesson, t }: { lesson: Lesson; t: Translate }) {
  return (
    <section className={styles.practice} aria-label={t("本课练习", "Practice")}>
      <div>
        <h2>{t("跟着做", "Follow along")}</h2>
        <ol className={styles.steps}>
          {lesson.steps.map((step) => <li key={step}>{step}</li>)}
        </ol>
        {lesson.id === "team" && (
          <a className={styles.csv} href="/academy-media/hospitals.csv" download>
            <Icon name="download" />
            {t("下载演示数据（CSV）", "Download sample data (CSV)")}
          </a>
        )}
        {lesson.materials.length > 0 && (
          <div className={styles.materials}>
            {lesson.materials.map(({name, file}) => (
              <a className={styles.csv} href={`/academy-media/${file}`} download key={file}>
                <Icon name="download" />{name}
              </a>
            ))}
          </div>
        )}
      </div>
      <div>
        <h2>{t("练习提示词", "Practice prompts")}</h2>
        {lesson.prompts.map((prompt) => <Prompt key={prompt.label} {...prompt} t={t} />)}
      </div>
      <div className={styles.answer}>
        <h2><Icon name="check" />{t("核对结果", "Check your result")}</h2>
        {lesson.id === "team" && (
          <table className={styles.rates}>
            <caption>{t("虚构医院康复率 · 康复人数 / 收治人数", "Fictional recovery rates · recoveries / admissions")}</caption>
            <thead>
              <tr>
                <th scope="col">{t("医院", "Hospital")}</th>
                <th scope="col">{t("轻症", "Mild")}</th>
                <th scope="col">{t("重症", "Severe")}</th>
                <th scope="col">{t("总体", "Overall")}</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">X</th>
                <td>81/90 = 90%</td>
                <td>4/10 = 40%</td>
                <td>(81 + 4) / (90 + 10) = <strong>85%</strong></td>
              </tr>
              <tr>
                <th scope="row">Y</th>
                <td>10/10 = <strong>100%</strong></td>
                <td>45/90 = <strong>50%</strong></td>
                <td>(10 + 45) / (10 + 90) = 55%</td>
              </tr>
            </tbody>
          </table>
        )}
        <p>{lesson.check}</p>
        {lesson.id === "literature" && (
          <div className={styles.resources}>
            <a href="https://academic.oup.com/jrsssb/article/13/2/238/7026675">{t("出版社摘要", "Publisher summary")} ↗</a>
            <a href="https://api.crossref.org/works/10.1111/j.2517-6161.1951.tb00088.x">Crossref ↗</a>
          </div>
        )}
        {lesson.id === "csv" && (
          <img className={styles.chart} src="/academy-media/practice/csv/rates.png" loading="lazy"
            alt={t("总体 X 高，轻症、重症和等权假设下均为 Y 高", "X leads overall. Y leads for both subgroups and under equal weights.")} />
        )}
      </div>
    </section>
  );
}

type ClassroomProps = {
  lessons: Lesson[];
  lesson: Lesson;
  en: boolean;
  t: Translate;
};

function Classroom({ lessons, lesson, en, t }: ClassroomProps) {
  const video = useRef<HTMLVideoElement>(null);
  const pendingSeek = useRef<number | null>(null);
  const [chapterIndex, setChapterIndex] = useState(0);
  const [failed, setFailed] = useState(false);
  const isBrowser = useIsBrowser();
  const asset = (ext: string) => `/academy-media/${lesson.id}.${ext}?v=${lesson.revision}`;
  const total = lessons.reduce((sum, item) => sum + item.duration, 0);

  useEffect(() => {
    pendingSeek.current = null;
    setChapterIndex(0);
    setFailed(false);
  }, [lesson.id]);

  function seek(seconds: number) {
    const player = video.current;
    if (!player) return;
    if (player.readyState === 0) {
      pendingSeek.current = seconds;
      player.load();
    } else {
      player.currentTime = seconds;
    }
    player.focus();
  }

  return (
    <div className={styles.classroom}>
      <div className={styles.screen}>
        {isBrowser && (
          <video
            key={lesson.id}
            ref={video}
            aria-label={lesson.title}
            controls
            playsInline
            preload="metadata"
            poster={asset("jpg")}
            src={asset("mp4")}
            onLoadedMetadata={({ currentTarget }) => {
              if (pendingSeek.current !== null) {
                currentTarget.currentTime = pendingSeek.current;
                pendingSeek.current = null;
              }
            }}
            onTimeUpdate={({ currentTarget }) => {
              const next = lesson.chapters.findIndex((chapter) => chapter.start > currentTarget.currentTime);
              setChapterIndex((next < 0 ? lesson.chapters.length : next) - 1);
            }}
            onError={() => setFailed(true)}
          >
            <track kind="captions" srcLang="zh" label="中文" src={asset("zh.vtt")} default={!en} />
            <track kind="subtitles" srcLang="en" label="English" src={asset("en.vtt")} default={en} />
          </video>
        )}
      </div>

      <div className={styles.summary}>
        {failed && (
          <p role="alert">{t("视频加载失败，请下载 MP4 或查看图文教程。", "Video unavailable. Download the MP4 or open the written guide.")}</p>
        )}
        <h2 aria-live="polite">{lesson.title}</h2>
        <p>{lesson.goal}</p>
        <div className={styles.resources}>
          {lesson.id === "start" && (
            <a href="https://github.com/MIRA-Intelligence/mira-ui/releases/tag/v0.6.0">
              <Icon name="download" />{t("下载 MIRA 0.6.0", "Get MIRA 0.6.0")}
            </a>
          )}
          <Link to={lesson.guide}><Icon name="guide" />{t("图文教程", "Written guide")}</Link>
          <a href={asset("mp4")} download><Icon name="download" />{t("下载 MP4", "Download MP4")}</a>
          <span>
            {t("字幕稿", "Captions")} (VTT)
            <a href={asset("zh.vtt")} download lang="zh" aria-label="下载中文字幕稿 (VTT)">中文</a>
            <a href={asset("en.vtt")} download lang="en" aria-label="English captions (VTT)">English</a>
          </span>
        </div>
      </div>

      <aside className={styles.syllabus}>
        <nav aria-labelledby="lessons-title">
          <div className={styles.row}>
            <h2 id="lessons-title">{t("课程目录", "Lessons")}</h2>
            <span>{t(`共 ${lessons.length} 课`, `${lessons.length} videos`)} · {clock(total)}</span>
          </div>
          <ol>
            {lessons.map((item, index) => (
              <li key={item.id}>
                <Link to={`/academy#${item.id}`} aria-current={item.id === lesson.id ? "step" : undefined}>
                  <span className={styles.number}>{String(index + 1).padStart(2, "0")}</span>
                  <span>{item.title}</span>
                  <time dateTime={`PT${item.duration}S`}>{clock(item.duration)}</time>
                </Link>
              </li>
            ))}
          </ol>
        </nav>
        <section className={styles.chapters} aria-labelledby="chapters-title">
          <h2 id="chapters-title">{t("本课章节", "In this video")}</h2>
          <ol>
            {lesson.chapters.map((chapter, index) => (
              <li key={chapter.start}>
                <button
                  type="button"
                  aria-current={index === chapterIndex ? "time" : undefined}
                  onClick={() => seek(chapter.start)}
                >
                  <time dateTime={`PT${chapter.start}S`}>{clock(chapter.start)}</time>
                  {en ? chapter.en : chapter.zh}
                </button>
              </li>
            ))}
          </ol>
        </section>
      </aside>
    </div>
  );
}

export default function Academy() {
  const { i18n } = useDocusaurusContext();
  const en = i18n.currentLocale === "en";
  const t: Translate = (zh, english) => en ? english : zh;
  const lessons = getLessons(t);
  const { hash } = useLocation();
  const isBrowser = useIsBrowser();
  const { collectAnchor } = useBrokenLinks();
  // Static HTML has no fragment. Wait for hydration before loading the requested video.
  const lesson = (isBrowser && lessons.find((item) => `#${item.id}` === hash)) || lessons[0];
  lessons.forEach(({ id }) => collectAnchor(id));

  return (
    <Layout
      title={t("MIRA Academy · 视频课", "MIRA Academy · Video lessons")}
      description={t(
        "从第一次对话到科研实践：跟着视频核对文献、分析数据、保护私密文件、完成报告并验证 MCP 工具。",
        "Learn MIRA from your first chat to checking sources, analyzing data, using Vault, writing reports and testing MCP tools.",
      )}
    >
      <main className={styles.academy}>
        {lessons.map(({ id }) => <span key={id} id={id} className={styles.anchor} />)}
        <div className={styles.wrap}>
          <header className={styles.header}>
            <h1>MIRA <span>Academy</span></h1>
            <span><Icon name="captions" />{t("LingLing 中文 AI 旁白 · 中英字幕 · 演示数据", "LingLing AI narration · ZH / EN captions · Demo data")}</span>
          </header>
          <Classroom lessons={lessons} lesson={lesson} en={en} t={t} />
          <Practice key={`practice-${lesson.id}`} lesson={lesson} t={t} />
        </div>
      </main>
    </Layout>
  );
}
