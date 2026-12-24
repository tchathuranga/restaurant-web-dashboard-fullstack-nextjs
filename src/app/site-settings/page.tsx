"use client";

import { useState } from "react";
import Tabs from "@mui/material/Tabs";
import Tab from "@mui/material/Tab";
import PhotoLibraryOutlinedIcon from "@mui/icons-material/PhotoLibraryOutlined";
import StorefrontOutlinedIcon from "@mui/icons-material/StorefrontOutlined";
import SectionHeader from "@/components/common/SectionHeader";
import PageShell from "@/components/common/PageShell";
import BannerManager from "@/components/site-settings/BannerManager";
import BranchManager from "@/components/site-settings/BranchManager";

const TABS = [
  {
    label: "Banner images",
    icon: <PhotoLibraryOutlinedIcon fontSize="small" />,
    description: "Choose a page, then change its banner images and the text shown on top of them.",
  },
  {
    label: "Branches & delivery links",
    icon: <StorefrontOutlinedIcon fontSize="small" />,
    description: "Addresses, opening hours, phone numbers and online ordering links for each branch.",
  },
];

export default function SiteSettingsPage() {
  const [tab, setTab] = useState(0);

  return (
    <PageShell>
      <SectionHeader title="Website Settings" />

      <Tabs
        value={tab}
        onChange={(_, value) => setTab(value)}
        variant="scrollable"
        allowScrollButtonsMobile
        sx={{
          px: 1,
          "& .MuiTab-root": { textTransform: "none", fontWeight: 600, fontSize: "1rem", color: "#5c4033", minHeight: 48 },
          "& .Mui-selected": { color: "#c2410c !important" },
          "& .MuiTabs-indicator": { backgroundColor: "#e85d04", height: 3 },
        }}
      >
        {TABS.map((t) => (
          <Tab key={t.label} label={t.label} icon={t.icon} iconPosition="start" />
        ))}
      </Tabs>
      <p className="px-2 mt-2 mb-6 text-sm text-ink-muted">{TABS[tab].description}</p>

      {/* Both stay mounted so unsaved banner edits survive a switch to the Branches tab */}
      <div className="px-1">
        <div hidden={tab !== 0}>
          <BannerManager />
        </div>
        <div hidden={tab !== 1}>
          <BranchManager />
        </div>
      </div>
    </PageShell>
  );
}
