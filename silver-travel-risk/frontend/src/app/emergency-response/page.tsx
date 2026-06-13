import GovernanceTimeline from "@/components/prototype/GovernanceTimeline";
import PrototypeShell from "@/components/prototype/PrototypeShell";
import { emergencySteps } from "@/data/silvershield-prototype";

export default function EmergencyResponsePage() {
  return (
    <PrototypeShell
      eyebrow="应急联动"
      title="升级梯队、响应阈值与责任闭环"
      subtitle="面向现场责任人、医疗协作方、保险方、政府/领事升级和证据留存的应急响应架构。"
      conclusion="只有在出发前定义升级阈值、响应窗口、责任人和证据留存方式，应急模型才具备可信度。"
    >
      <GovernanceTimeline steps={emergencySteps} />
    </PrototypeShell>
  );
}
