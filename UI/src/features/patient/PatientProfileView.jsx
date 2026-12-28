import { Building2, FileText, Phone, ShieldAlert, Stethoscope } from 'lucide-react';
import Card from '../../components/Card.jsx';
import Badge from '../../components/Badge.jsx';
import ProfileReportQr from './ProfileReportQr.jsx';

// Cheat: Displays the patient's profile, photo, history, allergies, doctor, hospital, and emergency contacts.
export default function PatientProfileView({ patient, onGenerateReport, onShareReport }) {
  if (!patient) return null;

  return (
    <div className="space-y-4">
      <ProfileReportQr patientId={patient.id} onGenerateReport={onGenerateReport} onShareReport={onShareReport} />

      <Card>
        <div className="flex items-center gap-4 mb-4">
          {patient.avatar ? (
            <img
              src={patient.avatar}
              alt={patient.name}
              className="w-16 h-16 rounded-full object-cover ring-4 ring-[#F2EAF9] shrink-0"
            />
          ) : (
            <div className="w-16 h-16 rounded-full bg-[#F2EAF9] text-[#5B2A86] flex items-center justify-center font-extrabold text-xl shrink-0">
              {patient.name[0]}
            </div>
          )}
          <div>
            <h2 className="text-xl font-extrabold text-[#1F1630]">{patient.name}</h2>
            <p className="text-sm text-[#6B5F7A]">
              Age {patient.age} • {patient.gender} • Blood Group {patient.bloodGroup}
            </p>
            <Badge tone="brand" className="mt-1">
              ID: {patient.id}
            </Badge>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
          <div className="p-3.5 rounded-2xl bg-[#FAF7FC] border border-[#EFE8F6]">
            <p className="text-xs font-semibold text-[#7A6F8B] uppercase">Medical History</p>
            <p className="font-semibold text-[#1F1630] mt-1">{patient.medicalHistory}</p>
          </div>
          <div className="p-3.5 rounded-2xl bg-[#FDECEC]/70 border border-[#F5C5C5]">
            <p className="text-xs font-semibold text-[#B42323] uppercase flex items-center gap-1">
              <ShieldAlert className="w-3.5 h-3.5" />
              Known Allergies
            </p>
            <p className="font-bold text-[#8E2A1A] mt-1">{patient.allergies}</p>
          </div>
        </div>
      </Card>

      <Card>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-12 h-12 rounded-2xl bg-[#E6F6EE] text-[#0E7C52] flex items-center justify-center shrink-0">
              <Stethoscope className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-semibold text-[#7A6F8B] uppercase">Assigned Doctor</p>
              <p className="text-lg font-bold text-[#1F1630]">{patient.doctor?.name}</p>
              <p className="text-sm text-[#6B5F7A]">{patient.doctor?.specialty}</p>
            </div>
          </div>
          {patient.doctor?.phone && (
            <a
              href={`tel:${patient.doctor.phone}`}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#0E7C52] text-white font-bold text-sm"
            >
              <Phone className="w-4 h-4" />
              Call
            </a>
          )}
        </div>
      </Card>

      {patient.hospital && (
        <Card>
          <div className="flex items-start gap-3">
            <div className="w-12 h-12 rounded-2xl bg-[#F2EAF9] text-[#5B2A86] flex items-center justify-center shrink-0">
              <Building2 className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-semibold text-[#7A6F8B] uppercase">Hospital (Initial Setup)</p>
              <p className="text-lg font-bold text-[#1F1630]">{patient.hospital.name}</p>
              <p className="text-sm text-[#6B5F7A]">{patient.hospital.deskNote}</p>
              <p className="text-xs text-[#7A6F8B] mt-1">
                Role: Initial setup & delivering generated health reports to your doctor.
              </p>
            </div>
          </div>
        </Card>
      )}

      <Card>
        <h3 className="text-lg font-bold text-[#1F1630] mb-3">Emergency Contacts</h3>
        <div className="space-y-2.5">
          {patient.emergencyContacts.map((ec) => (
            <div
              key={ec.id}
              className="flex items-center justify-between p-3.5 rounded-2xl bg-[#FAF7FC] border border-[#EFE8F6]"
            >
              <div>
                <p className="font-bold text-[#1F1630]">{ec.name}</p>
                <p className="text-xs text-[#7A6F8B]">{ec.relation}</p>
              </div>
              <a
                href={`tel:${ec.phone}`}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#5B2A86] text-white text-sm font-bold"
              >
                <Phone className="w-4 h-4" />
                {ec.phone}
              </a>
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <h3 className="text-lg font-bold text-[#1F1630] mb-3">Uploaded Documents</h3>
        <div className="space-y-2">
          {patient.documents.length === 0 ? (
            <p className="text-sm text-[#6B5F7A]">No documents uploaded yet.</p>
          ) : (
            patient.documents.map((doc) => (
              <div
                key={doc.id}
                className="flex items-center justify-between p-3 rounded-2xl bg-[#FAF7FC] border border-[#EFE8F6] text-sm"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <FileText className="w-5 h-5 text-[#5B2A86] shrink-0" />
                  <div className="min-w-0">
                    {doc.url?.startsWith('/demo-reports/') ? (
                      <a className="font-semibold text-[#5B2A86] underline" href={doc.url} target="_blank" rel="noreferrer">{doc.name}</a>
                    ) : <p className="font-semibold text-[#1F1630] truncate">{doc.name}</p>}
                    <p className="text-xs text-[#7A6F8B]">
                      {doc.type} • {doc.date}
                    </p>
                  </div>
                </div>
                <Badge tone="green">{doc.status}</Badge>
              </div>
            ))
          )}
        </div>
      </Card>
    </div>
  );
}
