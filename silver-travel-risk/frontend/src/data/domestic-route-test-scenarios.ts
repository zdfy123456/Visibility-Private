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
];

export const domesticRouteScenarioCount = domesticRouteTestScenarios.length;
