import { useState } from 'react';
import { ArrowRight, AlertTriangle } from 'lucide-react';
import { WORKFLOW_STAGES, type WorkflowStage } from '../data/srsData';

export function WorkflowSection() {
  const [selectedStep, setSelectedStep] = useState<number>(3);
  const activeStage: WorkflowStage =
    WORKFLOW_STAGES.find((s) => s.step === selectedStep) ?? WORKFLOW_STAGES[0];

  return (
    <div className="space-y-8">
      <section className="border-b border-slate-200 pb-6">
        <h1 className="text-2xl font-bold text-slate-900">
          2. กระบวนการทำงานหลักและสถานะระบบ (End-to-End Workflow)
        </h1>
        <p className="mt-1.5 text-sm text-slate-600 max-w-3xl">
          ลำดับขั้นตอน 9 ระยะตั้งแต่เริ่มต้นภาคการศึกษาจนถึงการส่งตัวและ Sync ข้อมูลไประบบสหกิจหลัก
          คลิกที่แต่ละขั้นตอนเพื่อดูเงื่อนไขเข้า–ออก บทบาทผู้รับผิดชอบ และข้อยกเว้นจากมติที่ประชุม
        </p>
      </section>

      {/* Interactive 9-Step Pipeline Selector */}
      <section className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-3 gap-3">
          {WORKFLOW_STAGES.map((stage) => {
            const isSelected = stage.step === selectedStep;
            return (
              <button
                key={stage.code}
                type="button"
                onClick={() => setSelectedStep(stage.step)}
                className={`text-left p-4 rounded-lg border transition-colors ${
                  isSelected
                    ? 'bg-blue-50/60 border-blue-600 text-slate-900'
                    : 'bg-white border-slate-200 hover:border-slate-300 text-slate-700'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-mono font-semibold text-blue-700 tabular-nums">
                    {stage.code}
                  </span>
                  <span className="text-slate-500 truncate">{stage.actor}</span>
                </div>
                <div className="mt-1.5 font-semibold text-sm text-slate-900 leading-snug">
                  {stage.step}. {stage.title}
                </div>
                <div className="mt-2 text-xs text-slate-500 flex items-center gap-1">
                  <ArrowRight className="w-3 h-3 shrink-0" />
                  <span className="truncate">{stage.exitStatus}</span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected Stage Specification Panel */}
        <div className="bg-white border border-slate-200 rounded-lg divide-y divide-slate-200">
          <div className="p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <div className="text-xs font-mono text-slate-500 tabular-nums">
                {activeStage.code} · ขั้นตอนที่ {activeStage.step} จาก {WORKFLOW_STAGES.length}
              </div>
              <h2 className="text-lg font-semibold text-slate-900 mt-1">
                {activeStage.title}
              </h2>
            </div>
            <div className="text-xs text-slate-600 font-medium">
              ผู้ดำเนินการหลัก: <span className="text-slate-900">{activeStage.actor}</span>
            </div>
          </div>

          <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-6 text-sm">
            <div>
              <div className="text-xs font-medium text-slate-500 mb-1.5">
                เงื่อนไขก่อนเข้าสู่ขั้นตอนนี้ (Entry Gate)
              </div>
              <p className="text-slate-800 leading-relaxed">{activeStage.entryGate}</p>
              <div className="mt-4 text-xs font-medium text-slate-500 mb-1">
                กำหนดการ (Deadline)
              </div>
              <p className="text-slate-700">{activeStage.deadlineNote}</p>
            </div>

            <div>
              <div className="text-xs font-medium text-slate-500 mb-1.5">
                กิจกรรมที่ดำเนินการในระบบ
              </div>
              <ul className="list-disc pl-4 space-y-1.5 text-slate-700">
                {activeStage.actions.map((act, idx) => (
                  <li key={idx}>{act}</li>
                ))}
              </ul>
            </div>

            <div>
              <div className="text-xs font-medium text-slate-500 mb-1.5">
                สถานะเมื่อจบขั้นตอนนี้ (Exit Status)
              </div>
              <p className="font-semibold text-emerald-700">{activeStage.exitStatus}</p>

              {activeStage.edgeCases && activeStage.edgeCases.length > 0 && (
                <div className="mt-4 pt-4 border-t border-slate-200">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-700 mb-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                    <span>เงื่อนไขพิเศษ / Edge Cases</span>
                  </div>
                  <ul className="list-disc pl-4 space-y-1 text-xs text-slate-600 leading-relaxed">
                    {activeStage.edgeCases.map((ec, i) => (
                      <li key={i}>{ec}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Post-Approval & Special State Machine Table */}
      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-slate-900">
          ตารางลำดับสถานะปลายทางและกรณีพิเศษ (Application Status Transitions)
        </h2>
        <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-600">
                  <th className="py-3 px-4 whitespace-nowrap">สถานะ (Status Code)</th>
                  <th className="py-3 px-4 whitespace-nowrap">ความหมายในระบบ</th>
                  <th className="py-3 px-4 whitespace-nowrap">ผู้เปลี่ยนสถานะ</th>
                  <th className="py-3 px-4">เงื่อนไขและการปลดล็อก</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                <tr className="hover:bg-slate-50/70">
                  <td className="py-3 px-4 font-mono text-xs text-slate-800 whitespace-nowrap">CHECKLIST_DRAFT</td>
                  <td className="py-3 px-4 font-medium text-slate-900">กำลังเตรียมข้อมูลบริษัทและ Checklist</td>
                  <td className="py-3 px-4 text-slate-600 whitespace-nowrap">นิสิต</td>
                  <td className="py-3 px-4 text-slate-600">ทำล่วงหน้าได้แม้ชั่วโมงอบรมยังไม่ครบ 30 ชม.</td>
                </tr>
                <tr className="hover:bg-slate-50/70">
                  <td className="py-3 px-4 font-mono text-xs text-slate-800 whitespace-nowrap">APPLIED / WAITING</td>
                  <td className="py-3 px-4 font-medium text-slate-900">ยื่นขอหนังสือและรอผลจากบริษัท (Active 1 แห่ง)</td>
                  <td className="py-3 px-4 text-slate-600 whitespace-nowrap">นิสิต / Admin</td>
                  <td className="py-3 px-4 text-slate-600">ล็อกการสมัครบริษัทอื่น จนกว่าจะถูกปฏิเสธหรือรอผลเกิน 1–2 สัปดาห์</td>
                </tr>
                <tr className="hover:bg-slate-50/70">
                  <td className="py-3 px-4 font-mono text-xs text-slate-800 whitespace-nowrap">ACCEPTANCE_APPROVED</td>
                  <td className="py-3 px-4 font-medium text-slate-900">อนุมัติใบตอบรับแล้ว</td>
                  <td className="py-3 px-4 text-slate-600 whitespace-nowrap">อาจารย์ที่ปรึกษา / Admin</td>
                  <td className="py-3 px-4 text-slate-600">นิสิตอัปโหลดใบตอบรับจากสถานประกอบการและผ่านการตรวจแล้ว</td>
                </tr>
                <tr className="hover:bg-slate-50/70">
                  <td className="py-3 px-4 font-mono text-xs text-slate-800 whitespace-nowrap">DISPATCH_ISSUED</td>
                  <td className="py-3 px-4 font-medium text-slate-900">ออกหนังสือส่งตัวแล้ว</td>
                  <td className="py-3 px-4 text-slate-600 whitespace-nowrap">Admin (พี่จอม)</td>
                  <td className="py-3 px-4 text-slate-600">เจ้าหน้าที่ออกเอกสารส่งตัวพร้อมให้ดาวน์โหลด</td>
                </tr>
                <tr className="hover:bg-slate-50/70">
                  <td className="py-3 px-4 font-mono text-xs text-emerald-700 whitespace-nowrap">DISPATCH_COMPLETED</td>
                  <td className="py-3 px-4 font-medium text-emerald-700">ส่งตัวเรียบร้อยแล้ว</td>
                  <td className="py-3 px-4 text-slate-600 whitespace-nowrap">นิสิต / Admin</td>
                  <td className="py-3 px-4 text-slate-600">พร้อม Export แผนนิเทศและ Sync ไปยังระบบสหกิจหลัก (อ.แดง)</td>
                </tr>
                <tr className="hover:bg-slate-50/70">
                  <td className="py-3 px-4 font-mono text-xs text-red-700 whitespace-nowrap">NOT_INTERNING_YET</td>
                  <td className="py-3 px-4 font-medium text-red-700">ยังไม่ไปฝึกงาน</td>
                  <td className="py-3 px-4 text-slate-600 whitespace-nowrap">อาจารย์ประจำวิชา / Admin</td>
                  <td className="py-3 px-4 text-slate-600">บังคับระบุเหตุผล (เช่น สอบไม่ผ่าน/ติด F หรือเลื่อนแผนการฝึกงาน)</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
}
