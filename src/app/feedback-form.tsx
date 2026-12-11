"use client";

import { useActionState } from "react";
import { submitFeedback, type FeedbackState } from "./feedback-actions";
import styles from "./home.module.css";

const initial: FeedbackState = { status: "idle", message: "" };

export function FeedbackForm() {
  const [state, action, pending] = useActionState(submitFeedback, initial);
  return <details className={styles.reviewForm}>
    <summary>Viết đánh giá</summary>
    <form action={action}>
      <div className={styles.reviewFields}>
        <label>Tên hiển thị<input name="name" required maxLength={60} autoComplete="nickname" /></label>
        <label>Số điện thoại<input name="phone" type="tel" autoComplete="tel" required maxLength={20} placeholder="Ví dụ 0379 672 661" /></label>
      </div>
      <fieldset className={styles.starPicker}>
        <legend>Mức độ hài lòng</legend>
        <div>
          {[1, 2, 3, 4, 5].map((rating) => (
            <label key={rating}>
              <input className="sr-only" type="radio" name="rating" value={rating} required aria-label={rating + " sao"} />
              <span aria-hidden="true">★</span>
            </label>
          ))}
        </div>
      </fieldset>
      <label>Nhận xét<textarea name="message" required minLength={10} maxLength={800} rows={4} /></label>
      <label>Ảnh đính kèm (không bắt buộc)<input name="photo" type="file" accept="image/jpeg,image/png,image/webp" aria-describedby="feedback-photo-help" />
        <small id="feedback-photo-help">JPG, PNG hoặc WebP, tối đa 900 KB. Vui lòng che thông tin cá nhân trên ảnh.</small>
      </label>
      <div hidden><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <label className={styles.reviewConsent}><input name="consent" type="checkbox" required /> Tôi đồng ý công khai tên, số sao, nhận xét số điện thoại đã che một phần và ảnh đính kèm nếu có.</label>
      <p className={styles.feedbackPrivacy}>Số điện thoại được bảo mật. Trang chỉ hiển thị 2 số đầu và 3 số cuối, ví dụ 09xxxxx567. Chỉ quản trị viên được xem số đầy đủ để đối chiếu.</p>
      <button className={styles.button} type="submit" disabled={pending}>{pending ? "Đang gửi…" : "Gửi đánh giá"}</button>
      {state.message && <p role={state.status === "error" ? "alert" : "status"}>{state.message}</p>}
    </form>
  </details>;
}
