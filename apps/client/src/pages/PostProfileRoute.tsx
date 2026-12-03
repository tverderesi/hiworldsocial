import { useLocation, useNavigate, useParams } from "react-router-dom";
import Profile from "./User";

export default function PostProfileRoute() {
  const { id, ownerId, username } = useParams();
  const { state } = useLocation();
  const navigate = useNavigate();

  if (!id || (!ownerId && !username)) return null;
  function changeOpen(open: boolean) {
    if (open) return;
    if (state?.fromPost === id) navigate(-1);
    else navigate("..", { replace: true });
  }

  return (
    <Profile
      ownerId={ownerId}
      username={username}
      setProfileState={changeOpen}
      closeOnEdit={false}
    />
  );
}
