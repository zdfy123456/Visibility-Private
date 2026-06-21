export type DomesticRouteRiskLevel = "低" | "中低" | "中" | "中高" | "高";

export type DomesticRouteTestScenario = {
  id: string;
  name: string;
  audience: string;
  travelers: number;
  ageRange: string;
  days: number;
  transport: string[];
  destinations: string[];
  testFocus: string[];
  expectedRisk: {
    physical: DomesticRouteRiskLevel;
    medical: DomesticRouteRiskLevel;
    dignity: DomesticRouteRiskLevel;
    liability: DomesticRouteRiskLevel;
    experience: DomesticRouteRiskLevel;
  };
  boundaryLabel: "演示样本";
  referenceLabel: "内部参考";
  dataBoundary: {
    isRealCustomerData: false;
    disclaimer: string;
  };
  reportLanguageOptions: ["中文报告", "英文报告", "中英双语报告"];
  riskJudgementMark?: {
    judgementId: string;
    evidenceDigest: string;
    judgementStatus: string;
    verifyUrl: string;
    reviewDueDate: string;
    evidenceItems: string[];
    noGoGates: string[];
    responsibleOwner: string;
    versionHistory: Array<{
      version: string;
      changedAt: string;
      summary: string;
    }>;
  };
};

export const domesticRouteBoundaryDisclaimer =
  "这些路线为演示样本与内部参考，不包含真实客户数据。生成的评估报告仅用于本地测试、客户演示和流程验证，不构成法律、保险、医疗、投资或监管结论。";

export const domesticRouteReportLanguageOptions = ["中文报告", "英文报告", "中英双语报告"] as const;

export const domesticRouteRiskDimensionLabels = {
  physical: "体力",
  medical: "医疗",
  dignity: "尊严",
  liability: "责任",
  experience: "体验",
} as const;

export const domesticRouteRiskLevelScore: Record<DomesticRouteRiskLevel, number> = {
  低: 25,
  中低: 38,
  中: 55,
  中高: 72,
  高: 86,
};

export const domesticRouteTestScenarios: DomesticRouteTestScenario[] = [
  {
    id: "R01",
    name: "北京 4 日历史文化游",
    audience: "60-75 岁银发团队",
    travelers: 28,
    ageRange: "60-75 岁",
    days: 4,
    transport: ["高铁", "飞机", "市内大巴"],
    destinations: ["天安门广场", "故宫", "颐和园", "天坛", "国家博物馆"],
    testFocus: ["高客流", "长时间步行", "夏季高温", "博物馆预约", "急救可达性", "团队集合与走失风险"],
    expectedRisk: {
      physical: "中高",
      medical: "中",
      dignity: "中",
      liability: "中高",
      experience: "中",
    },
    boundaryLabel: "演示样本",
    referenceLabel: "内部参考",
    dataBoundary: {
      isRealCustomerData: false,
      disclaimer: domesticRouteBoundaryDisclaimer,
    },
    reportLanguageOptions: ["中文报告", "英文报告", "中英双语报告"],
  },
  {
    id: "R02",
    name: "上海-苏州-杭州 5 日华东城市游",
    audience: "65-78 岁银发团队",
    travelers: 24,
    ageRange: "65-78 岁",
    days: 5,
    transport: ["高铁", "市内大巴"],
    destinations: ["上海外滩", "苏州园林", "拙政园", "杭州西湖", "灵隐寺"],
    testFocus: ["多城市转场", "高铁接驳", "酒店无障碍", "慢病用药连续性", "城市步行距离"],
    expectedRisk: {
      physical: "中",
      medical: "中",
      dignity: "中",
      liability: "中",
      experience: "中低",
    },
    boundaryLabel: "演示样本",
    referenceLabel: "内部参考",
    dataBoundary: {
      isRealCustomerData: false,
      disclaimer: domesticRouteBoundaryDisclaimer,
    },
    reportLanguageOptions: ["中文报告", "英文报告", "中英双语报告"],
  },
  {
    id: "R03",
    name: "成都-都江堰-青城山-乐山 5 日",
    audience: "60-76 岁银发团队",
    travelers: 26,
    ageRange: "60-76 岁",
    days: 5,
    transport: ["飞机", "高铁", "大巴"],
    destinations: ["成都市区", "都江堰", "青城山", "乐山大佛", "宽窄巷子"],
    testFocus: ["山地景区", "台阶与坡道", "雨天湿滑", "景区转运", "医疗点距离", "人群拥挤"],
    expectedRisk: {
      physical: "高",
      medical: "中",
      dignity: "中",
      liability: "中高",
      experience: "中",
    },
    boundaryLabel: "演示样本",
    referenceLabel: "内部参考",
    dataBoundary: {
      isRealCustomerData: false,
      disclaimer: domesticRouteBoundaryDisclaimer,
    },
    reportLanguageOptions: ["中文报告", "英文报告", "中英双语报告"],
  },
  {
    id: "R04",
    name: "重庆-武隆-大足 5 日",
    audience: "62-78 岁银发团队",
    travelers: 22,
    ageRange: "62-78 岁",
    days: 5,
    transport: ["飞机", "高铁", "大巴"],
    destinations: ["重庆市区", "洪崖洞", "磁器口", "武隆天生三桥", "大足石刻"],
    testFocus: ["山城坡道", "高温湿热", "夜间人流", "长距离车程", "景区步道", "大巴上下车安全"],
    expectedRisk: {
      physical: "高",
      medical: "中",
      dignity: "中",
      liability: "高",
      experience: "中",
    },
    boundaryLabel: "演示样本",
    referenceLabel: "内部参考",
    dataBoundary: {
      isRealCustomerData: false,
      disclaimer: domesticRouteBoundaryDisclaimer,
    },
    reportLanguageOptions: ["中文报告", "英文报告", "中英双语报告"],
  },
  {
    id: "R05",
    name: "昆明-大理-丽江 6 日",
    audience: "60-75 岁银发团队",
    travelers: 20,
    ageRange: "60-75 岁",
    days: 6,
    transport: ["飞机", "动车", "大巴"],
    destinations: ["昆明", "石林", "大理古城", "洱海", "丽江古城", "玉龙雪山低海拔观景区"],
    testFocus: ["高原适应", "昼夜温差", "长线转场", "古城石板路", "慢病管理", "氧气与医疗资源"],
    expectedRisk: {
      physical: "中高",
      medical: "高",
      dignity: "中",
      liability: "中高",
      experience: "中",
    },
    boundaryLabel: "演示样本",
    referenceLabel: "内部参考",
    dataBoundary: {
      isRealCustomerData: false,
      disclaimer: domesticRouteBoundaryDisclaimer,
    },
    reportLanguageOptions: ["中文报告", "英文报告", "中英双语报告"],
  },
  {
    id: "R06",
    name: "贵阳-安顺黄果树-黔东南 6 日",
    audience: "63-80 岁银发团队",
    travelers: 18,
    ageRange: "63-80 岁",
    days: 6,
    transport: ["飞机", "高铁", "大巴"],
    destinations: ["贵阳", "黄果树瀑布", "西江千户苗寨", "镇远古城", "肇兴侗寨"],
    testFocus: ["避暑路线", "瀑布湿滑", "山区道路", "县域医疗可达性", "景区台阶", "长者休息点不足"],
    expectedRisk: {
      physical: "高",
      medical: "中高",
      dignity: "中",
      liability: "高",
      experience: "中",
    },
    boundaryLabel: "演示样本",
    referenceLabel: "内部参考",
    dataBoundary: {
      isRealCustomerData: false,
      disclaimer: domesticRouteBoundaryDisclaimer,
    },
    reportLanguageOptions: ["中文报告", "英文报告", "中英双语报告"],
  },
  {
    id: "R07",
    name: "广州-深圳-珠海-汕头/潮州 6 日",
    audience: "60-78 岁银发团队",
    travelers: 30,
    ageRange: "60-78 岁",
    days: 6,
    transport: ["高铁", "大巴"],
    destinations: ["广州", "深圳", "珠海", "汕头", "潮州古城"],
    testFocus: ["湿热天气", "多城市切换", "人流密集", "城市交通复杂", "潮汕饮食适应", "酒店无障碍与电梯等待"],
    expectedRisk: {
      physical: "中",
      medical: "中",
      dignity: "中",
      liability: "中",
      experience: "中",
    },
    boundaryLabel: "演示样本",
    referenceLabel: "内部参考",
    dataBoundary: {
      isRealCustomerData: false,
      disclaimer: domesticRouteBoundaryDisclaimer,
    },
    reportLanguageOptions: ["中文报告", "英文报告", "中英双语报告"],
  },
  {
    id: "R08",
    name: "西安-华山-洛阳 5 日",
    audience: "60-74 岁银发团队",
    travelers: 21,
    ageRange: "60-74 岁",
    days: 5,
    transport: ["高铁", "大巴"],
    destinations: ["西安城墙", "兵马俑", "大雁塔", "华山低强度观景线", "洛阳龙门石窟"],
    testFocus: ["古城步行", "排队等待", "登高风险", "夏季高温", "景区救援距离", "长时间站立"],
    expectedRisk: {
      physical: "高",
      medical: "中",
      dignity: "中",
      liability: "高",
      experience: "中",
    },
    boundaryLabel: "演示样本",
    referenceLabel: "内部参考",
    dataBoundary: {
      isRealCustomerData: false,
      disclaimer: domesticRouteBoundaryDisclaimer,
    },
    reportLanguageOptions: ["中文报告", "英文报告", "中英双语报告"],
  },
  {
    id: "R09",
    name: "华东五日银发安心团",
    audience: "65-75 岁银发客群",
    travelers: 24,
    ageRange: "65-75 岁",
    days: 5,
    transport: ["高铁", "市内大巴"],
    destinations: ["上海", "苏州园林", "杭州西湖", "乌镇", "湖州"],
    testFocus: [
      "脱敏示例，仅供演示",
      "连续活动天数较长",
      "单日步行强度存在波动",
      "最近医院距离部分未披露",
      "保险责任说明不完整",
      "购物/自费项目需要透明化",
      "突发疾病、跌倒、走失应急说明需要补强",
      "整改前后对比和复评结论",
    ],
    expectedRisk: {
      physical: "中高",
      medical: "中高",
      dignity: "中",
      liability: "中高",
      experience: "中",
    },
    boundaryLabel: "演示样本",
    referenceLabel: "内部参考",
    dataBoundary: {
      isRealCustomerData: false,
      disclaimer: "脱敏示例，仅供演示；不包含真实客户姓名、身份证、手机号或真实订单号。经营影响仅使用示例化半定量模型，不代表真实统计数据。",
    },
    reportLanguageOptions: ["中文报告", "英文报告", "中英双语报告"],
    riskJudgementMark: {
      judgementId: "SS-RJ-2026-R09-0001",
      evidenceDigest: "A8F3-C91D-27B4",
      judgementStatus: "附条件通过",
      verifyUrl: "/verify/SS-RJ-2026-R09-0001",
      reviewDueDate: "2026-09-30",
      evidenceItems: [
        "E-MED-001 医疗点、供氧和转运资源确认",
        "E-INS-001 保险责任和除外责任复核",
        "E-FAM-001 客户与家属紧急联系人确认",
        "E-SUP-001 供应商适老化整改证据",
      ],
      noGoGates: [
        "高风险医疗点、供氧和夜间转运未确认，不得放行",
        "保险责任、销售话术和客户确认材料未复核，不得放行",
        "家属紧急联系人和供应商任务卡未签收，不得放行",
      ],
      responsibleOwner: "风控负责人",
      versionHistory: [
        {
          version: "v1.0-demo",
          changedAt: "2026-06-21",
          summary: "建立 R09 风险判定印证字段，用于公开核验页、报告页脚和证据闭环演示。",
        },
      ],
    },
  },
];

export const domesticRouteScenarioCount = domesticRouteTestScenarios.length;
