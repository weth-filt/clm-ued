export default function Footer({
  variant = "creator",
}: {
  variant?: "creator" | "reviewer" | "approver" | "manager" | "partner";
}) {
  const className = {
    creator: "creator-footer",
    reviewer: "rv-footer",
    approver: "ap-footer",
    manager: "mg-footer",
    partner: "pt-footer",
  }[variant];

  return (
    <footer className={className}>
      <span>Trường Đại học Sư phạm – Đại học Đà Nẵng</span>

      <span>
        {variant === "partner" ?
          "Cổng thông tin đối tác – CLM – UED"
        : "Hệ thống tích hợp thông tin – CLM – UED"}
      </span>
    </footer>
  );
}
