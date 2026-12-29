import { Navigate, Route, Routes } from "react-router-dom";
import { Toaster } from "@/components/arc/toast/toaster";
import { AppShell } from "@/layout/AppShell";
import { PRIMARY_PAGES } from "@/lib/pages";
import { EmbedHome } from "@/pages/home/EmbedHome";
import { HomePage } from "@/pages/home/HomePage";
import { PrimaryPageView } from "@/pages/PrimaryPageView";
import { SpacePage } from "@/pages/space/SpacePage";
import { SpaceFilePage } from "@/pages/space/SpaceFilePage";
import { SpaceProjectPage } from "@/pages/space/SpaceProjectPage";
import { AcademyPage } from "@/pages/academy/AcademyPage";
import { AcademyPlazaPage } from "@/pages/academy/AcademyPlazaPage";
import { AcademyMyPage } from "@/pages/academy/AcademyMyPage";
import { AcademyCoursePage } from "@/pages/academy/AcademyCoursePage";
import { ContestPage } from "@/pages/contest/ContestPage";
import { ContestListPage } from "@/pages/contest/ContestListPage";
import { ContestRulesPage } from "@/pages/contest/ContestRulesPage";
import { TeamPage } from "@/pages/team/TeamPage";
import { TeamProjectPage } from "@/pages/team/TeamProjectPage";
import { PointsPage } from "@/pages/points/PointsPage";
import { VipPage } from "@/pages/vip/VipPage";
import { PersonalCenterPage } from "@/pages/account/PersonalCenterPage";
import { CanvasHubPage } from "@/pages/canvas/CanvasHubPage";
import { CanvasPage } from "@/pages/canvas/CanvasPage";
import { EcosystemPage } from "@/pages/ecosystem/EcosystemPage";
import { FilmWorkshopPage } from "@/pages/workshop/FilmWorkshopPage";
import { MarketingWorkshopPage } from "@/pages/workshop/MarketingWorkshopPage";
import { ScriptWorkshopPage } from "@/pages/workshop/ScriptWorkshopPage";

export default function App() {
  return (
    <>
      <Routes>
        {/* Content-only homepage for the :4173 prototype shell */}
        <Route path="/embed" element={<EmbedHome />} />

        <Route element={<AppShell />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/team" element={<TeamPage />} />
          <Route path="/team/projects/:projectId" element={<TeamProjectPage />} />
          <Route path="/vip" element={<VipPage />} />
          <Route path="/points" element={<PointsPage />} />
          <Route path="/space" element={<SpacePage />} />
          {/* 素材库 merged into 项目资源. */}
          <Route path="/asset" element={<Navigate to="/space" replace />} />
          {/* 接单广场 is a tab of the home feed. */}
          <Route path="/orders" element={<Navigate to="/#feed-order-plaza" replace />} />
          <Route path="/space/:projectId" element={<SpaceProjectPage />} />
          <Route path="/space/:projectId/files/:fileId" element={<SpaceFilePage />} />
          <Route path="/academy" element={<AcademyPage />} />
          <Route path="/academy/courses" element={<AcademyPlazaPage />} />
          <Route path="/academy/my" element={<AcademyMyPage />} />
          <Route path="/academy/course" element={<AcademyCoursePage />} />
          <Route path="/contest" element={<ContestPage />} />
          <Route path="/contest/all" element={<ContestListPage />} />
          <Route path="/contest/:id/rules" element={<ContestRulesPage />} />
          <Route path="/personal-center" element={<PersonalCenterPage />} />
          <Route path="/canvas" element={<CanvasHubPage />} />
          <Route path="/canvas/:canvasId" element={<CanvasPage />} />
          <Route path="/film" element={<FilmWorkshopPage />} />
          <Route path="/marketing" element={<MarketingWorkshopPage />} />
          <Route path="/script" element={<ScriptWorkshopPage />} />
          <Route path="/overseas" element={<EcosystemPage />} />
          {PRIMARY_PAGES.filter(
            (page) =>
              page.id !== "home" &&
              page.id !== "team" &&
              page.id !== "space" &&
              page.id !== "asset" &&
              page.id !== "orders" &&
              page.id !== "contest" &&
              page.id !== "academy" &&
              page.id !== "canvas" &&
              page.id !== "overseas" &&
              page.id !== "film" &&
              page.id !== "marketing" &&
              page.id !== "script",
          ).map((page) => (
            <Route
              key={page.id}
              path={page.path}
              element={<PrimaryPageView page={page} />}
            />
          ))}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
      <Toaster />
    </>
  );
}
