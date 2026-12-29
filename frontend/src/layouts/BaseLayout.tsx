import { useId, useState, type ReactNode } from "react";

import { Outlet } from "react-router-dom";

import Footer from "../components/layout/Footer";

import PortalNavigation, {
  type PortalNavigationProps,
} from "../components/layout/PortalNavigation";

import {
  NotificationContext,
  type NotificationFeed,
} from "../context/NotificationContext";

const classes = {
  creator: {
    root: "creator-portal",
    header: "creator-header",
    main: "creator-main",
  },

  reviewer: {
    root: "rv-app",
    header: "rv-header",
    main: "rv-main",
  },

  approver: {
    root: "ap-app",
    header: "ap-header",
    main: "ap-main",
  },

  manager: {
    root: "mg-app",
    header: "mg-header",
    main: "mg-main",
  },

  partner: {
    root: "pt-app",
    header: "pt-header",
    main: "pt-main",
  },

  admin: {
    root: "ad-app",
    header: "ad-header",
    main: "ad-main",
  },
};

interface BaseLayoutProps {
  variant: keyof typeof classes;

  banner: ReactNode;

  navigation: PortalNavigationProps;

  subHeader?: ReactNode;

  notifications?: NotificationFeed;
}

export default function BaseLayout({
  variant,
  banner,
  navigation,
  subHeader,
  notifications,
}: BaseLayoutProps) {
  const [bannerExpanded, setBannerExpanded] = useState(true);

  const bannerId = useId();

  const cls = classes[variant];

  const content = (
    <>
      <header className={cls.header}>
        <div id={bannerId} hidden={!bannerExpanded}>
          {banner}
        </div>

        <PortalNavigation
          {...navigation}
          bannerId={bannerId}
          bannerExpanded={bannerExpanded}
          onToggleBanner={() => setBannerExpanded((v) => !v)}
        />

        {subHeader}
      </header>

      <main className={cls.main}>
        <Outlet />
      </main>

      <Footer variant={variant} />
    </>
  );

  return (
    <NotificationContext.Provider value={notifications ?? null}>
      <div className={cls.root}>
        {variant === "reviewer" ?
          <div className='rv-shell'>{content}</div>
        : content}
      </div>
    </NotificationContext.Provider>
  );
}
