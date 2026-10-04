import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";

const ADMIN_EMAIL = "dominiquecastaneda@yahoo.com";

const VAPID_PUBLIC_KEY =
  process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;

function urlBase64ToUint8Array(base64String: string) {
  const padding = "=".repeat(
    (4 - (base64String.length % 4)) % 4
  );

  const base64 = (base64String + padding)
    .replace(/-/g, "+")
    .replace(/_/g, "/");

  const rawData = window.atob(base64);

  return Uint8Array.from(
    rawData,
    (char) => char.charCodeAt(0)
  );
}

const PushNotifications = () => {
  const { data: session, status } = useSession();

  const [isEnabled, setIsEnabled] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isTesting, setIsTesting] = useState(false);

  const isAdmin =
    session?.user?.email?.trim().toLowerCase() ===
    ADMIN_EMAIL;

  useEffect(() => {
    if (status !== "authenticated" || !isAdmin) {
      return;
    }

    if (!("serviceWorker" in navigator)) {
      return;
    }

    const checkSubscription = async () => {
      try {
        const registration =
          await navigator.serviceWorker.register("/sw.js");

        const subscription =
          await registration.pushManager.getSubscription();

        if (subscription) {
          setIsEnabled(true);
        }
      } catch (error) {
        console.error(
          "Unable to check push notification subscription.",
          error
        );
      }
    };

    checkSubscription();
  }, [isAdmin, status]);

  const enablePushNotifications = async () => {
    if (isLoading) {
      return;
    }

    setIsLoading(true);

    try {
      if (!("serviceWorker" in navigator)) {
        alert(
          "Push notifications are not supported by this browser."
        );
        return;
      }

      if (!("PushManager" in window)) {
        alert(
          "Push notifications are not supported by this browser."
        );
        return;
      }

      if (!("Notification" in window)) {
        alert(
          "Notifications are not supported by this browser."
        );
        return;
      }

      if (!VAPID_PUBLIC_KEY) {
        console.error(
          "Missing NEXT_PUBLIC_VAPID_PUBLIC_KEY."
        );

        alert(
          "The push notification public key is missing."
        );

        return;
      }

      const permission =
        await Notification.requestPermission();

      if (permission !== "granted") {
        alert(
          "Notification permission was not granted."
        );

        return;
      }

      const registration =
        await navigator.serviceWorker.register("/sw.js");

      let subscription =
        await registration.pushManager.getSubscription();

      if (!subscription) {
        subscription =
          await registration.pushManager.subscribe({
            userVisibleOnly: true,
            applicationServerKey:
              urlBase64ToUint8Array(
                VAPID_PUBLIC_KEY
              ),
          });
      }

      const response = await fetch(
        "/api/push/subscribe",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            subscription,
          }),
        }
      );

      if (!response.ok) {
        throw new Error(
          "Unable to save push subscription."
        );
      }

      setIsEnabled(true);

      alert(
        "Push notifications have been enabled."
      );
    } catch (error) {
      console.error(
        "Unable to enable push notifications.",
        error
      );

      alert(
        "Unable to enable push notifications."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const sendTestNotification = async () => {
    if (isTesting) {
      return;
    }

    setIsTesting(true);

    try {
      const response = await fetch(
        "/api/push/test",
        {
          method: "POST",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data?.error ||
            "Unable to send test notification."
        );
      }

      alert(
        "Test notification sent. Check your device."
      );
    } catch (error) {
      console.error(
        "Unable to send test notification.",
        error
      );

      alert(
        "Unable to send test notification."
      );
    } finally {
      setIsTesting(false);
    }
  };

  if (
    status !== "authenticated" ||
    !isAdmin
  ) {
    return null;
  }

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2">
      <button
        type="button"
        onClick={enablePushNotifications}
        disabled={isLoading || isEnabled}
        className="rounded-full border border-black bg-white px-5 py-3 text-sm font-medium text-black shadow-lg disabled:cursor-default disabled:opacity-60"
      >
        {isLoading
          ? "Enabling..."
          : isEnabled
          ? "Push Notifications Enabled"
          : "Enable Push Notifications"}
      </button>

      {isEnabled && (
        <button
          type="button"
          onClick={sendTestNotification}
          disabled={isTesting}
          className="rounded-full border border-black bg-white px-5 py-3 text-sm font-medium text-black shadow-lg disabled:cursor-default disabled:opacity-60"
        >
          {isTesting
            ? "Sending..."
            : "Send Test Notification"}
        </button>
      )}
    </div>
  );
};

export default PushNotifications;