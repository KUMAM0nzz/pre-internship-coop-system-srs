import { Play } from 'lucide-react';
import { BUSINESS_RULES, DOCUMENT_INFO, NON_FUNCTIONAL_REQUIREMENTS } from '../data/srsData';

interface RulesAndNfrSectionProps {
  onPlayMeetingRef: (meetingRef: string) => void;
}

export function RulesAndNfrSection({ onPlayMeetingRef }: RulesAndNfrSectionProps) {
  return (
    <div className="space-y-10">
      <section className="border-b border-slate-200 pb-6">
        <h1 className="text-2xl font-bold text-slate-900">
          4. กฎทางธุรกิจ ข้อกำหนดที่ไม่ใช่ฟังก์ชัน และแผนนำร่อง
        </h1>
        <p className="mt-1.5 text-sm text-slate-600 max-w-3xl">
          เงื่อนไขบังคับเชิงนโยบายที่ได้ข้อยุติจากที่ประชุม เกณฑ์คุณภาพระบบ (Non-Functional Requirements)
          และลำดับการเปิดใช้งานจริงในคณะ
        </p>
      </section>

      {/* Training Hour Breakdown Reference */}
      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-slate-900">
          4.1 เกณฑ์โครงสร้างชั่วโมงอบรม 3 หมวด (แทนที่การ์ดรวม 30 ชม.)
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 border border-slate-200 bg-white rounded-lg divide-y md:divide-y-0 md:divide-x divide-slate-200">
          <div className="p-5 space-y-2">
            <div className="text-xs font-mono text-slate-500">หมวดที่ 1 · UNI_12H</div>
            <div className="text-base font-semibold text-slate-900">กิจกรรมระดับมหาวิทยาลัย</div>
            <div className="text-2xl font-bold font-mono tabular-nums text-blue-700">12 ชั่วโมง</div>
            <p className="text-xs text-slate-600 leading-relaxed">
              สะสมจากกิจกรรมกลางของมหาวิทยาลัยพะเยา ต้องอนุมัติครบ 12 ชม. จึงถือว่าผ่านหมวดนี้
            </p>
          </div>
          <div className="p-5 space-y-2">
            <div className="text-xs font-mono text-slate-500">หมวดที่ 2 · FAC_SOFT_6H</div>
            <div className="text-base font-semibold text-slate-900">กิจกรรมคณะ (Soft Skill)</div>
            <div className="text-2xl font-bold font-mono tabular-nums text-blue-700">6 ชั่วโมง</div>
            <p className="text-xs text-slate-600 leading-relaxed">
              ชั่วโมงเตรียมความพร้อมทักษะด้าน Soft Skill ระดับคณะ (ประสานงานโดย อ.อ๊อด)
            </p>
          </div>
          <div className="p-5 space-y-2">
            <div className="text-xs font-mono text-slate-500">หมวดที่ 3 · MAJOR_HARD_12H</div>
            <div className="text-base font-semibold text-slate-900">กิจกรรมสาขา (Hard Skill)</div>
            <div className="text-2xl font-bold font-mono tabular-nums text-blue-700">12 ชั่วโมง</div>
            <p className="text-xs text-slate-600 leading-relaxed">
              อบรมทักษะวิชาชีพเฉพาะทางตามสาขาวิชาของนิสิต ตรวจสอบและอนุมัติโดยอาจารย์ประจำรายวิชา
            </p>
          </div>
        </div>
      </section>

      {/* Business Rules Table */}
      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-slate-900">
          4.2 กฎทางธุรกิจและนโยบายระบบ (Business Rules)
        </h2>
        <div className="bg-white border border-slate-200 rounded-lg divide-y divide-slate-200">
          {BUSINESS_RULES.map((br) => (
            <div key={br.id} className="p-5 grid grid-cols-1 lg:grid-cols-12 gap-4 text-sm">
              <div className="lg:col-span-3">
                <div className="flex items-center gap-2 text-xs text-slate-500 font-mono tabular-nums">
                  <span className="font-semibold text-blue-700">{br.id}</span>
                  <span aria-hidden="true">·</span>
                  <button
                    type="button"
                    onClick={() => onPlayMeetingRef(br.meetingRef)}
                    className="inline-flex items-center gap-1 text-blue-700 hover:text-blue-900 hover:underline no-print"
                  >
                    <Play className="w-3 h-3" />
                    <span>{br.meetingRef}</span>
                  </button>
                  <span className="hidden print:inline">{br.meetingRef}</span>
                </div>
                <div className="font-semibold text-slate-900 mt-1">{br.title}</div>
                <div className="text-xs text-slate-500 mt-0.5">{br.category}</div>
              </div>
              <div className="lg:col-span-5 text-slate-800 leading-relaxed">{br.rule}</div>
              <div className="lg:col-span-4 text-xs text-slate-600 leading-relaxed">
                <span className="font-medium text-slate-800 block mb-0.5">เหตุผลประกอบมติ:</span>
                {br.rationale}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Non-Functional Requirements */}
      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-slate-900">
          4.3 ข้อกำหนดที่ไม่ใช่ฟังก์ชัน (Non-Functional Requirements)
        </h2>
        <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-600">
                  <th className="py-3 px-4 whitespace-nowrap">รหัส</th>
                  <th className="py-3 px-4 whitespace-nowrap">หมวดหมู่ / หัวข้อ</th>
                  <th className="py-3 px-4">รายละเอียดข้อกำหนด</th>
                  <th className="py-3 px-4">วิธีตรวจรับ (Verification)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {NON_FUNCTIONAL_REQUIREMENTS.map((nfr) => (
                  <tr key={nfr.id} className="hover:bg-slate-50/70 align-top">
                    <td className="py-3.5 px-4 font-mono text-xs font-semibold text-blue-700 whitespace-nowrap tabular-nums">
                      {nfr.id}
                    </td>
                    <td className="py-3.5 px-4 min-w-[200px]">
                      <div className="font-semibold text-slate-900">{nfr.title}</div>
                      <div className="text-xs text-slate-500 mt-0.5">{nfr.category}</div>
                    </td>
                    <td className="py-3.5 px-4 text-slate-700 min-w-[280px] leading-relaxed">
                      {nfr.specification}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-600 min-w-[180px]">
                      {nfr.verificationMethod}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Pilot Rollout Plan */}
      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-slate-900">
          4.4 แผนการทดสอบนำร่องและขยายผล (Pilot Rollout Roadmap)
        </h2>
        <div className="bg-white border border-slate-200 rounded-lg divide-y divide-slate-200 text-sm">
          <div className="p-5 grid grid-cols-1 md:grid-cols-4 gap-3">
            <div className="font-semibold text-slate-900">ระยะที่ 1 · ประชุมทีมย่อย</div>
            <div className="md:col-span-3 text-slate-600">
              เวียนหัวข้อ Checklist ปัจจุบันให้ตัวแทนทุกสาขาตรวจสอบเพื่อสรุปเป็น Checklist กลางชุดเดียว
              และยืนยันข้อกำหนดที่รอสรุป (ระดับดาว Coop03, กรอบเวลารอผล 1–2 สัปดาห์, Spec API อ.แดง) ในสัปดาห์ถัดไป
            </div>
          </div>
          <div className="p-5 grid grid-cols-1 md:grid-cols-4 gap-3">
            <div className="font-semibold text-slate-900">
              ระยะที่ 2 · นำร่อง ({DOCUMENT_INFO.pilotMajors.join(', ')})
            </div>
            <div className="md:col-span-3 text-slate-600">
              เปิดใช้งานจริงนำร่องในสาขา <span className="font-mono font-medium text-slate-900">SE, CS, CPE</span>{' '}
              เพื่อทดสอบ Flow เต็มรูปแบบตั้งแต่โปรไฟล์ เกียรติบัตร จนถึงการออกหนังสือส่งตัวและ Export
            </div>
          </div>
          <div className="p-5 grid grid-cols-1 md:grid-cols-4 gap-3">
            <div className="font-semibold text-slate-900">ระยะที่ 3 · ขยายผลครบทุกสาขา</div>
            <div className="md:col-span-3 text-slate-600">
              ปรับปรุงตามผล Pilot แล้วเปิดใช้งานครอบคลุมทั้ง 7 สาขาในคณะ ICT ได้แก่{' '}
              <span className="font-mono font-medium text-slate-900">
                {DOCUMENT_INFO.majorsAll.join(', ')}
              </span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
