import { jsonHospitalRepository } from "@hex-alsalam/domain";
import { ShiftManagerView } from "@/components/admin/ShiftManagerView";

export default function AdminManageSchedulesPage() {
  const clinics = jsonHospitalRepository.listDepartments("clinic");
  const services = jsonHospitalRepository.listDepartments("service");
  const doctors = jsonHospitalRepository.listDoctors();
  return <ShiftManagerView clinics={clinics} services={services} doctors={doctors} />;
}
