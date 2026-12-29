import { jsonHospitalRepository } from "@hex-alsalam/domain";
import { AdminSchedulesView } from "@/components/admin/AdminSchedulesView";

export default function AdminSchedulesPage() {
  const clinics = jsonHospitalRepository.listDepartments("clinic");
  const services = jsonHospitalRepository.listDepartments("service");
  const doctors = jsonHospitalRepository.listDoctors();
  return <AdminSchedulesView clinics={clinics} services={services} doctors={doctors} />;
}
