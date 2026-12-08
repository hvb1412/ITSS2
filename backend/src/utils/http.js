export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export function ok(response, data, status = 200) {
  response.status(status).json({ success: true, data });
}

export function idParam(value) {
  if (typeof value !== 'string' || !/^[0-9]+$/.test(value)) {
    throw new HttpError(400, 'ID câu lạc bộ không hợp lệ.');
  }
  const id = Number(value);
  if (id < 1 || id > 2147483647) throw new HttpError(400, 'ID câu lạc bộ không hợp lệ.');
  return id;
}

export function requiredText(value, label, maxLength) {
  if (typeof value !== 'string' || !value.trim()) {
    throw new HttpError(400, label + ' không được để trống.');
  }
  const trimmed = value.trim();
  if (trimmed.length > maxLength || trimmed.includes('\0')) {
    throw new HttpError(400, label + ' phải hợp lệ và có tối đa ' + maxLength + ' ký tự.');
  }
  return trimmed;
}

export function toCamelCase(row) {
  return Object.fromEntries(Object.entries(row).map(([key, value]) => [
    key.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase()), value,
  ]));
}
