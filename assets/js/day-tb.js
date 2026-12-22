// Thông báo đẩy về điện thoại/máy tính (Firebase Cloud Messaging).
// Mã máy được lưu ở tiendo/<gmail>.dayTb; mã gửi (Apps Script của anh Bình) đọc ở đó để gửi lời nhắn sáng/tối.
export const VAPID = "BIwTnS-vH7pQyoLtDW0InNonix8ZBecClH2RX5evbmujZc33vt4iyQtFU-bSoSRF5UuB-X8hY2eHdk6WTrpp7N8";
export const hoTroDay = () => typeof window !== "undefined" && "Notification" in window && "serviceWorker" in navigator && "PushManager" in window;
// iPhone/iPad chỉ nhận được khi web đã "Thêm vào Màn hình chính" và mở từ biểu tượng đó
export const canCaiApp = () => /iPhone|iPad|iPod/.test(navigator.userAgent) && !(matchMedia("(display-mode: standalone)").matches || navigator.standalone);
export const trangThaiDay = () => !hoTroDay() ? (canCaiApp() ? "ios" : "khong") : Notification.permission === "granted" ? "bat" : Notification.permission === "denied" ? "chan" : "chua";
export async function batDay({ FB, app, reg, luu }) {
  if (!hoTroDay()) throw new Error(canCaiApp() ? "ios" : "khong");
  if (await Notification.requestPermission() !== "granted") throw new Error("chan");
  const { getMessaging, getToken } = await import(FB + "firebase-messaging.js");
  const token = await getToken(getMessaging(app), { vapidKey: VAPID, serviceWorkerRegistration: reg || await navigator.serviceWorker.ready });
  if (!token) throw new Error("khong");
  await luu({ token, luc: Date.now(), may: navigator.userAgent.slice(0, 120) });
  return token;
}
