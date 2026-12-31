import { z } from "zod";

const DATE_ONLY_REGEX = /^\d{4}-\d{2}-\d{2}$/;

function isValidOptionalHttpUrl(val: string): boolean {
  if (val === "") return true;
  try {
    const parsed = new URL(val);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export const tripFormSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(2, "Tên chuyến đi phải có ít nhất 2 ký tự")
      .max(120, "Tên chuyến đi tối đa 120 ký tự"),
    destination: z
      .string()
      .trim()
      .min(2, "Điểm đến phải có ít nhất 2 ký tự")
      .max(120, "Điểm đến tối đa 120 ký tự"),
    description: z.string().trim().max(1000, "Mô tả tối đa 1000 ký tự"),
    coverImageUrl: z
      .string()
      .trim()
      .refine(
        isValidOptionalHttpUrl,
        "URL ảnh bìa phải bắt đầu bằng http:// hoặc https://",
      ),
    startDate: z
      .string()
      .regex(DATE_ONLY_REGEX, "Vui lòng chọn ngày đi hợp lệ"),
    endDate: z.string().regex(DATE_ONLY_REGEX, "Vui lòng chọn ngày về hợp lệ"),
    budgetAmount: z
      .string()
      .trim()
      .refine((val) => {
        if (val === "") return true;
        const num = Number(val);
        return Number.isFinite(num) && num >= 0 && num <= 999999999999.99;
      }, "Ngân sách không hợp lệ (tối đa 999,999,999,999.99)"),
    currency: z
      .string()
      .trim()
      .toUpperCase()
      .min(3, "Mã tiền tệ gồm 3 ký tự (vd: VND)")
      .max(3, "Mã tiền tệ gồm 3 ký tự (vd: VND)"),
  })
  .refine((data) => data.endDate >= data.startDate, {
    message: "Ngày về phải bằng hoặc sau ngày đi",
    path: ["endDate"],
  });

export type TripFormInput = z.infer<typeof tripFormSchema>;
