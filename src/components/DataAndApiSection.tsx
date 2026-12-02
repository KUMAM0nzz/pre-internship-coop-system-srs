import { useState } from 'react';
import { DATA_ENTITIES, INTEGRATIONS } from '../data/srsData';

export function DataAndApiSection() {
  const [selectedEntity, setSelectedEntity] = useState<string>(DATA_ENTITIES[0].name);
  const currentEntity =
    DATA_ENTITIES.find((e) => e.name === selectedEntity) ?? DATA_ENTITIES[0];

  return (
    <div className="space-y-10">
      <section className="border-b border-slate-200 pb-6">
        <h1 className="text-2xl font-bold text-slate-900">
          5. โครงสร้างข้อมูลและจุดเชื่อมต่อระบบภายนอก (Data & Integrations)
        </h1>
        <p className="mt-1.5 text-sm text-slate-600 max-w-3xl">
          พจนานุกรมข้อมูลหลัก (Data Dictionary) ที่ต้องปรับเพิ่มหรือแก้ไขตามข้อกำหนดจากที่ประชุม
          พร้อมขอบเขตการเชื่อมต่อกับระบบภายนอก 4 ระบบ
        </p>
      </section>

      {/* Data Dictionary Explorer */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <h2 className="text-lg font-semibold text-slate-900">
            5.1 โครงสร้างข้อมูลหลัก (Data Dictionary)
          </h2>

          <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
            {DATA_ENTITIES.map((entity) => (
              <button
                key={entity.name}
                type="button"
                onClick={() => setSelectedEntity(entity.name)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 font-mono ${
                  selectedEntity === entity.name
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {entity.name}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div className="p-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div>
              <h3 className="text-base font-semibold text-slate-900">
                <span className="font-mono">{currentEntity.name}</span> · {currentEntity.thaiName}
              </h3>
              <p className="text-xs text-slate-600 mt-0.5">{currentEntity.purpose}</p>
            </div>
            <div className="text-xs font-mono text-slate-500 tabular-nums shrink-0">
              {currentEntity.fields.length} Fields
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-600">
                  <th className="py-2.5 px-4 whitespace-nowrap">Field Name</th>
                  <th className="py-2.5 px-4 whitespace-nowrap">Data Type</th>
                  <th className="py-2.5 px-4 whitespace-nowrap">Required</th>
                  <th className="py-2.5 px-4">คำอธิบายและเงื่อนไขการใช้งาน</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {currentEntity.fields.map((field) => (
                  <tr key={field.field} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 font-mono text-xs font-semibold text-slate-900 whitespace-nowrap">
                      {field.field}
                    </td>
                    <td className="py-3 px-4 font-mono text-xs text-blue-700 whitespace-nowrap">
                      {field.type}
                    </td>
                    <td className="py-3 px-4 text-xs whitespace-nowrap">
                      {field.required ? (
                        <span className="text-red-700 font-medium">Required</span>
                      ) : (
                        <span className="text-slate-500">Optional</span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-slate-700">{field.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* External Integrations */}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-slate-900">
          5.2 จุดเชื่อมต่อระบบภายนอก (External Interfaces & Integrations)
        </h2>

        <div className="bg-white border border-slate-200 rounded-lg divide-y divide-slate-200">
          {INTEGRATIONS.map((intg) => (
            <div key={intg.id} className="p-5 grid grid-cols-1 lg:grid-cols-12 gap-4 text-sm">
              <div className="lg:col-span-4">
                <div className="text-xs font-mono text-blue-700 font-semibold">{intg.id}</div>
                <div className="font-semibold text-slate-900 mt-0.5">{intg.systemName}</div>
                <div className="text-xs text-slate-500 mt-1">ผู้รับผิดชอบ: {intg.owner}</div>
              </div>
              <div className="lg:col-span-4 space-y-1">
                <div className="text-xs font-medium text-slate-500">ทิศทางและรูปแบบการเชื่อมต่อ</div>
                <div className="font-medium text-slate-800">{intg.direction}</div>
                <div className="text-xs font-mono text-slate-600">{intg.mechanism}</div>
              </div>
              <div className="lg:col-span-4 space-y-1">
                <div className="text-xs font-medium text-slate-500">วัตถุประสงค์และข้อควรระวัง</div>
                <p className="text-slate-700 leading-relaxed">{intg.purpose}</p>
                <p className="text-xs text-amber-700">{intg.notes}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
