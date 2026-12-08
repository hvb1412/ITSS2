import { createReport } from '../services/report.service.js';
import { idParam, ok, requiredText } from '../utils/http.js';

export async function addReport(request, response) {
  const clubId = idParam(request.params.id);
  const content = requiredText(request.body?.content, 'Nội dung báo cáo', 1000);
  ok(response, await createReport(clubId, content), 201);
}
