import type { DomesticRouteTestScenario } from "@/data/domestic-route-test-scenarios";

export type DomesticRouteAssessmentDefaults = {
  ageGroup: string;
  healthTags: string[];
};

const baseDemoHealthTags = ["高血压", "糖尿病", "心血管风险"];

const routeAgeGroup: Record<string, string> = {
  R01: "71-75",
  R02: "76-80",
  R03: "71-75",
  R04: "76-80",
  R05: "71-75",
  R06: "76-80",
  R07: "76-80",
  R08: "71-75",
};

export function getDomesticRouteAssessmentDefaults(
  route: DomesticRouteTestScenario
): DomesticRouteAssessmentDefaults {
  const tags = [...baseDemoHealthTags];

  if (route.id === "R05") tags.push("心肺功能风险");
  if (["R03", "R04", "R06", "R08"].includes(route.id)) tags.push("膝关节风险");
  if (["R01", "R04", "R07", "R08"].includes(route.id)) tags.push("中暑风险");
  if (["R02", "R07"].includes(route.id)) tags.push("疲劳与用药连续性风险");

  return {
    ageGroup: routeAgeGroup[route.id] || "71-75",
    healthTags: Array.from(new Set(tags)),
  };
}

export function domesticRouteToItineraryText(route: DomesticRouteTestScenario): string {
  const defaults = getDomesticRouteAssessmentDefaults(route);

  return [
    `路线名称：${route.name}`,
    "数据类型：国内热门路线演示样本",
    `出行人群：${route.audience}`,
    `出行人数：${route.travelers} 人`,
    `出行天数：${route.days} 天`,
    `主要交通：${route.transport.join(" / ")}`,
    "",
    "主要节点：",
    ...route.destinations.map((destination, index) => `第 ${index + 1} 站：${destination}`),
    "",
    "测试重点：",
    ...route.testFocus.map((focus) => `- ${focus}`),
    "",
    "五维预期风险：",
    `- 体力：${route.expectedRisk.physical}`,
    `- 医疗：${route.expectedRisk.medical}`,
    `- 尊严：${route.expectedRisk.dignity}`,
    `- 责任：${route.expectedRisk.liability}`,
    `- 体验：${route.expectedRisk.experience}`,
    "",
    "演示默认评估参数：",
    `- 年龄段：${defaults.ageGroup}`,
    `- 慢病与健康风险标签：${defaults.healthTags.join("、")}`,
    "",
    "边界说明：",
    "本路线为演示样本和内部参考，不是真实客户数据。上述年龄段、慢病与健康风险标签均为演示默认值，不代表任何真实个人健康信息。",
    "生成的评估报告仅用于本地测试、客户演示和流程验证，不构成法律、保险、医疗、投资或监管结论。",
  ].join("\n");
}
