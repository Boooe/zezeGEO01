import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { ArrowUpRight, MonitorPlay, Save } from 'lucide-react';
import { PageHeader } from '@client/src/components/layout/PageHeader';
import { SectionCard } from '@client/src/components/layout/SectionCard';
import { Button } from '@client/src/components/ui/button';
import { loadScreenPrefs, saveScreenPrefs, type ScreenPrefs } from '@client/src/lib/prefs';

const PRESET_COLORS = ['#2E7DFF', '#165DFF', '#00C2FF', '#7C3AED', '#10B981'];
const REFRESH_OPTIONS = [10, 30, 60, 300];

const ScreenThemePage: React.FC = () => {
  const [prefs, setPrefs] = useState<ScreenPrefs>(() => loadScreenPrefs());

  const handleSave = () => {
    const saved = saveScreenPrefs(prefs);
    setPrefs(saved);
    toast.success('大屏主题已保存，刷新大屏即可看到效果');
  };

  return (
    <div className="min-h-screen bg-[#F7F9FC]">
      <div className="mx-auto w-full max-w-[1440px] px-7 pb-8 pt-1">
        <PageHeader
          title="大屏主题设置"
          subtitle="调整实时态势大屏的配色、刷新节奏与视觉密度"
          actions={
            <div className="flex items-center gap-2">
              <Link
                to="/analysis/screen"
                className="inline-flex h-8 items-center gap-1 rounded-[8px] border border-[#E6EAF2] bg-white px-3 text-[12px] text-[#5B6B85] transition hover:border-[#BFDBFE] hover:text-[#2E7DFF]"
              >
                <MonitorPlay className="h-3.5 w-3.5" />
                打开大屏
                <ArrowUpRight className="h-3 w-3" />
              </Link>
              <Button size="sm" className="bg-[#2E7DFF] text-white hover:bg-[#1E5FD6]" onClick={handleSave}>
                <Save className="mr-1 h-3.5 w-3.5" />
                保存
              </Button>
            </div>
          }
        />

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-5">
          <div className="space-y-4 lg:col-span-3">
            <SectionCard title="主色">
              <div className="flex flex-wrap items-center gap-2">
                {PRESET_COLORS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setPrefs((p) => ({ ...p, primary: c }))}
                    className={`h-8 w-8 rounded-[8px] border-2 transition ${
                      prefs.primary.toLowerCase() === c.toLowerCase()
                        ? 'border-[#0F172A] scale-105'
                        : 'border-transparent'
                    }`}
                    style={{ background: c }}
                    title={c}
                  />
                ))}
                <label className="ml-1 inline-flex items-center gap-2 text-[12px] text-[#5B6B85]">
                  自定义
                  <input
                    type="color"
                    value={prefs.primary}
                    onChange={(e) => setPrefs((p) => ({ ...p, primary: e.target.value }))}
                    className="h-8 w-10 cursor-pointer rounded-[6px] border border-[#E6EAF2] bg-white p-0.5"
                  />
                </label>
                <span className="ml-2 font-mono text-[12px] text-[#94A3B8]">{prefs.primary}</span>
              </div>
            </SectionCard>

            <SectionCard title="刷新节奏">
              <div className="flex items-center gap-2">
                {REFRESH_OPTIONS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setPrefs((p) => ({ ...p, refreshSec: s }))}
                    className={`h-8 rounded-[6px] px-3 text-[12px] transition ${
                      prefs.refreshSec === s
                        ? 'bg-[#EAF2FF] font-medium text-[#1E5FD6]'
                        : 'border border-[#E6EAF2] bg-white text-[#5B6B85] hover:bg-[#F8FAFC]'
                    }`}
                  >
                    {s >= 300 ? '5 分钟' : `${s} 秒`}
                  </button>
                ))}
              </div>
              <div className="mt-2 text-[11px] text-[#94A3B8]">
                间隔越短越实时，但会增加接口与数据库压力；展会用 10 秒，日常 30 秒即可。
              </div>
            </SectionCard>

            <SectionCard title="视觉开关">
              <div className="divide-y divide-[#EEF2F7]">
                <div className="flex items-center justify-between py-3">
                  <div>
                    <div className="text-[13px] text-[#0F172A]">飞线流光</div>
                    <div className="mt-0.5 text-[12px] text-[#94A3B8]">
                      关闭后只保留静态连线，降低性能开销
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPrefs((p) => ({ ...p, showFlylines: !p.showFlylines }))}
                    className={`relative h-6 w-11 rounded-full transition ${
                      prefs.showFlylines ? 'bg-[#2E7DFF]' : 'bg-[#CBD5E1]'
                    }`}
                    aria-pressed={prefs.showFlylines}
                  >
                    <span
                      className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${
                        prefs.showFlylines ? 'left-[22px]' : 'left-0.5'
                      }`}
                    />
                  </button>
                </div>

                <div className="flex items-center justify-between py-3">
                  <div>
                    <div className="text-[13px] text-[#0F172A]">紧凑模式</div>
                    <div className="mt-0.5 text-[12px] text-[#94A3B8]">
                      压缩图表高度，适合笔记本小屏或投屏
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPrefs((p) => ({ ...p, compact: !p.compact }))}
                    className={`relative h-6 w-11 rounded-full transition ${
                      prefs.compact ? 'bg-[#2E7DFF]' : 'bg-[#CBD5E1]'
                    }`}
                    aria-pressed={prefs.compact}
                  >
                    <span
                      className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${
                        prefs.compact ? 'left-[22px]' : 'left-0.5'
                      }`}
                    />
                  </button>
                </div>
              </div>
            </SectionCard>
          </div>

          {/* 实时预览 */}
          <div className="lg:col-span-2">
            <SectionCard title="预览" subtitle="保存后刷新大屏生效">
              <div
                className="relative overflow-hidden rounded-[10px] border border-[#E6EAF2]"
                style={{
                  height: prefs.compact ? 220 : 320,
                  background: 'linear-gradient(180deg, #F7F9FC 0%, #F2F7FF 55%, #EAF2FF 100%)',
                }}
              >
                <svg viewBox="0 0 320 320" className="h-full w-full">
                  <defs>
                    <radialGradient id="glow" cx="50%" cy="50%" r="50%">
                      <stop offset="0%" stopColor={prefs.primary} stopOpacity="0.22" />
                      <stop offset="100%" stopColor={prefs.primary} stopOpacity="0" />
                    </radialGradient>
                  </defs>
                  <circle cx="160" cy="160" r="120" fill="url(#glow)" />

                  {[0, 1, 2, 3, 4].map((i) => {
                    const angle = (Math.PI * 2 * i) / 5 - Math.PI / 2;
                    const x = 160 + 108 * Math.cos(angle);
                    const y = 160 + 92 * Math.sin(angle);
                    return (
                      <g key={i}>
                        <path
                          d={`M160 160 Q ${(160 + x) / 2 + 18} ${(160 + y) / 2 - 18} ${x} ${y}`}
                          fill="none"
                          stroke={prefs.primary}
                          strokeOpacity="0.35"
                          strokeWidth="1.4"
                        />
                        {prefs.showFlylines && (
                          <circle r="2.6" fill={prefs.primary}>
                            <animateMotion
                              dur={`${3 + i * 0.3}s`}
                              repeatCount="indefinite"
                              path={`M160 160 Q ${(160 + x) / 2 + 18} ${(160 + y) / 2 - 18} ${x} ${y}`}
                            />
                          </circle>
                        )}
                        <circle cx={x} cy={y} r="6" fill="#fff" stroke={prefs.primary} strokeWidth="2" />
                      </g>
                    );
                  })}

                  <circle cx="160" cy="160" r="13" fill={prefs.primary} stroke="#fff" strokeWidth="3" />
                  <circle cx="160" cy="160" r="22" fill="none" stroke={prefs.primary} strokeOpacity="0.35">
                    <animate attributeName="r" values="16;30;16" dur="3s" repeatCount="indefinite" />
                    <animate attributeName="stroke-opacity" values="0.45;0;0.45" dur="3s" repeatCount="indefinite" />
                  </circle>
                </svg>

                <div className="absolute left-3 top-2 text-[11px] text-[#94A3B8]">
                  每 {prefs.refreshSec >= 300 ? '5 分钟' : `${prefs.refreshSec} 秒`}刷新
                  {prefs.compact ? ' · 紧凑' : ''}
                </div>
              </div>

              <div className="mt-3 text-[11px] text-[#94A3B8]">
                预览为示意图，实际大屏按同一套参数渲染。主题保存在本机浏览器，接入后端后可团队共享。
              </div>
            </SectionCard>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ScreenThemePage;
