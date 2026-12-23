import * as atsReportService from '../services/atsReportService.js';

export async function listReports(req, res) {
  res.json({ success: true, data: { reports: await atsReportService.listReports(req.user.id) } });
}

export async function getReport(req, res) {
  const report = await atsReportService.getReport(req.user.id, req.params.id);
  res.json({ success: true, data: { report } });
}

export async function createReport(req, res) {
  const { report, created } = await atsReportService.createReport(req.user.id, req.body);
  res.status(created ? 201 : 200).json({ success: true, data: { report } });
}

export async function deleteReport(req, res) {
  await atsReportService.deleteReport(req.user.id, req.params.id);
  res.status(204).end();
}
