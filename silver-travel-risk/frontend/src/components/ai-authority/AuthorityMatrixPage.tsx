"use client";

import { useState } from "react";
import AuthorityCTAGroup from "./AuthorityCTAGroup";
import AuthorityFunnel from "./AuthorityFunnel";
import AuthorityMatrixHero from "./AuthorityMatrixHero";
import AuthorityMatrixShell from "./AuthorityMatrixShell";
import AuthorityScoreCard from "./AuthorityScoreCard";
import ContentFactoryEditor from "./ContentFactoryEditor";
import ContentTypeCard from "./ContentTypeCard";
import DistributionChannelCard from "./DistributionChannelCard";
import DistributionRhythmTable from "./DistributionRhythmTable";
import DontDoPanel from "./DontDoPanel";
import PromptCategoryCard from "./PromptCategoryCard";
import PromptTemplateCard from "./PromptTemplateCard";
import ThoughtCard from "./ThoughtCard";
import ThoughtFilterBar from "./ThoughtFilterBar";
import {
  authorityDisclaimer,
  authorityPages,
  authorityScores,
  authorityTopics,
  contentTypes,
  distributionChannels,
  dontDoItems,
  funnelSteps,
  getText,
  maturityOptions,
  outputModes,
  promptCategories,
  promptTemplates,
  rhythmItems,
  thoughtCategories,
  thoughtItems,
  type AuthorityLang,
  type AuthorityPageId,
  type LocalizedText,
} from "./authorityData";
import MockBadge from "./MockBadge";

interface AuthorityMatrixPageProps {
  pageId: AuthorityPageId;
}

export default function AuthorityMatrixPage({ pageId }: AuthorityMatrixPageProps) {
  const [lang, setLang] = useState<AuthorityLang>("zh");
  const page = authorityPages.find((item) => item.id === pageId) ?? authorityPages[0];

  return (
    <AuthorityMatrixShell
      currentPage={page}
      pages={authorityPages}
      lang={lang}
      onLangChange={setLang}
      disclaimer={authorityDisclaimer}
    >
      <AuthorityMatrixHero page={page} lang={lang} outputModes={outputModes} />
      <AuthoritySystemMap lang={lang} />
      {renderPageBody(pageId, lang)}
    </AuthorityMatrixShell>
  );
}

function renderPageBody(pageId: AuthorityPageId, lang: AuthorityLang) {
  if (pageId === "ai-authority-engine") {
    return <AuthorityEngineBody lang={lang} />;
  }

  if (pageId === "content-factory") {
    return <ContentFactoryBody lang={lang} />;
  }

  if (pageId === "thought-leadership-library") {
    return <ThoughtLeadershipBody lang={lang} />;
  }

  if (pageId === "distribution-playbook") {
    return <DistributionPlaybookBody lang={lang} />;
  }

  return <PromptCommandCenterBody lang={lang} />;
}

function AuthoritySystemMap({ lang }: { lang: AuthorityLang }) {
  const items: LocalizedText[] = [
    { zh: "内容生产", en: "Content Production" },
    { zh: "分发", en: "Distribution" },
    { zh: "提示词结构", en: "Prompt Structure" },
    { zh: "观点库", en: "Thought Library" },
    { zh: "权威评分", en: "Authority Scoring" },
    { zh: "传播节奏", en: "Distribution Rhythm" },
  ];

  return (
    <section data-testid="authority-system-map" className="grid gap-3 md:grid-cols-3 xl:grid-cols-6">
      {items.map((item) => (
        <article key={item.en} className="rounded-lg border border-[#d6bd7f]/20 bg-[#101720]/85 p-4 shadow-xl shadow-black/10">
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#d6bd7f]">Matrix Layer</p>
          <h3 className="mt-3 text-sm font-semibold text-white">{getText(item, lang)}</h3>
        </article>
      ))}
    </section>
  );
}

function AuthorityEngineBody({ lang }: { lang: AuthorityLang }) {
  const [actionStatus, setActionStatus] = useState("");

  return (
    <>
      <SectionHeader
        eyebrow="Today"
        title={lang === "en" ? "Today's Authority Themes" : "今日传播主题"}
        description={
          lang === "en"
            ? "Four mock themes for industry point-of-view production and client education."
            : "用于行业观点生产和客户教育的 4 个 mock 传播主题。"
        }
      />
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {authorityTopics.map((topic) => (
        <article key={topic.id} data-testid="authority-topic-card" className="rounded-lg border border-[#d6bd7f]/25 bg-[#101720]/90 p-5 shadow-xl shadow-black/15">
            <MockBadge lang={lang} label={getText(topic.status, lang)} />
            <h3 className="mt-4 text-xl font-semibold text-white">{getText(topic.title, lang)}</h3>
            <p className="mt-4 text-sm leading-7 text-slate-300">{getText(topic.angle, lang)}</p>
            <p className="mt-4 border-t border-[#d6bd7f]/15 pt-3 text-xs uppercase tracking-[0.14em] text-slate-500">
              {lang === "en" ? "Audience" : "适用对象"}
            </p>
            <p className="mt-2 text-sm leading-7 text-[#f8e8bd]">{getText(topic.audience, lang)}</p>
          </article>
        ))}
      </section>
      <AuthorityFunnel steps={funnelSteps} lang={lang} />
      <SectionHeader
        eyebrow="Score"
        title={lang === "en" ? "Authority Score" : "权威度评分"}
        description={lang === "en" ? "Static mock scores. Not validated market evidence." : "静态 mock 评分，不是已验证市场证据。"}
      />
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        {authorityScores.map((score) => (
          <AuthorityScoreCard key={score.id} score={score} lang={lang} />
        ))}
      </section>
      <AuthorityCTAGroup lang={lang} status={actionStatus} onAction={setActionStatus} />
    </>
  );
}

function ContentFactoryBody({ lang }: { lang: AuthorityLang }) {
  const [status, setStatus] = useState("");

  return (
    <>
      <SectionHeader
        eyebrow="Assets"
        title={lang === "en" ? "Content Type Matrix" : "内容类型卡片"}
        description={lang === "en" ? "Eight mock content formats mapped to audience, goal, length and review status." : "8 类 mock 内容资产，映射适用对象、输出目标、推荐长度和状态。"}
      />
      {status ? (
        <p data-testid="content-action-status" className="text-sm font-semibold text-[#f1d99a]">
          {status}
        </p>
      ) : null}
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {contentTypes.map((item) => (
          <ContentTypeCard key={item.id} item={item} lang={lang} onGenerate={setStatus} />
        ))}
      </section>
      <ContentFactoryEditor key={lang} lang={lang} />
    </>
  );
}

function ThoughtLeadershipBody({ lang }: { lang: AuthorityLang }) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [maturity, setMaturity] = useState("all");
  const normalizedSearch = search.trim().toLowerCase();
  const filteredThoughts = thoughtItems.filter((item) => {
    const matchesCategory = category === "all" || item.category === category;
    const matchesMaturity = maturity === "all" || item.maturity === maturity;
    const haystack = [
      item.title.zh,
      item.title.en,
      item.thesis.zh,
      item.thesis.en,
      item.clients.zh,
      item.clients.en,
      item.outputs.zh,
      item.outputs.en,
      item.category,
      item.maturity,
      ...item.authorityTags,
    ]
      .join(" ")
      .toLowerCase();
    return matchesCategory && matchesMaturity && (normalizedSearch.length === 0 || haystack.includes(normalizedSearch));
  });

  return (
    <>
      <SectionHeader
        eyebrow="Library"
        title={lang === "en" ? "Searchable Thought Assets" : "可筛选观点资产"}
        description={lang === "en" ? "Static local filtering only. No backend search or ranking." : "仅使用前端本地数组筛选，不接后端搜索或排序。"}
      />
      <ThoughtFilterBar
        lang={lang}
        search={search}
        category={category}
        maturity={maturity}
        categories={thoughtCategories}
        maturities={maturityOptions}
        onSearchChange={setSearch}
        onCategoryChange={setCategory}
        onMaturityChange={setMaturity}
      />
      {filteredThoughts.length > 0 ? (
        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredThoughts.map((item) => (
            <ThoughtCard key={item.id} item={item} lang={lang} />
          ))}
        </section>
      ) : (
        <section data-testid="thought-empty-state" className="rounded-lg border border-dashed border-[#d6bd7f]/35 bg-[#101720]/90 p-8 text-center">
          <MockBadge lang={lang} label={lang === "en" ? "Empty State / Mock" : "空状态 / mock"} />
          <h3 className="mt-4 text-2xl font-semibold text-white">{lang === "en" ? "No matching thought assets" : "没有匹配的观点资产"}</h3>
          <p className="mt-3 text-sm leading-7 text-slate-300">
            {lang === "en" ? "Adjust search, category or maturity filters." : "请调整搜索词、分类或成熟度筛选。"}
          </p>
        </section>
      )}
    </>
  );
}

function DistributionPlaybookBody({ lang }: { lang: AuthorityLang }) {
  return (
    <>
      <SectionHeader
        eyebrow="Channels"
        title={lang === "en" ? "Distribution Channel Matrix" : "渠道矩阵"}
        description={lang === "en" ? "Mock channel guidance for communication planning. Not legal, regulatory or investment advice." : "用于传播规划的 mock 渠道建议，不构成法律、监管或投资意见。"}
      />
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {distributionChannels.map((item) => (
          <DistributionChannelCard key={item.id} item={item} lang={lang} />
        ))}
      </section>
      <DistributionRhythmTable items={rhythmItems} lang={lang} />
      <DontDoPanel items={dontDoItems} lang={lang} />
    </>
  );
}

function PromptCommandCenterBody({ lang }: { lang: AuthorityLang }) {
  return (
    <>
      <SectionHeader
        eyebrow="Prompts"
        title={lang === "en" ? "Prompt Categories" : "Prompt 分类"}
        description={lang === "en" ? "Reusable prompt categories for content, sales, government, insurance and investor communication." : "沉淀内容、销售、政府、保险和投资人沟通的可复用 Prompt 分类。"}
      />
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {promptCategories.map((category) => (
          <PromptCategoryCard key={category.en} category={category} lang={lang} />
        ))}
      </section>
      <SectionHeader
        eyebrow="Templates"
        title={lang === "en" ? "Prompt Templates" : "Prompt 模板"}
        description={lang === "en" ? "Examples are mock / placeholder prompts and should be reviewed before use." : "示例 Prompt 均为 mock / placeholder，正式使用前需要复核。"}
      />
      <section className="grid gap-4 xl:grid-cols-2">
        {promptTemplates.map((item) => (
          <PromptTemplateCard key={item.id} item={item} lang={lang} />
        ))}
      </section>
    </>
  );
}

function SectionHeader({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) {
  return (
    <div className="max-w-5xl rounded-lg border border-white/10 bg-white/[0.035] p-5">
      <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#d6bd7f]">{eyebrow}</p>
      <h2 className="mt-2 text-3xl font-semibold text-white">{title}</h2>
      <p className="mt-3 text-sm leading-7 text-slate-300">{description}</p>
    </div>
  );
}
