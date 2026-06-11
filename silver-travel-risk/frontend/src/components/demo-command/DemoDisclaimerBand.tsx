import type { DemoLanguage } from "@/lib/demo-command/demoCommandTypes";

type DemoDisclaimerBandProps = {
  language: DemoLanguage;
};

const disclaimer = {
  cn: "当前页面仅为客户演示总控台。所有导出、评分、传播内容和客户专属文件生成能力在未接入真实数据与合规复核前，均为 demo / mock / placeholder。页面不构成法律意见、保险核保结论、投资建议、监管标准或政府标准。演示过程中不得输入真实客户敏感信息。",
  en: "This page is a client demo command center. Unless connected to validated data and compliance review, all export, scoring, authority content, and client-specific document generation capabilities are demo / mock / placeholder only. This page does not constitute legal advice, insurance underwriting conclusion, investment advice, regulatory standard, or official government standard. Do not enter real client-sensitive information during demos.",
} as const;

export function DemoDisclaimerBand({ language }: DemoDisclaimerBandProps) {
  return (
    <section
      data-testid="demo-disclaimer"
      className="rounded-xl border border-amber-200/25 bg-amber-200/10 p-6 shadow-2xl shadow-black/20 lg:p-8"
    >
      <div className="grid gap-5 lg:grid-cols-[260px_1fr]">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-amber-100">
            Compliance
          </p>
          <h2 className="mt-3 text-2xl font-semibold text-white">
            {language === "cn" ? "演示边界声明" : "Demo Boundary Disclaimer"}
          </h2>
        </div>
        <p className="text-sm leading-7 text-amber-50">{disclaimer[language]}</p>
      </div>
    </section>
  );
}
