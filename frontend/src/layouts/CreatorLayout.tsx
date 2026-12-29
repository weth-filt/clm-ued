import Header from "../components/layout/Header";
import BaseLayout from "./BaseLayout";

import { useAuth } from "../hooks/useAuth";

import { useCreatorNotifications } from "../hooks/useNotifications";

import { CREATOR_NAME, DEPARTMENT } from "../mock/creatorData";

import "../styles/creator-portal.css";

export default function CreatorLayout({ onLogout }: { onLogout?: () => void }) {
  const { user } = useAuth();

  const userName = user?.name ?? CREATOR_NAME;
  const department = user?.department ?? DEPARTMENT;

  const notifications = useCreatorNotifications();

  return (
    <BaseLayout
      variant='creator'
      notifications={notifications}
      banner={
        <div className='creator-banner'>
          <Header home='/creator' />

          <div className='creator-identity'>
            <strong>Người tạo hợp đồng</strong>

            <span>
              {department} · {userName}
            </span>
          </div>
        </div>
      }
      navigation={{
        homeTo: "/creator",
        accountName: userName,
        onLogout,

        leadingAction: (
          <button
            type='button'
            onClick={() => alert("Chưa cấu hình đường dẫn trang cán bộ.")}>
            Trang cán bộ
          </button>
        ),
      }}
    />
  );
}
