import "./App.css";
import { BrowserRouter as Router, Route, Routes } from "react-router-dom";
// Keep the existing visual stylesheet; interactive components use UI SDK.
import "semantic-ui-css/semantic.min.css";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import { RequestPasswordResetPage } from "./features/password_reset";
import MenuBar from "./components/MenuBar";
import { AuthProvider } from "./context/auth";
import AuthRoute from "./util/AuthRoute";
import SinglePost from "./pages/SinglePost";
import PostProfileRoute from "./pages/PostProfileRoute";
import ResetPassword from "./pages/ResetPassword";

import { EditProfile } from "./pages/EditProfile";
function App() {
  return (
    <AuthProvider>
      <Router>
        <MenuBar />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/profile/editprofile" element={<EditProfile />} />
          {/* prettier-ignore */}
          <Route path='/login' element={<AuthRoute><Login /></AuthRoute>} />
          <Route path="/forgot-password" element={<AuthRoute><RequestPasswordResetPage /></AuthRoute>} />
          {/* prettier-ignore */}
          <Route path='/register' element={<AuthRoute><Register /></AuthRoute>} />
          <Route path="/reset-password" element={<AuthRoute><ResetPassword /></AuthRoute>} />
          <Route path="/posts/:id" element={<SinglePost />}>
            <Route path="profile/:username" element={<PostProfileRoute />} />
            <Route path="profile/by-id/:ownerId" element={<PostProfileRoute />} />
          </Route>
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
