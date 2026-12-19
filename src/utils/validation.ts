export interface ContractValidationErrors {
  title?: string;
  startDate?: string;
  endDate?: string;
  valueVnd?: string;
  valueInWords?: string;
  partnerName?: string;
  partnerRepresentative?: string;
  partnerTaxId?: string;
  partnerEmail?: string;
  partnerPhone?: string;
  partnerBankAccount?: string;
  partnerBankName?: string;
  [key: string]: string | undefined;
}

const TAX_ID_REGEX = /^\d{10}(-\d{3})?$/;
const BANK_ACCOUNT_REGEX = /^[0-9]{8,20}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^(0|\+84)[0-9]{8,10}$/;

export function validateTaxId(value: string): string | undefined {
  const cleaned = value.trim();
  if (!cleaned) return 'Mã số thuế là bắt buộc.';
  if (!TAX_ID_REGEX.test(cleaned)) {
    return 'Mã số thuế không hợp lệ (gồm 10 chữ số hoặc định dạng 10 chữ số-3 chữ số chi nhánh).';
  }
  return undefined;
}

export function validateBankAccount(value: string): string | undefined {
  const cleaned = value.replace(/\s+/g, '');
  if (!cleaned) return 'Số tài khoản ngân hàng là bắt buộc.';
  if (!BANK_ACCOUNT_REGEX.test(cleaned)) {
    return 'Số tài khoản chỉ gồm 8–20 chữ số, không chứa ký tự đặc biệt.';
  }
  return undefined;
}

export function validateEmail(value: string): string | undefined {
  const cleaned = value.trim();
  if (!cleaned) return 'Địa chỉ email liên hệ là bắt buộc.';
  if (!EMAIL_REGEX.test(cleaned)) {
    return 'Định dạng email không hợp lệ (ví dụ: ten@donvi.vn).';
  }
  return undefined;
}

export function validatePhone(value: string): string | undefined {
  const cleaned = value.replace(/[\s.-]/g, '');
  if (!cleaned) return 'Số điện thoại là bắt buộc.';
  if (!PHONE_REGEX.test(cleaned)) {
    return 'Số điện thoại Việt Nam không hợp lệ (bắt đầu bằng 0 hoặc +84, gồm 9–11 chữ số).';
  }
  return undefined;
}

export function validateDateRange(startDate: string, endDate: string): {
  startDate?: string;
  endDate?: string;
} {
  const errors: { startDate?: string; endDate?: string } = {};
  if (!startDate) errors.startDate = 'Vui lòng chọn ngày bắt đầu hiệu lực.';
  if (!endDate) errors.endDate = 'Vui lòng chọn ngày kết thúc hợp đồng.';
  if (startDate && endDate && endDate <= startDate) {
    errors.endDate = 'Ngày kết thúc phải sau ngày bắt đầu hiệu lực.';
  }
  return errors;
}

export function validateValueMatch(
  valueVnd: number,
  valueInWords: string,
  expectedWords: string,
): { valueVnd?: string; valueInWords?: string } {
  const errors: { valueVnd?: string; valueInWords?: string } = {};
  if (!Number.isFinite(valueVnd) || valueVnd <= 0) {
    errors.valueVnd = 'Giá trị hợp đồng phải lớn hơn 0 VNĐ.';
  }
  const normalizedInput = valueInWords.trim().toLowerCase().replace(/\s+/g, ' ');
  const normalizedExpected = expectedWords.trim().toLowerCase().replace(/\s+/g, ' ');
  if (!normalizedInput) {
    errors.valueInWords = 'Giá trị bằng chữ không được để trống.';
  } else if (expectedWords && normalizedInput !== normalizedExpected) {
    errors.valueInWords = `Giá trị bằng chữ chưa khớp với số tiền. Gợi ý chuẩn: "${expectedWords}".`;
  }
  return errors;
}
