// import React, { useState, useCallback } from "react";
// import { useQuery, useLazyQuery } from "@apollo/client";
// import { VisitSummary, InBody, LabResult, PatientListItem, GetPatientsData, GetPatientsVars, GET_PATIENTS, GetPatientHistoryData, GetPatientHistoryVars, GET_PATIENT_HISTORY } from "./Patienthistoryqueries";
 

// // ════════════════════════════════════════════════════════════════
// //  Helpers
// // ════════════════════════════════════════════════════════════════

// const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "";

// const imgSrc = (path: string) =>
//   path.startsWith("http") ? path : `${BASE_URL}${path}`;

// const formatDate = (iso: string) =>
//   new Date(iso).toLocaleDateString("ar-EG", {
//     year: "numeric",
//     month: "long",
//     day: "numeric",
//   });

// const bmiColor = (bmi?: number) => {
//   if (!bmi) return "#94a3b8";
//   if (bmi < 18.5) return "#60a5fa";
//   if (bmi < 25) return "#34d399";
//   if (bmi < 30) return "#fbbf24";
//   return "#f87171";
// };

// const bmiLabel = (bmi?: number) => {
//   if (!bmi) return "—";
//   if (bmi < 18.5) return "نقص وزن";
//   if (bmi < 25) return "طبيعي";
//   if (bmi < 30) return "زيادة وزن";
//   return "سمنة";
// };

// // ════════════════════════════════════════════════════════════════
// //  Sub-components
// // ════════════════════════════════════════════════════════════════
// const Spinner = () => (
//       <div style={styles.spinnerWrap}>
//     <div style={styles.spinner} />
//   </div>
// );

// const Badge = ({
//   label,
//   color = "#6366f1",
// }: {
//   label: string;
//   color?: string;
// }) => (
//   <span
//     style={{
//       ...styles.badge,
//       background: color + "22",
//       color,
//       border: `1px solid ${color}44`,
//     }}
//   >
//     {label}
//   </span>
// );

// // ── Vitals Card ────────────────────────────────────────────────
// const VitalsCard = ({ vitals }: { vitals: NonNullable<VisitSummary["vitals"]> }) => {
//   const items = [
//     { label: "الوزن", value: vitals.weight ? `${vitals.weight} كجم` : null, icon: "⚖️" },
//     { label: "الطول", value: vitals.height ? `${vitals.height} سم` : null, icon: "📏" },
//     { label: "ضغط الدم", value: vitals.bloodPressure, icon: "🩺" },
//     { label: "معدل القلب", value: vitals.heartRate ? `${vitals.heartRate} نبضة/د` : null, icon: "❤️" },
//     { label: "الحرارة", value: vitals.temperature ? `${vitals.temperature}°م` : null, icon: "🌡️" },
//     { label: "الأكسجين", value: vitals.oxygenSaturation ? `${vitals.oxygenSaturation}%` : null, icon: "💨" },
//     { label: "محيط الخصر", value: vitals.waistCircumference ? `${vitals.waistCircumference} سم` : null, icon: "📐" },
//     { label: "محيط الأرداف", value: vitals.hipCircumference ? `${vitals.hipCircumference} سم` : null, icon: "📐" },
//   ].filter((i) => i.value);

//   if (!items.length) return null;

//   return (
//     <div style={styles.sectionCard}>
//       <div style={styles.sectionHeader}>
//         <span style={styles.sectionIcon}>🩺</span>
//         <span style={styles.sectionTitle}>العلامات الحيوية</span>
//       </div>
//       <div style={styles.vitalsGrid}>
//         {items.map((item) => (
//           <div key={item.label} style={styles.vitalItem}>
//             <span style={styles.vitalIcon}>{item.icon}</span>
//             <div>
//               <div style={styles.vitalLabel}>{item.label}</div>
//               <div style={styles.vitalValue}>{item.value}</div>
//             </div>
//           </div>
//         ))}
//       </div>
//     </div>
//   );
// };

// // ── InBody Card ────────────────────────────────────────────────
// const InBodyCard = ({ inBody }: { inBody: InBody }) => {
//   const bmiVal = inBody.bmi ?? 0;
//   const fatPct = inBody.percentBodyFat ?? 0;

//   return (
//     <div style={styles.sectionCard}>
//       <div style={styles.sectionHeader}>
//         <span style={styles.sectionIcon}>📊</span>
//         <span style={styles.sectionTitle}>تحليل تركيب الجسم (InBody)</span>
//       </div>
//       <div style={styles.inBodyGrid}>
//         {/* BMI Gauge */}
//         <div style={styles.inBodyGauge}>
//           <div
//             style={{
//               ...styles.gaugeDot,
//               background: bmiColor(bmiVal),
//               boxShadow: `0 0 16px ${bmiColor(bmiVal)}66`,
//             }}
//           >
//             {bmiVal.toFixed(1)}
//           </div>
//           <div style={styles.gaugeLabel}>BMI</div>
//           <Badge label={bmiLabel(bmiVal)} color={bmiColor(bmiVal)} />
//         </div>

//         {/* Stats */}
//         <div style={styles.inBodyStats}>
//           {[
//             { label: "الوزن", value: `${inBody.weight} كجم` },
//             { label: "الدهون", value: inBody.bodyFatMass ? `${inBody.bodyFatMass} كجم` : "—" },
//             { label: "% الدهون", value: `${fatPct.toFixed(1)}%` },
//             { label: "كتلة العضل", value: inBody.skeletalMuscleMass ? `${inBody.skeletalMuscleMass} كجم` : "—" },
//             { label: "الدهون الحشوية", value: inBody.visceralFatLevel ?? "—" },
//             { label: "معدل الأيض", value: inBody.basalMetabolicRate ? `${inBody.basalMetabolicRate} سعر` : "—" },
//             { label: "الوزن المثالي", value: inBody.idealBodyWeight ? `${inBody.idealBodyWeight} كجم` : "—" },
//             { label: "الماء الكلي", value: inBody.totalBodyWater ? `${inBody.totalBodyWater} لتر` : "—" },
//           ].map((s) => (
//             <div key={s.label} style={styles.inBodyStat}>
//               <span style={styles.inBodyStatLabel}>{s.label}</span>
//               <span style={styles.inBodyStatValue}>{String(s.value)}</span>
//             </div>
//           ))}
//         </div>
//       </div>

//       {/* Fat % Bar */}
//       <div style={{ marginTop: 12 }}>
//         <div style={styles.barLabel}>
//           <span>نسبة الدهون</span>
//           <span>{fatPct.toFixed(1)}%</span>
//         </div>
//         <div style={styles.barTrack}>
//           <div
//             style={{
//               ...styles.barFill,
//               width: `${Math.min(fatPct, 100)}%`,
//               background:
//                 fatPct < 20
//                   ? "#34d399"
//                   : fatPct < 30
//                   ? "#fbbf24"
//                   : "#f87171",
//             }}
//           />
//         </div>
//       </div>
//     </div>
//   );
// };

// // ── Labs Card ────────────────────────────────────────────────
// const LabsCard = ({ labs }: { labs: LabResult[] }) => {
//   const grouped = labs.reduce<Record<string, LabResult[]>>((acc, l) => {
//     const cat = l.category ?? "أخرى";
//     if (!acc[cat]) acc[cat] = [];
//     acc[cat].push(l);
//     return acc;
//   }, {});

//   return (
//     <div style={styles.sectionCard}>
//       <div style={styles.sectionHeader}>
//         <span style={styles.sectionIcon}>🧪</span>
//         <span style={styles.sectionTitle}>نتائج التحاليل</span>
//         <Badge label={`${labs.length} تحليل`} color="#6366f1" />
//       </div>
//       {Object.entries(grouped).map(([cat, items]) => (
//         <div key={cat} style={{ marginBottom: 12 }}>
//           <div style={styles.labCategory}>{cat}</div>
//           <div style={styles.labTable}>
//             {items.map((lab, i) => (
//               <div
//                 key={i}
//                 style={{
//                   ...styles.labRow,
// background: i % 2 === 0 ? "#f8fafc" : "transparent",
//                 }}
//               >
//                 <div style={styles.labName}>{lab.testName}</div>
//                 <div style={styles.labValue}>{lab.resultValue}</div>
//                 <div style={styles.labRef}>
//                   {lab.referenceRange ? `المرجع: ${lab.referenceRange}` : ""}
//                   {lab.unit ? ` ${lab.unit}` : ""}
//                 </div>
//                 {lab.doctorNotes && (
//                   <div style={styles.labNotes}>📝 {lab.doctorNotes}</div>
//                 )}
//                 {lab.attachmentPath && (
//                   <a
//                     href={imgSrc(lab.attachmentPath)}
//                     target="_blank"
//                     rel="noreferrer"
//                     style={styles.attachLink}
//                   >
//                     📎 عرض المرفق
//                   </a>
//                 )}
//               </div>
//             ))}
//           </div>
//         </div>
//       ))}
//     </div>
//   );
// };

// // ── Imagings Card ─────────────────────────────────────────────
// const ImagingsCard = ({
//   imagings,
// }: {
//   imagings: VisitSummary["imagings"];
// }) => (
//   <div style={styles.sectionCard}>
//     <div style={styles.sectionHeader}>
//       <span style={styles.sectionIcon}>🩻</span>
//       <span style={styles.sectionTitle}>نتائج الأشعة</span>
//       <Badge label={`${imagings.length} أشعة`} color="#0ea5e9" />
//     </div>
//     <div style={styles.imagingGrid}>
//       {imagings.map((img, i) => (
//         <div key={i} style={styles.imagingCard}>
//           {img.attachmentPath ? (
//             <a href={imgSrc(img.attachmentPath)} target="_blank" rel="noreferrer">
//               <img
//                 src={imgSrc(img.attachmentPath)}
//                 alt={img.typeName}
//                 style={styles.imagingThumb}
//                 onError={(e) => {
//                   (e.target as HTMLImageElement).style.display = "none";
//                 }}
//               />
//             </a>
//           ) : (
//             <div style={styles.imagingPlaceholder}>🩻</div>
//           )}
//           <div style={styles.imagingType}>{img.typeName}</div>
//           <div style={styles.imagingFinding}>{img.findingDescription}</div>
//         </div>
//       ))}
//     </div>
//   </div>
// );
// //--------------------------

// // ── Lightbox ──────────────────────────────────────────────────
// const Lightbox = ({ src, onClose }: { src: string; onClose: () => void }) => {
//   const [zoom, setZoom] = useState(1);

//   return (
//     <div
//       onClick={onClose}
//       style={{
//         position: "fixed",
//         inset: 0,
//         background: "#000000cc",
//         zIndex: 9999,
//         display: "flex",
//         alignItems: "center",
//         justifyContent: "center",
//       }}
//     >
//       {/* الصورة */}
//       <div
//         onClick={(e) => e.stopPropagation()}
//         style={{
//           position: "relative",
//           maxWidth: "90vw",
//           maxHeight: "90vh",
//           background: "#ffffff",
//           borderRadius: 16,
//           overflow: "hidden",
//           boxShadow: "0 25px 60px #00000066",
//         }}
//       >
//         <img
//           src={src}
//           style={{
//             display: "block",
//             maxWidth: "80vw",
//             maxHeight: "80vh",
//             transform: `scale(${zoom})`,
//             transformOrigin: "center",
//             transition: "transform 0.2s",
//           }}
//         />

//         {/* أزرار التحكم */}
//         <div
//           style={{
//             position: "absolute",
//             bottom: 12,
//             left: "50%",
//             transform: "translateX(-50%)",
//             display: "flex",
//             gap: 8,
//             background: "#ffffffcc",
//             borderRadius: 999,
//             padding: "6px 12px",
//             backdropFilter: "blur(8px)",
//           }}
//         >
//           <button
//             onClick={() => setZoom((z) => Math.max(0.5, z - 0.25))}
//             style={lbBtn}
//           >
//             🔍−
//           </button>
//           <button onClick={() => setZoom(1)} style={lbBtn}>
//             ↺
//           </button>
//           <button
//             onClick={() => setZoom((z) => Math.min(3, z + 0.25))}
//             style={lbBtn}
//           >
//             🔍+
//           </button>
//           <a href={src} download style={lbBtn}>
//             ⬇
//           </a>
//         </div>

//         {/* زر الإغلاق */}
//         <button
//           onClick={onClose}
//           style={{
//             position: "absolute",
//             top: 10,
//             left: 10,
//             background: "#ffffff",
//             border: "1px solid #e2e8f0",
//             borderRadius: "50%",
//             width: 32,
//             height: 32,
//             cursor: "pointer",
//             fontSize: 16,
//             display: "flex",
//             alignItems: "center",
//             justifyContent: "center",
//             boxShadow: "0 2px 8px #00000022",
//           }}
//         >
//           ✕
//         </button>
//       </div>
//     </div>
//   );
// };

// const lbBtn: React.CSSProperties = {
//   background: "transparent",
//   border: "none",
//   cursor: "pointer",
//   fontSize: 16,
//   padding: "4px 8px",
//   borderRadius: 8,
//   color: "#1e293b",
// };


// ////////
// // ── Prescriptions Card ────────────────────────────────────────
// const PrescriptionsCard = ({
//   prescriptions,
// }: {
//   prescriptions: VisitSummary["prescriptions"];
// }) => (
//   <div style={styles.sectionCard}>
//     <div style={styles.sectionHeader}>
//       <span style={styles.sectionIcon}>💊</span>
//       <span style={styles.sectionTitle}>الوصفات الطبية</span>
//     </div>
//     {prescriptions.map((presc, pi) => (
//       <div key={pi} style={{ marginBottom: 16 }}>
//         <div style={styles.prescDate}>{formatDate(presc.prescriptionDate)}</div>
//         <div style={styles.drugList}>
//           {presc.items.map((item, ii) => (
//             <div key={ii} style={styles.drugCard}>
//               <div style={styles.drugName}>{item.drugName}</div>
//               <div style={styles.drugDetails}>
//                 <span>💉 {item.dosage}</span>
//                 <span>🕐 {item.frequency}</span>
//                 <span>📅 {item.duration}</span>
//               </div>
//               {item.notes && (
//                 <div style={styles.drugNotes}>📝 {item.notes}</div>
//               )}
//             </div>
//           ))}
//         </div>
//       </div>
//     ))}
//   </div>
// );

// // ── Attachments Card ──────────────────────────────────────────
// const AttachmentsCard = ({
//   attachments,
// }: {
//   attachments: VisitSummary["attachments"];
// }) => (
//   <div style={styles.sectionCard}>
//     <div style={styles.sectionHeader}>
//       <span style={styles.sectionIcon}>📎</span>
//       <span style={styles.sectionTitle}>المرفقات العامة</span>
//     </div>
//     <div style={styles.attachGrid}>
//       {attachments.map((att) => {
//         const isImage = [".jpg", ".jpeg", ".png", ".webp"].some((ext) =>
//           att.fileName.toLowerCase().endsWith(ext)
//         );
//         return (
//           <a
//             key={att.attachmentID}
//             href={imgSrc(att.filePath)}
//             target="_blank"
//             rel="noreferrer"
//             style={styles.attachCard}
//           >
//             {isImage ? (
//               <img
//                 src={imgSrc(att.filePath)}
//                 alt={att.fileName}
//                 style={styles.attachThumb}
//               />
//             ) : (
//               <div style={styles.attachIcon}>📄</div>
//             )}
//             <div style={styles.attachName}>{att.fileName}</div>
//             {att.fileSizeKB && (
//               <div style={styles.attachSize}>{att.fileSizeKB} KB</div>
//             )}
//           </a>
//         );
//       })}
//     </div>
//   </div>
// );

// // ── Visit Card ────────────────────────────────────────────────
// const VisitCard = ({
//   visit,
//   index,
// }: {
//   visit: VisitSummary;
//   index: number;
// }) => {
//   const [open, setOpen] = useState(index === 0);

//   const hasContent =
//     visit.vitals ||
//     visit.inBody ||
//     visit.labs.length > 0 ||
//     visit.imagings.length > 0 ||
//     visit.prescriptions.length > 0 ||
//     visit.attachments.length > 0;

//   return (
//     <div style={styles.visitCard}>
//       {/* Timeline dot */}
//       <div style={styles.timelineDot}>
//         <div style={styles.timelineDotInner} />
//       </div>

//       {/* Header */}
//       <button
//         onClick={() => setOpen((p) => !p)}
//         style={styles.visitHeader}
//         aria-expanded={open}
//       >
//         <div style={styles.visitHeaderLeft}>
//           <div style={styles.visitDate}>{formatDate(visit.recordDate)}</div>
//           <div style={styles.visitBadges}>
//             {visit.labs.length > 0 && (
//               <Badge label={`${visit.labs.length} تحليل`} color="#6366f1" />
//             )}
//             {visit.imagings.length > 0 && (
//               <Badge label={`${visit.imagings.length} أشعة`} color="#0ea5e9" />
//             )}
//             {visit.prescriptions.length > 0 && (
//               <Badge label="وصفة" color="#10b981" />
//             )}
//             {visit.inBody && <Badge label="InBody" color="#f59e0b" />}
//           </div>
//         </div>
//         <div style={styles.visitChevron}>{open ? "▲" : "▼"}</div>
//       </button>

//       {/* Complaint & Diagnosis */}
//       {(visit.chiefComplaint || visit.diagnosis) && (
//         <div style={styles.visitDiag}>
//           {visit.chiefComplaint && (
//             <div>
//               <span style={styles.diagLabel}>الشكوى: </span>
//               <span style={styles.diagText}>{visit.chiefComplaint}</span>
//             </div>
//           )}
//           {visit.diagnosis && (
//             <div style={{ marginTop: 4 }}>
//               <span style={styles.diagLabel}>التشخيص: </span>
//               <span style={styles.diagText}>{visit.diagnosis}</span>
//             </div>
//           )}
//         </div>
//       )}

//       {/* Expandable Content */}
//       {open && hasContent && (
//         <div style={styles.visitContent}>
//           {visit.vitals && <VitalsCard vitals={visit.vitals} />}
//           {visit.inBody && <InBodyCard inBody={visit.inBody} />}
//           {visit.labs.length > 0 && <LabsCard labs={visit.labs} />}
//           {visit.imagings.length > 0 && (
//             <ImagingsCard imagings={visit.imagings} />
//           )}
//           {visit.prescriptions.length > 0 && (
//             <PrescriptionsCard prescriptions={visit.prescriptions} />
//           )}
//           {visit.attachments.length > 0 && (
//             <AttachmentsCard attachments={visit.attachments} />
//           )}
//         </div>
//       )}
//     </div>
//   );
// };

// // ════════════════════════════════════════════════════════════════
// //  Main Page
// // ════════════════════════════════════════════════════════════════

// const PatientHistoryPage: React.FC = () => {
//   const [searchTerm, setSearchTerm] = useState("");
//   const [debouncedSearch, setDebouncedSearch] = useState("");
//   const [selectedPatient, setSelectedPatient] = useState<PatientListItem | null>(null);

//   // Debounce search
//   const handleSearch = useCallback((val: string) => {
//     setSearchTerm(val);
//     clearTimeout((window as any).__searchTimer);
//     (window as any).__searchTimer = setTimeout(() => {
//       setDebouncedSearch(val);
//     }, 400);
//   }, []);

//   // Patients list query
//   const { data: patientsData, loading: patientsLoading } = useQuery<
//     GetPatientsData,
//     GetPatientsVars
//   >(GET_PATIENTS, {
//     variables: { search: debouncedSearch, page: 1, pageSize: 30 },
//     fetchPolicy: "cache-and-network",
//   });

//   // Patient history lazy query
//   const [fetchHistory, { data: historyData, loading: historyLoading }] =
//     useLazyQuery<GetPatientHistoryData, GetPatientHistoryVars>(
//       GET_PATIENT_HISTORY,
//       { fetchPolicy: "cache-and-network" }
//     );

//   const handleSelectPatient = (patient: PatientListItem) => {
//     setSelectedPatient(patient);
//     fetchHistory({ variables: { patientId: patient.patientID } });
//   };

//   const history = historyData?.patientHistory;
//   const patients = patientsData?.patients ?? [];

//   return (
//     <div style={styles.page} dir="rtl">
//       {/* ── Sidebar ─────────────────────────────────────────── */}
//       <aside style={styles.sidebar}>
//         <div style={styles.sidebarHeader}>
//           <div style={styles.sidebarTitle}>سجلات المرضى</div>
//           <div style={styles.sidebarSub}>اختر مريضاً لعرض تاريخه الطبي</div>
//         </div>

//         <div style={styles.searchWrap}>
//           <span style={styles.searchIcon}>🔍</span>
//           <input
//             style={styles.searchInput}
//             placeholder="ابحث بالاسم أو الهاتف..."
//             value={searchTerm}
//             onChange={(e) => handleSearch(e.target.value)}
//             autoComplete="off"
//           />
//         </div>

//         {patientsLoading && <Spinner />}

//         <div style={styles.patientList}>
//           {patients.map((p) => {
//             const isActive = selectedPatient?.patientID === p.patientID;
//             return (
//               <button
//                 key={p.patientID}
//                 onClick={() => handleSelectPatient(p)}
//                 style={{
//                   ...styles.patientItem,
//                   ...(isActive ? styles.patientItemActive : {}),
//                 }}
//               >
//                 {/* Avatar */}
//                 <div
//                   style={{
//                     ...styles.avatar,
//                     background: isActive
//                       ? "#6366f1"
//                       : p.gender === "Male"
//                       ? "#0ea5e9"
//                       : "#ec4899",
//                   }}
//                 >
//                   {p.fullName.charAt(0)}
//                 </div>
//                 <div style={styles.patientInfo}>
//                   <div style={styles.patientName}>{p.fullName}</div>
//                   <div style={styles.patientMeta}>
//                     {p.age} سنة
//                     {p.phoneNumber && ` · ${p.phoneNumber}`}
//                   </div>
//                   {p.lastVisitDate && (
//                     <div style={styles.patientLastVisit}>
//                       آخر زيارة: {new Date(p.lastVisitDate).toLocaleDateString("ar-EG")}
//                     </div>
//                   )}
//                 </div>
//               </button>
//             );
//           })}

//           {!patientsLoading && patients.length === 0 && (
//             <div style={styles.empty}>لا يوجد مرضى</div>
//           )}
//         </div>
//       </aside>

//       {/* ── Main Content ──────────────────────────────────── */}
//       <main style={styles.main}>
//         {!selectedPatient ? (
//           <div style={styles.placeholder}>
//             <div style={styles.placeholderIcon}>🏥</div>
//             <div style={styles.placeholderText}>
//               اختر مريضاً من القائمة لعرض سجلاته الطبية
//             </div>
//           </div>
//         ) : historyLoading ? (
//           <div style={styles.loadingWrap}>
//             <Spinner />
//             <div style={styles.loadingText}>جاري تحميل السجلات...</div>
//           </div>
//         ) : history ? (
//           <>
//             {/* Patient Header */}
//             <div style={styles.patientHeader}>
//               <div
//                 style={{
//                   ...styles.avatarLg,
//                   background:
//                     history.gender === "Male" ? "#0ea5e9" : "#ec4899",
//                 }}
//               >
//                 {history.fullName.charAt(0)}
//               </div>
//               <div style={styles.patientHeaderInfo}>
//                 <h1 style={styles.patientHeaderName}>{history.fullName}</h1>
//                 <div style={styles.patientHeaderMeta}>
//                   <span>{history.age} سنة</span>
//                   {history.phoneNumber && <span>· {history.phoneNumber}</span>}
//                   {history.address && <span>· {history.address}</span>}
//                 </div>
//                 {history.medicationAllergies && (
//                   <div style={styles.allergyBadge}>
//                     ⚠️ حساسية: {history.medicationAllergies}
//                   </div>
//                 )}
//                 {history.medicalHistory && (
//                   <div style={styles.historyNote}>
//                     📋 {history.medicalHistory}
//                   </div>
//                 )}
//               </div>
//               <div style={styles.visitCount}>
//                 <span style={styles.visitCountNum}>{history.visits.length}</span>
//                 <span style={styles.visitCountLabel}>زيارة</span>
//               </div>
//             </div>

//             {/* Visits Timeline */}
//             <div style={styles.timeline}>
//               {history.visits.length === 0 ? (
//                 <div style={styles.empty}>لا يوجد زيارات مسجلة</div>
//               ) : (
//                 history.visits.map((visit, i) => (
//                   <VisitCard key={visit.recordID} visit={visit} index={i} />
//                 ))
//               )}
//             </div>
//           </>
//         ) : (
//           <div style={styles.empty}>لم يتم العثور على بيانات المريض</div>
//         )}
//       </main>
//     </div>
//   );
// };

// export default PatientHistoryPage;

// // ════════════════════════════════════════════════════════════════
// //  Styles (CSS-in-JS)
// // ════════════════════════════════════════════════════════════════

// const styles: Record<string, React.CSSProperties> = {
//   page: {
//     display: "flex",
//     height: "100vh",
//     background: "#f1f5f9",
//     color: "#1e293b",
//     fontFamily: "'Cairo', 'Tajawal', sans-serif",
//     overflow: "hidden",
//   },
//   sidebar: {
//     width: 320,
//     minWidth: 320,
//     borderLeft: "1px solid #e2e8f0",
//     display: "flex",
//     flexDirection: "column",
//     background: "#ffffff",
//     overflow: "hidden",
//     boxShadow: "2px 0 8px #0000000a",
//   },
//   sidebarHeader: {
//     padding: "24px 20px 16px",
//     borderBottom: "1px solid #e2e8f0",
//   },
//   sidebarTitle: {
//     fontSize: 20,
//     fontWeight: 700,
//     color: "#0f172a",
//     letterSpacing: "-0.3px",
//   },
//   sidebarSub: {
//     fontSize: 13,
//     color: "#94a3b8",
//     marginTop: 4,
//   },
//   searchWrap: {
//     padding: "12px 16px",
//     position: "relative",
//     borderBottom: "1px solid #e2e8f0",
//   },
//   searchIcon: {
//     position: "absolute",
//     right: 28,
//     top: "50%",
//     transform: "translateY(-50%)",
//     fontSize: 14,
//     pointerEvents: "none",
//   },
//   searchInput: {
//     width: "100%",
//     padding: "9px 36px 9px 12px",
//     background: "#f8fafc",
//     border: "1px solid #e2e8f0",
//     borderRadius: 10,
//     color: "#1e293b",
//     fontSize: 14,
//     outline: "none",
//     boxSizing: "border-box",
//     direction: "rtl",
//   },
//   patientList: {
//     flex: 1,
//     overflowY: "auto",
//     padding: "8px 0",
//   },
//   patientItem: {
//     display: "flex",
//     alignItems: "center",
//     gap: 12,
//     width: "100%",
//     padding: "12px 16px",
//     background: "transparent",
//     border: "none",
//     borderBottom: "1px solid #f1f5f9",
//     cursor: "pointer",
//     textAlign: "right",
//     color: "#1e293b",
//     transition: "background 0.15s",
//   },
//   patientItemActive: {
//     background: "#6366f110",
//     borderRight: "3px solid #6366f1",
//   },
//   avatar: {
//     width: 40,
//     height: 40,
//     borderRadius: "50%",
//     display: "flex",
//     alignItems: "center",
//     justifyContent: "center",
//     fontSize: 16,
//     fontWeight: 700,
//     color: "#fff",
//     flexShrink: 0,
//   },
//   patientInfo: { flex: 1, minWidth: 0 },
//   patientName: {
//     fontSize: 15,
//     fontWeight: 600,
//     color: "#0f172a",
//     whiteSpace: "nowrap",
//     overflow: "hidden",
//     textOverflow: "ellipsis",
//   },
//   patientMeta: { fontSize: 12, color: "#64748b", marginTop: 2 },
//   patientLastVisit: { fontSize: 11, color: "#94a3b8", marginTop: 2 },
//   main: {
//     flex: 1,
//     overflowY: "auto",
//     padding: "0 0 40px",
//   },
//   placeholder: {
//     display: "flex",
//     flexDirection: "column",
//     alignItems: "center",
//     justifyContent: "center",
//     height: "100%",
//     color: "#94a3b8",
//   },
//   placeholderIcon: { fontSize: 56, marginBottom: 16 },
//   placeholderText: { fontSize: 16, color: "#94a3b8" },
//   loadingWrap: {
//     display: "flex",
//     flexDirection: "column",
//     alignItems: "center",
//     justifyContent: "center",
//     height: "100%",
//     gap: 16,
//   },
//   loadingText: { color: "#94a3b8", fontSize: 15 },
//   spinnerWrap: {
//     display: "flex",
//     justifyContent: "center",
//     padding: 24,
//   },
//   spinner: {
//     width: 32,
//     height: 32,
//     border: "3px solid #e2e8f0",
//     borderTop: "3px solid #6366f1",
//     borderRadius: "50%",
//     animation: "spin 0.8s linear infinite",
//   },
//   patientHeader: {
//     display: "flex",
//     alignItems: "flex-start",
//     gap: 16,
//     padding: "28px 32px 24px",
//     background: "#ffffff",
//     borderBottom: "1px solid #e2e8f0",
//     position: "sticky",
//     top: 0,
//     zIndex: 10,
//     boxShadow: "0 2px 8px #0000000a",
//   },
//   avatarLg: {
//     width: 56,
//     height: 56,
//     borderRadius: "50%",
//     display: "flex",
//     alignItems: "center",
//     justifyContent: "center",
//     fontSize: 22,
//     fontWeight: 700,
//     color: "#fff",
//     flexShrink: 0,
//   },
//   patientHeaderInfo: { flex: 1 },
//   patientHeaderName: {
//     fontSize: 22,
//     fontWeight: 700,
//     color: "#0f172a",
//     margin: 0,
//     letterSpacing: "-0.3px",
//   },
//   patientHeaderMeta: {
//     fontSize: 14,
//     color: "#64748b",
//     marginTop: 4,
//     display: "flex",
//     gap: 8,
//     flexWrap: "wrap",
//   },
//   allergyBadge: {
//     display: "inline-block",
//     marginTop: 8,
//     padding: "4px 10px",
//     background: "#fef2f2",
//     border: "1px solid #fecaca",
//     borderRadius: 8,
//     fontSize: 13,
//     color: "#ef4444",
//   },
//   historyNote: {
//     marginTop: 6,
//     fontSize: 13,
//     color: "#94a3b8",
//   },
//   visitCount: {
//     display: "flex",
//     flexDirection: "column",
//     alignItems: "center",
//     background: "#f5f3ff",
//     border: "1px solid #ddd6fe",
//     borderRadius: 12,
//     padding: "10px 18px",
//   },
//   visitCountNum: { fontSize: 28, fontWeight: 700, color: "#6366f1" },
//   visitCountLabel: { fontSize: 12, color: "#8b5cf6", marginTop: 2 },
//   timeline: {
//     padding: "24px 32px",
//     position: "relative",
//   },
//   visitCard: {
//     position: "relative",
//     marginBottom: 16,
//     paddingRight: 28,
//     borderRight: "2px solid #e2e8f0",
//   },
//   timelineDot: {
//     position: "absolute",
//     right: -7,
//     top: 22,
//     width: 12,
//     height: 12,
//     borderRadius: "50%",
//     background: "#ffffff",
//     border: "2px solid #6366f1",
//     display: "flex",
//     alignItems: "center",
//     justifyContent: "center",
//   },
//   timelineDotInner: {
//     width: 4,
//     height: 4,
//     borderRadius: "50%",
//     background: "#6366f1",
//   },
//   visitHeader: {
//     display: "flex",
//     alignItems: "center",
//     justifyContent: "space-between",
//     width: "100%",
//     padding: "14px 16px",
//     background: "#ffffff",
//     border: "1px solid #e2e8f0",
//     borderRadius: 12,
//     cursor: "pointer",
//     color: "#1e293b",
//     textAlign: "right",
//     transition: "background 0.15s",
//     boxShadow: "0 1px 4px #0000000a",
//   },
//   visitHeaderLeft: { display: "flex", flexDirection: "column", gap: 6 },
//   visitDate: { fontSize: 15, fontWeight: 600, color: "#0f172a" },
//   visitBadges: { display: "flex", gap: 6, flexWrap: "wrap" },
//   visitChevron: { color: "#94a3b8", fontSize: 12 },
//   visitDiag: {
//     padding: "10px 16px",
//     background: "#f8fafc",
//     borderRadius: "0 0 8px 8px",
//     borderBottom: "1px solid #e2e8f0",
//     marginBottom: 8,
//   },
//   diagLabel: { fontSize: 13, color: "#94a3b8", fontWeight: 600 },
//   diagText: { fontSize: 14, color: "#334155" },
//   visitContent: {
//     display: "flex",
//     flexDirection: "column",
//     gap: 12,
//     marginTop: 8,
//   },
//   sectionCard: {
//     background: "#ffffff",
//     border: "1px solid #e2e8f0",
//     borderRadius: 12,
//     padding: "16px 18px",
//     boxShadow: "0 1px 4px #0000000a",
//   },
//   sectionHeader: {
//     display: "flex",
//     alignItems: "center",
//     gap: 8,
//     marginBottom: 14,
//     flexWrap: "wrap",
//   },
//   sectionIcon: { fontSize: 18 },
//   sectionTitle: {
//     fontSize: 15,
//     fontWeight: 700,
//     color: "#0f172a",
//     flex: 1,
//   },
//   badge: {
//     display: "inline-block",
//     padding: "2px 8px",
//     borderRadius: 6,
//     fontSize: 12,
//     fontWeight: 600,
//   },
//   vitalsGrid: {
//     display: "grid",
//     gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))",
//     gap: 10,
//   },
//   vitalItem: {
//     display: "flex",
//     alignItems: "center",
//     gap: 8,
//     background: "#f8fafc",
//     borderRadius: 10,
//     padding: "10px 12px",
//     border: "1px solid #e2e8f0",
//   },
//   vitalIcon: { fontSize: 18 },
//   vitalLabel: { fontSize: 11, color: "#94a3b8" },
//   vitalValue: { fontSize: 15, fontWeight: 600, color: "#1e293b", marginTop: 2 },
//   inBodyGrid: { display: "flex", gap: 16, flexWrap: "wrap" },
//   inBodyGauge: {
//     display: "flex",
//     flexDirection: "column",
//     alignItems: "center",
//     gap: 6,
//     minWidth: 80,
//   },
//   gaugeDot: {
//     width: 64,
//     height: 64,
//     borderRadius: "50%",
//     display: "flex",
//     alignItems: "center",
//     justifyContent: "center",
//     fontSize: 16,
//     fontWeight: 700,
//     color: "#fff",
//   },
//   gaugeLabel: { fontSize: 12, color: "#94a3b8" },
//   inBodyStats: {
//     flex: 1,
//     display: "grid",
//     gridTemplateColumns: "repeat(auto-fill, minmax(130px, 1fr))",
//     gap: 8,
//   },
//   inBodyStat: {
//     display: "flex",
//     justifyContent: "space-between",
//     padding: "6px 10px",
//     background: "#f8fafc",
//     borderRadius: 8,
//     border: "1px solid #e2e8f0",
//     fontSize: 13,
//   },
//   inBodyStatLabel: { color: "#94a3b8" },
//   inBodyStatValue: { color: "#1e293b", fontWeight: 600 },
//   barLabel: {
//     display: "flex",
//     justifyContent: "space-between",
//     fontSize: 12,
//     color: "#94a3b8",
//     marginBottom: 4,
//   },
//   barTrack: {
//     height: 6,
//     background: "#e2e8f0",
//     borderRadius: 4,
//     overflow: "hidden",
//   },
//   barFill: {
//     height: "100%",
//     borderRadius: 4,
//     transition: "width 0.6s ease",
//   },
//   labCategory: {
//     fontSize: 12,
//     fontWeight: 700,
//     color: "#6366f1",
//     letterSpacing: "0.5px",
//     textTransform: "uppercase",
//     marginBottom: 6,
//     paddingBottom: 4,
//     borderBottom: "1px solid #e0e7ff",
//   },
//   labTable: { borderRadius: 8, overflow: "hidden", border: "1px solid #e2e8f0" },
//   labRow: {
//     display: "grid",
//     gridTemplateColumns: "2fr 1fr 2fr",
//     gap: 8,
//     padding: "8px 12px",
//     alignItems: "center",
//     borderBottom: "1px solid #f1f5f9",
//     flexWrap: "wrap" as const,
//   },
//   labName: { fontSize: 14, color: "#334155" },
//   labValue: { fontSize: 14, fontWeight: 700, color: "#0f172a" },
//   labRef: { fontSize: 12, color: "#94a3b8" },
//   labNotes: {
//     gridColumn: "1 / -1",
//     fontSize: 12,
//     color: "#64748b",
//     fontStyle: "italic",
//     padding: "4px 0 0",
//   },
//   attachLink: {
//     gridColumn: "1 / -1",
//     fontSize: 12,
//     color: "#6366f1",
//     textDecoration: "none",
//   },
//   imagingGrid: {
//     display: "grid",
//     gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))",
//     gap: 12,
//   },
//   imagingCard: {
//     background: "#f8fafc",
//     border: "1px solid #e2e8f0",
//     borderRadius: 10,
//     overflow: "hidden",
//     display: "flex",
//     flexDirection: "column",
//   },
//   imagingThumb: {
//     width: "100%",
//     height: 120,
//     objectFit: "cover" as const,
//     display: "block",
//   },
//   imagingPlaceholder: {
//     height: 120,
//     display: "flex",
//     alignItems: "center",
//     justifyContent: "center",
//     fontSize: 40,
//     background: "#e2e8f0",
//   },
//   imagingType: {
//     fontSize: 13,
//     fontWeight: 700,
//     color: "#0ea5e9",
//     padding: "8px 10px 4px",
//   },
//   imagingFinding: {
//     fontSize: 12,
//     color: "#64748b",
//     padding: "0 10px 10px",
//     lineHeight: 1.5,
//   },
//   prescDate: {
//     fontSize: 13,
//     color: "#94a3b8",
//     marginBottom: 8,
//   },
//   drugList: { display: "flex", flexDirection: "column", gap: 8 },
//   drugCard: {
//     background: "#f8fafc",
//     border: "1px solid #e2e8f0",
//     borderRadius: 10,
//     padding: "10px 14px",
//   },
//   drugName: { fontSize: 15, fontWeight: 700, color: "#059669", marginBottom: 6 },
//   drugDetails: {
//     display: "flex",
//     gap: 12,
//     flexWrap: "wrap" as const,
//     fontSize: 13,
//     color: "#64748b",
//   },
//   drugNotes: {
//     marginTop: 6,
//     fontSize: 12,
//     color: "#94a3b8",
//     fontStyle: "italic",
//   },
//   attachGrid: {
//     display: "grid",
//     gridTemplateColumns: "repeat(auto-fill, minmax(120px, 1fr))",
//     gap: 10,
//   },
//   attachCard: {
//     display: "block",
//     background: "#f8fafc",
//     border: "1px solid #e2e8f0",
//     borderRadius: 10,
//     overflow: "hidden",
//     textDecoration: "none",
//     color: "inherit",
//     transition: "border-color 0.15s",
//   },
//   attachThumb: {
//     width: "100%",
//     height: 90,
//     objectFit: "cover" as const,
//     display: "block",
//   },
//   attachIcon: {
//     height: 90,
//     display: "flex",
//     alignItems: "center",
//     justifyContent: "center",
//     fontSize: 32,
//     background: "#e2e8f0",
//   },
//   attachName: {
//     fontSize: 11,
//     color: "#64748b",
//     padding: "6px 8px 2px",
//     whiteSpace: "nowrap" as const,
//     overflow: "hidden",
//     textOverflow: "ellipsis",
//   },
//   attachSize: {
//     fontSize: 10,
//     color: "#94a3b8",
//     padding: "0 8px 6px",
//   },
//   empty: {
//     padding: "40px 0",
//     textAlign: "center" as const,
//     color: "#94a3b8",
//     fontSize: 15,
//   },
// };

// // Inject CSS animation for spinner
// const styleTag = document.createElement("style");
// styleTag.textContent = `@keyframes spin { to { transform: rotate(360deg); } }`;
// document.head.appendChild(styleTag);
import React, { useState, useCallback } from "react";
import { useQuery, useLazyQuery } from "@apollo/client";
import {
  VisitSummary,
  InBody,
  LabResult,
  PatientListItem,
  GetPatientsData,
  GetPatientsVars,
  GET_PATIENTS,
  GetPatientHistoryData,
  GetPatientHistoryVars,
  GET_PATIENT_HISTORY,
} from "./Patienthistoryqueries";

// ════════════════════════════════════════════════════════════════
//  Helpers
// ════════════════════════════════════════════════════════════════

const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "";

const imgSrc = (path: string) =>
  path.startsWith("http") ? path : `${BASE_URL}${path}`;

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("ar-EG", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

const bmiColor = (bmi?: number) => {
  if (!bmi) return "#94a3b8";
  if (bmi < 18.5) return "#60a5fa";
  if (bmi < 25) return "#34d399";
  if (bmi < 30) return "#fbbf24";
  return "#f87171";
};

const bmiLabel = (bmi?: number) => {
  if (!bmi) return "—";
  if (bmi < 18.5) return "نقص وزن";
  if (bmi < 25) return "طبيعي";
  if (bmi < 30) return "زيادة وزن";
  return "سمنة";
};

// ════════════════════════════════════════════════════════════════
//  Sub-components
// ════════════════════════════════════════════════════════════════

const Spinner = () => (
  <div style={styles.spinnerWrap}>
    <div style={styles.spinner} />
  </div>
);

const Badge = ({
  label,
  color = "#6366f1",
}: {
  label: string;
  color?: string;
}) => (
  <span
    style={{
      ...styles.badge,
      background: color + "22",
      color,
      border: `1px solid ${color}44`,
    }}
  >
    {label}
  </span>
);

// ── Lightbox ──────────────────────────────────────────────────
const Lightbox = ({ src, onClose }: { src: string; onClose: () => void }) => {
  const [zoom, setZoom] = useState(1);

  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        background: "#000000cc",
        zIndex: 9999,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          position: "relative",
          maxWidth: "90vw",
          maxHeight: "90vh",
          background: "#ffffff",
          borderRadius: 16,
          overflow: "hidden",
          boxShadow: "0 25px 60px #00000066",
        }}
      >
        <img
          src={src}
          style={{
            display: "block",
            maxWidth: "80vw",
            maxHeight: "80vh",
            transform: `scale(${zoom})`,
            transformOrigin: "center",
            transition: "transform 0.2s",
          }}
        />

        {/* أزرار التحكم */}
        <div
          style={{
            position: "absolute",
            bottom: 12,
            left: "50%",
            transform: "translateX(-50%)",
            display: "flex",
            gap: 8,
            background: "#ffffffcc",
            borderRadius: 999,
            padding: "6px 12px",
            backdropFilter: "blur(8px)",
          }}
        >
          <button onClick={() => setZoom((z) => Math.max(0.5, z - 0.25))} style={lbBtn}>
            🔍−
          </button>
          <button onClick={() => setZoom(1)} style={lbBtn}>
            ↺
          </button>
          <button onClick={() => setZoom((z) => Math.min(3, z + 0.25))} style={lbBtn}>
            🔍+
          </button>
          <a href={src} download style={lbBtn}>
            ⬇
          </a>
        </div>

        {/* زر الإغلاق */}
        <button
          onClick={onClose}
          style={{
            position: "absolute",
            top: 10,
            left: 10,
            background: "#ffffff",
            border: "1px solid #e2e8f0",
            borderRadius: "50%",
            width: 32,
            height: 32,
            cursor: "pointer",
            fontSize: 16,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: "0 2px 8px #00000022",
          }}
        >
          ✕
        </button>
      </div>
    </div>
  );
};

const lbBtn: React.CSSProperties = {
  background: "transparent",
  border: "none",
  cursor: "pointer",
  fontSize: 16,
  padding: "4px 8px",
  borderRadius: 8,
  color: "#1e293b",
};

// ── Vitals Card ────────────────────────────────────────────────
const VitalsCard = ({ vitals }: { vitals: NonNullable<VisitSummary["vitals"]> }) => {
  const items = [
    { label: "الوزن", value: vitals.weight ? `${vitals.weight} كجم` : null, icon: "⚖️" },
    { label: "الطول", value: vitals.height ? `${vitals.height} سم` : null, icon: "📏" },
    { label: "ضغط الدم", value: vitals.bloodPressure, icon: "🩺" },
    { label: "معدل القلب", value: vitals.heartRate ? `${vitals.heartRate} نبضة/د` : null, icon: "❤️" },
    { label: "الحرارة", value: vitals.temperature ? `${vitals.temperature}°م` : null, icon: "🌡️" },
    { label: "الأكسجين", value: vitals.oxygenSaturation ? `${vitals.oxygenSaturation}%` : null, icon: "💨" },
    { label: "محيط الخصر", value: vitals.waistCircumference ? `${vitals.waistCircumference} سم` : null, icon: "📐" },
    { label: "محيط الأرداف", value: vitals.hipCircumference ? `${vitals.hipCircumference} سم` : null, icon: "📐" },
  ].filter((i) => i.value);

  if (!items.length) return null;

  return (
    <div style={styles.sectionCard}>
      <div style={styles.sectionHeader}>
        <span style={styles.sectionIcon}>🩺</span>
        <span style={styles.sectionTitle}>العلامات الحيوية</span>
      </div>
      <div style={styles.vitalsGrid}>
        {items.map((item) => (
          <div key={item.label} style={styles.vitalItem}>
            <span style={styles.vitalIcon}>{item.icon}</span>
            <div>
              <div style={styles.vitalLabel}>{item.label}</div>
              <div style={styles.vitalValue}>{item.value}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// ── InBody Card ────────────────────────────────────────────────
const InBodyCard = ({ inBody }: { inBody: InBody }) => {
  const bmiVal = inBody.bmi ?? 0;
  const fatPct = inBody.percentBodyFat ?? 0;

  return (
    <div style={styles.sectionCard}>
      <div style={styles.sectionHeader}>
        <span style={styles.sectionIcon}>📊</span>
        <span style={styles.sectionTitle}>تحليل تركيب الجسم (InBody)</span>
      </div>
      <div style={styles.inBodyGrid}>
        <div style={styles.inBodyGauge}>
          <div
            style={{
              ...styles.gaugeDot,
              background: bmiColor(bmiVal),
              boxShadow: `0 0 16px ${bmiColor(bmiVal)}66`,
            }}
          >
            {bmiVal.toFixed(1)}
          </div>
          <div style={styles.gaugeLabel}>BMI</div>
          <Badge label={bmiLabel(bmiVal)} color={bmiColor(bmiVal)} />
        </div>

        <div style={styles.inBodyStats}>
          {[
            { label: "الوزن", value: `${inBody.weight} كجم` },
            { label: "الدهون", value: inBody.bodyFatMass ? `${inBody.bodyFatMass} كجم` : "—" },
            { label: "% الدهون", value: `${fatPct.toFixed(1)}%` },
            { label: "كتلة العضل", value: inBody.skeletalMuscleMass ? `${inBody.skeletalMuscleMass} كجم` : "—" },
            { label: "الدهون الحشوية", value: inBody.visceralFatLevel ?? "—" },
            { label: "معدل الأيض", value: inBody.basalMetabolicRate ? `${inBody.basalMetabolicRate} سعر` : "—" },
            { label: "الوزن المثالي", value: inBody.idealBodyWeight ? `${inBody.idealBodyWeight} كجم` : "—" },
            { label: "الماء الكلي", value: inBody.totalBodyWater ? `${inBody.totalBodyWater} لتر` : "—" },
          ].map((s) => (
            <div key={s.label} style={styles.inBodyStat}>
              <span style={styles.inBodyStatLabel}>{s.label}</span>
              <span style={styles.inBodyStatValue}>{String(s.value)}</span>
            </div>
          ))}
        </div>
      </div>

      <div style={{ marginTop: 12 }}>
        <div style={styles.barLabel}>
          <span>نسبة الدهون</span>
          <span>{fatPct.toFixed(1)}%</span>
        </div>
        <div style={styles.barTrack}>
          <div
            style={{
              ...styles.barFill,
              width: `${Math.min(fatPct, 100)}%`,
              background: fatPct < 20 ? "#34d399" : fatPct < 30 ? "#fbbf24" : "#f87171",
            }}
          />
        </div>
      </div>
    </div>
  );
};

// ── Labs Card ────────────────────────────────────────────────
const LabsCard = ({
  labs,
  onImageClick,
}: {
  labs: LabResult[];
  onImageClick: (src: string) => void;
}) => {
  const grouped = labs.reduce<Record<string, LabResult[]>>((acc, l) => {
    const cat = l.category ?? "أخرى";
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(l);
    return acc;
  }, {});

  return (
    <div style={styles.sectionCard}>
      <div style={styles.sectionHeader}>
        <span style={styles.sectionIcon}>🧪</span>
        <span style={styles.sectionTitle}>نتائج التحاليل</span>
        <Badge label={`${labs.length} تحليل`} color="#6366f1" />
      </div>
      {Object.entries(grouped).map(([cat, items]) => (
        <div key={cat} style={{ marginBottom: 12 }}>
          <div style={styles.labCategory}>{cat}</div>
          <div style={styles.labTable}>
            {items.map((lab, i) => (
              <div
                key={i}
                style={{
                  ...styles.labRow,
                  background: i % 2 === 0 ? "#f8fafc" : "transparent",
                }}
              >
                <div style={styles.labName}>{lab.testName}</div>
                <div style={styles.labValue}>{lab.resultValue}</div>
                <div style={styles.labRef}>
                  {lab.referenceRange ? `المرجع: ${lab.referenceRange}` : ""}
                  {lab.unit ? ` ${lab.unit}` : ""}
                </div>
                {lab.doctorNotes && (
                  <div style={styles.labNotes}>📝 {lab.doctorNotes}</div>
                )}
                {lab.attachmentPath && (
                  <span
                    onClick={() => onImageClick(imgSrc(lab.attachmentPath!))}
                    style={{ ...styles.attachLink, cursor: "pointer" }}
                  >
                    📎 عرض المرفق
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};

// ── Imagings Card ─────────────────────────────────────────────
const ImagingsCard = ({
  imagings,
  onImageClick,
}: {
  imagings: VisitSummary["imagings"];
  onImageClick: (src: string) => void;
}) => (
  <div style={styles.sectionCard}>
    <div style={styles.sectionHeader}>
      <span style={styles.sectionIcon}>🩻</span>
      <span style={styles.sectionTitle}>نتائج الأشعة</span>
      <Badge label={`${imagings.length} أشعة`} color="#0ea5e9" />
    </div>
    <div style={styles.imagingGrid}>
      {imagings.map((img, i) => (
        <div key={i} style={styles.imagingCard}>
          {img.attachmentPath ? (
            <img
              src={imgSrc(img.attachmentPath)}
              alt={img.typeName}
              style={{ ...styles.imagingThumb, cursor: "zoom-in" }}
              onClick={() => onImageClick(imgSrc(img.attachmentPath!))}
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = "none";
              }}
            />
          ) : (
            <div style={styles.imagingPlaceholder}>🩻</div>
          )}
          <div style={styles.imagingType}>{img.typeName}</div>
          <div style={styles.imagingFinding}>{img.findingDescription}</div>
        </div>
      ))}
    </div>
  </div>
);

// ── Prescriptions Card ────────────────────────────────────────
const PrescriptionsCard = ({
  prescriptions,
}: {
  prescriptions: VisitSummary["prescriptions"];
}) => (
  <div style={styles.sectionCard}>
    <div style={styles.sectionHeader}>
      <span style={styles.sectionIcon}>💊</span>
      <span style={styles.sectionTitle}>الوصفات الطبية</span>
    </div>
    {prescriptions.map((presc, pi) => (
      <div key={pi} style={{ marginBottom: 16 }}>
        <div style={styles.prescDate}>{formatDate(presc.prescriptionDate)}</div>
        <div style={styles.drugList}>
          {presc.items.map((item, ii) => (
            <div key={ii} style={styles.drugCard}>
              <div style={styles.drugName}>{item.drugName}</div>
              <div style={styles.drugDetails}>
                <span>💉 {item.dosage}</span>
                <span>🕐 {item.frequency}</span>
                <span>📅 {item.duration}</span>
              </div>
              {item.notes && <div style={styles.drugNotes}>📝 {item.notes}</div>}
            </div>
          ))}
        </div>
      </div>
    ))}
  </div>
);

// ── Attachments Card ──────────────────────────────────────────
const AttachmentsCard = ({
  attachments,
  onImageClick,
}: {
  attachments: VisitSummary["attachments"];
  onImageClick: (src: string) => void;
}) => (
  <div style={styles.sectionCard}>
    <div style={styles.sectionHeader}>
      <span style={styles.sectionIcon}>📎</span>
      <span style={styles.sectionTitle}>المرفقات العامة</span>
    </div>
    <div style={styles.attachGrid}>
      {attachments.map((att) => {
        const isImage = [".jpg", ".jpeg", ".png", ".webp"].some((ext) =>
          att.fileName.toLowerCase().endsWith(ext)
        );
        return isImage ? (
          <div
            key={att.attachmentID}
            onClick={() => onImageClick(imgSrc(att.filePath))}
            style={{ ...styles.attachCard, cursor: "zoom-in" }}
          >
            <img src={imgSrc(att.filePath)} alt={att.fileName} style={styles.attachThumb} />
            <div style={styles.attachName}>{att.fileName}</div>
            {att.fileSizeKB && <div style={styles.attachSize}>{att.fileSizeKB} KB</div>}
          </div>
        ) : (
          <a
            key={att.attachmentID}
            href={imgSrc(att.filePath)}
            target="_blank"
            rel="noreferrer"
            style={styles.attachCard}
          >
            <div style={styles.attachIcon}>📄</div>
            <div style={styles.attachName}>{att.fileName}</div>
            {att.fileSizeKB && <div style={styles.attachSize}>{att.fileSizeKB} KB</div>}
          </a>
        );
      })}
    </div>
  </div>
);

// ── Visit Card ────────────────────────────────────────────────
const VisitCard = ({
  visit,
  index,
  onImageClick,
}: {
  visit: VisitSummary;
  index: number;
  onImageClick: (src: string) => void;
}) => {
  const [open, setOpen] = useState(index === 0);

  const hasContent =
    visit.vitals ||
    visit.inBody ||
    visit.labs.length > 0 ||
    visit.imagings.length > 0 ||
    visit.prescriptions.length > 0 ||
    visit.attachments.length > 0;

  return (
    <div style={styles.visitCard}>
      <div style={styles.timelineDot}>
        <div style={styles.timelineDotInner} />
      </div>

      <button
        onClick={() => setOpen((p) => !p)}
        style={styles.visitHeader}
        aria-expanded={open}
      >
        <div style={styles.visitHeaderLeft}>
          <div style={styles.visitDate}>{formatDate(visit.recordDate)}</div>
          <div style={styles.visitBadges}>
            {visit.labs.length > 0 && (
              <Badge label={`${visit.labs.length} تحليل`} color="#6366f1" />
            )}
            {visit.imagings.length > 0 && (
              <Badge label={`${visit.imagings.length} أشعة`} color="#0ea5e9" />
            )}
            {visit.prescriptions.length > 0 && <Badge label="وصفة" color="#10b981" />}
            {visit.inBody && <Badge label="InBody" color="#f59e0b" />}
          </div>
        </div>
        <div style={styles.visitChevron}>{open ? "▲" : "▼"}</div>
      </button>

      {(visit.chiefComplaint || visit.diagnosis) && (
        <div style={styles.visitDiag}>
          {visit.chiefComplaint && (
            <div>
              <span style={styles.diagLabel}>الشكوى: </span>
              <span style={styles.diagText}>{visit.chiefComplaint}</span>
            </div>
          )}
          {visit.diagnosis && (
            <div style={{ marginTop: 4 }}>
              <span style={styles.diagLabel}>التشخيص: </span>
              <span style={styles.diagText}>{visit.diagnosis}</span>
            </div>
          )}
        </div>
      )}

      {open && hasContent && (
        <div style={styles.visitContent}>
          {visit.vitals && <VitalsCard vitals={visit.vitals} />}
          {visit.inBody && <InBodyCard inBody={visit.inBody} />}
          {visit.labs.length > 0 && (
            <LabsCard labs={visit.labs} onImageClick={onImageClick} />
          )}
          {visit.imagings.length > 0 && (
            <ImagingsCard imagings={visit.imagings} onImageClick={onImageClick} />
          )}
          {visit.prescriptions.length > 0 && (
            <PrescriptionsCard prescriptions={visit.prescriptions} />
          )}
          {visit.attachments.length > 0 && (
            <AttachmentsCard attachments={visit.attachments} onImageClick={onImageClick} />
          )}
        </div>
      )}
    </div>
  );
};

// ════════════════════════════════════════════════════════════════
//  Main Page
// ════════════════════════════════════════════════════════════════

const PatientHistoryPage: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [selectedPatient, setSelectedPatient] = useState<PatientListItem | null>(null);
  const [lightboxSrc, setLightboxSrc] = useState<string | null>(null);

  const handleSearch = useCallback((val: string) => {
    setSearchTerm(val);
    clearTimeout((window as any).__searchTimer);
    (window as any).__searchTimer = setTimeout(() => {
      setDebouncedSearch(val);
    }, 400);
  }, []);

  const { data: patientsData, loading: patientsLoading } = useQuery<
    GetPatientsData,
    GetPatientsVars
  >(GET_PATIENTS, {
    variables: { search: debouncedSearch, page: 1, pageSize: 30 },
    fetchPolicy: "cache-and-network",
  });

  const [fetchHistory, { data: historyData, loading: historyLoading }] =
    useLazyQuery<GetPatientHistoryData, GetPatientHistoryVars>(GET_PATIENT_HISTORY, {
      fetchPolicy: "cache-and-network",
    });

  const handleSelectPatient = (patient: PatientListItem) => {
    setSelectedPatient(patient);
    fetchHistory({ variables: { patientId: patient.patientID } });
  };

  const history = historyData?.patientHistory;
  const patients = patientsData?.patients ?? [];

  return (
    <>
      {lightboxSrc && (
        <Lightbox src={lightboxSrc} onClose={() => setLightboxSrc(null)} />
      )}
      <div style={styles.page} dir="rtl">
        {/* ── Sidebar ─────────────────────────────────────────── */}
        <aside style={styles.sidebar}>
          <div style={styles.sidebarHeader}>
            <div style={styles.sidebarTitle}>سجلات المرضى</div>
            <div style={styles.sidebarSub}>اختر مريضاً لعرض تاريخه الطبي</div>
          </div>

          <div style={styles.searchWrap}>
            <span style={styles.searchIcon}>🔍</span>
            <input
              style={styles.searchInput}
              placeholder="ابحث بالاسم أو الهاتف..."
              value={searchTerm}
              onChange={(e) => handleSearch(e.target.value)}
              autoComplete="off"
            />
          </div>

          {patientsLoading && <Spinner />}

          <div style={styles.patientList}>
            {patients.map((p) => {
              const isActive = selectedPatient?.patientID === p.patientID;
              return (
                <button
                  key={p.patientID}
                  onClick={() => handleSelectPatient(p)}
                  style={{
                    ...styles.patientItem,
                    ...(isActive ? styles.patientItemActive : {}),
                  }}
                >
                  <div
                    style={{
                      ...styles.avatar,
                      background: isActive
                        ? "#6366f1"
                        : p.gender === "Male"
                        ? "#0ea5e9"
                        : "#ec4899",
                    }}
                  >
                    {p.fullName.charAt(0)}
                  </div>
                  <div style={styles.patientInfo}>
                    <div style={styles.patientName}>{p.fullName}</div>
                    <div style={styles.patientMeta}>
                      {p.age} سنة
                      {p.phoneNumber && ` · ${p.phoneNumber}`}
                    </div>
                    {p.lastVisitDate && (
                      <div style={styles.patientLastVisit}>
                        آخر زيارة:{" "}
                        {new Date(p.lastVisitDate).toLocaleDateString("ar-EG")}
                      </div>
                    )}
                  </div>
                </button>
              );
            })}

            {!patientsLoading && patients.length === 0 && (
              <div style={styles.empty}>لا يوجد مرضى</div>
            )}
          </div>
        </aside>

        {/* ── Main Content ──────────────────────────────────── */}
        <main style={styles.main}>
          {!selectedPatient ? (
            <div style={styles.placeholder}>
              <div style={styles.placeholderIcon}>🏥</div>
              <div style={styles.placeholderText}>
                اختر مريضاً من القائمة لعرض سجلاته الطبية
              </div>
            </div>
          ) : historyLoading ? (
            <div style={styles.loadingWrap}>
              <Spinner />
              <div style={styles.loadingText}>جاري تحميل السجلات...</div>
            </div>
          ) : history ? (
            <>
              <div style={styles.patientHeader}>
                <div
                  style={{
                    ...styles.avatarLg,
                    background: history.gender === "Male" ? "#0ea5e9" : "#ec4899",
                  }}
                >
                  {history.fullName.charAt(0)}
                </div>
                <div style={styles.patientHeaderInfo}>
                  <h1 style={styles.patientHeaderName}>{history.fullName}</h1>
                  <div style={styles.patientHeaderMeta}>
                    <span>{history.age} سنة</span>
                    {history.phoneNumber && <span>· {history.phoneNumber}</span>}
                    {history.address && <span>· {history.address}</span>}
                  </div>
                  {history.medicationAllergies && (
                    <div style={styles.allergyBadge}>
                      ⚠️ حساسية: {history.medicationAllergies}
                    </div>
                  )}
                  {history.medicalHistory && (
                    <div style={styles.historyNote}>📋 {history.medicalHistory}</div>
                  )}
                </div>
                <div style={styles.visitCount}>
                  <span style={styles.visitCountNum}>{history.visits.length}</span>
                  <span style={styles.visitCountLabel}>زيارة</span>
                </div>
              </div>

              <div style={styles.timeline}>
                {history.visits.length === 0 ? (
                  <div style={styles.empty}>لا يوجد زيارات مسجلة</div>
                ) : (
                  history.visits.map((visit, i) => (
                    <VisitCard
                      key={visit.recordID}
                      visit={visit}
                      index={i}
                      onImageClick={(src) => setLightboxSrc(src)}
                    />
                  ))
                )}
              </div>
            </>
          ) : (
            <div style={styles.empty}>لم يتم العثور على بيانات المريض</div>
          )}
        </main>
      </div>
    </>
  );
};

export default PatientHistoryPage;

// ════════════════════════════════════════════════════════════════
//  Styles (CSS-in-JS)
// ════════════════════════════════════════════════════════════════

const styles: Record<string, React.CSSProperties> = {
  page: {
    display: "flex",
    height: "100vh",
    background: "#f1f5f9",
    color: "#1e293b",
    fontFamily: "'Cairo', 'Tajawal', sans-serif",
    overflow: "hidden",
  },
  sidebar: {
    width: 320,
    minWidth: 320,
    borderLeft: "1px solid #e2e8f0",
    display: "flex",
    flexDirection: "column",
    background: "#ffffff",
    overflow: "hidden",
    boxShadow: "2px 0 8px #0000000a",
  },
  sidebarHeader: {
    padding: "24px 20px 16px",
    borderBottom: "1px solid #e2e8f0",
  },
  sidebarTitle: {
    fontSize: 20,
    fontWeight: 700,
    color: "#0f172a",
    letterSpacing: "-0.3px",
  },
  sidebarSub: { fontSize: 13, color: "#94a3b8", marginTop: 4 },
  searchWrap: {
    padding: "12px 16px",
    position: "relative",
    borderBottom: "1px solid #e2e8f0",
  },
  searchIcon: {
    position: "absolute",
    right: 28,
    top: "50%",
    transform: "translateY(-50%)",
    fontSize: 14,
    pointerEvents: "none",
  },
  searchInput: {
    width: "100%",
    padding: "9px 36px 9px 12px",
    background: "#f8fafc",
    border: "1px solid #e2e8f0",
    borderRadius: 10,
    color: "#1e293b",
    fontSize: 14,
    outline: "none",
    boxSizing: "border-box",
    direction: "rtl",
  },
  patientList: { flex: 1, overflowY: "auto", padding: "8px 0" },
  patientItem: {
    display: "flex",
    alignItems: "center",
    gap: 12,
    width: "100%",
    padding: "12px 16px",
    background: "transparent",
    border: "none",
    borderBottom: "1px solid #f1f5f9",
    cursor: "pointer",
    textAlign: "right",
    color: "#1e293b",
    transition: "background 0.15s",
  },
  patientItemActive: {
    background: "#6366f110",
    borderRight: "3px solid #6366f1",
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: "50%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: 16,
    fontWeight: 700,
    color: "#fff",
    flexShrink: 0,
  },
  patientInfo: { flex: 1, minWidth: 0 },
  patientName: {
    fontSize: 15,
    fontWeight: 600,
    color: "#0f172a",
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
  },
  patientMeta: { fontSize: 12, color: "#64748b", marginTop: 2 },
  patientLastVisit: { fontSize: 11, color: "#94a3b8", marginTop: 2 },
  main: { flex: 1, overflowY: "auto", padding: "0 0 40px" },
  placeholder: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    height: "100%",
    color: "#94a3b8",
  },
  placeholderIcon: { fontSize: 56, marginBottom: 16 },
  placeholderText: { fontSize: 16, color: "#94a3b8" },
  loadingWrap: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    height: "100%",
    gap: 16,
  },
  loadingText: { color: "#94a3b8", fontSize: 15 },
  spinnerWrap: { display: "flex", justifyContent: "center", padding: 24 },
  spinner: {
    width: 32,
    height: 32,
    border: "3px solid #e2e8f0",
    borderTop: "3px solid #6366f1",
    borderRadius: "50%",
    animation: "spin 0.8s linear infinite",
  },
  patientHeader: {
    display: "flex",
    alignItems: "flex-start",
    gap: 16,
    padding: "28px 32px 24px",
    background: "#ffffff",
    borderBottom: "1px solid #e2e8f0",
    position: "sticky",
    top: 0,
    zIndex: 10,
    boxShadow: "0 2px 8px #0000000a",
  },
  avatarLg: {
    width: 56,
    height: 56,
    borderRadius: "50%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: 22,
    fontWeight: 700,
    color: "#fff",
    flexShrink: 0,
  },
  patientHeaderInfo: { flex: 1 },
  patientHeaderName: {
    fontSize: 22,
    fontWeight: 700,
    color: "#0f172a",
    margin: 0,
    letterSpacing: "-0.3px",
  },
  patientHeaderMeta: {
    fontSize: 14,
    color: "#64748b",
    marginTop: 4,
    display: "flex",
    gap: 8,
    flexWrap: "wrap",
  },
  allergyBadge: {
    display: "inline-block",
    marginTop: 8,
    padding: "4px 10px",
    background: "#fef2f2",
    border: "1px solid #fecaca",
    borderRadius: 8,
    fontSize: 13,
    color: "#ef4444",
  },
  historyNote: { marginTop: 6, fontSize: 13, color: "#94a3b8" },
  visitCount: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    background: "#f5f3ff",
    border: "1px solid #ddd6fe",
    borderRadius: 12,
    padding: "10px 18px",
  },
  visitCountNum: { fontSize: 28, fontWeight: 700, color: "#6366f1" },
  visitCountLabel: { fontSize: 12, color: "#8b5cf6", marginTop: 2 },
  timeline: { padding: "24px 32px", position: "relative" },
  visitCard: {
    position: "relative",
    marginBottom: 16,
    paddingRight: 28,
    borderRight: "2px solid #e2e8f0",
  },
  timelineDot: {
    position: "absolute",
    right: -7,
    top: 22,
    width: 12,
    height: 12,
    borderRadius: "50%",
    background: "#ffffff",
    border: "2px solid #6366f1",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  timelineDotInner: {
    width: 4,
    height: 4,
    borderRadius: "50%",
    background: "#6366f1",
  },
  visitHeader: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    width: "100%",
    padding: "14px 16px",
    background: "#ffffff",
    border: "1px solid #e2e8f0",
    borderRadius: 12,
    cursor: "pointer",
    color: "#1e293b",
    textAlign: "right",
    transition: "background 0.15s",
    boxShadow: "0 1px 4px #0000000a",
  },
  visitHeaderLeft: { display: "flex", flexDirection: "column", gap: 6 },
  visitDate: { fontSize: 15, fontWeight: 600, color: "#0f172a" },
  visitBadges: { display: "flex", gap: 6, flexWrap: "wrap" },
  visitChevron: { color: "#94a3b8", fontSize: 12 },
  visitDiag: {
    padding: "10px 16px",
    background: "#f8fafc",
    borderRadius: "0 0 8px 8px",
    borderBottom: "1px solid #e2e8f0",
    marginBottom: 8,
  },
  diagLabel: { fontSize: 13, color: "#94a3b8", fontWeight: 600 },
  diagText: { fontSize: 14, color: "#334155" },
  visitContent: { display: "flex", flexDirection: "column", gap: 12, marginTop: 8 },
  sectionCard: {
    background: "#ffffff",
    border: "1px solid #e2e8f0",
    borderRadius: 12,
    padding: "16px 18px",
    boxShadow: "0 1px 4px #0000000a",
  },
  sectionHeader: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    marginBottom: 14,
    flexWrap: "wrap",
  },
  sectionIcon: { fontSize: 18 },
  sectionTitle: { fontSize: 15, fontWeight: 700, color: "#0f172a", flex: 1 },
  badge: {
    display: "inline-block",
    padding: "2px 8px",
    borderRadius: 6,
    fontSize: 12,
    fontWeight: 600,
  },
  vitalsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))",
    gap: 10,
  },
  vitalItem: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    background: "#f8fafc",
    borderRadius: 10,
    padding: "10px 12px",
    border: "1px solid #e2e8f0",
  },
  vitalIcon: { fontSize: 18 },
  vitalLabel: { fontSize: 11, color: "#94a3b8" },
  vitalValue: { fontSize: 15, fontWeight: 600, color: "#1e293b", marginTop: 2 },
  inBodyGrid: { display: "flex", gap: 16, flexWrap: "wrap" },
  inBodyGauge: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 6,
    minWidth: 80,
  },
  gaugeDot: {
    width: 64,
    height: 64,
    borderRadius: "50%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: 16,
    fontWeight: 700,
    color: "#fff",
  },
  gaugeLabel: { fontSize: 12, color: "#94a3b8" },
  inBodyStats: {
    flex: 1,
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(130px, 1fr))",
    gap: 8,
  },
  inBodyStat: {
    display: "flex",
    justifyContent: "space-between",
    padding: "6px 10px",
    background: "#f8fafc",
    borderRadius: 8,
    border: "1px solid #e2e8f0",
    fontSize: 13,
  },
  inBodyStatLabel: { color: "#94a3b8" },
  inBodyStatValue: { color: "#1e293b", fontWeight: 600 },
  barLabel: {
    display: "flex",
    justifyContent: "space-between",
    fontSize: 12,
    color: "#94a3b8",
    marginBottom: 4,
  },
  barTrack: { height: 6, background: "#e2e8f0", borderRadius: 4, overflow: "hidden" },
  barFill: { height: "100%", borderRadius: 4, transition: "width 0.6s ease" },
  labCategory: {
    fontSize: 12,
    fontWeight: 700,
    color: "#6366f1",
    letterSpacing: "0.5px",
    textTransform: "uppercase",
    marginBottom: 6,
    paddingBottom: 4,
    borderBottom: "1px solid #e0e7ff",
  },
  labTable: { borderRadius: 8, overflow: "hidden", border: "1px solid #e2e8f0" },
  labRow: {
    display: "grid",
    gridTemplateColumns: "2fr 1fr 2fr",
    gap: 8,
    padding: "8px 12px",
    alignItems: "center",
    borderBottom: "1px solid #f1f5f9",
    flexWrap: "wrap" as const,
  },
  labName: { fontSize: 14, color: "#334155" },
  labValue: { fontSize: 14, fontWeight: 700, color: "#0f172a" },
  labRef: { fontSize: 12, color: "#94a3b8" },
  labNotes: {
    gridColumn: "1 / -1",
    fontSize: 12,
    color: "#64748b",
    fontStyle: "italic",
    padding: "4px 0 0",
  },
  attachLink: {
    gridColumn: "1 / -1",
    fontSize: 12,
    color: "#6366f1",
    textDecoration: "none",
  },
  imagingGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))",
    gap: 12,
  },
  imagingCard: {
    background: "#f8fafc",
    border: "1px solid #e2e8f0",
    borderRadius: 10,
    overflow: "hidden",
    display: "flex",
    flexDirection: "column",
  },
  imagingThumb: { width: "100%", height: 120, objectFit: "cover" as const, display: "block" },
  imagingPlaceholder: {
    height: 120,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: 40,
    background: "#e2e8f0",
  },
  imagingType: { fontSize: 13, fontWeight: 700, color: "#0ea5e9", padding: "8px 10px 4px" },
  imagingFinding: { fontSize: 12, color: "#64748b", padding: "0 10px 10px", lineHeight: 1.5 },
  prescDate: { fontSize: 13, color: "#94a3b8", marginBottom: 8 },
  drugList: { display: "flex", flexDirection: "column", gap: 8 },
  drugCard: {
    background: "#f8fafc",
    border: "1px solid #e2e8f0",
    borderRadius: 10,
    padding: "10px 14px",
  },
  drugName: { fontSize: 15, fontWeight: 700, color: "#059669", marginBottom: 6 },
  drugDetails: {
    display: "flex",
    gap: 12,
    flexWrap: "wrap" as const,
    fontSize: 13,
    color: "#64748b",
  },
  drugNotes: { marginTop: 6, fontSize: 12, color: "#94a3b8", fontStyle: "italic" },
  attachGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(120px, 1fr))",
    gap: 10,
  },
  attachCard: {
    display: "block",
    background: "#f8fafc",
    border: "1px solid #e2e8f0",
    borderRadius: 10,
    overflow: "hidden",
    textDecoration: "none",
    color: "inherit",
    transition: "border-color 0.15s",
  },
  attachThumb: { width: "100%", height: 90, objectFit: "cover" as const, display: "block" },
  attachIcon: {
    height: 90,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: 32,
    background: "#e2e8f0",
  },
  attachName: {
    fontSize: 11,
    color: "#64748b",
    padding: "6px 8px 2px",
    whiteSpace: "nowrap" as const,
    overflow: "hidden",
    textOverflow: "ellipsis",
  },
  attachSize: { fontSize: 10, color: "#94a3b8", padding: "0 8px 6px" },
  empty: { padding: "40px 0", textAlign: "center" as const, color: "#94a3b8", fontSize: 15 },
};

// Inject CSS animation for spinner
const styleTag = document.createElement("style");
styleTag.textContent = `@keyframes spin { to { transform: rotate(360deg); } }`;
document.head.appendChild(styleTag);