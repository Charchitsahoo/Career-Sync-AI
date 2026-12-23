import * as analysisService from '../services/analysisService.js';

export async function getOverview(req, res) {
  const overview = await analysisService.getAnalysisOverview(req.user.id, req.params.resumeId);
  res.json({ success: true, data: overview });
}

export async function getAnalysis(req, res) {
  const { resumeId, analysisId } = req.params;
  const analysis = await analysisService.getAnalysis(req.user.id, resumeId, analysisId);
  res.json({ success: true, data: { analysis } });
}

export async function createAnalysis(req, res) {
  const { analysis, created } = await analysisService.analyzeResume(
    req.user.id,
    req.params.resumeId,
  );
  res.status(created ? 201 : 200).json({ success: true, data: { analysis } });
}
