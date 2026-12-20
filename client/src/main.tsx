import ReactDOM from "react-dom/client";
import "./index.scss";
import { Provider } from "react-redux";
import store from "@app/store";
import { RouterProvider } from "react-router-dom";
import { router } from "@app/router";

// Auth moved to an httpOnly cookie; drop the token older builds kept in localStorage
localStorage.removeItem("token");

ReactDOM.createRoot(document.getElementById("root")!).render(
  <Provider store={store}>
		<RouterProvider router={router} />
  </Provider>
);
