import { describe, expect, it } from "vitest";
import { render, screen } from "@/tests/utils/test-utils";
import RiskWorkbench from "@/components/RiskWorkbench";

describe("RiskWorkbench", () => {
  it("renders the connected agency risk-control dashboard", async () => {
    render(<RiskWorkbench />);

    expect(await screen.findByText("旅行社银发线路风控工作台")).toBeInTheDocument();
    expect(screen.getByText("新线路评审")).toBeInTheDocument();
    expect(screen.getByText("风险信号雷达")).toBeInTheDocument();
    expect(screen.getByText("机构组合视图")).toBeInTheDocument();
    expect(screen.getByText("整改闭环率")).toBeInTheDocument();
    expect(screen.getByText("复测通过率")).toBeInTheDocument();
    expect(screen.getByText("权限与模板")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /机构标准模板配置/ })).toBeInTheDocument();
    expect((await screen.findAllByText("九寨沟5日游")).length).toBeGreaterThan(0);
    expect(screen.getByText("快捷入口")).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: "查看报告" }).length).toBeGreaterThan(0);
  });

  it("keeps the existing upload entry available", async () => {
    render(<RiskWorkbench />);

    expect(await screen.findByText("上传行程文件")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /请先上传文件/ })).toBeDisabled();
  });
});
