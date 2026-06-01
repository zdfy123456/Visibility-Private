"use client";

import { useCallback, useEffect, useState, type ChangeEvent } from "react";
import { useParams } from "next/navigation";
import type {
  LiveCheckinResult,
  LiveStatus,
  RiskSnapshot,
  DimensionScores,
  RiskLevel,
} from "@/lib/types";
import { RISK_LEVEL_HEX } from "@/lib/types";
import { submitCheckin, getLiveStatus } from "@/lib/api";
import RiskBadge from "@/components/RiskBadge";
import KillRuleAlert from "@/components/KillRuleAlert";
import StackingRiskCard from "@/components/StackingRiskCard";
import DimensionChart from "@/components/DimensionChart";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

// ── 输入框辅助 ──────────────────────────────────────────────────

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1">
      <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
        {label}
      </label>
      {children}
    </div>
  );
}

function TextInput({
  type = "text",
  value,
  onChange,
  placeholder,
  min,
}: {
  type?: string;
  value: string | number;
  onChange: (e: ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string;
  min?: number;
}) {
  return (
    <input
      type={type}
      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      min={min}
    />
  );
}

// ── 当前位置提交表单 ────────────────────────────────────────────

function CheckinForm({
  onCheckin,
}: {
  onCheckin: (result: LiveCheckinResult) => void;
}) {
  const { id } = useParams<{ id: string }>();
  const [day, setDay] = useState(1);
  const [lat, setLat] = useState("26.88");
  const [lon, setLon] = useState("100.23");
  const [activity, setActivity] = useState("");
  const [health, setHealth] = useState("正常");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    try {
      const res = await submitCheckin({
        itinerary_id: id,
        day,
        lat: parseFloat(lat),
        lon: parseFloat(lon),
        activity,
        health_status: health,
        notes,
      });
      if (res.success && res.data) {
        onCheckin(res.data);
        toast.success("打卡评估完成");
      } else {
        toast.error(res.error || "打卡失败");
      }
    } catch {
      toast.error("网络连接失败");
    } finally {
      setLoading(false);
    }
  }, [id, day, lat, lon, activity, health, notes, onCheckin]);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">📍 当前位置打卡</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <Field label="第几天">
            <TextInput
              type="number"
              value={day}
              min={1}
              onChange={(e: ChangeEvent<HTMLInputElement>) =>
                setDay(Number(e.target.value))
              }
            />
          </Field>
          <Field label="健康状态">
            <select
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              value={health}
              onChange={(e: ChangeEvent<HTMLSelectElement>) =>
                setHealth(e.target.value)
              }
            >
              <option value="正常">正常</option>
              <option value="轻微不适">轻微不适</option>
              <option value="需要休息">需要休息</option>
              <option value="紧急">紧急</option>
            </select>
          </Field>
          <Field label="纬度">
            <TextInput
              value={lat}
              onChange={(e: ChangeEvent<HTMLInputElement>) =>
                setLat(e.target.value)
              }
            />
          </Field>
          <Field label="经度">
            <TextInput
              value={lon}
              onChange={(e: ChangeEvent<HTMLInputElement>) =>
                setLon(e.target.value)
              }
            />
          </Field>
        </div>
        <Field label="当前活动">
          <TextInput
            value={activity}
            placeholder="如：玉龙雪山索道、酒店休息..."
            onChange={(e: ChangeEvent<HTMLInputElement>) =>
              setActivity(e.target.value)
            }
          />
        </Field>
        <Field label="备注">
          <TextInput
            value={notes}
            placeholder="疲劳、天气变化..."
            onChange={(e: ChangeEvent<HTMLInputElement>) =>
              setNotes(e.target.value)
            }
          />
        </Field>
        <Button
          className="w-full"
          onClick={handleSubmit}
          disabled={loading || !id}
        >
          {loading ? "评估中..." : "提交打卡"}
        </Button>
      </CardContent>
    </Card>
  );
}

// ── 快照列表 ──────────────────────────────────────────────────────

function SnapshotList({ snapshots }: { snapshots: RiskSnapshot[] }) {
  if (snapshots.length === 0) return null;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">
          📋 评估历史 ({snapshots.length} 次)
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="max-h-64 overflow-y-auto space-y-3">
          {[...snapshots].reverse().map((snap) => (
            <div
              key={snap.snapshot_id}
              className="border rounded-lg p-3 text-sm space-y-1"
            >
              <div className="flex items-center justify-between">
                <span className="font-semibold">
                  第 {snap.day} 天 · {snap.activity || "未知活动"}
                </span>
                <span
                  className="px-2 py-0.5 rounded-full text-xs font-semibold text-white"
                  style={{
                    backgroundColor:
                      RISK_LEVEL_HEX[snap.risk_level as RiskLevel] || "#888",
                  }}
                >
                  {snap.risk_level}
                </span>
              </div>
              <div className="text-muted-foreground">
                得分 {snap.overall_score} · 海拔 {snap.altitude}m
                {snap.health_status !== "正常" && ` · ${snap.health_status}`}
              </div>
              {snap.notes && (
                <div className="text-xs text-muted-foreground/70">
                  💬 {snap.notes}
                </div>
              )}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

// ── 实时环境数据 ──────────────────────────────────────────────────

function RealtimeCard({
  data,
}: {
  data: LiveCheckinResult["realtime_data"];
}) {
  const alt = data?.altitude;
  const weather = data?.weather;
  const hospital = data?.hospital;
  const nearest = hospital?.hospitals?.[0];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">🌍 实时环境数据</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-3 gap-3 text-sm">
          <div className="text-center p-2 border rounded-md">
            <div className="text-2xl font-bold text-blue-600">
              {alt?.elevation_meters ?? "--"}m
            </div>
            <div className="text-xs text-muted-foreground mt-1">海拔高度</div>
          </div>
          <div className="text-center p-2 border rounded-md">
            <div className="text-2xl font-bold text-orange-600">
              {weather?.temperature ?? "--"}°C
            </div>
            <div className="text-xs text-muted-foreground mt-1">
              气温 · {weather?.condition || "--"}
            </div>
          </div>
          <div className="text-center p-2 border rounded-md">
            <div className="text-2xl font-bold text-red-600">
              {nearest ? `${nearest.distance_km}km` : "--"}
            </div>
            <div className="text-xs text-muted-foreground mt-1">
              最近医院
              {nearest && <div className="truncate">{nearest.name}</div>}
            </div>
          </div>
        </div>
        <div className="text-xs text-muted-foreground mt-2 text-right">
          数据来源:
          {alt?.source === "mcp" ? " 实时" : " 本地"}
          {weather?.source === "mcp" ? " 实时" : " 本地"}
          {hospital?.source === "mcp" ? " 实时" : " 本地"}
        </div>
      </CardContent>
    </Card>
  );
}

// ── 风险趋势图 (简化版柱状图) ──────────────────────────────────────

function RiskTrend({ trend }: { trend: LiveStatus["trend"] }) {
  if (!trend || trend.length === 0) return null;

  const maxScore = Math.max(...trend.map((t) => t.score), 100);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">📈 风险趋势</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex items-end gap-2 h-32">
          {trend.map((t, i) => {
            const h = Math.max(8, (t.score / maxScore) * 100);
            const color =
              t.score >= 70
                ? "#ef4444"
                : t.score >= 50
                  ? "#f97316"
                  : t.score >= 30
                    ? "#eab308"
                    : "#22c55e";
            return (
              <div key={i} className="flex-1 flex flex-col items-center gap-1">
                <span className="text-xs font-mono font-semibold">
                  {t.score}
                </span>
                <div
                  className="w-full rounded-t-sm transition-all"
                  style={{ height: `${h}%`, backgroundColor: color }}
                />
                <span className="text-xs text-muted-foreground">
                  D{t.day}
                </span>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}

// ── 主动态评估页面 ────────────────────────────────────────────────

export default function LiveRiskView() {
  const { id } = useParams<{ id: string }>();
  const [latest, setLatest] = useState<LiveCheckinResult | null>(null);
  const [status, setStatus] = useState<LiveStatus | null>(null);

  useEffect(() => {
    if (!id) return;
    getLiveStatus(id).then((res) => {
      if (res.success && res.data) setStatus(res.data);
    });
  }, [id]);

  const handleCheckinResult = useCallback(
    async (result: LiveCheckinResult) => {
      setLatest(result);
      if (id) {
        const res = await getLiveStatus(id);
        if (res.success && res.data) setStatus(res.data);
      }
    },
    [id],
  );

  const dimScores: DimensionScores = latest?.dimension_scores || {
    physical: 0,
    medical: 0,
    dignity: 0,
    liability: 0,
    experience: 0,
  };

  return (
    <div className="space-y-6">
      {/* 打卡表单 */}
      <CheckinForm onCheckin={handleCheckinResult} />

      {/* 告警横幅 */}
      {latest?.alert_triggered && (
        <div className="bg-red-50 border-2 border-red-500 rounded-lg p-4 text-red-900">
          <div className="flex items-center gap-2 font-bold text-lg">
            <span>🚨</span> 紧急告警
          </div>
          <p className="mt-1">{latest.alert_message}</p>
        </div>
      )}

      {/* 最新评估 */}
      {latest && (
        <>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between flex-wrap gap-4">
                <div>
                  <h3 className="text-sm text-muted-foreground">
                    动态风险等级
                  </h3>
                  <div className="flex items-center gap-3 mt-1">
                    <RiskBadge
                      level={latest.dynamic_risk_level as RiskLevel}
                      score={latest.dynamic_overall_score}
                    />
                    <span className="text-sm text-muted-foreground">
                      第 {latest.day} 天 · {latest.activity || "未知活动"}
                    </span>
                  </div>
                </div>
                <div className="text-right text-xs text-muted-foreground">
                  海拔 {latest.location.altitude}m
                  <br />
                  坐标 {latest.location.lat.toFixed(2)},{" "}
                  {latest.location.lon.toFixed(2)}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">5 维动态评分</CardTitle>
            </CardHeader>
            <CardContent>
              <DimensionChart scores={dimScores} />
            </CardContent>
          </Card>

          <RealtimeCard data={latest.realtime_data} />

          {latest.triggered_kill_rules.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">⚠️ 触发否决规则</CardTitle>
              </CardHeader>
              <CardContent>
                <KillRuleAlert rules={latest.triggered_kill_rules} />
              </CardContent>
            </Card>
          )}

          {latest.triggered_stacking_risks.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">🔗 风险叠加</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {latest.triggered_stacking_risks.map((risk, i) => (
                  <StackingRiskCard key={i} risk={risk} />
                ))}
              </CardContent>
            </Card>
          )}

          {latest.fix_suggestions.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">💡 实时建议</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {latest.fix_suggestions.map((s, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm">
                      <span className="mt-0.5 text-muted-foreground">•</span>
                      <span>
                        <span className="font-medium">{s.target}:</span>{" "}
                        {s.suggestion}
                      </span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}
        </>
      )}

      {/* 风险趋势 */}
      {status?.trend && <RiskTrend trend={status.trend} />}

      {/* 历史快照 */}
      {status?.snapshots && (
        <SnapshotList snapshots={status.snapshots} />
      )}

      {/* 空状态 */}
      {!latest && !status?.checkin_count && (
        <Card>
          <CardContent className="py-12 text-center">
            <div className="text-4xl mb-3">🗺️</div>
            <h3 className="text-lg font-semibold mb-1">行中动态评估</h3>
            <p className="text-sm text-muted-foreground">
              在行程进行中，提交当前位置和状态获取实时风险评估
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
