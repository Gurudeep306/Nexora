/* GATE analytics now lives in the Report's Charts view (Nexora Ink, phase 13b); old links land there. */
import { Navigate } from 'react-router-dom'

export default function GateAnalyticsPage() {
  return <Navigate to="/gate/report?view=charts" replace />
}
