import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, within } from "@/tests/utils/test-utils";
import { MobileNav } from "@/components/MobileNav";

const mocks = vi.hoisted(() => ({
  usePathname: vi.fn(() => "/"),
}));

vi.mock("next/navigation", () => ({
  usePathname: mocks.usePathname,
}));

vi.mock("next/link", () => ({
  __esModule: true,
  default: ({ children, href, className, ...props }: Record<string, unknown>) => (
    <a href={href as string} className={className as string} {...props}>
      {children as React.ReactNode}
    </a>
  ),
}));

function requireElement<T extends Element>(element: T | null): T {
  if (!element) throw new Error("Expected element to exist");
  return element;
}

describe("MobileNav", () => {
  beforeEach(() => {
    mocks.usePathname.mockReturnValue("/");
  });

  it("renders hamburger button", () => {
    render(<MobileNav />);
    expect(screen.getByRole("button", { name: "打开菜单" })).toBeInTheDocument();
  });

  it("toggles menu open and closed", async () => {
    const { user } = render(<MobileNav />);
    const btn = screen.getByRole("button", { name: "打开菜单" });
    await user.click(btn);
    expect(screen.getByRole("button", { name: "关闭菜单" })).toBeInTheDocument();
  });

  it("renders all nav items in the drawer", async () => {
    const { user } = render(<MobileNav />);
    await user.click(screen.getByRole("button", { name: "打开菜单" }));
    // Find the drawer nav (not the bottom tab bar)
    const drawerNav = requireElement(document.querySelector<HTMLElement>(".fixed.inset-0 nav"));
    expect(drawerNav).toBeInTheDocument();
    expect(within(drawerNav).getByText("上传评估")).toBeInTheDocument();
    expect(within(drawerNav).getByText("评估历史")).toBeInTheDocument();
    expect(within(drawerNav).getByText("行中评估")).toBeInTheDocument();
  });

  it("closes drawer on nav item click", async () => {
    const { user } = render(<MobileNav />);
    await user.click(screen.getByRole("button", { name: "打开菜单" }));
    // Click a drawer nav link
    const drawerNav = requireElement(document.querySelector<HTMLElement>(".fixed.inset-0 nav"));
    await user.click(within(drawerNav).getByText("上传评估"));
    // Drawer should be gone
    expect(document.querySelector(".fixed.inset-0 nav")).not.toBeInTheDocument();
  });

  it("renders bottom tab bar", () => {
    render(<MobileNav />);
    const bottomBar = document.querySelector(".fixed.bottom-0");
    expect(bottomBar).toBeInTheDocument();
  });

  it("highlights active tab in bottom bar when on matching route", () => {
    mocks.usePathname.mockReturnValue("/live");
    render(<MobileNav />);
    const bottomBar = requireElement(document.querySelector<HTMLElement>(".fixed.bottom-0"));
    const liveTab = within(bottomBar).getByText("行中评估");
    expect(liveTab.closest("a")?.className).toContain("text-primary");
  });

  it("does not render drawer container when closed", () => {
    render(<MobileNav />);
    expect(document.querySelector(".fixed.inset-0")).not.toBeInTheDocument();
  });
});
