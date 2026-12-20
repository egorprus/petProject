import { Navigate, createBrowserRouter } from "react-router-dom";
import { NotFoundPage } from "@pages/NotFound/NotFoundPage";
import App from "../App";
import { DefaultUrls } from "@shared/types/enums";
import { AuthPage } from "@pages/Auth/AuthPage";
import { RegistrationPage } from "@pages/Registration/RegistrationPage";
import { MainPage } from "@pages/Main/MainPage";
import { TopicPage } from "@pages/Topic/TopicPage";
import { BankPage } from "@pages/Bank/BankPage";
import { CalendarPage } from "@pages/Calendar/CalendarPage";
import { TrainingPage } from "@pages/Training/TrainingPage";
import { MoviesPage } from "@pages/Movies/MoviesPage";
import { MoviesSharedPage } from "@pages/MoviesShared/MoviesSharedPage";
import { ProfilePage } from "@pages/Profile/ProfilePage";
import { HiddenPageGuard } from "./HiddenPageGuard";
import { RequireAuth } from "./RequireAuth";

export const router = createBrowserRouter([
  {
    path: DefaultUrls.default,
    element: <App />,
    // Render/loader errors anywhere below; shown without the App layout
    errorElement: <NotFoundPage />,
    children: [
      {
        index: true,
        element: <Navigate to={`/${DefaultUrls.main}`} replace />,
      },
      {
        path: DefaultUrls.auth,
        element: <AuthPage />,
      },
      {
        path: DefaultUrls.registration,
        element: <RegistrationPage />,
      },
      {
        path: DefaultUrls.main,
        element: (
          <HiddenPageGuard page={DefaultUrls.main}>
            <MainPage />
          </HiddenPageGuard>
        ),
      },
      {
        path: `${DefaultUrls.main}/:id`,
        element: (
          <HiddenPageGuard page={DefaultUrls.main}>
            <TopicPage />
          </HiddenPageGuard>
        ),
      },
      {
        // Private pages: guests are redirected to the login page
        element: <RequireAuth />,
        children: [
          {
            path: DefaultUrls.bank,
            element: (
              <HiddenPageGuard page={DefaultUrls.bank}>
                <BankPage />
              </HiddenPageGuard>
            ),
          },
          {
            path: DefaultUrls.calendar,
            element: (
              <HiddenPageGuard page={DefaultUrls.calendar}>
                <CalendarPage />
              </HiddenPageGuard>
            ),
          },
          {
            path: DefaultUrls.training,
            element: (
              <HiddenPageGuard page={DefaultUrls.training}>
                <TrainingPage />
              </HiddenPageGuard>
            ),
          },
          {
            path: DefaultUrls.movies,
            element: (
              <HiddenPageGuard page={DefaultUrls.movies}>
                <MoviesPage />
              </HiddenPageGuard>
            ),
          },
          {
            path: DefaultUrls.profile,
            element: <ProfilePage />,
          },
        ],
      },
      {
        path: "movies/shared/:token",
        element: <MoviesSharedPage />
      },
      {
        // Unknown URL: 404 inside the regular layout (header/footer stay)
        path: "*",
        element: <NotFoundPage />,
      },
    ],
  },
]);
