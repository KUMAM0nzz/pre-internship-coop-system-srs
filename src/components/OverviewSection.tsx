import { DOCUMENT_INFO, FUNCTIONAL_REQUIREMENTS, ROLES, type ReviewStatus } from '../data/srsData';

interface OverviewSectionProps {
  reviewStatuses: Record<string, ReviewStatus>;
  onJumpToSection: (sectionId: string) => void;
}

export function OverviewSection({ reviewStatuses, onJumpToSection }: OverviewSectionProps) {
  const confirmedCount = FUNCTIONAL_REQUIREMENTS.filter(
    (r) => (reviewStatuses[r.id] ?? r.defaultStatus) === 'confirmed'
  ).length;
  const pendingCount = FUNCTIONAL_REQUIREMENTS.filter(
    (r) => (reviewStatuses[r.id] ?? r.defaultStatus) === 'pending-team'
  ).length;

  return (
    <div className="space-y-10">
      {/* Document Hero Header */}
      <section className="border-b border-slate-200 pb-8">
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 font-mono tabular-nums mb-3">
          <span>{DOCUMENT_INFO.docCode}</span>
          <span aria-hidden="true">·</span>
          <span>{DOCUMENT_INFO.version}</span>
          <span aria-hidden="true">·</span>
          <span>มาตรฐาน IEEE 29148</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight leading-snug max-w-4xl">
          ข้อกำหนดความต้องการซอฟต์แวร์: {DOCUMENT_INFO.systemNameTh}
        </h1>
        <p className="mt-2 text-sm sm:text-base text-slate-600 max-w-3xl leading-relaxed">
          เอกสาร SRS ฉบับนี้สังเคราะห์ขึ้นจากบันทึกการประชุมทบทวนและสาธิตระบบ ({DOCUMENT_INFO.sourceAudio})
          สำหรับ {DOCUMENT_INFO.organization} เพื่อใช้อ้างอิงในการพัฒนา ทดสอบนำร่อง และส่งมอบระบบ
        </p>

        {/* Clean 4-column summary strip (single hairline container, no nested cards) */}
        <div className="mt-8 grid grid-cols-2 lg:grid-cols-4 border border-slate-200 bg-white rounded-lg divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
          <div className="p-5">
            <div className="text-xs text-slate-500">ข้อกำหนดเชิงฟังก์ชัน</div>
            <div className="mt-1.5 text-2xl font-semibold text-slate-900 font-mono tabular-nums">
              {FUNCTIONAL_REQUIREMENTS.length} รายการ
            </div>
            <div className="mt-1 text-xs text-slate-600 tabular-nums">
              ยืนยันแล้ว {confirmedCount} · รอทบทวนทีมย่อย {pendingCount}
            </div>
          </div>
          <div className="p-5">
            <div className="text-xs text-slate-500">เกณฑ์ชั่วโมงเตรียมฝึกงาน</div>
            <div className="mt-1.5 text-2xl font-semibold text-slate-900 font-mono tabular-nums">
              30 ชั่วโมง
            </div>
            <div className="mt-1 text-xs text-slate-600 tabular-nums">
              ม. 12 ชม. / คณะ 6 ชม. / สาขา 12 ชม.
            </div>
          </div>
          <div className="p-5">
            <div className="text-xs text-slate-500">กลุ่มผู้ใช้งานและระบบเชื่อมโยง</div>
            <div className="mt-1.5 text-2xl font-semibold text-slate-900 font-mono tabular-nums">
              {ROLES.length} กลุ่ม
            </div>
            <div className="mt-1 text-xs text-slate-600">
              นิสิต, อ.วิชา, อ.ที่ปรึกษา, Admin, ระบบภายนอก
            </div>
          </div>
          <div className="p-5">
            <div className="text-xs text-slate-500">แผนเปิดใช้งานนำร่อง (Pilot)</div>
            <div className="mt-1.5 text-2xl font-semibold text-slate-900 font-mono">
              {DOCUMENT_INFO.pilotMajors.join(' · ')}
            </div>
            <div className="mt-1 text-xs text-slate-600">
              ขยายผลครบ {DOCUMENT_INFO.majorsAll.length} สาขาในคณะ
            </div>
          </div>
        </div>
      </section>

      {/* Section 1.1: Scope & Rollout */}
      <section className="space-y-4">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="text-xl font-semibold text-slate-900">
            1.1 ขอบเขตระบบและแผนการขยายผล (Scope & Rollout)
          </h2>
          <button
            type="button"
            onClick={() => onJumpToSection('requirements')}
            className="text-xs font-medium text-blue-700 hover:text-blue-900 hover:underline whitespace-nowrap shrink-0"
          >
            ดูข้อกำหนดทั้งหมด →
          </button>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg divide-y divide-slate-200">
          <div className="p-5 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-sm font-medium text-slate-900">วัตถุประสงค์หลักของระบบ</div>
            <div className="md:col-span-2 text-sm text-slate-600 leading-relaxed">
              บริหารจัดการกระบวนการเตรียมความพร้อมก่อนออกฝึกงานและสหกิจศึกษาแบบครบวงจร
              ตั้งแต่การนำเข้ารายชื่อนิสิต ตรวจสะสมชั่วโมงอบรม 3 หมวด ตรวจ Resume คัดเลือกสถานประกอบการจากคลังกลาง
              ออกหนังสือขอความอนุเคราะห์ อนุมัติใบตอบรับ ออกหนังสือส่งตัว ตลอดจนการส่งต่อข้อมูลไปวางแผนนิเทศและระบบสหกิจหลัก
            </div>
          </div>
          <div className="p-5 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-sm font-medium text-slate-900">ขอบเขตสาขาวิชา</div>
            <div className="md:col-span-2 text-sm text-slate-600 leading-relaxed space-y-1.5">
              <p>
                <span className="font-medium text-slate-900">ระยะที่ 1 นำร่อง (Pilot):</span>{' '}
                สาขา <span className="font-mono">{DOCUMENT_INFO.pilotMajors.join(', ')}</span> พร้อมนัดหมายประชุมกลุ่มย่อยเพื่อทบทวนหัวข้อ Checklist และเงื่อนไขที่รอมติเพิ่มเติม
              </p>
              <p>
                <span className="font-medium text-slate-900">ระยะที่ 2 ขยายผลทั้งคณะ:</span>{' '}
                ครอบคลุมทุกสาขา ได้แก่{' '}
                <span className="font-mono">{DOCUMENT_INFO.majorsAll.join(', ')}</span>
              </p>
            </div>
          </div>
          <div className="p-5 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-sm font-medium text-slate-900">ข้อจำกัดและการปรับลดขอบเขต</div>
            <div className="md:col-span-2 text-sm text-slate-600 leading-relaxed">
              ยกเลิกการดึงรูปภาพโปรไฟล์จาก API ของสำนักทะเบียน (REG) โดยเปลี่ยนให้นิสิตอัปโหลดรูปถ่ายปัจจุบันด้วยตนเอง
              แต่ยังคงใช้ข้อมูลจาก REG ในรูปแบบการ Cross-match เพื่อตรวจสอบรายชื่อผู้ลงทะเบียนที่ไม่ได้รับอนุมัติจากคณะ
            </div>
          </div>
        </div>
      </section>

      {/* Section 1.2: Stakeholders & RBAC Matrix */}
      <section className="space-y-4">
        <h2 className="text-xl font-semibold text-slate-900">
          1.2 ผู้มีส่วนได้ส่วนเสียและตารางสิทธิ์การใช้งาน (Stakeholders & Roles)
        </h2>

        <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-600">
                  <th className="py-3 px-4 whitespace-nowrap">รหัส / บทบาท</th>
                  <th className="py-3 px-4 whitespace-nowrap">ผู้ใช้งานอ้างอิงในที่ประชุม</th>
                  <th className="py-3 px-4">หน้าที่และความรับผิดชอบหลัก</th>
                  <th className="py-3 px-4">ขอบเขตสิทธิ์ข้อมูล</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {ROLES.map((role) => (
                  <tr key={role.id} className="hover:bg-slate-50/70 align-top">
                    <td className="py-4 px-4 whitespace-nowrap">
                      <div className="font-mono text-xs text-slate-500">{role.id}</div>
                      <div className="font-semibold text-slate-900 mt-0.5">{role.name}</div>
                    </td>
                    <td className="py-4 px-4 text-slate-600 min-w-[200px]">
                      <div className="font-medium text-slate-800">{role.thaiTitle}</div>
                      <div className="text-xs text-slate-500 mt-1">{role.namedUsers}</div>
                    </td>
                    <td className="py-4 px-4 text-slate-600 min-w-[300px]">
                      <ul className="list-disc pl-4 space-y-1">
                        {role.responsibilities.map((item, idx) => (
                          <li key={idx}>{item}</li>
                        ))}
                      </ul>
                    </td>
                    <td className="py-4 px-4 text-slate-600 min-w-[220px]">{role.accessScope}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
}
