import { createContext, useContext, useState } from 'react';
import { SAMPLE_REPORTS } from '../data/samples';

const ReportContext = createContext(null);

export function ReportProvider({ children }) {
  const [reports, setReports] = useState(SAMPLE_REPORTS);
  const [activeReportId, setActiveReportId] = useState(SAMPLE_REPORTS[0].id);

  const activeReport =
    reports.find((item) => item.id === activeReportId) || reports[0] || null;

  const selectReport = (reportId) => {
    setActiveReportId(reportId);
  };

  const addReport = (report) => {
    setReports((prev) => [report, ...prev.filter((item) => item.id !== report.id)]);
    setActiveReportId(report.id);
  };

  return (
    <ReportContext.Provider
      value={{
        reports,
        activeReport,
        activeReportId,
        selectReport,
        addReport,
      }}
    >
      {children}
    </ReportContext.Provider>
  );
}

export function useReports() {
  const ctx = useContext(ReportContext);
  if (!ctx) {
    throw new Error('useReports must be used inside ReportProvider');
  }
  return ctx;
}
