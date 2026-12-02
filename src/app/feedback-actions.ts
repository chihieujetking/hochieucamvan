"use server";

import { queueFeedback } from "@/lib/content";

export interface FeedbackState {
  status: "idle" | "success" | "error";
  message: string;
}

export async function submitFeedback(_: FeedbackState, form: FormData): Promise<FeedbackState> {
  const name = form.get("name");
  const phone = form.get("phone");
  const message = form.get("message");
  const rating = form.get("rating");
  if (form.get("website") || typeof name !== "string" || typeof phone !== "string" || typeof message !== "string" || typeof rating !== "string"
    || form.get("consent") !== "on") {
    return { status: "error", message: "Vui lòng điền đánh giá và xác nhận đồng ý công khai." };
  }

  try {
    const error = await queueFeedback(name.trim(), phone.trim(), message.trim(), Number(rating));
    if (error) return { status: "error", message: error };
    return { status: "success", message: "Đã gửi đánh giá. Cẩm Vân sẽ xem xét trước khi hiển thị trên website." };
  } catch (error) {
    console.error("Could not queue customer feedback", error);
    return { status: "error", message: "Chưa thể gửi đánh giá. Vui lòng thử lại hoặc nhắn qua Zalo." };
  }
}
